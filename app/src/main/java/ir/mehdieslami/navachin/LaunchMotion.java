package ir.mehdieslami.navachin;

/** One clock per launch. Only frames drawn by the intro advance its timeline. */
final class LaunchMotion {
    static final int BODY_MS=4500, REVEAL_MS=500;
    private static final int MAX_STEP_MS=100;
    private long lastFrame=-1;
    private int elapsed;
    private boolean animated;

    LaunchMotion(boolean normal,boolean quiet){
        animated=normal&&!quiet;
    }

    boolean animated(){return animated;}
    void skip(){animated=false;elapsed=0;}
    boolean finished(){return !animated||elapsed==BODY_MS;}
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

    float shape(){return animated?ease(500,1500,elapsed):1;}
    float ring(){return animated?ease(1500,2400,elapsed):0;}
    float title(){return animated?ease(2200,2700,elapsed):0;}
    float tagline(){return animated?ease(2450,2950,elapsed):0;}
    float credit(){return animated?ease(2600,3000,elapsed):0;}
    float beat(){return ease(3550,3720,elapsed)*(1-ease(3720,4080,elapsed));}
    float ripple(){return ease(3650,4490,elapsed);}
}
