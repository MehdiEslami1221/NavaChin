package ir.mehdieslami.navachin;

import android.app.*;
import android.content.*;
import android.net.Uri;
import android.os.*;
import android.widget.*;
import java.io.*;
import java.net.*;
import java.util.concurrent.Executor;
import org.json.JSONObject;
import static ir.mehdieslami.navachin.KnowledgePack.*;

final class AppUpdate {
    private static final String PKG="ir.mehdieslami.navachin";
    private final Activity host;
    private final SharedPreferences prefs;
    private final Executor worker;
    private final Runnable ready;
    private final Handler ui=new Handler(Looper.getMainLooper());
    private final long build;
    private Dialog dialog;
    private boolean foreground,checking,initial=true,closed;
    private Policy active;
    private final SharedPreferences.OnSharedPreferenceChangeListener changed=(sp,key)->{
        if("body".equals(key)&&!closed)readCache(false);
    };
    private final Runnable tick=this::refresh;

    AppUpdate(Activity a,Executor executor,Runnable show){
        host=a;worker=executor;ready=show;
        prefs=a.getSharedPreferences("androidUpdates1",0);
        long version=0;
        try{version=a.getPackageManager().getPackageInfo(a.getPackageName(),0).getLongVersionCode();}
        catch(Exception ignored){}
        build=version;
        if(PKG.equals(a.getPackageName()))prefs.registerOnSharedPreferenceChangeListener(changed);
    }
    static long now(){return System.currentTimeMillis()/1000;}
    static final class Policy {
        final long rev,start,end;
        long latest,minimum,hours;
        String title,notes,name;
        Policy(String body)throws Exception{
            JSONObject e=new JSONObject(body);
            byte[] data=VerifyPack.verify(e.getString("kid"),e.getString("algorithm"),
                e.getString("payload"),e.getString("signature"));
            JSONObject m=new JSONObject(utf8(data));
            require("navachin.android.update".equals(m.get("type"))&&PKG.equals(m.get("packageName"))
                &&number(m,"schema",1,1)==1);
            rev=number(m,"revision",0,9007199254740991L);
            start=number(m,"issued",1,now()+300);
            end=number(m,"expires",start+1,start+86400);
            require(end>now());
            if(m.get("policy")==JSONObject.NULL)return;
            JSONObject p=m.getJSONObject("policy");
            latest=number(p,"latest",1,2100000000);
            minimum=number(p,"minimum",0,latest);
            hours=number(p,"remindHours",1,720);
            name=string(p.get("name"));
            title=string(p.get("title"));
            notes=string(p.get("notes"));
            require(name.matches("[0-9]{1,4}\\.[0-9]{1,4}\\.[0-9]{1,4}")&&title.length()<=96
                &&notes.length()<=2000&&!title.trim().isEmpty()&&!notes.trim().isEmpty());
        }
        static long number(JSONObject o,String k,long min,long max)throws Exception{
            Object v=o.get(k);
            require(v instanceof Integer||v instanceof Long);
            long n=((Number)v).longValue();require(n>=min&&n<=max);return n;
        }
    }
    private static String fetch()throws Exception{
        HttpURLConnection c=(HttpURLConnection)new URL("https://navachin.mehdieslami.ir/v1/android/update").openConnection();
        c.setInstanceFollowRedirects(false);c.setConnectTimeout(2500);c.setReadTimeout(2500);c.setUseCaches(false);
        try{
            if(c.getResponseCode()!=200)throw new IOException();
            try(InputStream in=c.getInputStream()){
                ByteArrayOutputStream out=new ByteArrayOutputStream();
                byte[] b=new byte[4096];
                for(int n;(n=in.read(b))!=-1;){require(out.size()+n<=32768);out.write(b,0,n);}
                return utf8(out.toByteArray());
            }
        }finally{c.disconnect();}
    }
    // Called on the network worker, also when a scheduled sync has no Activity.
    static void receive(android.content.Context app,String body){
        if(body==null||body.length()>16384||!PKG.equals(app.getPackageName()))return;
        try{
            Policy p=new Policy(body);
            SharedPreferences sp=app.getSharedPreferences("androidUpdates1",0);
            synchronized(AppUpdate.class){
                long rev=sp.getLong("revision",0);
                if(p.rev<rev||p.rev==rev&&p.start<sp.getLong("issued",0))return;
                sp.edit().putString("body",body).putLong("revision",p.rev).putLong("issued",p.start).apply();
            }
        }catch(Exception ignored){ /* Retain the last verified policy. */ }
    }
    void resume(){
        foreground=true;
        if(!PKG.equals(host.getPackageName())||build<=0){release();return;}
        if(initial)ui.postDelayed(this::release,3000);
        readCache(true);
    }
    private void readCache(boolean resumed){
        String body=prefs.getString("body","");
        if(body.isEmpty()){release();return;}
        worker.execute(()->{
            Policy parsed=null;
            try{parsed=new Policy(body);}catch(Exception ignored){}
            Policy p=parsed;
            ui.post(()->{
                if(closed||!body.equals(prefs.getString("body","")))return;
                if(active!=null&&(p==null||p.rev!=active.rev))dismiss();
                active=p;
                render();
                release();
                if(resumed)refresh();
            });
        });
    }
    static boolean needsCheck(long build,long minimum,long end,long time){
        return build>0&&build<minimum&&end>time;
    }
    private void refresh(){
        if(closed||!foreground)return;
        render();
        Policy p=active;
        if(checking||p==null||!needsCheck(build,p.minimum,p.end,now()))return;
        checking=true;
        worker.execute(()->{
            try{
                if(p.rev==prefs.getLong("revision",0)&&p.end>now())
                    receive(host.getApplicationContext(),fetch());
            }catch(Exception ignored){}
            finally{ui.post(()->{checking=false;render();});}
        });
    }
    boolean waiting(){return initial;}
    private void release(){if(initial&&!closed){initial=false;ready.run();}}
    void pause(){foreground=false;ui.removeCallbacks(tick);}
    void close(){closed=true;prefs.unregisterOnSharedPreferenceChangeListener(changed);ui.removeCallbacksAndMessages(null);dismiss();}
    private void dismiss(){if(dialog!=null){dialog.dismiss();dialog=null;}}
    private boolean english;
    void language(boolean en){
        if(english!=en){english=en;dismiss();render();}
    }
    private void render(){
        if(!foreground||closed||host.isFinishing()||host.isDestroyed())return;
        ui.removeCallbacks(tick);
        Policy p=active;
        long time=now();
        boolean valid=p!=null&&p.end>time&&p.latest>build;
        boolean hard=valid&&build<p.minimum;
        if(!valid){dismiss();return;}
        long delay=hard?60:p.end-time;
        delay=Math.min(delay,p.end-time);
        long until=prefs.getLong("laterBuild",0)==p.latest?prefs.getLong("laterUntil",0):0;
        if(!hard&&until>time)delay=Math.min(delay,until-time);
        ui.postDelayed(tick,delay*1000);
        if(!hard&&(initial||time<until)){dismiss();return;}
        if(dialog!=null)return;
        boolean en=english;
        dialog=new UpdateScreen(host,en,hard,p.name,p.title,p.notes,()->market(en));
        if(!hard)dialog.setOnCancelListener(d->later(p));
        dialog.show();
    }
    private void later(Policy p){
        prefs.edit().putLong("laterBuild",p.latest).putLong("laterUntil",now()+3600*p.hours).apply();
        dialog=null;render();
    }
    private void market(boolean en){
        try{host.startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse("bazaar://details?id="+PKG)).setPackage("com.farsitel.bazaar"));}
        catch(RuntimeException unavailable){
            try{host.startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse("https://cafebazaar.ir/app/"+PKG)));}
            catch(RuntimeException ignored){Toast.makeText(host,en?"Cannot open Bazaar":"باز کردن بازار ممکن نیست",Toast.LENGTH_SHORT).show();}
        }
    }
}
