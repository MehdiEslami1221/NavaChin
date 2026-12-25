package ir.mehdieslami.navachin;

import android.content.*;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.net.Uri;
import android.os.Build;
import android.provider.MediaStore;
import android.webkit.WebResourceResponse;
import java.io.*;
import java.util.*;
import org.json.*;

// MediaStore remains authoritative. Never expose provider URIs to the web layer.
final class PhoneIndex {
    static synchronized Map<String,JSONObject> read(Context context,boolean force,java.util.concurrent.atomic.AtomicInteger active,int seq) throws Exception {
        File file=new File(context.getNoBackupFilesDir(),"deviceMusic.db");
        try(SQLiteDatabase db=SQLiteDatabase.openOrCreateDatabase(file,null)){
            db.execSQL("CREATE TABLE IF NOT EXISTS audio (volume TEXT, id INTEGER, data TEXT, PRIMARY KEY(volume,id))");
            db.execSQL("CREATE TABLE IF NOT EXISTS versions (volume TEXT PRIMARY KEY, version TEXT, generation INTEGER)");
            Map<String,JSONObject> items=new LinkedHashMap<>();
            db.beginTransaction();
            try{
                Set<String> volumes=MediaStore.getExternalVolumeNames(context);
                Set<String> stale=new HashSet<>();
                try(Cursor c=db.rawQuery("SELECT volume FROM versions",null)){
                    while(c.moveToNext())if(!volumes.contains(c.getString(0)))stale.add(c.getString(0));
                }
                for(String v:stale){
                    db.delete("audio","volume=?",new String[]{v});
                    db.delete("versions","volume=?",new String[]{v});
                }
                for(String v:volumes){
                    if(active.get()!=seq)throw new InterruptedException();
                    try{sync(context,db,v,force,active,seq);}
                    catch(IllegalArgumentException ex){sync(context,db,v,true,active,seq);}
                }
                try(Cursor c=db.rawQuery("SELECT data FROM audio ORDER BY volume,id",null)){
                    while(c.moveToNext()){
                        if(active.get()!=seq)throw new InterruptedException();
                        JSONObject o=new JSONObject(c.getString(0));
                        items.put(o.getString("key"),o);
                    }
                }
                db.setTransactionSuccessful();
            }finally{db.endTransaction();}
            return items;
        }
    }
    private static void sync(Context ctx,SQLiteDatabase db,String volume,boolean force,java.util.concurrent.atomic.AtomicInteger active,int seq)throws Exception{
        ContentResolver resolver=ctx.getContentResolver();
        Uri base=MediaStore.Audio.Media.getContentUri(volume);
        String[] args={volume};
        long generation=-1,previous=-1;
        String version="";
        if(Build.VERSION.SDK_INT>=30&&!force){
            version=MediaStore.getVersion(ctx,volume);
            generation=MediaStore.getGeneration(ctx,volume);
            try(Cursor c=db.rawQuery("SELECT version,generation FROM versions WHERE volume=?",args)){
                if(c.moveToFirst()&&version!=null&&version.equals(c.getString(0)))previous=c.getLong(1);
            }
            if(previous==generation&&previous>=0)return;
            if(previous>generation)previous=-1;
        }
        if(previous<0)db.delete("audio","volume=?",args);
        else{
            // Generation deltas omit deletions. Reconcile IDs without reading tags again.
            HashSet<Long> present=new HashSet<>();
            try(Cursor c=resolver.query(base,new String[]{"_id"},null,null,null)){
                if(c==null)throw new IOException();
                while(c.moveToNext())present.add(c.getLong(0));
            }
            ArrayList<Long> removed=new ArrayList<>();
            try(Cursor c=db.rawQuery("SELECT id FROM audio WHERE volume=?",args)){
                while(c.moveToNext())if(!present.contains(c.getLong(0)))removed.add(c.getLong(0));
            }
            for(long id:removed)db.delete("audio","volume=? AND id=?",new String[]{volume,String.valueOf(id)});
        }
        String[] cols={"_id","title","artist","album","duration","_size","_display_name","relative_path","date_added","mime_type","date_modified","is_music"};
        try(Cursor c=resolver.query(base,cols,previous<0?null:"generation_modified > ?",previous<0?null:new String[]{Long.toString(previous)},null)){
            if(c==null)throw new IOException();
            while(c.moveToNext()){
                if(active.get()!=seq)throw new InterruptedException();
                long id=c.getLong(0);
                Uri uri=ContentUris.withAppendedId(base,id);
                Uri old=ContentUris.withAppendedId(MediaStore.Audio.Media.EXTERNAL_CONTENT_URI,id);
                String identity=volume.equals("external_primary")?old.toString():uri.toString();
                String key="file:"+UUID.nameUUIDFromBytes(identity.getBytes("UTF-8"));
                JSONObject item=new JSONObject().put("key",key).put("uri",uri.toString()).put("volume",volume)
                    .put("title",c.getString(1)).put("filename",c.getString(6)).put("folder",c.getString(7))
                    .put("added",c.getLong(8)).put("mime",c.getString(9)).put("duration",c.getLong(4))
                    .put("size",c.getLong(5)).put("modified",c.getLong(10)).put("music",c.getInt(11)!=0);
                for(int i=2;i<=3;i++)if(!c.isNull(i)&&!"<unknown>".equals(c.getString(i)))item.put(cols[i],c.getString(i));
                db.execSQL("INSERT OR REPLACE INTO audio VALUES(?,?,?)",new Object[]{volume,id,item.toString()});
            }
        }
        db.execSQL("INSERT OR REPLACE INTO versions VALUES(?,?,?)",new Object[]{volume,version,generation});
    }

    private static final android.util.LruCache<String,byte[]> cache=new android.util.LruCache<String,byte[]>(4096){
        protected int sizeOf(String key,byte[] value){return 1+value.length/1024;}
    };
    static WebResourceResponse thumbnail(Context ctx,JSONObject record){
        if(record==null||ctx.checkSelfPermission(Build.VERSION.SDK_INT>=33?"android.permission.READ_MEDIA_AUDIO":"android.permission.READ_EXTERNAL_STORAGE")!=0)return null;
        String ref=record.optString("uri"),key=ref+"#"+record.optLong("modified")+"#"+record.optLong("size");
        byte[] bytes=cache.get(key);
        if(bytes==null){
            try(ByteArrayOutputStream data=new ByteArrayOutputStream()){
                android.graphics.Bitmap image=ctx.getContentResolver().loadThumbnail(Uri.parse(ref),new android.util.Size(180,180),null);
                image.compress(android.graphics.Bitmap.CompressFormat.JPEG,84,data);
                bytes=data.toByteArray();
            }catch(Exception e){bytes=new byte[0];}
            cache.put(key,bytes);
        }
        if(bytes.length==0)return null;
        WebResourceResponse result=new WebResourceResponse("image/jpeg",null,new ByteArrayInputStream(bytes));
        result.setResponseHeaders(Collections.singletonMap("Cache-Control","no-store"));
        return result;
    }
}
