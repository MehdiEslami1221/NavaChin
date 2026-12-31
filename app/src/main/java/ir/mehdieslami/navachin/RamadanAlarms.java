package ir.mehdieslami.navachin;

import android.app.*;
import android.content.*;
import java.time.*;
import java.util.Locale;
import org.json.*;
import static ir.mehdieslami.navachin.RamadanClock.*;

/** Nothing is scheduled until the user applies an explicit choice on this phone. */
public final class RamadanAlarms extends BroadcastReceiver {
    private static final String CHANNEL="ramadan686", ACTION="ir.mehdieslami.navachin.RAMADAN";
    private static final int NOTICE=38686;
    private static volatile long nextPause=Long.MAX_VALUE;
    private static SharedPreferences prefs(Context c){return c.getSharedPreferences(CHANNEL,0);}
    static String places(){
        JSONArray list=new JSONArray();
        for(City c:CITIES.values())list.put(new JSONArray().put(c.id).put(c.fa).put(c.en));
        return list.toString();
    }
    private static int minute(City c,long when){
        if(when==0)return -1;
        return Instant.ofEpochMilli(when).atZone(c.zone).toLocalTime().toSecondOfDay()/60;
    }
    static String info(String id,int correction){
        City c=CITIES.get(id);
        if(c==null)return "{}";
        try{
            long now=System.currentTimeMillis();
            Day d=new Day(c,correction,now);
            return new JSONObject().put("date",d.date).put("night",d.night)
                .put("fajr",d.fajr).put("rise",d.rise).put("set",d.set)
                .put("maghrib",d.maghrib).put("tomorrow",d.tomorrow)
                .put("morning",minute(c,d.fajr)).put("evening",minute(c,d.maghrib))
                .put("nextMorning",minute(c,d.tomorrow)).toString();
        }catch(Exception unsupported){return "{}";}
    }
    static int flags(Context c){return prefs(c).getInt("flags",0);}
    static boolean allowed(Context c){
        NotificationManager n=c.getSystemService(NotificationManager.class);
        NotificationChannel ch=n.getNotificationChannel(CHANNEL);
        return n.areNotificationsEnabled()&&(ch==null||ch.getImportance()!=NotificationManager.IMPORTANCE_NONE);
    }
    static synchronized int configure(Context c,String city,int offset,int requested,boolean en){
        SharedPreferences p=prefs(c);
        boolean same=city!=null&&city.equals(p.getString("city",""))&&offset==p.getInt("offset",0);
        // A normal boot or a backup restore may clear an opt-in but cannot create one.
        int mask=requested<0?(same?flags(c):0):requested&7;
        if(!CITIES.containsKey(city))mask=0;
        if(requested>=0&&!allowed(c))mask&=PAUSE;
        if(mask==0&&flags(c)==0)return 0;
        if(mask==flags(c)&&same&&p.getBoolean("en",false)==en&&requested<0)return mask;
        p.edit().putString("city",mask==0?"":city).putInt("offset",shift(offset))
            .putInt("flags",mask).putBoolean("en",en).apply();
        reschedule(c,true);
        return flags(c);
    }
    private static PendingIntent alarm(Context c,long when,boolean morning,long prayer){
        Intent i=new Intent(c,RamadanAlarms.class).setAction(ACTION)
            .putExtra("at",when).putExtra("morning",morning).putExtra("prayer",prayer);
        return PendingIntent.getBroadcast(c,NOTICE,i,PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);
    }
    static synchronized void preparePlayer(Context c){
        nextPause=Long.MAX_VALUE;
        if((flags(c)&PAUSE)==0)return;
        SharedPreferences p=prefs(c);
        try{
            Event e=next(CITIES.get(p.getString("city","")),p.getInt("offset",0),PAUSE,System.currentTimeMillis());
            if(e!=null)nextPause=e.at;
        }catch(DateTimeException ignored){}
    }
    static boolean pauseDue(Context c){
        long at=nextPause;
        if(at==Long.MAX_VALUE)return false;
        long now=System.currentTimeMillis();
        if(now<at)return false;
        synchronized(RamadanAlarms.class){
            if(at!=nextPause)return false;
            preparePlayer(c);
            return now-at<60000;
        }
    }
    private static synchronized void reschedule(Context c,boolean resetPause){
        if(resetPause)preparePlayer(c);
        SharedPreferences p=prefs(c);
        AlarmManager alarms=c.getSystemService(AlarmManager.class);
        int mask=flags(c)&(SAHAR|IFTAR);
        try{
            alarms.cancel(alarm(c,0,false,0));
            if(mask==0){
                c.getSystemService(NotificationManager.class).cancel(NOTICE);
                return;
            }
            City city=CITIES.get(p.getString("city",""));
            Event e=next(city,p.getInt("offset",0),mask,System.currentTimeMillis());
            if(e==null)throw new DateTimeException("No event");
            // Inexact, user-visible reminder. No exact alarm or location permission.
            alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,e.at,alarm(c,e.at,e.morning,e.prayer));
        }catch(RuntimeException unavailable){
            p.edit().putInt("flags",flags(c)&PAUSE).apply();
        }
    }
    @Override public void onReceive(Context c,Intent intent){
        if(flags(c)==0)return;
        boolean delivery=ACTION.equals(intent.getAction());
        if(delivery){
            long at=intent.getLongExtra("at",0),now=System.currentTimeMillis();
            boolean morning=intent.getBooleanExtra("morning",false);
            if((flags(c)&(morning?SAHAR:IFTAR))!=0&&at<=now&&now-at<minutes(morning?30:20)&&allowed(c)){
                try{notifyUser(c,morning,intent.getLongExtra("prayer",0));}
                catch(SecurityException ignored){}
            }
        }
        // Never advance the player's independent deadline when the Iftar reminder arrives.
        reschedule(c,!delivery);
    }
    private void notifyUser(Context c,boolean morning,long prayer){
        SharedPreferences p=prefs(c);
        City city=CITIES.get(p.getString("city",""));
        if(city==null||prayer<=0)return;
        boolean en=p.getBoolean("en",false);
        int m=minute(city,prayer);
        String time=String.format(en?Locale.US:Locale.forLanguageTag("fa-IR"),"%02d:%02d",m/60,m%60);
        String title=morning?(en?"Suhoor reminder":"یادآوری سحر"):(en?"Iftar reminder":"یادآوری افطار");
        String text=(en?city.en:city.fa)+" · "+(morning?(en?"Fajr":"اذان صبح"):(en?"Maghrib":"اذان مغرب"))+" ≈ "+time;
        NotificationManager n=c.getSystemService(NotificationManager.class);
        n.createNotificationChannel(new NotificationChannel(CHANNEL,en?"Ramadan":"ماه رمضان",NotificationManager.IMPORTANCE_DEFAULT));
        PendingIntent open=PendingIntent.getActivity(c,NOTICE,new Intent(c,MainActivity.class),PendingIntent.FLAG_IMMUTABLE);
        n.notify(NOTICE,new Notification.Builder(c,CHANNEL).setSmallIcon(R.drawable.wave)
            .setContentTitle(title).setContentText(text).setCategory(Notification.CATEGORY_REMINDER)
            .setVisibility(Notification.VISIBILITY_PRIVATE).setContentIntent(open)
            .setTimeoutAfter(Math.max(1000,prayer+minutes(morning?0:30)-System.currentTimeMillis()))
            .setAutoCancel(true).build());
    }
}
