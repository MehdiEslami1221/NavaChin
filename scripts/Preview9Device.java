package ir.mehdieslami.navachin;

import android.app.Activity;
import android.app.Instrumentation;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.os.PowerManager;
import android.os.SystemClock;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.WebView;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import java.io.FileOutputStream;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;
import org.junit.Test;
import org.junit.runner.RunWith;
import static org.junit.Assert.*;

/** CI-only instrumentation for the isolated build. No hooks in production. */
@RunWith(AndroidJUnit4.class)
public class Preview9Device {
    private final Instrumentation test=InstrumentationRegistry.getInstrumentation();
    private final Context app=test.getTargetContext();
    private Activity activity;
    private static WebView web(View v){
        if(v instanceof WebView)return (WebView)v;
        if(v instanceof ViewGroup){
            ViewGroup group=(ViewGroup)v;
            for(int i=0;i<group.getChildCount();i++){
                WebView child=web(group.getChildAt(i));
                if(child!=null)return child;
            }
        }
        return null;
    }
    private String evaluate(String source)throws Exception{
        CountDownLatch latch=new CountDownLatch(1);
        AtomicReference<String> result=new AtomicReference<>();
        test.runOnMainSync(()->{
            WebView browser=web(activity.getWindow().getDecorView());
            if(browser==null){latch.countDown();return;}
            browser.evaluateJavascript(source,v->{result.set(v);latch.countDown();});
        });
        assertTrue(latch.await(5,TimeUnit.SECONDS));
        return result.get();
    }
    private void await(String expression)throws Exception{
        for(int i=0;i<60;i++){
            if("true".equals(evaluate("Boolean("+expression+")")))return;
            SystemClock.sleep(220);
        }
        fail("Missing state: "+expression);
    }
    private void shot(String name)throws Exception{
        SystemClock.sleep(1050);
        Bitmap bitmap=test.getUiAutomation().takeScreenshot();
        assertNotNull(bitmap);
        try(FileOutputStream file=app.openFileOutput(name+".png",Context.MODE_PRIVATE)){
            assertTrue(bitmap.compress(Bitmap.CompressFormat.PNG,100,file));
        }finally{bitmap.recycle();}
    }
    @Test public void settingsAndPin()throws Exception{
        assertEquals("ir.mehdieslami.navachin.uipreview9",app.getPackageName());
        activity=test.startActivitySync(new Intent(app,MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
        await("document.body?.classList.contains('rendered21')");
        evaluate("document.getElementById('info').click()");
        await("document.getElementById('heatNotice')");
        boolean thermal=app.getSystemService(PowerManager.class).getCurrentThermalStatus()>=PowerManager.THERMAL_STATUS_MODERATE;
        assertTrue("The emulator must report a thermal event",thermal);
        await("!document.getElementById('heatNotice').hidden && document.getElementById('heatLimit')?.checked");
        shot("device-heat");
        evaluate("document.getElementById('heatLimit').click()");
        await("!document.getElementById('heatLimit').checked && economy6");
        String deck="document.querySelector('[data-a=pinWidget][data-v=deck]')";
        await(deck);
        evaluate(deck+".scrollIntoView({block:'center'})");
        String samples="Array.from(document.querySelectorAll('.widgetSample'))";
        String ready=samples+".filter(i=>i.complete && i.naturalWidth>0 && i.naturalHeight>0).length===3";
        for(int i=0;i<30 && !"true".equals(evaluate(ready));i++)SystemClock.sleep(160);
        shot("device-widgets");
        String images=evaluate(samples+".map(i=>[i.getAttribute('src'),i.complete,i.naturalWidth,i.naturalHeight])");
        String decoded=evaluate(ready);
        evaluate(deck+".click()");
        SystemClock.sleep(1500);
        shot("device-pin");
        // Leave the system confirmation unaccepted.
        test.getUiAutomation().performGlobalAction(android.accessibilityservice.AccessibilityService.GLOBAL_ACTION_BACK);
        test.runOnMainSync(activity::finish);
        assertEquals(images,"true",decoded);
    }
}
