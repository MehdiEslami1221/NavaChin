package ir.mehdieslami.navachin;

import android.app.*;
import android.content.*;
import android.graphics.Typeface;
import android.net.Uri;
import android.os.*;
import android.view.*;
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
    private AlertDialog dialog;
    private boolean foreground,checking,initial=true,closed;
    private Policy active;
    private long revision,issued;
    private final Runnable tick=this::refresh;

    AppUpdate(Activity a,Executor executor,Runnable show){
        host=a;worker=executor;ready=show;
        prefs=a.getSharedPreferences("androidUpdates1",0);
        long version=0;
        try{version=a.getPackageManager().getPackageInfo(a.getPackageName(),0).getLongVersionCode();}
        catch(Exception ignored){}
        build=version;
        revision=prefs.getLong("revision",0);
        issued=prefs.getLong("issued",0);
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
    void resume(){
        foreground=true;
        if(!PKG.equals(host.getPackageName())||build<=0){release();return;}
        if(initial){
            ui.postDelayed(this::release,3000);
            worker.execute(()->{
                try{Policy p=new Policy(prefs.getString("body",""));
                    ui.post(()->accept(p,null));}catch(Exception ignored){}
            });
        }
        refresh();
    }
    private void refresh(){
        if(closed||!foreground)return;
        render();
        if(checking)return;
        checking=true;
        worker.execute(()->{
            try{
                String body=fetch();Policy p=new Policy(body);
                ui.post(()->accept(p,body));
            }catch(Exception ignored){}
            finally{ui.post(()->{checking=false;if(!closed){release();render();}});}
        });
    }
    private void accept(Policy p,String body){
        if(closed||p.rev<revision||p.rev==revision&&p.start<issued||p.end<=now())return;
        if(active!=null&&p.rev!=active.rev)dismiss();
        active=p;revision=p.rev;issued=p.start;
        if(body!=null)prefs.edit().putString("body",body).putLong("revision",revision).putLong("issued",issued).apply();
        render();
    }
    boolean waiting(){return initial;}
    private void release(){if(initial&&!closed){initial=false;ready.run();}}
    void pause(){foreground=false;ui.removeCallbacks(tick);}
    void close(){closed=true;ui.removeCallbacksAndMessages(null);dismiss();}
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
        long delay=hard?60:900;
        if(valid)delay=Math.min(delay,p.end-time);
        long until=prefs.getLong("laterBuild",0)==(valid?p.latest:-1)?prefs.getLong("laterUntil",0):0;
        if(valid&&!hard&&until>time)delay=Math.min(delay,until-time);
        ui.postDelayed(tick,delay*1000);
        if(!valid||!hard&&(initial||time<until)){dismiss();return;}
        if(dialog!=null)return;
        boolean en=english;
        AlertDialog.Builder b=new AlertDialog.Builder(host)
            .setTitle(p.title).setMessage((hard?(en?"Required update":"به‌روزرسانی الزامی"):(en?"New version":"نسخهٔ جدید"))
                +"  "+p.name+"\n\n"+p.notes)
            .setCancelable(!hard).setPositiveButton(en?"Update in Bazaar":"به‌روزرسانی از بازار",null);
        if(!hard)b.setNegativeButton(en?"Later":"بعداً",(d,i)->later(p)).setOnCancelListener(d->later(p));
        dialog=b.create();dialog.setCanceledOnTouchOutside(!hard);dialog.show();
        dialog.getButton(-1).setOnClickListener(v->market(en));
        View root=dialog.getWindow().getDecorView();
        root.setLayoutDirection(en?View.LAYOUT_DIRECTION_LTR:View.LAYOUT_DIRECTION_RTL);
        try{font(root,Typeface.createFromAsset(host.getAssets(),"IRANSansX-Regular.ttf"));}
        catch(RuntimeException ignored){}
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
    private static void font(View v,Typeface face){
        if(v instanceof TextView)((TextView)v).setTypeface(face);
        if(v instanceof ViewGroup){ViewGroup group=(ViewGroup)v;
            for(int i=0;i<group.getChildCount();i++)font(group.getChildAt(i),face);}
    }
}
