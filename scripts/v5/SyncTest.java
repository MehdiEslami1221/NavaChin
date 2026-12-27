package ir.mehdieslami.navachin;
import java.io.*;
import java.util.*;
import java.util.concurrent.*;
import java.net.*;
import java.nio.file.*;
import java.security.*;
import java.security.spec.*;
import java.nio.charset.StandardCharsets;
import javax.net.ssl.HttpsURLConnection;
import android.content.Context;
import android.database.sqlite.SQLiteDatabase;
import org.json.*;

class MainActivity {
    final BlockingQueue<JSONObject> responses=new LinkedBlockingQueue<>();
    void knowledgeMessage(String op,int id,String json){responses.add(new JSONObject(json));}
    JSONObject next()throws Exception{
        JSONObject s=responses.poll(6,TimeUnit.SECONDS);
        if(s==null)throw new AssertionError("Native callback missing");
        return s;
    }
    JSONObject result()throws Exception{JSONObject s;do{s=next();}while(s.optBoolean("busy"));return s;}
}
class KnowledgeJob {
    static volatile long next;
    static void schedule(Context c,long time){next=time;}
}
public class SyncTest {
    static final Queue<Mock> mocks=new ConcurrentLinkedQueue<>();
    static final List<JSONObject> calls=new CopyOnWriteArrayList<>();
    static final long window=1450;
    static volatile long now=(window*14+1)*Feedback.DAY;
    static final String h="gisomusic.com";
    static PrivateKey key;
    static JSONObject base;
    static class Mock extends HttpsURLConnection {
        final ByteArrayOutputStream body=new ByteArrayOutputStream();
        final int code,version;
        String receipt="none";String response,path;
        Mock(int status,int version,String data)throws Exception{
            super(new URL("https://navachin.mehdieslami.ir/v5/sync"));
            code=status;this.version=version;response=data;mocks.add(this);
        }
        @Override public int getResponseCode()throws IOException{
            assert getRequestMethod().equals("POST")&&!getInstanceFollowRedirects();
            assert getRequestProperty("Content-Type").equals("application/json")&&body.size()<=4096;
            calls.add(new JSONObject(body.toString("UTF-8")));
            if(code==0)throw new SocketTimeoutException();
            return code;
        }
        public String getHeaderField(String key){
            return key.equals("X-Knowledge-Version")?""+version:key.equals("X-Feedback-Window")?""+window:key.equals("X-Report-Status")?receipt:null;
        }
        public OutputStream getOutputStream(){return body;}
        public InputStream getInputStream(){return new ByteArrayInputStream(response.getBytes(StandardCharsets.UTF_8));}
        public void connect(){}public void disconnect(){}public boolean usingProxy(){return false;}
        public String getCipherSuite(){return "";}
        public java.security.cert.Certificate[] getLocalCertificates(){return null;}
        public java.security.cert.Certificate[] getServerCertificates(){return null;}
    }
    static String b64(byte[] data){return Base64.getEncoder().encodeToString(data);}
    static JSONObject seal(JSONObject p)throws Exception{
        byte[] raw=p.toString().getBytes(StandardCharsets.UTF_8);
        Signature s=Signature.getInstance("SHA256withECDSAinP1363Format");
        s.initSign(key);s.update(raw);
        return new JSONObject().put("kid","3cb23665658313cb").put("algorithm","ES256").put("payload",b64(raw)).put("signature",b64(s.sign()));
    }
    interface Task{void run()throws Exception;}
    static void rejected(Task t){
        try{t.run();throw new AssertionError("Unexpected acceptance");}catch(Exception expected){}
    }
    static JSONObject delta(int base,int next,JSONObject changes){
        return new JSONObject().put("schema",5).put("version",next).put("base",base).put("changes",changes);
    }
    static JSONObject row(String kind){
        JSONObject r=new JSONObject().put("host",h).put("genre","pop").put("hit",true);
        if(kind!=null)r.put("kind",kind);
        return new JSONObject().put("version",1).put("rows",new JSONArray().put(r));
    }
    public static void main(String[] args)throws Exception{
        try{run();System.exit(0);}catch(Throwable e){e.printStackTrace();System.exit(1);}
    }
    static void run()throws Exception{
        URL.setURLStreamHandlerFactory(protocol->new URLStreamHandler(){
            protected URLConnection openConnection(URL u)throws IOException{
                if(!List.of("/v5/sync","/v5/live","/v5/structure").contains(u.getPath())||
                   !u.toString().equals("https://navachin.mehdieslami.ir"+u.getPath()))
                    throw new AssertionError("unexpected URL");
                Mock m=mocks.remove();m.path=u.getPath();return m;
            }
        });
        key=KeyFactory.getInstance("EC").generatePrivate(new PKCS8EncodedKeySpec(System.in.readAllBytes()));
        base=KnowledgePack.parse(Files.readString(Path.of("knowledge-base.json")));
        base.getJSONObject("quality").put(h,75);
        JSONObject signed=seal(base);
        KnowledgePack one=KnowledgePack.apply(null,signed,0,true);
        assert one.data.getJSONArray("hosts").length()==34;
        JSONObject changes=new JSONObject().put("quality",new JSONObject()).put("ageDays",14);
        JSONObject d2=seal(delta(1,2,changes));
        KnowledgePack two=KnowledgePack.apply(one,d2,1,false);
        assert two.version==2&&two.data.getJSONObject("quality").length()==0;
        assert one.data.getJSONObject("quality").length()==1;
        assert KnowledgePack.replay(two.chain,2).data.getInt("ageDays")==14;
        rejected(()->KnowledgePack.replay(one.chain,2));
        rejected(()->KnowledgePack.apply(one,seal(delta(3,4,changes)),1,false));
        rejected(()->KnowledgePack.parse("{\"a\":2,\"a\":3}"));
        rejected(()->KnowledgePack.parse("{\"a\":2}xx"));
        for(String field:List.of("payload","signature","kid","algorithm")){
            JSONObject bad=new JSONObject(signed.toString());
            String old=bad.getString(field);
            bad.put(field,(old.charAt(0)=='A'?"B":"A")+old.substring(1));
            rejected(()->KnowledgePack.apply(null,bad,0,true));
            rejected(()->KnowledgePack.replay(new JSONArray().put(bad),0));
        }
        rejected(()->KnowledgePack.apply(null,new JSONObject(signed.toString()).put("payload","A".repeat(262145)),0,true));
        JSONObject bad=new JSONObject(base.toString());
        bad.getJSONObject("profiles").getJSONObject(h).getJSONObject("rules").put("title","javascript:alert()");
        rejected(()->KnowledgePack.apply(null,seal(bad),0,true));
        for(String invalid:List.of("127.0.0.1","127.1","intra.lan","test.internal","api.spotify.com","google.com","bing.com","www.musicbrainz.org","x.local","play.radiojavan.com"))
            assert !KnowledgePack.host(invalid);
        System.out.println("ES256, byte tampering, strict schema, limits, retired domains, full, delta and backup chain passed");
        JSONObject queue=new JSONObject();
        long t=window*14*Feedback.DAY+100000;
        for(int i=0;i<12;i++){
            Feedback fb=new Feedback(queue,one,t+i*70000);
            fb.add(row(i<3?"structure":null));
            if(i<2)assert fb.packet()==null;
            if(i==2){
                JSONObject event=fb.packet();assert event.has("event")&&!event.has("items");
                assert event.getJSONObject("event").getInt("attempts")==3;
                for(String receipt:List.of("limited","retry","none","refresh")){
                    fb.acknowledge(event,receipt,window,1);assert fb.packet().get("key").equals(event.get("key"));
                }
                fb.acknowledge(event,"duplicate",window,1);assert fb.packet()==null;
            }
            if(i>2&&i<11)assert fb.packet()==null;
        }
        Feedback fb=new Feedback(queue,one,t+900000);
        JSONObject stats=fb.packet();
        assert stats.getJSONArray("items").getJSONObject(0).getInt("trials")==12&&!stats.has("event");
        fb.acknowledge(stats,"received",window,1);assert fb.packet()==null;
        Feedback checked=fb;rejected(()->checked.add(row(null).put("query","not allowed")));
        assert new Feedback(queue,one,t+14*Feedback.DAY).packet()==null&&!queue.has("key");
        queue=new JSONObject();
        for(int i=0;i<12;i++){
            JSONArray entries=new JSONArray();
            for(Object host:one.data.getJSONArray("hosts"))entries.put(new JSONObject().put("host",host).put("genre","rap").put("hit",true).put("metric","fast").put("value",false));
            fb=new Feedback(queue,one,t+i*70000);
            fb.add(new JSONObject().put("version",1).put("rows",entries));
        }
        assert queue.getJSONObject("rows").length()<=64&&fb.packet().getJSONArray("items").length()==8;
        fb.acknowledge(fb.packet(),"paused",window,1);assert fb.packet()==null;
        System.out.println("Feedback admission, 12 trials, 3 incidents, deduplication, rotation, privacy shape, pause and 64/8 limits passed");
        var constructor=KnowledgeSync.class.getDeclaredConstructor(Context.class);
        constructor.setAccessible(true);
        Context fresh=new Context("fresh");
        KnowledgeSync boot=constructor.newInstance(fresh);
        MainActivity shell=new MainActivity();
        new Mock(200,1,signed.toString());
        boot.attach(shell,1);assert shell.next().getInt("version")==0;
        assert shell.result().getInt("version")==1&&calls.size()==1&&calls.get(0).toString().equals("{\"version\":0}");
        KnowledgeSync process=constructor.newInstance(fresh);
        process.attach(shell,2);assert shell.result().getInt("version")==1&&calls.size()==1;
        KnowledgeStore freshDb=new KnowledgeStore(fresh);freshDb.load();
        freshDb.getWritableDatabase().execSQL("DELETE FROM knowledge");
        KnowledgeStore rescue=new KnowledgeStore(fresh);rescue.load();
        assert rescue.version()==1&&rescue.floor()==1;
        System.out.println("Fresh online installation, cold restart, independent signed recovery passed");
        calls.clear();
        Context app=new Context();MainActivity ui=new MainActivity();app.network.online=false;
        KnowledgeSync service=KnowledgeSync.get(app);
        service.attach(ui,1);assert ui.next().getInt("version")==0;
        assert ui.result().getString("error").equals("offline");assert calls.isEmpty();
        app.network.online=true;
        new Mock(503,0,"");service.manual(ui,2);assert ui.result().getString("error").equals("server");
        new Mock(200,1,signed.toString());service.manual(ui,3);service.manual(ui,4);
        assert ui.result().getInt("version")==1&&calls.size()==2;
        assert calls.get(1).length()==1&&calls.get(1).getInt("version")==0;
        service.attach(ui,5);assert ui.next().getLong("last")>0;
        for(int day=1;day<=7;day++){
            now+=Feedback.DAY;
            new Mock(503,0,"");service.manual(ui,6);assert ui.result().getInt("version")==1;
        }
        int count=calls.size();
        service.attach(ui,7);assert ui.result().getInt("version")==1&&calls.size()==count;
        KnowledgeStore db=new KnowledgeStore(app);db.load();assert db.version()==1;
        SQLiteDatabase.failAt="mirror";rejected(()->db.install(two,now));
        SQLiteDatabase.failAt="";
        KnowledgeStore open=new KnowledgeStore(app);open.load();assert open.version()==1;
        db.write("active","broken");
        KnowledgeStore repaired=new KnowledgeStore(app);repaired.load();assert repaired.version()==1;
        System.out.println("Offline install, service outage, first commit, double tap, seven simulated days, reopen, interrupted SQLite and mirrored recovery passed");
        service.consent(true);ui.next();
        for(int i=0;i<12;i++)service.observe(row(null).toString());
        service.attach(ui,8);ui.next();assert db.queue().has("key");
        app.prefs.put("private",true);service.privacy();ui.next();
        CountDownLatch done=new CountDownLatch(1);
        service.due(done::countDown);assert done.await(4,TimeUnit.SECONDS)&&calls.size()==count;
        service.consent(false);ui.next();assert db.queue().length()==0;
        app.prefs.put("private",false);
        service.consent(true);ui.next();
        for(int i=0;i<12;i++){
            service.observe(row(i<3?"structure":null).toString());
            service.attach(ui,13);ui.next();
            now+=70000;
        }
        assert KnowledgeJob.next>now;
        now=KnowledgeJob.next+500;
        Mock deferred=new Mock(204,1,"");deferred.receipt="retry";
        CountDownLatch a=new CountDownLatch(1);
        service.due(a::countDown);assert a.await(4,TimeUnit.SECONDS);ui.result();
        assert calls.size()==count+1&&calls.get(count).has("event")&&KnowledgeJob.next>now;
        String oldKey=calls.get(count).getString("key");
        CountDownLatch soon=new CountDownLatch(1);
        service.due(soon::countDown);assert soon.await(4,TimeUnit.SECONDS)&&calls.size()==count+1;
        now+=Feedback.GAP*2;
        Mock accepted=new Mock(204,1,"");accepted.receipt="received";
        CountDownLatch b=new CountDownLatch(1);
        service.due(b::countDown);assert b.await(4,TimeUnit.SECONDS);ui.result();
        assert calls.get(count+1).getString("key").equals(oldKey);
        now+=Feedback.GAP*2;
        Mock duplicate=new Mock(204,1,"");duplicate.receipt="duplicate";
        CountDownLatch c=new CountDownLatch(1);
        service.due(c::countDown);assert c.await(4,TimeUnit.SECONDS);ui.result();
        assert calls.size()==count+3&&calls.get(count+2).has("items")&&KnowledgeJob.next==0;
        assert db.queue().getJSONObject("rows").length()==0;
        System.out.println("One delayed packet per job, retry key reuse, separate incident and statistics, received/duplicate passed");
        service.consent(false);ui.next();
        new Mock(200,2,d2.toString());service.manual(ui,9);assert ui.result().getInt("version")==2;
        new Mock(200,4,seal(delta(3,4,changes)).toString());new Mock(200,4,seal(new JSONObject(base.toString()).put("version",4)).toString());
        service.manual(ui,10);assert ui.result().getInt("version")==4;
        assert calls.get(calls.size()-1).getInt("version")==0;
        service.transfer(ui,14,"validate",two.chain.toString());assert ui.next().getBoolean("ok");
        service.transfer(ui,14,"restore",two.chain.toString());assert ui.next().getBoolean("ok");
        service.transfer(ui,14,"restore","[{}]");assert !ui.next().getBoolean("ok");
        service.transfer(ui,14,"export","");assert ui.next().getJSONArray("chain").length()==1;
        new Mock(204,4,"");service.manual(ui,11);assert ui.result().getInt("version")==4;
        for(int status:new int[]{409,400,405,415,503,0,429}){
            new Mock(status,0,"");service.manual(ui,12);JSONObject r=ui.result();
            assert r.getInt("version")==4&&!r.getString("error").isEmpty();
        }
        assert mocks.isEmpty();
        System.out.println("Private mode, consent withdrawal, restore, delta repair, 204, 409, 400, 405, 415, timeout, 429 and 503 passed");
        SignalTest.run(one,two);
        System.out.println("Synthetic full "+signed.toString().length()+" bytes, delta "+d2.toString().length()+" bytes");
    }
}
