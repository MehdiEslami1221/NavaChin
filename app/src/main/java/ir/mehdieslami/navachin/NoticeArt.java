package ir.mehdieslami.navachin;

import android.content.Context;
import android.graphics.*;
import android.graphics.drawable.Drawable;
import android.os.Build;

/** Derived exclusively from the existing artwork. All drawing runs on a worker. */
final class NoticeArt {
    // A wide source may be center-cropped to a square before SystemUI crops it
    // again to the control panel. Keep the artwork square through both steps.
    static final boolean ONE_UI=Build.VERSION.SDK_INT>=30&&"samsung".equalsIgnoreCase(Build.MANUFACTURER);
    static final boolean SYSTEM_CARD=Build.VERSION.SDK_INT>=33||ONE_UI;
    private static final int SIZE=448, TILE=192, SAMPLE=24;
    private static final int VIOLET=0xff7946e5, BLUE=0xff315fbc, CYAN=0xff00c8de;
    final Bitmap tile, art, strip;
    final int accent;
    final boolean brand, rtl;

    private static int mix(int a,int b,float f){
        return Color.rgb((int)(Color.red(a)*(1-f)+Color.red(b)*f),
                         (int)(Color.green(a)*(1-f)+Color.green(b)*f),
                         (int)(Color.blue(a)*(1-f)+Color.blue(b)*f));
    }
    private static int light(int rgb){
        return (54*Color.red(rgb)+183*Color.green(rgb)+19*Color.blue(rgb))>>8;
    }
    static NoticeArt build(Artwork source,boolean rtl){
        if(source==null||!source.noticeCandidate)return null;
        return new NoticeArt(source.bitmap,null,rtl);
    }
    static NoticeArt brand(Context context,boolean rtl){
        Drawable mark=context.getDrawable(R.drawable.wave);
        return mark==null?null:new NoticeArt(null,mark.mutate(),rtl);
    }
    private NoticeArt(Bitmap bitmap,Drawable mark,boolean rtl){
        brand=mark!=null;this.rtl=rtl;
        Paint paint=new Paint(Paint.FILTER_BITMAP_FLAG|Paint.ANTI_ALIAS_FLAG|Paint.DITHER_FLAG);
        tile=Bitmap.createBitmap(TILE,TILE,Bitmap.Config.ARGB_8888);
        Canvas icon=new Canvas(tile);
        Matrix matrix=new Matrix();
        if(brand){
            paint.setShader(new LinearGradient(0,0,TILE,TILE,
                new int[]{VIOLET,BLUE,CYAN},null,Shader.TileMode.CLAMP));
        }else{
            BitmapShader cover=new BitmapShader(bitmap,Shader.TileMode.CLAMP,Shader.TileMode.CLAMP);
            float scale=(float)TILE/Math.min(bitmap.getWidth(),bitmap.getHeight());
            matrix.setScale(scale,scale);
            matrix.postTranslate((TILE-bitmap.getWidth()*scale)/2f,(TILE-bitmap.getHeight()*scale)/2f);
            cover.setLocalMatrix(matrix);
            paint.setShader(cover);
        }
        icon.drawRoundRect(0,0,TILE,TILE,34,34,paint);
        paint.setShader(null);
        if(brand){
            int pad=TILE/5;
            mark.setBounds(pad,pad,TILE-pad,TILE-pad);
            mark.draw(icon);
        }
        paint.setStyle(Paint.Style.STROKE);paint.setStrokeWidth(2f);paint.setColor(0x40ffffff);
        icon.drawRoundRect(1,1,TILE-1,TILE-1,34,34,paint);
        paint.setStyle(Paint.Style.FILL);paint.setColor(Color.WHITE);

        int start=VIOLET,mid=BLUE,end=CYAN;
        Bitmap blur=null;
        if(!brand){
            // A low-resolution 3x3 box filter avoids full-size blur passes.
            Bitmap small=Bitmap.createScaledBitmap(bitmap,SAMPLE,SAMPLE,true);
            int[] p=new int[SAMPLE*SAMPLE];
            small.getPixels(p,0,SAMPLE,0,0,SAMPLE,SAMPLE);
            if(small!=bitmap)small.recycle();
            long[] r=new long[3],g=new long[3],b=new long[3];
            int[] weight=new int[3];
            int[] soft=new int[p.length];
            for(int y=0;y<SAMPLE;y++)for(int x=0;x<SAMPLE;x++){
                int i=y*SAMPLE+x,color=p[i],k=x*3/SAMPLE;
                int red=Color.red(color),green=Color.green(color),blue=Color.blue(color);
                int w=1+(Math.max(red,Math.max(green,blue))-Math.min(red,Math.min(green,blue)))/32;
                r[k]+=red*w;g[k]+=green*w;b[k]+=blue*w;weight[k]+=w;
                int rr=0,gg=0,bb=0,n=0;
                for(int yy=Math.max(0,y-1);yy<=Math.min(SAMPLE-1,y+1);yy++)
                    for(int xx=Math.max(0,x-1);xx<=Math.min(SAMPLE-1,x+1);xx++){
                        int c=p[yy*SAMPLE+xx];rr+=Color.red(c);gg+=Color.green(c);bb+=Color.blue(c);n++;
                    }
                soft[i]=Color.rgb(rr/n,gg/n,bb/n);
            }
            int[] hues=new int[3];
            for(int i=0;i<3;i++)hues[i]=Color.rgb((int)(r[i]/weight[i]),(int)(g[i]/weight[i]),(int)(b[i]/weight[i]));
            start=hues[0];mid=hues[1];end=hues[2];
            blur=Bitmap.createBitmap(soft,SAMPLE,SAMPLE,Bitmap.Config.ARGB_8888);
        }
        accent=mix(mid,0xff121423,.46f+.32f*light(mid)/255f);
        // Shade the tiny sample before scaling. Avoid a full-resolution pixel loop.
        Bitmap sample=Bitmap.createBitmap(SAMPLE,SAMPLE,Bitmap.Config.ARGB_8888);
        Canvas base=new Canvas(sample);
        if(blur!=null){
            base.drawBitmap(blur,0,0,paint);
            blur.recycle();
        }
        paint.setShader(new LinearGradient(0,0,SAMPLE,SAMPLE*.65f,
                new int[]{start,mid,end},null,Shader.TileMode.CLAMP));
        paint.setAlpha(brand?255:88);base.drawPaint(paint);
        paint.setShader(null);paint.setAlpha(255);
        int[] pixels=new int[SAMPLE*SAMPLE];
        sample.getPixels(pixels,0,SAMPLE,0,0,SAMPLE,SAMPLE);
        for(int i=0;i<pixels.length;i++){
            int c=pixels[i];
            float x=(i%SAMPLE)/(SAMPLE-1f),y=(i/SAMPLE)/(SAMPLE-1f);
            float textSide=rtl?x:1f-x;
            float shade=.08f+.16f*textSide+.42f*light(c)/255f+.26f*y*y;
            pixels[i]=mix(c,0xff0a1020,shade);
        }
        sample.setPixels(pixels,0,SAMPLE,0,0,SAMPLE,SAMPLE);
        if(SYSTEM_CARD){
            strip=null;
        }else{
            strip=Bitmap.createBitmap(432,96,Bitmap.Config.ARGB_8888);
            BitmapShader tint=new BitmapShader(sample,Shader.TileMode.CLAMP,Shader.TileMode.CLAMP);
            matrix.setScale(432f/SAMPLE,96f/SAMPLE);
            tint.setLocalMatrix(matrix);paint.setShader(tint);
            Canvas header=new Canvas(strip);
            header.drawRoundRect(0,0,432,96,22,22,paint);paint.setShader(null);
            paint.setColor(0x38080b16);
            header.drawRoundRect(0,0,432,96,22,22,paint);paint.setColor(Color.WHITE);
        }

        if(ONE_UI){
            art=Bitmap.createBitmap(SIZE,SIZE,Bitmap.Config.ARGB_8888);
            Canvas canvas=new Canvas(art);
            canvas.drawBitmap(sample,null,new Rect(0,0,SIZE,SIZE),paint);
            paint.setShader(new LinearGradient(0,SIZE*.38f,0,SIZE*.64f,
                new int[]{0x00080b17,0x10080b17,0xa0080b17},null,Shader.TileMode.CLAMP));
            canvas.drawPaint(paint);paint.setShader(null);
            // Put the sharp thumbnail inside the central strip that survives a
            // wide crop. Keep it below output selection and above the seek bar.
            int side=Math.round(SIZE*.116f),inset=Math.round(SIZE*.085f);
            int left=rtl?inset:SIZE-inset-side,top=SIZE/2-Math.round(SIZE*.112f);
            RectF bounds=new RectF(left,top,left+side,top+side);
            float corner=side*34f/TILE;
            paint.setColor(0x66000000);
            canvas.drawRoundRect(left-1,top+1,left+side+1,top+side+2,corner,corner,paint);
            paint.setColor(Color.WHITE);
            canvas.drawBitmap(tile,null,bounds,paint);
            paint.setStyle(Paint.Style.STROKE);paint.setStrokeWidth(1f);
            paint.setColor(0x75ffffff);
            canvas.drawRoundRect(bounds,corner,corner,paint);
        }else if(brand){
            // A controller may show ART alone as a background. Keep a single,
            // small brand mark visible without enlarging the whole thumbnail.
            art=Bitmap.createBitmap(TILE,TILE,Bitmap.Config.ARGB_8888);
            Canvas canvas=new Canvas(art);
            canvas.drawBitmap(sample,null,new Rect(0,0,TILE,TILE),paint);
            int inset=TILE*3/8;
            mark.setBounds(inset,inset,TILE-inset,TILE-inset);
            mark.draw(canvas);
        }else{
            art=tile;
        }
        sample.recycle();
    }
}
