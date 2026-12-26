package ir.mehdieslami.navachin;

import android.app.PendingIntent;
import android.appwidget.*;
import android.content.*;
import android.graphics.*;
import android.widget.RemoteViews;
import org.json.*;
import java.util.UUID;

/** Small immutable intents, with no queue, track addresses or voice data in the launcher. */
public class Widgets extends AppWidgetProvider {
    public static final class Voice extends Widgets {}
    public static final class Deck extends Widgets {}
    public static final class Lists extends Widgets {}
    private static final int FLAGS=PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT;
    private static SharedPreferences prefs(Context c){return c.getSharedPreferences("widgetDisplay",0);}
    private static synchronized String token(Context c){
        String key=prefs(c).getString("nonce","");
        if(key.isEmpty()){key=UUID.randomUUID().toString();prefs(c).edit().putString("nonce",key).apply();}
        return key;
    }
    static String consume(Context c,Intent i){
        if(!"nava.widget".equals(i.getAction())||!token(c).equals(i.getStringExtra("token")))return "";
        i.setAction(null);
        return "#widget:"+i.getStringExtra("target");
    }
    private static PendingIntent launch(Context c,int id,String action){
        Intent i=new Intent(c,MainActivity.class).setAction("nava.widget")
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_SINGLE_TOP)
            .putExtra("target",action).putExtra("token",token(c));
        i.setIdentifier("widget."+id+"."+action);
        return PendingIntent.getActivity(c,id,i,FLAGS);
    }
    private static void tap(RemoteViews v,int view,PendingIntent intent,String name){
        v.setContentDescription(view,name);
        v.setOnClickPendingIntent(view,intent);
    }
    private static void label(Context c,RemoteViews v,int view,String name,int width,int color,boolean en){
        String text=Exit.digits(name,en);
        v.setContentDescription(view,text);
        v.setImageViewBitmap(view,Exit.widgetText(c,text,width,color));
    }
    private static int[] ids(Context c,Class<?> type){
        return AppWidgetManager.getInstance(c).getAppWidgetIds(new ComponentName(c,type));
    }
    static void publish(Context c,boolean en,String lists){
        SharedPreferences p=prefs(c);
        boolean language=p.getBoolean("en",false)!=en;
        boolean changed=!lists.equals(p.getString("lists",""));
        if(!language&&!changed)return;
        p.edit().putBoolean("en",en).putString("lists",lists).apply();
        refresh(c,Lists.class);
        if(language){refresh(c,Voice.class);refresh(c,Deck.class);}
    }
    private static volatile boolean deckPresent;
    static boolean wantsTime(Context c){
        if(!deckPresent)return false;
        android.os.PowerManager power=c.getSystemService(android.os.PowerManager.class);
        return power!=null && power.isInteractive();
    }
    static void refresh(Context c,Class<?> type){
        try{
            int[] targets=ids(c,type);
            if(type==Deck.class)deckPresent=targets.length!=0;
            for(int id:targets)render(c,type,id);
        }catch(Exception ignored){}
    }
    private static final int[] SEGMENTS={R.id.w_seek0,R.id.w_seek1,R.id.w_seek2,R.id.w_seek3,
        R.id.w_seek4,R.id.w_seek5,R.id.w_seek6,R.id.w_seek7,R.id.w_seek8,R.id.w_seek9,R.id.w_seek10};
    private static String clock(int ms){
        int sec=Math.max(0,ms)/1000;
        int min=sec/60;
        return (min>=60 ? (min/60)+":"+(min%60<10?"0":"") : "")+(min%60)+":"+(sec%60<10?"0":"")+(sec%60);
    }
    private static SharedPreferences colors(Context c){
        return c.getSharedPreferences("playerPalette",Context.MODE_PRIVATE);
    }
    private static Bitmap seekRail(int position,int duration,int ink,int accent,int widthDp){
        float fraction=duration<=0?0:Math.min(1f,Math.max(0,position)/(float)duration);
        int width=2*Math.min(850,Math.max(90,widthDp-104));
        Bitmap b=Bitmap.createBitmap(width,60,Bitmap.Config.ARGB_8888);
        Canvas canvas=new Canvas(b);
        Paint paint=new Paint(Paint.ANTI_ALIAS_FLAG);
        paint.setStrokeWidth(7);
        paint.setStrokeCap(Paint.Cap.ROUND);
        paint.setColor(ink);
        paint.setAlpha(55);
        canvas.drawLine(14,30,width-14,30,paint);
        if(duration>0){
            float x=14+(width-28)*fraction;
            paint.setColor(accent);
            canvas.drawLine(14,30,x,30,paint);
            paint.setAlpha(44);
            canvas.drawCircle(x,30,16,paint);
            paint.setAlpha(255);
            canvas.drawCircle(x,30,11,paint);
        }
        return b;
    }
    private static void timeline(Context c,RemoteViews v,int ms,int duration,boolean en,int widthDp){
        SharedPreferences palette=colors(c);
        int ink=palette.getInt("ink",0xfffafaff),accent=palette.getInt("accent",0xffb4a1ff);
        v.setImageViewBitmap(R.id.w_progress,seekRail(ms,duration,ink,accent,widthDp));
        // Both labels transition at the same second, even for fractional durations.
        int remaining=Math.max(0,duration/1000-ms/1000)*1000;
        label(c,v,R.id.w_elapsed,clock(ms),ms>=3600000?210:155,accent,en);
        label(c,v,R.id.w_left,duration>0?"‎−"+clock(remaining):"–:––",remaining>=3600000?227:172,ink,en);
    }
    static void progress(Context c,int position,int duration){
        try{
            int[] targets=ids(c,Deck.class);
            if(targets.length==0){deckPresent=false;return;}
            AppWidgetManager manager=AppWidgetManager.getInstance(c);
            boolean wide=c.getResources().getConfiguration().orientation==android.content.res.Configuration.ORIENTATION_LANDSCAPE;
            for(int id:targets){
                int width=manager.getAppWidgetOptions(id).getInt(wide?AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH:AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH,310);
                RemoteViews v=new RemoteViews(c.getPackageName(),R.layout.widget_deck);
                timeline(c,v,position,duration,prefs(c).getBoolean("en",false),width);
                manager.partiallyUpdateAppWidget(id,v);
            }
        }catch(Exception ignored){}
    }
    private static Bitmap tile(Bitmap original){
        Bitmap b=Bitmap.createBitmap(144,144,Bitmap.Config.ARGB_8888);
        Canvas canvas=new Canvas(b);
        Paint p=new Paint(Paint.ANTI_ALIAS_FLAG|Paint.FILTER_BITMAP_FLAG);
        RectF frame=new RectF(0,0,144,144);
        canvas.drawRoundRect(frame,38,38,p);
        p.setXfermode(new PorterDuffXfermode(PorterDuff.Mode.SRC_IN));
        int w=original.getWidth(),h=original.getHeight(),d=Math.min(w,h);
        canvas.drawBitmap(original,new Rect((w-d)/2,(h-d)/2,(w+d)/2,(h+d)/2),frame,p);
        return b;
    }
    @Override public void onAppWidgetOptionsChanged(Context c,AppWidgetManager m,int id,android.os.Bundle options){
        onUpdate(c,m,new int[]{id});
    }
    @Override public void onUpdate(Context c,AppWidgetManager m,int[] targets){
        if(getClass()==Deck.class && targets.length>0)deckPresent=true;
        for(int id:targets)try{render(c,getClass(),id);}catch(Exception ignored){}
    }
    @Override public void onDisabled(Context c){if(getClass()==Deck.class)deckPresent=false;}
    @Override public void onDeleted(Context c,int[] targets){
        for(int id:targets)prefs(c).edit().remove("list"+id).apply();
    }
    @Override public void onReceive(Context c,Intent i){
        String action=i.getAction();
        if("page.back".equals(action)||"page.forward".equals(action)){
            int id=i.getIntExtra("widget",-1);
            SharedPreferences p=prefs(c);
            p.edit().putInt("list"+id,p.getInt("list"+id,0)+(action.endsWith("back")?-1:1)).apply();
            try{render(c,Lists.class,id);}catch(Exception ignored){}
            return;
        }
        if(action!=null&&action.startsWith("control.")){
            String op=action.substring(8);
            try{
                if(!new JSONObject(Player.snapshot).has("title")){
                    launch(c,0,"player").send();return;
                }
                Intent cmd=new Intent(c,Player.class).setAction(op);
                if(op.startsWith("scrub.")){
                    int step=Integer.parseInt(op.substring(6));
                    int duration=new JSONObject(Player.snapshot).optInt("duration");
                    if(duration<=0||step<0||step>10)return;
                    cmd.setAction("seek").putExtra("value",String.valueOf(Math.min(duration-1,duration*(long)step/10)));
                }
                if("stop".equals(op))c.stopService(cmd);else c.startService(cmd);
            }catch(Exception ignored){}
            return;
        }
        super.onReceive(c,i);
    }
    private static void render(Context c,Class<?> type,int id)throws Exception{
        AppWidgetManager manager=AppWidgetManager.getInstance(c);
        manager.updateAppWidget(id,views(c,type,id,manager.getAppWidgetOptions(id)));
    }
    // Use the actual widget, including language, rail and palette, for the pin dialog.
    static RemoteViews preview(Context c,Class<?> type)throws Exception{
        return views(c,type,AppWidgetManager.INVALID_APPWIDGET_ID,new android.os.Bundle());
    }
    private static RemoteViews views(Context c,Class<?> type,int id,android.os.Bundle bounds)throws Exception{
        SharedPreferences p=prefs(c);
        boolean en=p.getBoolean("en",false),deck=type==Deck.class,lists=type==Lists.class;
        RemoteViews v=new RemoteViews(c.getPackageName(),deck?R.layout.widget_deck:lists?R.layout.widget_lists:R.layout.widget_voice);
        boolean wide=c.getResources().getConfiguration().orientation==android.content.res.Configuration.ORIENTATION_LANDSCAPE;
        int widthDp=bounds.getInt(wide?AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH:AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH,deck||lists?310:238);
        int heightDp=bounds.getInt(wide?AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT:AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT,deck?144:68);
        boolean expanded=deck&&heightDp>=177;
        int padding=Math.max(0,Math.min(deck?18:14,(heightDp-(deck?(expanded?165:120):46))/2));
        float density=c.getResources().getDisplayMetrics().density;
        int inset=Math.round(density*10),vertical=Math.round(density*padding);
        if(deck){
            int spare=Math.max(0,heightDp-(expanded?165:120));
            int gap=Math.min(18,spare/(expanded?5:4));
            int px=Math.round(density*gap);
            v.setViewPadding(R.id.w_gap_seek,0,px,0,0);
            v.setViewPadding(R.id.w_gap_controls,0,px,0,0);
            v.setViewPadding(R.id.w_gap_extra,0,expanded?px:0,0,0);
            vertical=Math.round(density*Math.min(18,(spare-gap*(expanded?3:2))/2));
        }
        v.setViewPadding(R.id.w_root,inset,vertical,inset,vertical);
        String title=en?"Say a song name":"اسم آهنگ رو بگو",sub=en?"Voice search":"جست‌وجوی صوتی";
        if(!deck&&!lists&&widthDp<216){
            v.setViewVisibility(R.id.w_pulse,android.view.View.GONE);
            widthDp+=42;
        }
        String open=lists?"lists":deck?"player":"voice";
        if(!lists)tap(v,R.id.w_talk,launch(c,id,"voice"),en?"Voice search":"جست‌وجوی صوتی");
        int ink=Color.WHITE,accent=0xff86f1e7;
        if(deck){
            SharedPreferences palette=colors(c);
            ink=palette.getInt("ink",0xfffafaff);
            accent=palette.getInt("accent",0xffb4a1ff);
            int surface=palette.getInt("surface",0xff171b2e);
            v.setInt(R.id.w_surface,"setColorFilter",surface);
            v.setInt(R.id.w_accent,"setColorFilter",accent);
            JSONObject now=new JSONObject(Player.snapshot);
            boolean live=now.has("title"),playing=now.optBoolean("playing");
            title=now.optString("title",en?"Open player":"باز کردن پلیر");
            sub=now.optString("artist","");
            if(sub.isEmpty())sub=live?(playing?(en?"Playing":"در حال پخش"):(en?"Paused":"مکث")):"NavaChin · mage.code";
            Artwork art=Player.cover;
            v.setImageViewBitmap(R.id.w_art,tile(art!=null?art.bitmap:BitmapFactory.decodeResource(c.getResources(),R.drawable.logo)));
            tap(v,R.id.w_art,launch(c,id,open),en?"Player":"پلیر");
            v.setImageViewResource(R.id.w_toggle,playing?R.drawable.w_pause:R.drawable.w_play);
            v.setImageViewResource(R.id.w_shuffle,now.optBoolean("shuffle")?R.drawable.w_shuffle_on:R.drawable.w_shuffle);
            v.setImageViewResource(R.id.w_repeat,now.optBoolean("repeat")?R.drawable.w_repeat_on:R.drawable.w_repeat);
            v.setViewVisibility(R.id.w_extra,expanded?android.view.View.VISIBLE:android.view.View.GONE);
            for(int icon:new int[]{R.id.w_talk,R.id.w_prev,R.id.w_next,R.id.w_lists,R.id.w_stop,R.id.w_timer})
                v.setInt(icon,"setColorFilter",ink);
            v.setInt(R.id.w_toggle,"setColorFilter",surface);
            v.setInt(R.id.w_shuffle,"setColorFilter",now.optBoolean("shuffle")?accent:ink);
            v.setInt(R.id.w_repeat,"setColorFilter",now.optBoolean("repeat")?accent:ink);
            timeline(c,v,now.optInt("ms"),now.optInt("duration"),en,widthDp);
            for(int step=0;step<SEGMENTS.length;step++){
                Intent event=new Intent(c,Deck.class).setAction("control.scrub."+step);
                tap(v,SEGMENTS[step],live?PendingIntent.getBroadcast(c,id,event,FLAGS):launch(c,id,"player"),
                    Exit.digits((en?"Seek ":"رفتن به ")+(step*10)+(en?"%":"٪"),en));
            }
            int[] controls={R.id.w_shuffle,R.id.w_prev,R.id.w_toggle,R.id.w_next,R.id.w_repeat,R.id.w_minus,R.id.w_plus,R.id.w_stop};
            String[] ops={"shuffle","prev","toggle","next","repeat","minus","plus","stop"};
            String[] names=en?new String[]{"Shuffle","Previous",playing?"Pause":"Play","Next","Repeat","Back 10 seconds","Forward 10 seconds","Stop"}:
                new String[]{"تصادفی","قبلی",playing?"مکث":"پخش","بعدی","تکرار","ده ثانیه عقب","ده ثانیه جلو","توقف"};
            label(c,v,R.id.w_minus,"−10",140,accent,en);
            label(c,v,R.id.w_plus,"+10",140,accent,en);
            for(int k=0;k<ops.length;k++){
                Intent event=new Intent(c,Deck.class).setAction("control."+ops[k]);
                tap(v,controls[k],live?PendingIntent.getBroadcast(c,id,event,FLAGS):launch(c,id,"player"),names[k]);
            }
            tap(v,R.id.w_timer,launch(c,id,"timer"),en?"Sleep timer":"تایمر خواب");
            tap(v,R.id.w_lists,launch(c,id,"lists"),en?"Playlists":"پلی‌لیست‌ها");
        }else if(lists){
            JSONArray all=new JSONArray(p.getString("lists","[]"));
            int n=all.length(),index=Math.floorMod(p.getInt("list"+id,0),Math.max(1,n));
            JSONObject list=all.optJSONObject(index);
            title=list==null?(en?"Create a playlist":"ساخت پلی‌لیست"):list.getString("name");
            sub=list==null?"NavaChin":list.getInt("count")+(en?" tracks":" آهنگ");
            String name=list==null?"":list.getString("name");
            open=list==null?"lists":"open:"+name;
            tap(v,R.id.w_lists,launch(c,id,"lists"),en?"My playlists":"پلی‌لیست‌ها");
            tap(v,R.id.w_start,launch(c,id,list==null?"lists":"play:"+name),en?"Play list":"پخش فهرست");
            if(n>1)sub=(en?"":"\u200f")+sub+"  ·  \u200e"+(index+1)+"/"+n;
            if(n>1&&widthDp<278){
                v.setViewVisibility(R.id.w_lists,android.view.View.GONE);
                widthDp+=40;
            }
            int arrows=n>1?android.view.View.VISIBLE:android.view.View.GONE;
            v.setViewVisibility(R.id.w_forward,arrows);v.setViewVisibility(R.id.w_back,arrows);
            if(n<=1)widthDp+=76;
            if(n==0)v.setImageViewResource(R.id.w_start,R.drawable.w_list);
            for(boolean next:new boolean[]{false,true}){
                Intent page=new Intent(c,Lists.class).setAction(next?"page.forward":"page.back").putExtra("widget",id);
                tap(v,next?R.id.w_forward:R.id.w_back,PendingIntent.getBroadcast(c,id,page,FLAGS),
                    next?(en?"Next list":"لیست بعدی"):(en?"Previous list":"لیست قبلی"));
            }
        }
        int space=Math.max(70,Math.min(350,widthDp-(lists?186:112)));
        int width=space*64/25;
        label(c,v,R.id.w_title,title,width,ink,en);
        label(c,v,R.id.w_sub,sub,space*64/19,accent,en);
        v.setOnClickPendingIntent(R.id.w_root,launch(c,id,open));
        return v;
    }
}
