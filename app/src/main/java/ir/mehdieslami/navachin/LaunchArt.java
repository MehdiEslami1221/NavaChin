package ir.mehdieslami.navachin;

import android.content.Context;
import android.graphics.*;
import android.view.View;
import android.os.SystemClock;

// All dimensions are local to the centred design, drawn directly at screen resolution.
final class LaunchArt extends View {
    private final Paint p=new Paint(Paint.ANTI_ALIAS_FLAG|Paint.DITHER_FLAG|Paint.SUBPIXEL_TEXT_FLAG);
    private final Typeface iran,bold;
    private final float dp;
    private final Path mark=new Path();
    private final RectF orbit=new RectF(-92,-92,92,92);
    private final Shader spectrum=new LinearGradient(-76,0,76,0,
        new int[]{0xffbb60ff,0xff8848ff,0xff478aff,0xff29e9ed},null,Shader.TileMode.CLAMP);
    private final Shader aura=new RadialGradient(0,0,170,0x353d5edb,0x003d5edb,Shader.TileMode.CLAMP);
    private final Shader pool=new RadialGradient(92,35,194,0x2211b4c5,0x0011b4c5,Shader.TileMode.CLAMP);
    private final Shader violet=new RadialGradient(-94,-50,218,0x397033b6,0x007033b6,Shader.TileMode.CLAMP);
    private final Shader[] lights={violet,pool,aura};
    private final Shader sheen=new LinearGradient(0,-39,0,39,
        new int[]{0x46ffffff,0x04ffffff,0x180c1048},null,Shader.TileMode.CLAMP);
    private final boolean full;
    private long first;
    static final long HOLD_MS=5000;
    long remaining(){
        if(!full)return 0;
        return first==0?HOLD_MS:Math.max(0,HOLD_MS-(SystemClock.uptimeMillis()-first));
    }

    LaunchArt(Context context,boolean full){
        super(context);
        this.full=full;
        dp=getResources().getDisplayMetrics().density;
        Typeface face;try{face=Typeface.createFromAsset(context.getAssets(),"IRANSansX-Regular.ttf");}catch(RuntimeException e){face=Typeface.DEFAULT;}iran=face;bold=Typeface.create(iran,Typeface.BOLD);
        setBackgroundColor(0xff080c1a);
        setClickable(true);
        setContentDescription("NavaChin");
        mark.moveTo(-50,0);mark.lineTo(-42,0);mark.quadTo(-31,0,-31,-11);
        mark.moveTo(-31,27);mark.lineTo(-31,-24);
        mark.cubicTo(-31,-35,-25,-36,-18,-26);
        mark.lineTo(18,26);mark.cubicTo(25,36,31,35,31,24);mark.lineTo(31,-27);
        mark.moveTo(31,11);mark.quadTo(31,0,42,0);mark.lineTo(50,0);
    }
    private void label(Canvas c,String text,Typeface font,int color,float size,float y,float spacing){
        p.setShader(null);p.setColor(color);p.setStyle(Paint.Style.FILL);
        p.setTextAlign(Paint.Align.CENTER);p.setTypeface(font);p.setTextSize(size);p.setLetterSpacing(spacing);
        c.drawText(text,0,Math.round(y-(p.ascent()+p.descent())*.5f),p);
    }
    @Override protected void onDraw(Canvas c){
        if(first==0)first=SystemClock.uptimeMillis();
        boolean animate=full&&android.animation.ValueAnimator.areAnimatorsEnabled();
        float t=animate?Math.min(1,(SystemClock.uptimeMillis()-first)/(float)HOLD_MS):1;
        float unit=Math.min(dp,Math.min(getWidth()/320f,getHeight()/465f));
        float bottom=getHeight()/(2*unit);
        c.save();c.translate(getWidth()*.5f,getHeight()*.5f);c.scale(unit,unit);
        c.translate(0,-68);
        p.setColor(Color.WHITE);p.setStyle(Paint.Style.FILL);
        for(Shader layer:lights){
            p.setShader(layer);c.drawRect(-340,-340,340,340,p);
        }
        p.setStyle(Paint.Style.STROKE);p.setStrokeCap(Paint.Cap.ROUND);p.setStrokeJoin(Paint.Join.ROUND);
        p.setShader(spectrum);p.setStrokeWidth(Math.max(.8f,1.15f/unit));p.setAlpha(56);
        c.drawCircle(0,0,104,p);c.drawCircle(0,0,80,p);
        p.setStrokeWidth(1.7f);
        for(int i=0;i<96;i++){
            double angle=i*Math.PI/48;
            float x=(float)Math.cos(angle),y=(float)Math.sin(angle);
            float wave=(float)Math.sin(4*angle+Math.PI*6*t);
            float r=91+(3+6*wave*wave)*x*x;
            p.setAlpha(82+(int)(82*x*x));
            c.drawLine(x*89,y*89,x*r,y*r,p);
        }
        p.setAlpha(210);p.setStrokeWidth(2.2f);c.drawArc(orbit,-90,360*t,false,p);
        p.setStrokeWidth(15);p.setAlpha(255);c.drawPath(mark,p);
        p.setStrokeWidth(7);c.drawLine(-69,0,-63,0,p);c.drawLine(63,0,69,0,p);
        p.setShader(sheen);p.setStrokeWidth(15);c.drawPath(mark,p);
        // Rasterize the small type at physical pixel size on an aligned baseline.
        c.restore();c.save();c.translate(Math.round(getWidth()*.5f),Math.round(getHeight()*.5f-68*unit));
        label(c,"NavaChin",bold,0xfff7f6ff,34*unit,152*unit,-.035f);
        label(c,"آهنگ دلخواهت رو پیدا کن و گوش بده",iran,0xffc7c7e1,9*unit,195*unit,0);
        label(c,"mage.code",iran,0xffaaaac7,12*unit,(bottom+24)*unit,.12f);
        c.restore();
        if(t<1)postInvalidateOnAnimation();
    }
}
