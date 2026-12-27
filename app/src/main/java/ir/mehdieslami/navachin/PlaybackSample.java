package ir.mehdieslami.navachin;

/** One object for one foreground streaming attempt. No song identifier or URL. */
final class PlaybackSample {
    interface Result {void record(boolean success);}
    private Result result;
    private long elapsed,advanced,lastTick;
    private int lastPosition;
    private boolean network,continuous,seeking;
    PlaybackSample(Result sink){result=sink;}
    void networkData(){network=true;}
    void seek(){seeking=true;continuous=false;}
    void resumed(){seeking=false;continuous=false;}
    void failed(){
        if(network)finish(false);
        else result=null;
    }
    void cancel(){result=null;}
    private void finish(boolean success){
        Result sink=result;result=null;
        if(sink!=null)sink.record(success);
    }
    void sample(long tick,int position,boolean playing,boolean buffering,float rate){
        if(result==null)return;
        boolean moving=playing&&!buffering&&!seeking&&position>=0&&rate>0;
        if(moving&&continuous){
            long dt=tick-lastTick,delta=(long)position-lastPosition;
            // Do not infer progress across a stall, a seek or a missed pulse.
            if(dt>0&&dt<=2000&&delta>0&&delta<=dt*rate+125){
                elapsed+=Math.min(dt,Math.round(delta/rate));
                advanced+=Math.min(delta,Math.round(dt*rate));
            }
        }
        continuous=moving;lastTick=tick;lastPosition=position;
        if(network&&elapsed>=5000&&advanced>=5000)finish(true);
    }
}
