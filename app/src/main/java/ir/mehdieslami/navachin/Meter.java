package ir.mehdieslami.navachin;

import android.media.audiofx.Visualizer;

// Only the current, nonzero MediaPlayer session. Never attach to the global mix.
final class Meter {
    private Visualizer effect;
    private int session, unsupported;
    private byte[] wave;
    synchronized void close(){
        if(effect!=null)try{effect.release();}catch(RuntimeException ignored){}
        effect=null;
        session=0;
    }
    synchronized int sample(int id){
        if(session!=id)close();
        if(id<=0||unsupported==id)return -1;
        try{
            if(effect==null){
                effect=new Visualizer(id);
                session=id;
                wave=new byte[Visualizer.getCaptureSizeRange()[0]];
                if(effect.setCaptureSize(wave.length)!=Visualizer.SUCCESS||
                   effect.setEnabled(true)!=Visualizer.SUCCESS)throw new IllegalStateException();
            }
            if(effect.getWaveForm(wave)!=Visualizer.SUCCESS)return -1;
            double power=0;
            for(byte b:wave){int v=(b&255)-128;power+=v*v;}
            return Math.min(100,(int)(Math.sqrt(power/wave.length)*1.6));
        }catch(RuntimeException | LinkageError e){unsupported=id;close();return -1;}
    }
}
