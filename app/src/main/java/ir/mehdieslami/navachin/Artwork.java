package ir.mehdieslami.navachin;

import android.content.Context;
import android.content.res.AssetFileDescriptor;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.media.MediaMetadataRetriever;
import static android.media.MediaMetadataRetriever.*;
import android.net.Uri;
import java.io.*;
import java.net.HttpURLConnection;

// Local files use the platform extractor. For streams inspect only a bounded leading tag.
final class Artwork {
    final Bitmap bitmap;
    final byte[] jpeg;
    final String token=java.util.UUID.randomUUID().toString();
    private Artwork(Bitmap image){
        // Keep the notification and media-session bitmap small. Only WebView needs high DPI.
        int w=image.getWidth(),h=image.getHeight(),side=Math.min(w,h);
        int left=(w-side)/2,top=(h-side)/2;
        bitmap=Bitmap.createBitmap(512,512,Bitmap.Config.ARGB_8888);
        new android.graphics.Canvas(bitmap).drawBitmap(image,
            new android.graphics.Rect(left,top,left+side,top+side),
            new android.graphics.RectF(0,0,512,512),new android.graphics.Paint(android.graphics.Paint.FILTER_BITMAP_FLAG));
        ByteArrayOutputStream out=new ByteArrayOutputStream();
        image.compress(Bitmap.CompressFormat.JPEG,94,out);
        jpeg=out.toByteArray();
    }
    static Artwork read(Context context,String source,boolean local,org.json.JSONObject tags){
        try{
            byte[] data=local?embedded(context,source,tags):streamTag(source,tags);
            if(data==null||data.length>12*1024*1024)return null;
            BitmapFactory.Options opts=new BitmapFactory.Options();
            opts.inJustDecodeBounds=true;
            BitmapFactory.decodeByteArray(data,0,data.length,opts);
            int size=Math.max(opts.outWidth,opts.outHeight);
            if(size<1||size>24000)return null;
            opts.inSampleSize=1;
            while(size/opts.inSampleSize>960)opts.inSampleSize*=2;
            opts.inJustDecodeBounds=false;
            Bitmap image=BitmapFactory.decodeByteArray(data,0,data.length,opts);
            return image==null?null:new Artwork(image);
        }catch(Exception|OutOfMemoryError ignored){return null;}
    }
    private static byte[] embedded(Context c,String source,org.json.JSONObject tags)throws Exception{
        MediaMetadataRetriever reader=new MediaMetadataRetriever();
        try(AssetFileDescriptor fd=c.getContentResolver().openAssetFileDescriptor(Uri.parse(source),"r")){
            if(fd==null)return null;
            if(fd.getDeclaredLength()<0)reader.setDataSource(fd.getFileDescriptor());
            else reader.setDataSource(fd.getFileDescriptor(),fd.getStartOffset(),fd.getDeclaredLength());
            String[] fields={"album","artist","author","composer","date","genre","trackTitle","year","writer","duration","numTracks","mime","albumArtist","disc","compilation","bitrate","sampleRate","bits","track"};
            int[] codes={METADATA_KEY_ALBUM,
                METADATA_KEY_ARTIST,
                METADATA_KEY_AUTHOR,
                METADATA_KEY_COMPOSER,
                METADATA_KEY_DATE,
                METADATA_KEY_GENRE,
                METADATA_KEY_TITLE,
                METADATA_KEY_YEAR,
                METADATA_KEY_WRITER,
                METADATA_KEY_DURATION,
                METADATA_KEY_NUM_TRACKS,
                METADATA_KEY_MIMETYPE,
                METADATA_KEY_ALBUMARTIST,
                METADATA_KEY_DISC_NUMBER,
                METADATA_KEY_COMPILATION,
                METADATA_KEY_BITRATE,
                METADATA_KEY_SAMPLERATE,
                METADATA_KEY_BITS_PER_SAMPLE,
                METADATA_KEY_CD_TRACK_NUMBER};
            for(int i=0;i<codes.length;i++)try{
                if((codes[i]==METADATA_KEY_SAMPLERATE||codes[i]==METADATA_KEY_BITS_PER_SAMPLE)&&android.os.Build.VERSION.SDK_INT<31)continue;
                String value=reader.extractMetadata(codes[i]);
                if(value!=null&&!value.trim().isEmpty()&&!"<unknown>".equals(value))tags.put(fields[i],value.substring(0,Math.min(512,value.length())));
            }catch(Exception ignored){}
            if(fd.getLength()>0)tags.put("size",fd.getLength());
            return reader.getEmbeddedPicture();
        }finally{reader.release();}
    }
    // Read text from the same bounded ID3 prefix as the cover. Skip encoded frames.
    private static void readText(byte[] tag,int version,int flags,org.json.JSONObject tags){
        if((version!=3&&version!=4)||(flags&0xc0)!=0)return;
        String[] encodings={"ISO-8859-1","UTF-16","UTF-16BE","UTF-8"};
        for(int p=0;p+10<=tag.length;){
            String id=new String(tag,p,4,java.nio.charset.StandardCharsets.US_ASCII);
            int bytes=0;
            for(int i=p+4;i<p+8;i++){
                int part=tag[i]&255;
                if(version==4&&part>127)return;
                bytes=(bytes<<(version==4?7:8))|part;
            }
            int options=tag[p+9]&255;
            p+=10;
            if(bytes<1||bytes>tag.length-p)return;
            int start=p;p+=bytes;
            if(options!=0||bytes>4096||bytes<2)continue;
            String field;
            switch(id){
                case "TIT2":field="trackTitle";break;
                case "TPE1":field="artist";break;
                case "TPE2":field="albumArtist";break;
                case "TALB":field="album";break;
                case "TRCK":field="track";break;
                case "TCON":field="genre";break;
                case "TCOM":field="composer";break;
                case "TEXT":field="writer";break;
                case "TYER":case "TDRC":field="year";break;
                case "TPOS":field="disc";break;
                case "TCOP":field="copyright";break;
                case "TPUB":field="publisher";break;
                default:continue;
            }
            try{
                String value=new String(tag,start+1,bytes-1,encodings[tag[start]&255]).replace((char)0,' ').trim();
                if(!value.isEmpty())tags.put(field,value.substring(0,Math.min(value.length(),512)));
            }catch(Exception ignored){}
        }
    }
    private static byte[] streamTag(String url,org.json.JSONObject tags)throws Exception{
        HttpURLConnection conn=MainActivity.connect(url,-3);
        try(DataInputStream input=new DataInputStream(new BufferedInputStream(conn.getInputStream()))){
            if(input.readUnsignedByte()!='I'||input.readUnsignedByte()!='D'||input.readUnsignedByte()!='3')return null;
            int version=input.readUnsignedByte();input.readUnsignedByte();int flags=input.readUnsignedByte();
            int len=0;
            for(int i=0;i<4;i++)len=(len<<7)|(input.readUnsignedByte()&127);
            if(len<32||len>2097152)return null;
            byte[] tag=new byte[len];input.readFully(tag);
            readText(tag,version,flags,tags);
            String timed=TimedText.parse(tag,version,flags);
            if(!timed.isEmpty())tags.put("timedText",timed);
            for(int i=0;i<len-8;i++){
                if(tag[i]=='A'&&tag[i+1]=='P'&&tag[i+2]=='I'&&tag[i+3]=='C'){
                    for(int k=i+10;k<len-4;k++){
                        if((tag[k]==-1&&tag[k+1]==-40&&tag[k+2]==-1)||
                           (tag[k]==-119&&tag[k+1]=='P'&&tag[k+2]=='N'&&tag[k+3]=='G'))
                            return java.util.Arrays.copyOfRange(tag,k,len);
                    }
                    break;
                }
            }
            return null;
        }finally{conn.disconnect();}
    }
}
