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
        Bitmap bitmap=Bitmap.createBitmap(w*3/4,48,Bitmap.Config.ARGB_8888);
        TextPaint p=new TextPaint(Paint.ANTI_ALIAS_FLAG);
        p.setColor(color);p.setTextSize(37);p.setTypeface(face);
        String clean=text.replace('\n',' ').replace('\r',' ');
        android.text.StaticLayout line=android.text.StaticLayout.Builder.obtain(clean,0,clean.length(),p,w)
            .setAlignment(android.text.Layout.Alignment.ALIGN_CENTER).setIncludePad(false)
            .setMaxLines(1).setEllipsize(TextUtils.TruncateAt.END).build();
        Canvas canvas=new Canvas(bitmap);
        canvas.scale(.75f,.75f);canvas.translate(0,(64-line.getHeight())/2f);
        line.draw(canvas);
        return bitmap;
    }
    static Bitmap widgetText(Context c,String text,int w,int color){
        Bitmap b=label(c,text,w,color);
        // Slightly soften the outside edge of the regular face at widget scale.
        Bitmap mask=b.extractAlpha();
        Paint paint=new Paint(Paint.ANTI_ALIAS_FLAG);
        paint.setFilterBitmap(true);
        paint.setXfermode(new PorterDuffXfermode(PorterDuff.Mode.DST_IN));
        Canvas canvas=new Canvas(b);
        canvas.drawBitmap(mask,.25f,0f,paint);
        canvas.drawBitmap(mask,-.25f,0f,paint);
        mask.recycle();
        return b;
    }
    static String digits(String text,boolean en){
        StringBuilder out=new StringBuilder();
        for(char c:text.toCharArray()){
            int d=Character.digit(c,10);
            out.append(d<0?c:(char)((en?'0':'۰')+d));
        }
        return out.toString();
    }
    static RemoteViews playerPanel(Context c,String title,String artist,boolean en,int surface,int ink,int accent){
        RemoteViews panel=new RemoteViews(c.getPackageName(),R.layout.notice_player);
        Bitmap strip=Bitmap.createBitmap(480,96,Bitmap.Config.ARGB_8888);
        Canvas canvas=new Canvas(strip);
        Paint paint=new Paint(Paint.ANTI_ALIAS_FLAG|Paint.DITHER_FLAG);
        paint.setColor(surface);
        canvas.drawRoundRect(0,0,480,96,24,24,paint);
        paint.setShader(new LinearGradient(0,0,480,96,accent&0xffffff|0x17000000,
            accent&0xffffff,Shader.TileMode.CLAMP));
        canvas.drawRoundRect(0,0,480,96,24,24,paint);
        panel.setImageViewBitmap(R.id.panelTint,strip);
        String[] names={digits(title,en),digits(artist,en)};
        int[] ids={R.id.title,R.id.speed};
        for(int i=0;i<2;i++){
            panel.setImageViewBitmap(ids[i],label(c,names[i],680,i==0?ink:accent));
            panel.setContentDescription(ids[i],names[i]);
        }
        return panel;
    }
    static RemoteViews compact(Context c,String title,String status,int percent,boolean en){
        RemoteViews v=new RemoteViews(c.getPackageName(),R.layout.notice_short);
        String[] names={digits(title,en),digits(status,en)};
        int[] ids={R.id.title,R.id.speed};
        for(int i=0;i<2;i++){
            v.setImageViewBitmap(ids[i],label(c,names[i],680,i==0?Color.WHITE:0xffd0c0ff));
            v.setContentDescription(ids[i],names[i]);
        }
        if(percent==-2)v.setViewVisibility(R.id.bar,android.view.View.GONE);
        else v.setProgressBar(R.id.bar,100,Math.max(0,percent),percent<0);
        return v;
    }
    static RemoteViews expanded(Context c,String title,String speed,int percent,boolean en,PendingIntent pause){
        RemoteViews v=new RemoteViews(c.getPackageName(),R.layout.transfer);
        int[] ids={R.id.title,R.id.speed,R.id.quit,R.id.pause};
        String[] names={title,speed,en?"Exit":"خروج",en?"Pause all":"توقف همه"};
        int[] widths={680,700,166,320};
        for(int i=0;i<ids.length;i++){
            names[i]=digits(names[i],en);
            v.setImageViewBitmap(ids[i],label(c,names[i],widths[i],i==0?Color.WHITE:i==2?0xffffbcae:0xffd0c0ff));
            v.setContentDescription(ids[i],names[i]);
        }
        v.setProgressBar(R.id.bar,100,Math.max(0,percent),percent<0);
        v.setOnClickPendingIntent(R.id.quit,button(c));
        v.setOnClickPendingIntent(R.id.pause,pause);
        return v;
    }
}
