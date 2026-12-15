package ir.mehdieslami.navachin;

import android.app.*;
import android.content.*;
import android.graphics.*;
import android.text.TextUtils;
import android.text.TextPaint;
import android.widget.RemoteViews;

/** Explicit, app-only notification actions. */
public final class Exit extends BroadcastReceiver {
    static PendingIntent button(Context c){
        return PendingIntent.getBroadcast(c,19,new Intent(c,Exit.class),
                PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);
    }
    public void onReceive(Context c,Intent i){close(c);}
    static void close(Context c){
        Transfers.pauseForExit(c);
        c.stopService(new Intent(c,Player.class));
        MainActivity a=MainActivity.current.get();
        if(a!=null&&!a.isFinishing())a.finishAndRemoveTask();
    }
    private static Typeface face;
    private static Bitmap label(Context c,String text,int w,int color){
        if(face==null)try{face=Typeface.createFromAsset(c.getAssets(),"IRANSansX-Regular.ttf");}
        catch(Exception ex){face=Typeface.DEFAULT;}
        Bitmap bitmap=Bitmap.createBitmap(w,64,Bitmap.Config.ARGB_8888);
        TextPaint p=new TextPaint(Paint.ANTI_ALIAS_FLAG);
        p.setColor(color);p.setTextSize(34);p.setTypeface(face);p.setTextAlign(Paint.Align.CENTER);
        new Canvas(bitmap).drawText(TextUtils.ellipsize(text,p,w-8,TextUtils.TruncateAt.END).toString(),w/2f,43,p);
        return bitmap;
    }
    static String digits(String text,boolean en){
        StringBuilder out=new StringBuilder();
        for(char c:text.toCharArray()){
            int d=Character.digit(c,10);
            out.append(d<0?c:(char)((en?'0':'۰')+d));
        }
        return out.toString();
    }
    static RemoteViews expanded(Context c,String title,String speed,int percent,boolean en,PendingIntent pause){
        RemoteViews v=new RemoteViews(c.getPackageName(),R.layout.transfer);
        int[] ids={R.id.title,R.id.speed,R.id.quit,R.id.pause};
        String[] names={title,speed,en?"Exit":"خروج",en?"Pause all":"مکث همه"};
        int[] widths={740,260,150,210};
        for(int i=0;i<ids.length;i++){
            names[i]=digits(names[i],en);
            v.setImageViewBitmap(ids[i],label(c,names[i],widths[i],i==0?Color.WHITE:i==2?0xffffbcae:0xff68ede5));
            v.setContentDescription(ids[i],names[i]);
        }
        v.setProgressBar(R.id.bar,100,Math.max(0,percent),percent<0);
        v.setOnClickPendingIntent(R.id.quit,button(c));
        v.setOnClickPendingIntent(R.id.pause,pause);
        return v;
    }
}
