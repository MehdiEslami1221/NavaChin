package ir.mehdieslami.navachin;

import android.content.*;
import android.net.*;
import java.io.*;
import java.lang.ref.WeakReference;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Arrays;
import java.util.concurrent.*;
import java.util.zip.GZIPInputStream;
import javax.net.ssl.HttpsURLConnection;
import org.json.*;
import static ir.mehdieslami.navachin.KnowledgePack.*;

/** Single writer for the signed snapshot, independent of WebView and direct source traffic. */
final class KnowledgeSync {
    private static final String SYNC="https://navachin.mehdieslami.ir/v5/sync";
    private static KnowledgeSync singleton;
    static synchronized KnowledgeSync get(Context c){
        if(singleton==null)singleton=new KnowledgeSync(c.getApplicationContext());
        return singleton;
    }
    private final Context app;
    private final SharedPreferences prefs;
    private final KnowledgeStore store;
    private final ExecutorService serial=Executors.newSingleThreadExecutor();
    private final ExecutorService network=Executors.newSingleThreadExecutor();
    private WeakReference<MainActivity> view=new WeakReference<>(null);
    private volatile HttpsURLConnection sending;
    private volatile boolean reporting,background;
    private volatile int generation;
    private boolean busy;
    private int request;
    private Runnable job;
    private long scheduled;
    private KnowledgeSync(Context app){
        this.app=app;store=new KnowledgeStore(app);
        prefs=app.getSharedPreferences("limits6",0);
    }
    private boolean opted(){return prefs.getBoolean("participate5",false);}
    private boolean permitted(){return opted()&&!prefs.getBoolean("private",false);}
    private boolean online(){
        ConnectivityManager manager=app.getSystemService(ConnectivityManager.class);
        NetworkCapabilities cap=manager.getNetworkCapabilities(manager.getActiveNetwork());
        return cap!=null&&cap.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET);
    }
    private void emit(String op,int id,JSONObject data){
        MainActivity activity=view.get();
        if(activity!=null)activity.knowledgeMessage(op,id,data.toString());
    }
    private void show()throws Exception{
        emit("state",request,store.snapshot(busy).put("consent",opted()));
    }
    private interface Step{void run()throws Exception;}
    private void enqueue(Step task){
        serial.execute(()->{
            try{store.load();task.run();}
            catch(Exception e){
                try{emit("state",request,new JSONObject().put("error","storage").put("busy",busy));}catch(Exception ignored){}
                if(!busy)finishJob();
            }
        });
    }
    void preload(){enqueue(()->{});}
    void attach(MainActivity activity,int id){
        WeakReference<MainActivity> ref=new WeakReference<>(activity);
        serial.execute(()->{view=ref;request=id;});
        enqueue(()->{
            show();
            if(!opted())store.clearQueue();
            if(!busy&&(store.current==null||store.damaged)&&store.meta.optLong("next")==0&&store.meta.optInt("failures")==0)
                start(null,false,false);
            else plan();
        });
    }
    void manual(MainActivity activity,int id){
        WeakReference<MainActivity> ref=new WeakReference<>(activity);
        serial.execute(()->{if(view.get()==ref.get())request=id;});
        enqueue(()->{
            if(view.get()!=ref.get())return;
            if(busy||store.meta.optLong("retryAfter")>System.currentTimeMillis()){show();return;}
            start(null,false,false);
        });
    }
    private void cancelReports(){
        generation++;
        HttpsURLConnection c=sending;
        if(reporting&&c!=null)serial.execute(c::disconnect);
    }
    void privacy(){
        if(!permitted())cancelReports();
        enqueue(()->{
            if(!opted()){store.clearQueue();store.meta.remove("reportAt");store.saveStatus();}
            show();plan();
        });
    }
    void consent(boolean value){
        prefs.edit().putBoolean("participate5",value).apply();privacy();
    }
    void forgetCandidates(){
        cancelReports();
        enqueue(()->{
            JSONObject q=store.queue(),rows=q.optJSONObject("rows");
            if(rows==null)return;
            for(String key:keys(rows))if(rows.getJSONObject(key).has("candidate"))rows.remove(key);
            store.write("feedback",q.toString());
        });
    }
    void observe(String text){
        if(!permitted()||text==null||text.length()>32768)return;
        final int epoch=generation;
        enqueue(()->{
            if(!permitted()||generation!=epoch||store.damaged||store.current==null)return;
            long now=System.currentTimeMillis();
            JSONObject queue=store.queue();Feedback feedback=new Feedback(queue,store.current,now);
            feedback.add(parse(text));
            boolean ready=feedback.packet()!=null;
            store.write("feedback",queue.toString());
            if(ready&&store.meta.optLong("reportAt")==0&&store.meta.optInt("reportFailures")<=6){
                store.meta.put("reportAt",now+Feedback.GAP).put("reportFailures",0);store.saveStatus();plan();
            }
        });
    }
    void transfer(MainActivity activity,int id,String operation,String raw){
        WeakReference<MainActivity> ref=new WeakReference<>(activity);
        enqueue(()->{
            if(view.get()!=ref.get())return;
            JSONObject response=new JSONObject();
            try{
                if("export".equals(operation)){
                    require(!store.damaged);
                    response.put("chain",store.current==null?new JSONArray():store.current.chain);
                }else{
                    require(("validate".equals(operation)||"restore".equals(operation))&&raw.length()<=1500000);
                    JSONArray chain=new JSONArray(raw);
                    if(chain.length()>0){
                        KnowledgePack incoming=replay(chain,0);
                        if("restore".equals(operation)&&incoming.version>=store.floor()&&
                           (store.damaged||incoming.version>store.version())){
                            store.install(incoming,0);store.clearQueue();show();plan();
                        }
                    }
                }
                response.put("ok",true);
            }catch(Exception invalid){response.put("ok",false);}
            emit("transfer",id,response);
        });
    }
    private static long later(long now,int attempt){
        long[] gaps={900000,3600000,21600000,86400000,259200000,604800000};
        long gap=gaps[Math.min(gaps.length-1,Math.max(0,attempt-1))];
        return now+gap+ThreadLocalRandom.current().nextLong(gap/10);
    }
    private void plan()throws Exception{
        if(busy)return;
        long at=0;
        if(store.current==null||store.damaged)at=store.meta.optLong("next");
        else if(permitted()&&store.current.data.getBoolean("acceptReports"))at=store.meta.optLong("reportAt");
        if(at!=0)at=Math.max(at,store.meta.optLong("retryAfter"));
        if(at==scheduled&&at!=0)return;
        KnowledgeJob.schedule(app,at);scheduled=at;
    }
    void due(Runnable done){
        serial.execute(()->{
            scheduled=0;
            if(busy){done.run();return;}
            job=done;
            try{
                store.load();
                long now=System.currentTimeMillis();
                if(store.meta.optLong("retryAfter")<=now){
                    if(store.damaged||store.current==null){
                        long at=store.meta.optLong("next");
                        if(at>0&&at<=now&&store.meta.optInt("failures")<=6){start(null,true,false);return;}
                    }else if(permitted()&&store.meta.optLong("reportAt")>0&&store.meta.optLong("reportAt")<=now){
                        JSONObject queue=store.queue();
                        Feedback fb=new Feedback(queue,store.current,now);JSONObject packet=fb.packet();
                        store.write("feedback",queue.toString());
                        if(packet!=null){
                            start(store.meta.optLong("window",-1)==fb.window?packet:null,true,false);return;
                        }
                        store.meta.remove("reportAt");store.saveStatus();
                    }
                }
                finishJob();plan();
            }catch(Exception invalid){finishJob();}
        });
    }
    private void finishJob(){Runnable done=job;job=null;if(done!=null)done.run();}
    void interruptJob(){HttpsURLConnection c=sending;if(background&&c!=null)serial.execute(c::disconnect);}
    private void start(JSONObject packet,boolean fromJob,boolean rebuild)throws Exception{
        boolean full=rebuild||store.current==null||store.damaged||store.current.chain.length()>=MAX_CHAIN&&packet==null;
        long version=full?0:store.version();
        JSONObject body=packet==null?new JSONObject().put("version",version):packet;
        int epoch=generation;
        busy=true;reporting=packet!=null;background=fromJob;show();
        network.execute(()->{
            Response result=new Response();
            try{
                if(!online())result.error="offline";
                else if(packet!=null&&(!permitted()||generation!=epoch))result.error="cancelled";
                else post(body,result,epoch);
            }catch(SocketTimeoutException timeout){result.error="timeout";}
            catch(Exception e){result.error="server";}
            finally{sending=null;}
            serial.execute(()->complete(result,packet,epoch,full,fromJob));
        });
    }
    static long retryAfter(String value,long now){
        if(value==null)return 0;
        try{
            if(value.matches("[0-9]{1,10}"))return now+Long.parseLong(value)*1000;
            return Math.max(0,ZonedDateTime.parse(value,DateTimeFormatter.RFC_1123_DATE_TIME).toInstant().toEpochMilli());
        }catch(Exception ignored){return 0;}
    }
    private static final class Response{
        int code;long version=-1,window=-1,retry;String receipt="",error="",body="";
    }
    private static long number(String s){try{return Long.parseLong(s);}catch(Exception e){return -1;}}
    private void post(JSONObject body,Response out,int epoch)throws Exception{
        byte[] bytes=body.toString().getBytes(StandardCharsets.UTF_8);require(bytes.length<=4096);
        HttpsURLConnection c=(HttpsURLConnection)new URL(SYNC).openConnection();
        sending=c;
        try{
            c.setInstanceFollowRedirects(false);c.setUseCaches(false);
            c.setConnectTimeout(5000);c.setReadTimeout(8000);
            c.setRequestMethod("POST");c.setDoOutput(true);c.setFixedLengthStreamingMode(bytes.length);
            c.setRequestProperty("Content-Type","application/json");
            c.setRequestProperty("Accept-Encoding","gzip");c.setRequestProperty("Cookie","");
            try(OutputStream stream=c.getOutputStream()){
                if(reporting&&(!permitted()||generation!=epoch)){out.error="cancelled";return;}
                stream.write(bytes);
            }
            out.code=c.getResponseCode();out.version=number(c.getHeaderField("X-Knowledge-Version"));
            out.window=number(c.getHeaderField("X-Feedback-Window"));out.receipt=c.getHeaderField("X-Report-Status");
            out.retry=retryAfter(c.getHeaderField("Retry-After"),System.currentTimeMillis());
            if(out.code!=200)return;
            if(c.getContentLengthLong()>MAX_BODY){out.error="invalid";return;}
            try(InputStream in="gzip".equalsIgnoreCase(c.getContentEncoding())?new GZIPInputStream(c.getInputStream()):c.getInputStream()){
                ByteArrayOutputStream data=new ByteArrayOutputStream();byte[] buf=new byte[4096];int n;
                long end=android.os.SystemClock.elapsedRealtime()+12000;
                while((n=in.read(buf))!=-1){
                    if(data.size()+n>MAX_BODY||android.os.SystemClock.elapsedRealtime()>end){out.error="invalid";return;}
                    data.write(buf,0,n);
                }
                out.body=utf8(data.toByteArray());
            }
        }finally{c.disconnect();}
    }
    private void complete(Response res,JSONObject packet,int epoch,boolean full,boolean fromJob){
        boolean again=false;
        try{
            long now=System.currentTimeMillis();
            JSONObject m=store.meta;
            boolean mayReport=permitted()&&epoch==generation;
            boolean reply=res.code==200||res.code==204;
            // Receipt and knowledge validity are independent.
            if(mayReport&&reply&&packet!=null){
                JSONObject q=store.queue();
                Feedback f=new Feedback(q,store.current,now);
                f.acknowledge(packet,res.receipt==null?"":res.receipt,res.window,res.version);
                store.write("feedback",q.toString());
            }
            if(res.window>=0&&reply)m.put("window",res.window);
            if(res.code==429||res.code==503)m.put("retryAfter",Math.max(res.retry,res.code==429?now+60000:0));
            String error=res.error;
            if(error.isEmpty()){
                switch(res.code){
                    case 200:
                        KnowledgePack next=null;
                        try{
                            next=apply(store.current,parse(res.body),store.floor(),full);
                            require(res.version==next.version&&res.window>=0);
                        }catch(MissingBase wrong){
                            if(!full){start(null,fromJob,true);again=true;return;}
                            error="invalid";
                        }catch(Exception invalid){error="invalid";}
                        if(error.isEmpty())store.install(next,now);
                        break;
                    case 204:
                        if(full||store.current==null||res.version!=store.version()||res.window<0)error="invalid";
                        else m.put("error","").put("last",now).put("restored",false).put("failures",0).put("next",0);
                        break;
                    case 400:case 405:case 415:error="request";break;
                    case 409:error="ahead";break;
                    case 429:error="rate";break;
                    default:error="server";
                }
            }
            m=store.meta;
            if(!error.isEmpty()&&!error.equals("cancelled")){
                m.put("error",error);
                if(store.current==null||store.damaged){
                    int failures=1+m.optInt("failures");
                    m.put("failures",failures).put("next",failures<=6&&!error.equals("request")&&!error.equals("ahead")?later(now,failures):0);
                }
            }
            if(mayReport&&store.current!=null&&!store.damaged){
                JSONObject queue=store.queue();
                if(packet==null&&error.isEmpty()&&store.current.data.getBoolean("acceptReports"))queue.remove("paused");
                Feedback fb=new Feedback(queue,store.current,now);
                boolean ready=fb.packet()!=null;
                store.write("feedback",queue.toString());
                boolean retry=!error.isEmpty()||packet!=null&&!Arrays.asList("received","duplicate","paused","refresh").contains(res.receipt);
                int fails=retry?m.optInt("reportFailures")+1:0;
                long delay="limited".equals(res.receipt)?Feedback.DAY:Feedback.GAP;
                boolean blocked=error.equals("request")||error.equals("ahead");
                m.put("reportFailures",fails).put("reportAt",ready&&!blocked&&fails<=6?Math.max(now+delay,retry?later(now,fails):0):0);
            }
            store.saveStatus();
        }catch(Exception failure){
            try{store.meta.put("error","storage");}catch(Exception ignored){}
        }finally{
            if(!again){
                busy=false;reporting=false;background=false;finishJob();
                try{show();plan();}catch(Exception ignored){}
            }
        }
    }
}
