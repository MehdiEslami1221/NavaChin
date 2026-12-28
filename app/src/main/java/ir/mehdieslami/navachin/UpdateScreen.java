package ir.mehdieslami.navachin;

import android.app.*;
import android.content.res.ColorStateList;
import android.graphics.*;
import android.graphics.drawable.*;
import android.view.*;
import android.widget.*;

/** Opaque update window. Policy, reminders and store navigation stay in AppUpdate. */
final class UpdateScreen extends Dialog {
    private final Typeface face;
    private static final int BASE=0xff090d1c, WHITE=0xfff6f7ff;
    private int dp(int n){return Math.round(n*getContext().getResources().getDisplayMetrics().density);}
    private LinearLayout column(){
        LinearLayout l=new LinearLayout(getContext());
        l.setOrientation(LinearLayout.VERTICAL);
        l.setGravity(Gravity.CENTER_HORIZONTAL);
        return l;
    }
    private TextView label(String value,int size,int color,boolean bold){
        TextView t=new TextView(getContext());
        t.setText(value);t.setTextColor(color);t.setTextSize(size);
        t.setTypeface(face,bold?Typeface.BOLD:Typeface.NORMAL);
        t.setGravity(Gravity.CENTER);t.setLineSpacing(dp(2),1.08f);
        return t;
    }
    private GradientDrawable shape(int left,int right,int radius){
        GradientDrawable bg=new GradientDrawable(GradientDrawable.Orientation.LEFT_RIGHT,new int[]{left,right});
        bg.setCornerRadius(dp(radius));return bg;
    }
    private void add(LinearLayout parent,View child,int width,int top){
        LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(width,-2);
        lp.topMargin=dp(top);parent.addView(child,lp);
    }
    private Button action(String text,boolean primary){
        Button b=new Button(getContext());
        b.setAllCaps(false);b.setText(text);b.setTypeface(face,Typeface.BOLD);
        b.setTextSize(15);b.setTextColor(primary?Color.WHITE:0xffb6c5e0);
        b.setMinHeight(dp(primary?54:48));b.setPadding(dp(12),dp(10),dp(12),dp(10));
        b.setStateListAnimator(null);b.setBackgroundTintList(null);
        b.setBackground(new RippleDrawable(ColorStateList.valueOf(0x33ffffff),
            primary?shape(0xff7241db,0xff235dc8,17):shape(BASE,BASE,17),null));
        return b;
    }
    UpdateScreen(Activity host,boolean en,boolean hard,String version,String title,String notes,Runnable store){
        super(host,android.R.style.Theme_Material_NoActionBar);
        Typeface f;
        try{f=Typeface.createFromAsset(host.getAssets(),"IRANSansX-Regular.ttf");}
        catch(RuntimeException missing){f=Typeface.DEFAULT;}
        face=f;
        setCancelable(!hard);setCanceledOnTouchOutside(false);
        Window w=getWindow();
        w.setBackgroundDrawable(new ColorDrawable(BASE));
        w.setWindowAnimations(0);
        w.setStatusBarColor(BASE);w.setNavigationBarColor(BASE);
        w.setLayout(-1,-1);
        LinearLayout page=column();
        page.setBackgroundColor(BASE);
        page.setLayoutDirection(en?View.LAYOUT_DIRECTION_LTR:View.LAYOUT_DIRECTION_RTL);
        ScrollView scroll=new ScrollView(getContext());
        scroll.setFillViewport(true);scroll.setVerticalScrollBarEnabled(false);
        page.addView(scroll,new LinearLayout.LayoutParams(-1,0,1));
        LinearLayout content=column();
        content.setGravity(Gravity.CENTER);
        content.setPadding(dp(22),dp(16),dp(22),dp(24));
        scroll.addView(content,new ScrollView.LayoutParams(-1,-2));
        content.addView(new Brand(),-1,dp(120));
        add(content,label("NavaChin",18,WHITE,true),-2,0);
        add(content,label(title,20,WHITE,true),-1,24);
        String kind=hard?(en?"Required update":"به‌روزرسانی الزامی"):(en?"Optional update":"به‌روزرسانی اختیاری");
        TextView status=label(kind+"  ·  "+(en?"Version ":"نسخهٔ ")+"\u2066"+version+"\u2069",13,0xffa4dcff,true);
        status.setBackground(shape(0xff211e42,0xff112a41,24));
        status.setPadding(dp(16),dp(7),dp(16),dp(7));
        add(content,status,-2,12);
        LinearLayout card=column();
        GradientDrawable panel=shape(0xff14182c,0xff101b2c,22);
        panel.setStroke(dp(1),0xff28334b);card.setBackground(panel);
        card.setPadding(dp(19),dp(18),dp(19),dp(18));
        TextView heading=label(en?"What’s new":"تغییرات این نسخه",15,WHITE,true);
        heading.setGravity(Gravity.START);heading.setAccessibilityHeading(true);
        add(card,heading,-1,0);
        TextView body=label(notes,14,0xffcad4e8,false);
        body.setGravity(Gravity.START);body.setLineSpacing(dp(5),1.12f);
        body.setTextDirection(View.TEXT_DIRECTION_FIRST_STRONG);
        add(card,body,-1,9);add(content,card,-1,24);
        LinearLayout footer=column();
        footer.setPadding(dp(22),dp(10),dp(22),dp(18));
        Button update=action(en?"Update in Bazaar":"به‌روزرسانی از بازار",true);
        update.setOnClickListener(v->store.run());add(footer,update,-1,0);
        if(!hard){
            Button later=action(en?"Later":"بعداً",false);
            later.setOnClickListener(v->cancel());add(footer,later,-1,4);
        }
        page.addView(footer,-1,-2);
        setContentView(page);
    }
    private final class Brand extends View {
        private final Paint ink=new Paint(Paint.ANTI_ALIAS_FLAG|Paint.DITHER_FLAG);
        private final Path mark=new Path();
        private final Shader colors=new LinearGradient(-58,0,58,0,
            new int[]{0xffbb60ff,0xff8848ff,0xff478aff,0xff29e9ed},null,Shader.TileMode.CLAMP);
        private final Shader glow=new RadialGradient(0,0,90,0x555857ef,0x005857ef,Shader.TileMode.CLAMP);
        Brand(){
            super(UpdateScreen.this.getContext());
        mark.moveTo(-50,0);mark.lineTo(-42,0);mark.quadTo(-31,0,-31,-11);
        mark.moveTo(-31,27);mark.lineTo(-31,-24);
        mark.cubicTo(-31,-35,-25,-36,-18,-26);
        mark.lineTo(18,26);mark.cubicTo(25,36,31,35,31,24);mark.lineTo(31,-27);
        mark.moveTo(31,11);mark.quadTo(31,0,42,0);mark.lineTo(50,0);
        }
        @Override protected void onDraw(Canvas c){
            float scale=Math.min(getHeight()/180f,getWidth()/200f);
            c.save();c.translate(getWidth()/2f,getHeight()/2f);c.scale(scale,scale);
            ink.setShader(glow);ink.setStyle(Paint.Style.FILL);c.drawCircle(0,0,90,ink);
            ink.setShader(colors);ink.setStyle(Paint.Style.STROKE);ink.setStrokeCap(Paint.Cap.ROUND);
            ink.setStrokeWidth(2);ink.setAlpha(96);c.drawCircle(0,0,76,ink);
            ink.setAlpha(255);ink.setStrokeWidth(15);c.drawPath(mark,ink);c.restore();
        }
    }
}
