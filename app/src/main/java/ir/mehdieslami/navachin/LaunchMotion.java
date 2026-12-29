package ir.mehdieslami.navachin;

/** One clock per launch. Only frames drawn by the intro advance its timeline. */
final class LaunchMotion {
    static final int BODY_MS=4500, REVEAL_MS=500;
    // A resumed Activity still owns its WebView. Only a new launcher task gets an intro.
    static boolean shouldPlay(boolean main,boolean restoring,boolean fromHistory){
        return main&&!restoring&&!fromHistory;
    }
    private static final int MAX_STEP_MS=100;
    private long lastFrame=-1;
    private int elapsed;
    boolean finished(){return elapsed==BODY_MS;}
    int elapsedMs(){return elapsed;}

    // A busy UI thread must not consume a whole phase between two frames.
    // Return true only on the frame that completes the intro.
    boolean advance(long now){
        if(finished())return false;
        if(lastFrame>=0){
            int step=(int)Math.max(0,Math.min(MAX_STEP_MS,now-lastFrame));
            elapsed=Math.min(BODY_MS,elapsed+step);
        }
        lastFrame=now;
        return finished();
    }

    static float ease(float start,float end,float time){
        float t=Math.max(0,Math.min(1,(time-start)/(end-start)));
        return t*t*(3-2*t);
    }

    float shape(){return ease(500,1500,elapsed);}
    float ring(){return ease(1500,2400,elapsed);}
    float title(){return ease(2200,2700,elapsed);}
    float tagline(){return ease(2450,2950,elapsed);}
    float credit(){return ease(2600,3000,elapsed);}
    float beat(){return ease(3550,3720,elapsed)*(1-ease(3720,4080,elapsed));}
    float ripple(){return ease(3650,4490,elapsed);}
}
