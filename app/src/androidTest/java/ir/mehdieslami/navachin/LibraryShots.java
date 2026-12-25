package ir.mehdieslami.navachin;
import android.app.*;
import android.content.*;
import android.os.*;
import android.webkit.WebView;
import android.view.*;
import java.util.concurrent.*;
import java.io.*;
public class LibraryShots extends Instrumentation {
    private WebView web;
    public void onCreate(Bundle args){super.onCreate(args);start();}
    WebView find(View v){
        if(v instanceof WebView)return (WebView)v;
        if(v instanceof ViewGroup){
            ViewGroup group=(ViewGroup)v;
            for(int i=0;i<group.getChildCount();i++){WebView w=find(group.getChildAt(i));if(w!=null)return w;}
        }
        return null;
    }
    void js(String script)throws Exception{
        CountDownLatch wait=new CountDownLatch(1);
        String[] result={null};
        runOnMainSync(()->web.evaluateJavascript("(()=>{try{"+script+";return true}catch(e){return String(e)}})()",v->{result[0]=v;wait.countDown();}));
        if(!wait.await(8,TimeUnit.SECONDS)||!"true".equals(result[0]))throw new Exception(script+" => "+result[0]);
    }
    void shot(String name)throws Exception{
        Thread.sleep(1250);android.util.Log.i("LibraryShots","Capture "+name);
        try(FileOutputStream file=getTargetContext().openFileOutput(name+".png",0)){
            android.graphics.Bitmap[] frame=new android.graphics.Bitmap[1];
            runOnMainSync(()->{
                frame[0]=android.graphics.Bitmap.createBitmap(web.getWidth(),web.getHeight(),android.graphics.Bitmap.Config.ARGB_8888);
                web.draw(new android.graphics.Canvas(frame[0]));
            });
            android.graphics.Bitmap pic=frame[0];
            pic.compress(android.graphics.Bitmap.CompressFormat.PNG,95,file);pic.recycle();
        }
    }
    public void onStart(){
        Bundle out=new Bundle();
        try{
            android.util.Log.i("LibraryShots","Launching");Activity a=startActivitySync(new Intent(getTargetContext(),MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
            android.util.Log.i("LibraryShots","Opened");Thread.sleep(8500);
            runOnMainSync(()->web=find(a.getWindow().getDecorView()));
            js("go(0)");
            shot("home");
            for(String mode:new String[]{"muharram","ramadan"}){
                js("Object.assign(opt,{styleMode:'"+mode+"',theme:'dark',intensity:1});save('skin','"+(mode.equals("muharram")?"muharramKarbala":"ramadanCrescent")+"');draw();go(0)");
                shot(mode+"-home");
                js("settings();document.querySelector('[data-a=themes]').click()");
                shot(mode+"-studio");
                js("$('#wallTab').click();document.querySelector('[data-wall="+(mode.equals("muharram")?"\\\"6\\\"":"\\\"7\\\"")+"]').click();$('#themeBody').scrollTop=9999");
                shot(mode+"-walls");
                js("$('#artTab').click();$('#themeBody').scrollTop=9999");
                shot(mode+"-skins");
                js("hidePane();dialog.close();go(4)");
                shot(mode+"-library");
                js("go(3)");
                shot(mode+"-downloads");
                js("go(0);startPhone()");
                Thread.sleep(2400);
                shot(mode+"-songs");
                js("phoneNavigate('folders')");
                shot(mode+"-folders");
                js("phoneSettings()");
                shot(mode+"-settings");
                js("closeAccess();phoneNavigate('songs');if(!deviceFiltered.length)throw Error('No media');phonePlay(deviceFiltered.findIndex(s=>s.filename==='Rain.wav'),false)");
                Thread.sleep(2500);
                shot(mode+"-player");
                js("if(!now.ready)throw Error('Playback not ready');Nava.music('pause','');Nava.music('seek','65000')");
                Thread.sleep(1000);
                js("dialog.close();startPhone()");
                Thread.sleep(1500);
                js("phonePlay(deviceFiltered.findIndex(s=>s.filename==='Art.mp3'),false)");
                Thread.sleep(2500);
                shot(mode+"-art");
                if(mode.equals("muharram")){
                    js("dialog.close();startPhone()");
                    Thread.sleep(1500);
                    js("phonePlay(deviceFiltered.findIndex(s=>s.filename==='Rain.wav'),false)");
                    Thread.sleep(1100);
                    shot("continue");
                    js("if($('#resume2'))$('#resume2').click()");
                    Thread.sleep(1500);
                }
                js("car=true;showPlayer()");
                shot(mode+"-car");
                js("car=false;opt.theme='light';Themes.apply();showPlayer()");
                shot(mode+"-light");
                js("dialog.close();go(0);opt.keepLong2=false;Nava.music('stop','');car=false");
                shot(mode+"-light-home");
            }
            out.putString("result","Passed");finish(Activity.RESULT_OK,out);
        }catch(Exception e){out.putString("failure",e.toString());finish(Activity.RESULT_CANCELED,out);}
    }
}
