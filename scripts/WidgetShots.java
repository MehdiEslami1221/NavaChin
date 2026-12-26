package ir.mehdieslami.navachin;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.view.View;
import android.widget.FrameLayout;
import android.widget.RemoteViews;
import java.io.File;
import java.io.FileOutputStream;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.RuntimeEnvironment;
import org.robolectric.annotation.Config;
import org.robolectric.annotation.GraphicsMode;
import static org.junit.Assert.*;

/** Render launcher fallbacks from production RemoteViews. No account or media needed. */
@RunWith(RobolectricTestRunner.class)
@Config(sdk=34,qualifiers="fa-rIR-xxhdpi")
@GraphicsMode(GraphicsMode.Mode.NATIVE)
public class WidgetShots {
    @Test public void actualWidgets() throws Exception {
        Context c=RuntimeEnvironment.getApplication();
        c.getSharedPreferences("widgetDisplay",0).edit().putBoolean("en",false)
            .putString("lists","[{\"name\":\"مسیر خانه\",\"count\":18},{\"name\":\"سفر\",\"count\":12}]").commit();
        String previous=Player.snapshot;
        try{
            Player.snapshot="{\"title\":\"نواچین\",\"artist\":\"در حال پخش\",\"playing\":true,\"duration\":220830,\"ms\":92010}";
            capture(c,"deck",Widgets.Deck.class,310,144);
            capture(c,"voice",Widgets.Voice.class,238,68);
            capture(c,"lists",Widgets.Lists.class,310,68);
        }finally{Player.snapshot=previous;}
    }
    private void capture(Context c,String name,Class<?> type,int w,int h)throws Exception{
        RemoteViews rv=Widgets.preview(c,type);
        View v=rv.apply(c,new FrameLayout(c));
        float d=c.getResources().getDisplayMetrics().density;
        int width=Math.round(d*w),height=Math.round(d*h);
        v.measure(View.MeasureSpec.makeMeasureSpec(width,View.MeasureSpec.EXACTLY),
                  View.MeasureSpec.makeMeasureSpec(height,View.MeasureSpec.EXACTLY));
        v.layout(0,0,width,height);
        if(type==Widgets.Deck.class){
            assertEquals("۱:۳۲",v.findViewById(R.id.w_elapsed).getContentDescription().toString());
            assertTrue(v.findViewById(R.id.w_left).getContentDescription().toString().endsWith("۲:۰۸"));
            assertTrue(v.findViewById(R.id.w_progress).getWidth()>width/2);
        }
        Bitmap b=Bitmap.createBitmap(width,height,Bitmap.Config.ARGB_8888);
        v.draw(new Canvas(b));
        assertTrue((b.getPixel(width/2,height/2)>>>24)>0);
        File out=new File("build/rendered");out.mkdirs();
        try(FileOutputStream file=new FileOutputStream(new File(out,"preview_"+name+".png"))){
            assertTrue(b.compress(Bitmap.CompressFormat.PNG,100,file));
        }
    }
}
