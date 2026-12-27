package ir.mehdieslami.navachin;

import android.content.Context;
import android.database.Cursor;
import android.database.sqlite.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import org.json.*;
import static ir.mehdieslami.navachin.KnowledgePack.*;

/** Native companion to Store5. Jobs never need to open a WebView. Single serial writer. */
final class KnowledgeStore extends SQLiteOpenHelper {
    private final Context app;
    volatile KnowledgePack current;
    JSONObject base,meta;
    volatile boolean damaged;
    KnowledgeStore(Context context){
        super(context,"search-public-v5.db",null,1);
        app=context;
    }
    @Override public void onCreate(SQLiteDatabase db){
        db.execSQL("CREATE TABLE IF NOT EXISTS knowledge(k TEXT PRIMARY KEY, body TEXT NOT NULL)");
    }
    @Override public void onUpgrade(SQLiteDatabase db,int before,int after){}
    private String read(String key,String fallback){
        try(Cursor c=getReadableDatabase().rawQuery("SELECT body FROM knowledge WHERE k=?",new String[]{key})){
            return c.moveToFirst()?c.getString(0):fallback;
        }
    }
    void write(String key,String body){
        getWritableDatabase().execSQL("INSERT OR REPLACE INTO knowledge(k,body) VALUES(?,?)",new Object[]{key,body});
    }
    private File rescue(){return new File(app.getNoBackupFilesDir(),"knowledge-chain.v5");}
    private void saveRecovery(String chain){
        // A separate, signed-only recovery file survives loss of the SQLite file.
        // Never advance this copy before the SQLite transaction has committed.
        File file=rescue(),temporary=new File(file.getParentFile(),"knowledge-chain.tmp");
        try{
            try(FileOutputStream stream=new FileOutputStream(temporary)){
                stream.write(chain.getBytes(StandardCharsets.UTF_8));stream.getFD().sync();
            }
            Files.move(temporary.toPath(),file.toPath(),StandardCopyOption.ATOMIC_MOVE,StandardCopyOption.REPLACE_EXISTING);
        }catch(IOException ignored){temporary.delete();}
    }
    void load()throws Exception{
        if(base!=null)return;
        JSONObject bundled;
        try(InputStream in=app.getAssets().open("knowledge-base.json")){
            ByteArrayOutputStream out=new ByteArrayOutputStream();
            byte[] buf=new byte[4096];int n;
            while((n=in.read(buf))!=-1)out.write(buf,0,n);
            bundled=parse(utf8(out.toByteArray()));validate(bundled);
        }
        if(!read("base","").equals(bundled.toString()))write("base",bundled.toString());
        try{meta=new JSONObject(read("status","{}"));}
        catch(JSONException invalid){meta=new JSONObject();damaged=true;}
        long floor=floor();
        for(String name:new String[]{"active","mirror","previous"}){
            String bytes=read(name,"");
            if(bytes.isEmpty())continue;
            try{
                current=replay(new JSONArray(bytes),0);
                damaged=current.version<floor;
                if(name.equals("mirror"))write("active",bytes);
                break;
            }catch(Exception invalid){damaged=true;}
        }
        if(current==null&&floor>0)damaged=true;
        if(current==null||damaged){
            File file=rescue();
            if(file.length()>0&&file.length()<1500000){
                try{
                    KnowledgePack safe=replay(new JSONArray(utf8(Files.readAllBytes(file.toPath()))),floor);
                    install(safe,meta.optLong("last"));
                }catch(Exception invalid){damaged=true;}
            }
        }
        base=bundled;
    }
    long floor(){return Math.max(meta.optLong("high"),current==null?0:current.version);}
    long version(){return current==null?0:current.version;}
    void saveStatus()throws Exception{write("status",meta.toString());}
    void install(KnowledgePack next,long success)throws Exception{
        require(next!=null&&next.version>=floor());
        JSONObject updated=new JSONObject(meta.toString()).put("high",next.version).put("error","")
            .put("failures",0).put("next",0).put("last",success).put("restored",success==0);
        String chain=next.chain.toString();
        SQLiteDatabase db=getWritableDatabase();db.beginTransaction();
        try{
            if(current!=null&&current.version<next.version)write("previous",current.chain.toString());
            if(!next.data.getBoolean("acceptReports")){
                clearQueue();
                JSONObject flags=signals();
                new SearchSignals(flags,next,System.currentTimeMillis(),false,false);
                write("signals5",flags.toString());
                updated.remove("reportAt");
            }
            write("active",chain);write("mirror",chain);write("status",updated.toString());
            db.setTransactionSuccessful();
        }finally{db.endTransaction();}
        current=next;meta=updated;damaged=false;saveRecovery(chain);
    }
    JSONObject signals()throws Exception{return new JSONObject(read("signals5","{}"));}
    JSONObject queue()throws Exception{return new JSONObject(read("feedback","{}"));}
    void clearQueue(){
        getWritableDatabase().execSQL("DELETE FROM knowledge WHERE k='feedback'");
    }
    JSONObject snapshot(boolean busy)throws Exception{
        return new JSONObject().put("version",version()).put("last",meta.optLong("last"))
            .put("busy",busy).put("error",damaged?"damaged":meta.optString("error",""))
            .put("restored",meta.optBoolean("restored")).put("pack",current==null?base:current.data);
    }
}
