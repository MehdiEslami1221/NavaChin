package ir.mehdieslami.navachin;

import android.content.Context;
import android.graphics.*;
import android.os.SystemClock;
import android.view.View;

import static ir.mehdieslami.navachin.LaunchMotion.ease;

/** One native surface from the system waveform to the SVG in the home header. */
final class LaunchArt extends View {
    private static final int BARS=88;
    private static final float TAU=(float)(2*Math.PI);
    private final Paint p=new Paint(Paint.ANTI_ALIAS_FLAG|Paint.DITHER_FLAG|Paint.SUBPIXEL_TEXT_FLAG);
    private final Typeface face,bold;
    private final float dp;
    private final Path mark=new Path();
    private final float[] dx=new float[BARS],dy=new float[BARS];
    private final Shader spectrum=new LinearGradient(-76,0,76,0,
        new int[]{0xffbb60ff,0xff8848ff,0xff478aff,0xff29e9ed},null,Shader.TileMode.CLAMP);
    private final Shader violet=new RadialGradient(-85,-46,214,0x457438cf,0x007438cf,Shader.TileMode.CLAMP);
    private final Shader blue=new RadialGradient(84,26,195,0x3415b4cc,0x0015b4cc,Shader.TileMode.CLAMP);
    private final Shader glow=new RadialGradient(0,0,125,0x584357ea,0x004357ea,Shader.TileMode.CLAMP);
    private final Shader shine=new LinearGradient(-34,0,34,0,
        new int[]{0x00ffffff,0x6affffff,0x00ffffff},null,Shader.TileMode.CLAMP);
    private final Matrix sweep=new Matrix();
    private LaunchMotion motion;
    private long first=-1;
    private boolean english;
    private float exit;
    private RectF target;

    LaunchArt(Context context,LaunchMotion motion,boolean english){
        super(context);
        this.motion=motion;
        this.english=english;
        dp=getResources().getDisplayMetrics().density;
        Typeface font;
        try{font=Typeface.createFromAsset(context.getAssets(),"IRANSansX-Regular.ttf");}
        catch(RuntimeException e){font=Typeface.DEFAULT;}
        face=font;
        bold=Typeface.create(face,Typeface.BOLD);
        for(int i=0;i<BARS;i++){
            double a=TAU*i/BARS;
            dx[i]=(float)Math.sin(a);
            dy[i]=-(float)Math.cos(a);
        }
        p.setStrokeCap(Paint.Cap.ROUND);
        p.setStrokeJoin(Paint.Join.ROUND);
        p.setTextAlign(Paint.Align.CENTER);
        setClickable(true);
        setContentDescription("NavaChin");
    }

    void preferences(boolean en,boolean quiet){
        english=en;
        if(quiet)motion=LaunchMotion.STILL;
        invalidate();
    }

    long remaining(){
        return motion.remaining(first<0?0:SystemClock.uptimeMillis()-first);
    }

    int revealMs(){return motion.revealMs;}

    // All four edges are fractions of the WebView, which shares this View's parent.
    void reveal(RectF bounds,float progress){
        target=bounds;
        exit=progress;
        invalidate();
    }

    float backgroundOpacity(){return 1-ease(.04f,.97f,exit);}

    private static float mix(float a,float b,float t){return a+(b-a)*t;}

    // The control points start on launch_wave.xml and end on #brandPath in index.html.
    private void drawMark(Canvas c,float t,float f,float alpha){
        float a=(1-f)*(5+22*ease(0,200,t)*(.56f+.44f*(float)Math.sin(t*.018f-1)));
        float shoulder=mix(-18,-31,f),middle=mix(-5,-18,f);
        mark.rewind();
        mark.moveTo(-71,0);mark.lineTo(-68,0);
        mark.moveTo(-50,0);mark.lineTo(-42,0);mark.quadTo(-31,0,-31,-11*f);
        mark.lineTo(-31,27*f);
        mark.cubicTo(mix(-25,-31,f),27*f,mix(-24,-31,f),-a-24*f,shoulder,-a-24*f);
        mark.cubicTo(mix(-12,-31,f),-a-35*f,mix(-9,-25,f),-36*f,middle,-26*f);
        mark.lineTo(-middle,26*f);
        mark.cubicTo(mix(9,25,f),36*f,mix(12,31,f),a+35*f,-shoulder,a+24*f);
        mark.cubicTo(mix(24,31,f),a+24*f,mix(25,31,f),-27*f,31,-27*f);
        mark.lineTo(31,11*f);mark.quadTo(31,0,42,0);mark.lineTo(50,0);
        mark.moveTo(68,0);mark.lineTo(71,0);
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeWidth(5+8*f);
        p.setShader(spectrum);p.setAlpha(Math.round(255*alpha));
        c.drawPath(mark,p);
        float light=ease(950,2020,t);
        if(light>0&&light<1){
            sweep.setTranslate(mix(-112,112,light),0);
            shine.setLocalMatrix(sweep);p.setShader(shine);
            c.drawPath(mark,p);
        }
    }

    private void wash(Canvas c,Shader shader,float x,float y,float strength){
        c.save();c.translate(x,y);
        p.setStyle(Paint.Style.FILL);p.setShader(shader);p.setAlpha(Math.round(255*strength));
        c.drawRect(-310,-310,310,310,p);
        c.restore();
    }

    private void ambience(Canvas c,float t,float strength,float beat){
        float drift=(float)Math.sin(.0019f*t);
        wash(c,violet,17*drift,12*drift,strength);
        wash(c,blue,-13*drift,-8*drift,strength);
        wash(c,glow,0,0,strength*(.58f+.4f*beat));
        if(motion!=LaunchMotion.INTRO)return;
        p.setShader(null);p.setColor(0xffc7dffe);
        for(int i=0;i<16;i++){
            int index=(i*37)%BARS;
            float radius=125+(i*53)%87;
            float life=.5f+.5f*(float)Math.sin(i*7.7+t*.0023);
            p.setAlpha(Math.round(88*strength*life));
            c.drawCircle(dx[index]*radius,dy[index]*radius-8*drift,.55f+.55f*life,p);
        }
    }

    private void equalizer(Canvas c,float t,float amount,float alpha,float beat){
        p.setStyle(Paint.Style.STROKE);p.setShader(spectrum);
        float radius=mix(85,94,amount);
        p.setAlpha(Math.round(44*alpha));p.setStrokeWidth(.8f);
        c.drawCircle(0,0,radius-5,p);
        p.setStrokeWidth(2.4f);
        float head=t*.0036f;
        float hx=(float)Math.sin(head),hy=-(float)Math.cos(head);
        for(int i=0;i<BARS;i++){
            float phase=i*TAU/BARS;
            float light=Math.max(0,dx[i]*hx+dy[i]*hy);
            light*=light;light*=light;light*=light;
            float wave=(float)(.56*Math.sin(phase*5-t*.007)+.28*Math.cos(phase*9+t*.004)
                             +.16*Math.sin(phase*19+t*.011));
            float length=radius+2+amount*(3+15*wave*wave+4*light+5*beat);
            p.setAlpha(Math.round(alpha*(102+71*Math.abs(wave)+76*light)));
            c.drawLine(dx[i]*radius,dy[i]*radius,dx[i]*length,dy[i]*length,p);
        }
        float ripple=ease(3650,4490,t);
        if(ripple>0&&ripple<1){
            p.setAlpha(Math.round(80*alpha*(1-ripple)*ease(0,.15f,ripple)));
            p.setStrokeWidth(1.3f);
            c.drawCircle(0,0,94+72*ripple,p);
        }
    }

    private void label(Canvas c,String text,Typeface font,int color,float size,float y,float spacing,float alpha){
        if(alpha<=0)return;
        p.setShader(null);p.setStyle(Paint.Style.FILL);
        p.setColor(color);p.setAlpha(Math.round(255*alpha));
        p.setTypeface(font);p.setTextSize(size);p.setLetterSpacing(spacing);
        if(p.measureText(text)>getWidth()*.88f)p.setTextSize(size*getWidth()*.88f/p.measureText(text));
        c.drawText(text,Math.round(getWidth()*.5f),Math.round(y-(p.ascent()+p.descent())*.5f),p);
    }

    @Override protected void onDraw(Canvas c){
        long now=SystemClock.uptimeMillis();
        if(first<0)first=now;
        float ms=Math.min(motion.bodyMs,now-first);
        boolean full=motion==LaunchMotion.INTRO;
        float unit=Math.min(dp,Math.min(getWidth()/320f,getHeight()/(full?422f:265f)));
        float t=(full?ms:motion==LaunchMotion.QUICK?ms*3.8f:2500)+exit*motion.revealMs;
        float shape=motion.shape(ms),ring=motion.ring(ms);
        float beat=ease(3550,3720,t)*(1-ease(3720,4080,t));
        float x=getWidth()*.5f,y=getHeight()*.5f-(full?60*unit*ease(440,2020,t):0);
        float opacity=backgroundOpacity();
        c.drawColor(Color.argb(Math.round(255*opacity),8,12,26));
        float strength=opacity*ease(0,750,t);
        if(strength>0){
            c.save();c.translate(x,y);c.scale(unit,unit);
            ambience(c,t,strength,beat);
            if(ring>0&&exit<.52f)equalizer(c,t,ring,ring*(1-ease(0,.52f,exit)),beat);
            c.restore();
        }
        if(full){
            float fade=1-ease(0,.5f,exit);
            float title=ease(2430,2980,t),tagline=ease(2730,3370,t);
            label(c,"NavaChin",bold,0xfff7f6ff,34*unit,y+(151+8*(1-title))*unit,-.035f,title*fade);
            label(c,english?"Every song on your mind, right here.":"هر آهنگی که تو ذهنته، اینجاست",
                face,0xffd5daf5,13*unit,y+(194+7*(1-tagline))*unit,0,tagline*fade);
            label(c,"mage.code",face,0xffa4aacb,11*unit,getHeight()-32*unit,.11f,ease(2950,3450,t)*fade);
        }
        float scale=unit*(1+.055f*beat);
        if(target!=null){
            float w=getWidth(),h=getHeight();
            x=mix(x,w*target.centerX(),ease(0,1,exit));
            y=mix(y,h*target.centerY(),ease(0,.95f,exit));
            scale=mix(scale,Math.min(w*target.width()/166,h*target.height()/94),ease(0,1,exit));
        }
        c.save();c.translate(x,y);c.scale(scale,scale);
        drawMark(c,t,shape,target==null?opacity:1);
        c.restore();
        if(ms<motion.bodyMs&&exit==0)postInvalidateOnAnimation();
    }
}
