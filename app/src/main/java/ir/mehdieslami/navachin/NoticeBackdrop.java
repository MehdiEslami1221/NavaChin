package ir.mehdieslami.navachin;

import android.graphics.Bitmap;

final class NoticeBackdrop {
    final Bitmap image;
    final int accent;

    private NoticeBackdrop(NoticeColors colors){
        int side=NoticeColors.SIDE;
        Bitmap tiny=Bitmap.createBitmap(colors.pixels,side,side,Bitmap.Config.ARGB_8888);
        image=Bitmap.createScaledBitmap(tiny,192,192,true);
        accent=colors.accent;
    }

    static NoticeBackdrop create(Artwork art){
        try{
            int[] pixels=null;
            if(art!=null&&art.noticeCandidate){
                int size=NoticeColors.SIDE*4;
                Bitmap sample=Bitmap.createScaledBitmap(art.bitmap,size,size,true);
                pixels=new int[size*size];
                sample.getPixels(pixels,0,size,0,0,size,size);
            }
            return new NoticeBackdrop(new NoticeColors(pixels));
        }catch(RuntimeException|OutOfMemoryError unavailable){
            return null;
        }
    }
}
