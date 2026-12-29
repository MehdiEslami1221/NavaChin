package ir.mehdieslami.navachin;

import android.app.*;
import android.content.*;
import android.net.*;
import android.os.*;
import android.provider.MediaStore;
import org.json.*;
import java.util.*;
import java.io.*;
import java.net.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicBoolean;

/** Single writer for queue transitions. Worker threads only update transfer counters. */
public final class Transfers extends Service {
    private static final String CHANNEL="music_v1";
    private static final int NOTICE=107;
    private static final List<Job> jobs=new ArrayList<>();
    private static SharedPreferences prefs;
    private static long revision=1,structure=1;
    private static volatile int parallel;
    private static volatile Transfers active;
    private static volatile String lastSummary="{}";
    private static final DownloadPolicy.Sources history=new DownloadPolicy.Sources();
    private final DownloadPolicy.Slots slots=new DownloadPolicy.Slots();
    private final TransferMeter meter=new TransferMeter();
    private volatile int target=3;
    private static TransferUsage usage;
    private SharedPreferences limits;
    private Network lastNetwork;
    private final AtomicBoolean errorSample=new AtomicBoolean();
    private static boolean english;
    private final ExecutorService pool=Executors.newFixedThreadPool(DownloadPolicy.MAX);
    private final Handler ui=new Handler(Looper.getMainLooper());

    private int completed,failed;
    private PowerManager.WakeLock wake;
    private boolean closed;
    static String stats(boolean showSources){
        Transfers service=active;
        return service==null?lastSummary:service.meter.snapshot(showSources,service.target);
    }
    static void forgetSources(){history.clear();lastSummary="{}";}
    static synchronized void setParallel(Context c,int mode){
        load(c);
        int next=DownloadPolicy.mode(mode);
        if(next==parallel)return;
        parallel=next;
        prefs.edit().putInt("parallel",parallel).apply();
        Transfers service=active;
        if(service!=null)service.ui.post(()->{service.slots.reset();service.refill();});
    }
    private static String host(String url){
        String value=Uri.parse(url).getHost();
        return value==null?"":value.toLowerCase(Locale.ROOT);
    }
    static void pauseForExit(Context c){
        load(c);
        Transfers service=active;
        if(service!=null)service.control("pause",null);
        else synchronized(Transfers.class){
            for(Job j:jobs)if(j.state().equals("waiting"))j.set("state","paused");
            persist();
        }
    }
    private static final class Job {
        final JSONObject data;
        volatile long bytes,total,speed;
        long changed=revision;
        String serialized;
        // Keep ownership of the worker until its streams close. Persist and
        // display the requested pause immediately, even during a blocking read.
        boolean pausing(){return "pause".equals(command)&&"running".equals(state());}
        String displayed(String key){
            if("downloadHost".equals(key)){
                // The selected mirror may differ from the original result. Expose only its host.
                if(!"done".equals(state())&&!"running".equals(state()))return "";
                String host=Uri.parse(get("url")).getHost();
                return host==null?"":host;
            }
            return "state".equals(key)&&pausing()?"paused":get(key);
        }
        String stored(){
            if(pausing())try{return new JSONObject(data.toString()).put("state","paused").toString();}
            catch(JSONException ignored){}
            if(serialized==null)serialized=data.toString();
            return serialized;
        }
        volatile String command="";
        volatile boolean committing;
        Job(JSONObject o){data=o;total=o.optLong("size",-1);}
        String get(String k){return data.optString(k);}
        String state(){return get("state");}
        void set(String k,Object v){try{data.put(k,v);serialized=null;changed=++revision;}catch(Exception ignored){}}
        File file(Context c){return new File(c.getFilesDir(),get("id")+".part");}
    }
    private static synchronized void load(Context c){
        if(prefs!=null)return;
        prefs=c.getSharedPreferences("transfers",MODE_PRIVATE);
        english=prefs.getBoolean("en",false);
        parallel=DownloadPolicy.mode(prefs.getInt("parallel",0));
        usage=new TransferUsage(c.getSharedPreferences("limits6",0));
        try{
            JSONArray a=new JSONArray(prefs.getString("rows","[]"));
            for(int i=0;i<a.length();i++){
                Job j=new Job(a.getJSONObject(i));
                if(j.state().equals("running"))j.set("state","waiting");
                j.bytes=j.state().equals("done")?j.total:j.file(c).length();
                jobs.add(j);
            }
        }catch(JSONException ignored){}
    }
    private static synchronized void persist(){
        StringBuilder rows=new StringBuilder("[");
        for(Job j:jobs){
            if(rows.length()>1)rows.append(',');
            rows.append(j.stored());
        }
        prefs.edit().putString("rows",rows.append(']').toString()).putBoolean("en",english).putInt("parallel",parallel).apply();
    }
    static synchronized int enqueue(Context c,JSONObject batch)throws Exception{
        load(c);
        setParallel(c,batch.optInt("parallel",parallel));
        english=batch.optBoolean("en");
        HashSet<String> keys=new HashSet<>();
        for(Job j:jobs)keys.add(j.get("key"));
        int n=0;
        JSONArray items=batch.getJSONArray("items");
        for(int i=0;i<items.length();i++){
            JSONObject row=items.getJSONObject(i);
            if(!keys.add(row.getString("key")))continue;
            Job j=new Job(row);
            j.set("id",UUID.randomUUID().toString());
            j.set("state","waiting");
            jobs.add(j);n++;
        }
        if(n>0)structure=++revision;
        persist();
        return n;
    }
    // Work on a snapshot of exact IDs. Never put a large selection in an Intent.
    static int manage(Context context,String op,String json)throws Exception{
        if(!op.matches("pause|resume|retry|remove|front"))throw new IllegalArgumentException();
        JSONObject request=new JSONObject(json);
        HashSet<String> ids=new HashSet<>(),keep=new HashSet<>();
        JSONArray selected=request.getJSONArray("ids"),saved=request.getJSONArray("keep");
        for(int i=0;i<selected.length();i++)ids.add(selected.getString(i));
        for(int i=0;i<saved.length();i++)keep.add(saved.getString(i));
        if(ids.isEmpty())return 0;
        ArrayList<Job> deleted=new ArrayList<>(),first=new ArrayList<>();
        int count=0;
        synchronized(Transfers.class){
            load(context);
            SharedPreferences.Editor library=context.getSharedPreferences("pickedAudio",MODE_PRIVATE).edit();
            for(Job j:jobs){
                String id=j.get("id");
                if(!ids.contains(id)||j.committing)continue;
                String state=j.state();
                if(op.equals("remove")){
                    if("done".equals(state)&&keep.contains(id)&&!j.get("uri").isEmpty()){
                        String localId="file:"+UUID.nameUUIDFromBytes(j.get("uri").getBytes("UTF-8"));
                        JSONObject track=new JSONObject().put("id",localId).put("key",j.get("key"))
                            .put("title",j.get("title")).put("uri",j.get("uri"));
                        library.putString(localId,track.toString());
                    }
                    if(state.equals("running"))j.command="cancel";
                    deleted.add(j);
                }else if(op.equals("front")&&state.equals("waiting")){
                    first.add(j);
                }else if(op.equals("pause")&&state.equals("waiting")){
                    j.set("state","paused");
                }else if(op.equals("pause")&&state.equals("running")&&!j.command.equals("cancel")&&!j.pausing()){
                    j.command="pause";
                }else if(op.equals("resume")&&j.pausing()){
                    j.command="restart";
                }else if((op.equals("resume")&&state.equals("paused"))||(op.equals("retry")&&state.equals("failed"))){
                    j.set("state","waiting");j.set("error","");j.set("tries",0);
                }else continue;
                count++;
            }
            if(!deleted.isEmpty()||!first.isEmpty()){
                library.apply();
                HashSet<Job> moving=new HashSet<>(deleted);
                moving.addAll(first);
                jobs.removeAll(moving);
                jobs.addAll(0,first);
                structure=++revision;
            }
            if(count>0)persist();
        }
        // Only private partial files. MediaStore audio is never removed.
        for(Job j:deleted)j.file(context).delete();
        return count;
    }
    static synchronized String uri(Context c,String id){
        load(c);
        for(Job j:jobs)if(j.get("id").equals(id))return j.get("uri");
        return "";
    }
    // A structural edit invalidates row positions. Otherwise return only changed
    // jobs and live byte counters since this particular WebView last polled.
    static synchronized String changes(Context c,long since){
        load(c);
        boolean full=since<structure||since>revision;
        JSONArray result=new JSONArray();
        for(int i=0;i<jobs.size();i++){
            Job j=jobs.get(i);
            if(!full&&j.changed<=since&&!"running".equals(j.state()))continue;
            try{
                JSONObject o=new JSONObject().put("position",i);
                for(String k:COLUMNS)o.put(k,j.displayed(k));
                result.put(o.put("bytes",j.bytes).put("size",j.total).put("speed",j.pausing()?0:j.speed));
            }catch(JSONException ignored){}
        }
        if(!full&&result.length()==0&&since==revision)return "";
        return "["+revision+","+full+","+result.toString()+"]";
    }
    private static final String[] COLUMNS={"id","title","key","state","error","folder","quality","downloadHost"};
    static synchronized String list(Context c){
        load(c);
        JSONArray result=new JSONArray();
        for(Job j:jobs)try{
            JSONObject o=new JSONObject();
            for(String k:COLUMNS)o.put(k,j.displayed(k));
            o.put("bytes",j.bytes).put("size",j.total).put("speed",j.pausing()?0:j.speed);
            result.put(o);
        }catch(Exception ignored){}
        return result.toString();
    }
    static String format(InputStream in)throws IOException{
        byte[] b=new byte[16];
        new DataInputStream(in).readFully(b);
        String s=new String(b,"ISO-8859-1");
        if(s.startsWith("ID3")||((b[0]&255)==255 && (b[1]&224)==224))return "mp3";
        if(s.startsWith("fLaC"))return "flac";
        if(s.startsWith("OggS"))return "ogg";
        if(s.startsWith("RIFF")&&s.contains("WAVE"))return "wav";
        if(s.startsWith("ftyp",4))return "m4a";
        throw new IOException("format");
    }
    public IBinder onBind(Intent i){return null;}
    @Override public void onCreate(){
        super.onCreate();load(this);
        limits=getSharedPreferences("limits6",0);
        active=this;
        NotificationManager m=getSystemService(NotificationManager.class);
        m.createNotificationChannel(new NotificationChannel(CHANNEL,"NavaChin • Music",NotificationManager.IMPORTANCE_LOW));
        wake=getSystemService(PowerManager.class).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK,"NavaChin:music");
        wake.setReferenceCounted(false);
    }
    private String tr(String fa,String en){return english?en:fa;}
    private Notification notice(boolean end,long speed){
        int pending=0,active=0;boolean known=true;
        long total=0,got=0;
        String title="";
        synchronized(Transfers.class){
            for(Job j:jobs){
                if(j.state().equals("running")&&!j.pausing()){
                    if(j.total<=0)known=false;
                    if(active++==0)title=j.get("title");
                    total+=Math.max(0,j.total);got+=j.bytes;
                }else if(j.state().equals("waiting"))pending++;
            }
        }
        int percent=known&&total>0?(int)Math.min(100,got*100/total):-1;
        String rate=speed>=1048576?String.format(Locale.US,"%.1f MB/s",speed/1048576.0):(speed/1024)+" KB/s";
        String headline;
        if(end)headline=failed==0?tr("دانلود کامل شد","Download complete"):tr("گزارش دانلودها","Download report");
        else if(active>1)headline=tr("دانلود هم‌زمان ","Downloading ")+active+tr(" آهنگ"," tracks");
        else if(active==1)headline=title.isEmpty()?tr("در حال دانلود","Downloading"):title;
        else headline=!allowed()?tr("محدودیت زمان یا حجم","Time or quota limit"):needsPower()?tr("منتظر اتصال شارژر","Waiting for power"):tr("در انتظار اتصال","Waiting for network");
        String saved=completed+tr(" آهنگ ذخیره شد"," track"+(completed==1?"":"s")+" saved");
        String errors=failed+tr(" دانلود ناموفق"," failed");
        String progress=percent>=0?percent+"%":String.format(Locale.US,"%.1f MB",got/1048576.0);
        String queued=pending+tr(" در صف"," queued");
        String text=end?(failed==0?saved:completed==0?errors:saved+"  ·  "+errors):
            active==0?queued:progress+(speed>0?"  ·  "+rate:"")+(pending>0?"  ·  "+queued:"");
        int flags=PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT;
        PendingIntent open=PendingIntent.getActivity(this,0,new Intent(this,MainActivity.class).setAction("queue"),flags);
        Notification.Builder b=new Notification.Builder(this,CHANNEL).setSmallIcon(R.drawable.download15)
            .setCategory(Notification.CATEGORY_PROGRESS).setContentTitle(Exit.digits(headline,english))
            .setContentText(Exit.digits(text,english)).setColor(0xFF8064E8).setOnlyAlertOnce(true).setOngoing(!end)
            .setVisibility(Notification.VISIBILITY_PRIVATE).setContentIntent(open).setAutoCancel(end);
        if(end){
            b.setCategory(Notification.CATEGORY_STATUS);
            if(completed>0&&failed>0)b.setStyle(new Notification.InboxStyle()
                .addLine(Exit.digits(saved,english)).addLine(Exit.digits(errors,english)));
        }else{
            // Use the system progress template in both collapsed and expanded states.
            if(Build.VERSION.SDK_INT>=31)b.setForegroundServiceBehavior(Notification.FOREGROUND_SERVICE_IMMEDIATE);
            b.setShowWhen(false).setProgress(100,Math.max(0,percent),percent<0);
            PendingIntent pause=PendingIntent.getForegroundService(this,1,new Intent(this,Transfers.class).setAction("pause"),flags);
            b.addAction(new Notification.Action.Builder(android.graphics.drawable.Icon.createWithResource(this,R.drawable.notice_pause),
                tr("توقف همه","Pause all"),pause).build());
        }
        return b.build();
    }
    public int onStartCommand(Intent intent,int flags,int startId){
        getSystemService(NotificationManager.class).cancel(NOTICE+1);
        startForeground(NOTICE,notice(false,0));
        if(intent!=null && intent.getAction()!=null)control(intent.getAction(),intent.getStringExtra("id"));
        ui.removeCallbacks(tick);
        tick.run();
        return START_STICKY;
    }
    private void control(String op,String id){
        synchronized(Transfers.class){
            if(op.equals("clear")){
                if(jobs.removeIf(j->j.state().equals("done")))structure=++revision;
                persist();return;
            }
            for(Job j:new ArrayList<>(jobs)){
                if(id!=null&&!id.isEmpty()&&!j.get("id").equals(id))continue;
                String s=j.state();

                if(s.equals("done")||j.committing)continue;
                if(op.equals("resume")&&j.pausing())j.command="restart";
                if(op.equals("first")&&s.equals("waiting")){jobs.remove(j);structure=++revision;jobs.add(0,j);}
                if(op.equals("pause")||op.equals("cancel")){
                    if(s.equals("running")){
                        if(!"cancel".equals(j.command))j.command=op;
                    }
                    else if(op.equals("cancel")){jobs.remove(j);structure=++revision;j.file(this).delete();}
                    else if(s.equals("waiting"))j.set("state","paused");
                }
                if((op.equals("resume")&&s.equals("paused"))||(op.equals("retry")&&s.equals("failed"))){
                    j.set("state","waiting");j.set("error","");j.set("tries",0);
                }
            }
            persist();
        }
    }
    private boolean allowed(){
        SharedPreferences l=getSharedPreferences("limits6",0);
        int start=l.getInt("start",0),end=l.getInt("end",0),hour=Calendar.getInstance().get(Calendar.HOUR_OF_DAY);
        if(start!=end&&!(start<end?hour>=start&&hour<end:hour>=start||hour<end))return false;
        return usage.allowed();
    }
    private boolean needsPower(){
        return getSharedPreferences("limits6",0).getBoolean("charging",false)
            && !getSystemService(BatteryManager.class).isCharging();
    }
    private boolean online(boolean wifi){
        if(needsPower()||!allowed())return false;
        ConnectivityManager m=getSystemService(ConnectivityManager.class);
        NetworkCapabilities n=m.getNetworkCapabilities(m.getActiveNetwork());
        return n!=null && (!getSharedPreferences("limits6",0).getBoolean("roaming",false)||!n.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR)||n.hasCapability(NetworkCapabilities.NET_CAPABILITY_NOT_ROAMING)) && n.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
            && (!wifi||n.hasTransport(NetworkCapabilities.TRANSPORT_WIFI));
    }
    // Called on the service looper. Completing one job must not reset the sampling clock.
    private void refill(){
        if(closed)return;
        boolean internet=online(false),wifi=internet&&online(true);
        synchronized(Transfers.class){
            int running=0;
            for(Job j:jobs)if("running".equals(j.state()))running++;
            target=slots.target(parallel);
            for(Job j:jobs){
                if(!internet||running>=target)break;
                if(!"waiting".equals(j.state())||j.data.optBoolean("wifi")&&!wifi)continue;
                chooseSource(j);
                running++;j.command="";j.set("state","running");pool.execute(()->work(j));
            }
        }
    }
    private void chooseSource(Job j){
        // Only use same-quality mirrors supplied with this exact job. Never switch partial content.
        JSONArray list=j.data.optJSONArray("mirrors");
        if(list==null||list.length()==0||j.file(this).length()>0||limits.getBoolean("private",false))return;
        String primary=j.get("url"),best=primary;
        int choice=-1;
        long now=SystemClock.elapsedRealtime();
        for(int i=0;i<list.length();i++){
            String url=list.optString(i);
            if(url.startsWith("https://")&&history.prefer(host(url),host(best),now)){choice=i;best=url;}
        }
        if(choice<0)return;
        try{
            list.put(choice,primary);j.set("url",best);j.set("tag","");j.set("size",-1);j.total=-1;j.bytes=0;
            persist();
        }catch(JSONException ignored){}
    }
    private final Runnable tick=new Runnable(){
        public void run(){
            if(closed)return;
            Network network=getSystemService(ConnectivityManager.class).getActiveNetwork();
            if(!Objects.equals(lastNetwork,network)){
                if(lastNetwork!=null)history.clear();
                slots.reset();lastNetwork=network;
            }
            int running=0,waiting=0;
            synchronized(Transfers.class){
                for(Job j:jobs){
                    if(j.state().equals("running"))running++;
                    if(j.state().equals("waiting"))waiting++;
                }
            }
            usage.flushIfDue();
            if(errorSample.getAndSet(false)&&parallel==0)slots.error();
            long speed=meter.sample(SystemClock.elapsedRealtime(),running>0,parallel==0?slots:null,running,waiting>0);
            if(running+waiting==0){
                usage.flush();
                stopForeground(STOP_FOREGROUND_REMOVE);
                if(completed+failed>0)try{getSystemService(NotificationManager.class).notify(NOTICE+1,notice(true,0));}catch(Exception ignored){}
                stopSelf();return;
            }
            refill();
            if(waiting>0){
                running=0;
                synchronized(Transfers.class){for(Job j:jobs)if(j.state().equals("running"))running++;}
            }
            if(running>0&&!wake.isHeld())wake.acquire(30*60*1000L);
            if(running==0&&wake.isHeld())wake.release();
            getSystemService(NotificationManager.class).notify(NOTICE,notice(false,speed));
            ui.postDelayed(this,running==0?4000:500);
        }
    };
    private void work(Job j){
        String error="";
        try{
            for(int i=0;i<3;i++){
                try{transfer(j);break;}
                catch(IOException ex){
                    if(!j.committing&&j.command.isEmpty()&&online(j.data.optBoolean("wifi"))
                        && !String.valueOf(ex.getMessage()).matches("space|storage|quota|unknown_size")){
                        errorSample.set(true);
                        if(!limits.getBoolean("private",false))history.record(host(j.get("url")),0,0,SystemClock.elapsedRealtime(),false);
                    }
                    if(j.committing||!j.command.isEmpty()||!online(j.data.optBoolean("wifi"))||i==2||"space".equals(ex.getMessage()))throw ex;
                    String cause=String.valueOf(ex.getMessage());
                    if(cause.matches("HTTP (403|404|410|502|503)|format|incomplete")&&j.data.optJSONArray("mirrors")!=null&&j.data.optJSONArray("mirrors").length()>0){
                        synchronized(Transfers.class){
                            if(!j.command.isEmpty())throw ex;
                            JSONArray mirrors=j.data.getJSONArray("mirrors");
                            String url=mirrors.getString(0);
                            if(!url.startsWith("https://"))throw ex;
                            File old=j.file(this);
                            if(old.exists()&&!old.delete())throw new IOException("storage");
                            mirrors.remove(0);j.set("tag","");j.set("url",url);j.set("size",-1);j.bytes=0;j.total=-1;persist();
                        }
                    }else if("format".equals(cause))throw ex;
                    Thread.sleep(800L*(i+1));
                }
            }
        }catch(Exception e){
            String m=e.getMessage();
            error=m!=null&&m.matches("HTTP [0-9]+|storage|format|no_audio|space|unknown_size|incomplete")?m:
                j.committing||e instanceof SecurityException?"storage":"network";
            for(Throwable t=e;t!=null;t=t.getCause()){
                if(String.valueOf(t.getMessage()).contains("ENOSPC"))error="space";
            }
        }
        usage.flush();
        final String result=error;
        ui.post(()->{
            synchronized(Transfers.class){
                j.speed=0;j.committing=false;
                if(!j.get("uri").isEmpty()){j.set("state","done");completed++;}
                else if(j.command.equals("cancel")){jobs.remove(j);structure=++revision;j.file(this).delete();}
                else if(j.command.equals("restart"))j.set("state","waiting");
                else if(j.command.equals("pause"))j.set("state","paused");
                else if(!online(j.data.optBoolean("wifi")))j.set("state","waiting");
                else{j.set("state","failed");j.set("error",result);failed++;}
                persist();
            }
            refill();
        });
    }
    private void transfer(Job j)throws Exception{
        File part=j.file(this);
        if(!j.command.isEmpty())throw new IOException();
        long offset=part.length();
        String tag=j.get("tag");
        if(tag.isEmpty())offset=0;
        String source=host(j.get("url"));
        long start=SystemClock.elapsedRealtime();
        HttpURLConnection c;
        try{c=MainActivity.connect(j.get("url"),offset);}
        catch(IOException e){if(j.command.isEmpty()&&"HTTP 416".equals(e.getMessage()))part.delete();throw e;}
        meter.open(source);
        try{
            if(!j.command.isEmpty())throw new IOException();
            String validator=c.getHeaderField("ETag");
            if(validator==null)validator=c.getHeaderField("Last-Modified");
            if(validator==null)validator="";
            if(c.getResponseCode()!=206)offset=0;
            else if(!String.valueOf(c.getHeaderField("Content-Range")).startsWith("bytes "+offset+"-")||
                    (offset>0&&!tag.equals(validator))){part.delete();throw new IOException();}
            if(offset==0 && part.exists() && !part.delete())throw new IOException("storage");
            synchronized(Transfers.class){
                if(!validator.equals(j.get("tag"))){
                    j.set("tag",validator);
                    persist(); // keep the validator with its exact URL across process restarts
                }
            }
            long len=c.getContentLengthLong();
            j.total=len<0?-1:len+offset;
            // statvfs on a not-yet-created .part file can return zero.
            // Account for remaining bytes and the MediaStore copy separately.
            long available=new StatFs(getFilesDir().getAbsolutePath()).getAvailableBytes();
            if(j.total>0 && (j.total>available || j.total-offset>available-j.total))
                throw new IOException("space");
            j.bytes=offset;
            try(BufferedInputStream in=new BufferedInputStream(usage.wrap(c.getInputStream()),65536)){
                if(offset==0){in.mark(32);format(in);in.reset();}
                try(OutputStream out=new BufferedOutputStream(new FileOutputStream(part,offset>0),131072)){
                    byte[] buf=new byte[65536];
                    long last=SystemClock.elapsedRealtime(),base=offset;
                    for(int n;(n=in.read(buf))!=-1;){
                        if(!j.command.isEmpty()||Thread.currentThread().isInterrupted())throw new IOException();
                        if(j.total<0 && j.bytes+n>4294967296L)throw new IOException("unknown_size");
                        out.write(buf,0,n);j.bytes+=n;meter.add(source,n);
                        int rate=limits.getInt("rate",0);
                        if(rate>0){
                            long delay=(j.bytes-base)*1000L/(rate*1024L)-(SystemClock.elapsedRealtime()-last);
                            if(delay>0)SystemClock.sleep(Math.min(delay,700));
                        }
                        long now=SystemClock.elapsedRealtime();
                        if(j.total>0&&j.bytes==j.total&&limits.getInt("quota",0)>0)break;
                        if(now-last>600){
                            j.speed=(j.bytes-base)*1000/(now-last);base=j.bytes;last=now;
                            if(!online(j.data.optBoolean("wifi")))throw new IOException();
                        }
                    }
                }
            }
            if(j.total>0&&part.length()!=j.total)throw new IOException("incomplete");
            long end=SystemClock.elapsedRealtime();
            if(!limits.getBoolean("private",false)&&limits.getInt("rate",0)==0)
                history.record(source,j.bytes-offset,end-start,end,true);
        }finally{meter.close(source);c.disconnect();j.speed=0;}
        synchronized(Transfers.class){
            if(!j.command.isEmpty())throw new IOException();
            j.committing=true;
        }
        try(FileInputStream in=new FileInputStream(part)){
            String ext=format(in);in.getChannel().position(0);
            boolean video=Uri.parse(j.get("url")).getPath().toLowerCase(Locale.ROOT).endsWith(".mp4");
            if(video&&!"m4a".equals(ext))throw new IOException("format");
            long exported=part.length();
            ContentValues row=new ContentValues();
            row.put(MediaStore.Audio.Media.DISPLAY_NAME,MainActivity.clean(j.get("title"))+"."+ext);
            row.put(MediaStore.Audio.Media.MIME_TYPE,ext.equals("mp3")?"audio/mpeg":ext.equals("m4a")?"audio/mp4":"audio/"+ext);
            row.put(MediaStore.Audio.Media.RELATIVE_PATH,"Music/NavaChin/"+MainActivity.clean(j.get("folder")));
            row.put(MediaStore.Audio.Media.IS_PENDING,1);
            ContentResolver cr=getContentResolver();
            Uri uri=cr.insert(MediaStore.Audio.Media.EXTERNAL_CONTENT_URI,row);
            if(uri==null)throw new IOException("storage");
            try{
                if(video){
                    try(ParcelFileDescriptor fd=cr.openFileDescriptor(uri,"rw")){
                        if(fd==null)throw new IOException("storage");
                        exported=AudioExport.write(part,fd);
                        if(exported<=0)throw new IOException("incomplete");
                    }
                }else try(OutputStream out=cr.openOutputStream(uri)){
                    byte[] buf=new byte[131072];
                    for(int n;(n=in.read(buf))!=-1;)out.write(buf,0,n);
                }
                row.clear();row.put(MediaStore.Audio.Media.IS_PENDING,0);
                if(cr.update(uri,row,null,null)<1)throw new IOException("storage");
            }catch(Exception e){
                cr.delete(uri,null,null);
                if(video)part.delete();
                throw e;
            }
            synchronized(Transfers.class){
                j.total=exported;j.bytes=exported;j.set("size",j.total);j.set("uri",uri.toString());
            }
            part.delete();
        }
    }
    @Override public void onDestroy(){
        if(active==this){
            lastSummary=limits.getBoolean("private",false)?"{}":meter.summary();
            active=null;
        }
        usage.flush();closed=true;ui.removeCallbacks(tick);pool.shutdownNow();
        if(wake.isHeld())wake.release();
        super.onDestroy();
    }
}
