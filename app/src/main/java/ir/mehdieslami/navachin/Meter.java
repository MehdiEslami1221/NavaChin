package ir.mehdieslami.navachin;

import android.media.audiofx.Visualizer;

// Only the current, nonzero MediaPlayer session. Never attach to the global mix.
final class Meter {
    private Visualizer effect;
    private int session;
    private byte[] wave;
    private long retryAt;
    synchronized void close(){
        if(effect!=null)try{effect.release();}catch(RuntimeException ignored){}
        effect=null;
        session=0;
    }
    synchronized String sample(int id){
        if(session!=id)close();
        if(id<=0||android.os.SystemClock.elapsedRealtime()<retryAt)return "";
        try{
            if(effect==null){
                effect=new Visualizer(id);
                // Preserve quiet passages instead of normalizing each captured frame.
                effect.setScalingMode(Visualizer.SCALING_MODE_AS_PLAYED);
                session=id;
                int[] sizes=Visualizer.getCaptureSizeRange();
                wave=new byte[Math.max(sizes[0],Math.min(1024,sizes[1]))];
                if(effect.setCaptureSize(wave.length)!=Visualizer.SUCCESS||
                   effect.setEnabled(true)!=Visualizer.SUCCESS)throw new IllegalStateException();
            }
            if(effect.getWaveForm(wave)!=Visualizer.SUCCESS)throw new IllegalStateException();
            return (effect.getSamplingRate()/1000)+":"+android.util.Base64.encodeToString(wave,android.util.Base64.NO_WRAP);
        }catch(RuntimeException | LinkageError e){
            close();
            retryAt=android.os.SystemClock.elapsedRealtime()+2500;
            return "";
        }
    }
}
