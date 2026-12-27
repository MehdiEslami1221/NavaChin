"""Run native V5 classes in a temporary JVM with JSON, Gson and SQLite JDBC jars.
All requests are intercepted, the verification test key exists only in the test copy.
"""
import base64, os, subprocess, sys, tempfile
from pathlib import Path
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives import serialization as wire
repo=Path(__file__).resolve().parents[1]
src=repo/'app/src/main/java/ir/mehdieslami/navachin'
classpath=os.pathsep.join(str(Path(x).resolve()) for x in sys.argv[1:])
assert classpath, 'Pass org.json, Gson and SQLite JDBC JARs'
key=ec.generate_private_key(ec.SECP256R1())
public=base64.b64encode(key.public_key().public_bytes(wire.Encoding.DER,wire.PublicFormat.SubjectPublicKeyInfo)).decode()
with tempfile.TemporaryDirectory() as folder:
    root=Path(folder)
    def write(name,code):
        (root/(name+'.java')).write_text(code)
    for name in ['KnowledgePack','VerifyPack','KnowledgeStore','KnowledgeSync','Feedback','SearchSignals','PlaybackSample','SourceResponse']:
        code=(src/(name+'.java')).read_text()
        if name=='VerifyPack':
            a=code.index('String SPKI = "')+len('String SPKI = "')
            code=code[:a]+public+code[code.index('"',a):]
        if name in ('KnowledgeSync','KnowledgeStore'):
            code=code.replace('System.currentTimeMillis()','SyncTest.now')
        if name=='KnowledgePack':
            code=code.replace('android.util.Json','com.google.gson.stream.Json')
        write(name,code)
    for name in ['SyncTest','SignalTest']:
        write(name,(repo/('scripts/v5/'+name+'.java')).read_text())
    write('SystemClock','package android.os; public class SystemClock{public static long elapsedRealtime(){return System.nanoTime()/1000000;}}')
    write('NetworkCapabilities','package android.net; public class NetworkCapabilities{public static int NET_CAPABILITY_INTERNET=12;public boolean hasCapability(int i){return true;}}')
    write('ConnectivityManager','''package android.net; public class ConnectivityManager {
        public boolean online=true;
        public Object getActiveNetwork(){return this;}
        public NetworkCapabilities getNetworkCapabilities(Object o){return online?new NetworkCapabilities():null;}
    }''')
    write('SharedPreferences','''package android.content;
    public class SharedPreferences extends java.util.concurrent.ConcurrentHashMap<String,Boolean>{
        public boolean getBoolean(String name,boolean fallback){return getOrDefault(name,fallback);}
        public interface Editor { Editor putBoolean(String key,boolean flag); void apply(); }
        public Editor edit(){return new Editor(){
            public Editor putBoolean(String k,boolean b){put(k,b);return this;}
            public void apply(){}
        };}
        public SharedPreferences putBoolean(String key,boolean flag){put(key,flag);return this;}
        public void apply(){}
    }''')
    write('Context','''package android.content;
    import android.net.*;import java.io.*;
    public class Context {
        public final SharedPreferences prefs=new SharedPreferences();
        public final ConnectivityManager network=new ConnectivityManager();
        public Context getApplicationContext(){return this;}
        public SharedPreferences getSharedPreferences(String name,int flags){return prefs;}
        public <T> T getSystemService(Class<T> type){return type.cast(network);}
        public final File root;
        public Context(){this(".");}
        public Context(String path){root=new File(path);root.mkdirs();}
        public File getNoBackupFilesDir(){return root;}
        public Context getAssets(){return this;}
        public InputStream open(String path)throws Exception{return new FileInputStream(path);}
    }''')
    write('Cursor','''package android.database;
    public class Cursor implements AutoCloseable{
        String value;public Cursor(String v){value=v;}
        public boolean moveToFirst(){return value!=null;}
        public String getString(int n){return value;}
        public void close(){}
    }''')
    write('SQLiteOpenHelper','''package android.database.sqlite;
    public abstract class SQLiteOpenHelper {
        SQLiteDatabase db;
        public SQLiteOpenHelper(android.content.Context c,String name,Object arg,int version){
            db=new SQLiteDatabase(new java.io.File(c.root,name).getPath());onCreate(db);
        }
        public abstract void onCreate(SQLiteDatabase db);
        public abstract void onUpgrade(SQLiteDatabase db,int before,int after);
        public SQLiteDatabase getReadableDatabase(){return db;}
        public SQLiteDatabase getWritableDatabase(){return db;}
    }''')
    write('SQLiteDatabase','''package android.database.sqlite;
    import java.sql.*;
    public class SQLiteDatabase{
        final Connection db;boolean ok;public static String failAt="";
        public SQLiteDatabase(String path){
            try{db=DriverManager.getConnection("jdbc:sqlite:"+path);}catch(Exception e){throw new RuntimeException(e);}
        }
        public void execSQL(String q,Object... values){
            if(values.length>0&&values[0].equals(failAt))throw new RuntimeException("Simulated interrupted write");
            try(PreparedStatement p=db.prepareStatement(q)){
                int i=0;for(Object v:values)p.setObject(++i,v);p.execute();
            }catch(Exception e){throw new RuntimeException(e);}
        }
        public android.database.Cursor rawQuery(String q,String[] args){
            try(PreparedStatement p=db.prepareStatement(q)){
                p.setString(1,args[0]);ResultSet r=p.executeQuery();
                return new android.database.Cursor(r.next()?r.getString(1):null);
            }catch(Exception e){throw new RuntimeException(e);}
        }
        public void beginTransaction(){execSQL("BEGIN");ok=false;}
        public void setTransactionSuccessful(){ok=true;}
        public void endTransaction(){execSQL(ok?"COMMIT":"ROLLBACK");}
    }''')
    (root/'knowledge-base.json').write_bytes((repo/'app/src/main/assets/knowledge-base.json').read_bytes())
    subprocess.run(['javac','-cp',classpath,'-encoding','UTF-8','-d','.',*map(str,root.glob('*.java'))],check=True,cwd=root)
    subprocess.run(['java','-ea','-cp','.'+os.pathsep+classpath,'ir.mehdieslami.navachin.SyncTest'],cwd=root,check=True,
                   input=key.private_bytes(wire.Encoding.DER,wire.PrivateFormat.PKCS8,wire.NoEncryption()),timeout=60)
