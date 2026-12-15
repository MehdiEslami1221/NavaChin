package ir.mehdieslami.navachin;

import android.content.Context;
import android.content.res.AssetFileDescriptor;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.media.MediaMetadataRetriever;
import android.net.Uri;
import java.io.*;
import java.net.HttpURLConnection;

// Local files use the platform extractor. For streams inspect only a bounded leading tag.
final class Artwork {
    final Bitmap bitmap;
    final byte[] jpeg;
    final String token=java.util.UUID.randomUUID().toString();
    private Artwork(Bitmap image){
        bitmap=image;
        ByteArrayOutputStream out=new ByteArrayOutputStream();
        image.compress(Bitmap.CompressFormat.JPEG,88,out);
        jpeg=out.toByteArray();
    }
    static Artwork read(Context context,String source,boolean local){
        try{
            byte[] data=local?embedded(context,source):streamTag(source);
            if(data==null||data.length>12*1024*1024)return null;
            BitmapFactory.Options opts=new BitmapFactory.Options();
            opts.inJustDecodeBounds=true;
            BitmapFactory.decodeByteArray(data,0,data.length,opts);
            int size=Math.max(opts.outWidth,opts.outHeight);
            if(size<1||size>24000)return null;
            opts.inSampleSize=1;
            while(size/opts.inSampleSize>480)opts.inSampleSize*=2;
            opts.inJustDecodeBounds=false;
            Bitmap image=BitmapFactory.decodeByteArray(data,0,data.length,opts);
            return image==null?null:new Artwork(image);
        }catch(Exception|OutOfMemoryError ignored){return null;}
    }
    private static byte[] embedded(Context c,String source)throws Exception{
        MediaMetadataRetriever reader=new MediaMetadataRetriever();
        try(AssetFileDescriptor fd=c.getContentResolver().openAssetFileDescriptor(Uri.parse(source),"r")){
            if(fd==null)return null;
            if(fd.getDeclaredLength()<0)reader.setDataSource(fd.getFileDescriptor());
            else reader.setDataSource(fd.getFileDescriptor(),fd.getStartOffset(),fd.getDeclaredLength());
            return reader.getEmbeddedPicture();
        }finally{reader.release();}
    }
    private static byte[] streamTag(String url)throws Exception{
        HttpURLConnection conn=MainActivity.connect(url,-3);
        try(DataInputStream input=new DataInputStream(new BufferedInputStream(conn.getInputStream()))){
            if(input.readUnsignedByte()!='I'||input.readUnsignedByte()!='D'||input.readUnsignedByte()!='3')return null;
            input.readUnsignedByte();input.readUnsignedByte();input.readUnsignedByte();
            int len=0;
            for(int i=0;i<4;i++)len=(len<<7)|(input.readUnsignedByte()&127);
            if(len<32||len>2097152)return null;
            byte[] tag=new byte[len];input.readFully(tag);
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
