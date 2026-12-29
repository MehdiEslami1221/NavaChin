package ir.mehdieslami.navachin;

/** The reveal is part of the duration. Never start it before WebView has a frame. */
enum LaunchMotion {
    INTRO(4500,500), QUICK(660,340), STILL(0,0);

    final int bodyMs, revealMs;

    LaunchMotion(int bodyMs,int revealMs){
        this.bodyMs=bodyMs;
        this.revealMs=revealMs;
    }

    static LaunchMotion choose(boolean normal,boolean seen,boolean quiet){
        if(!normal||quiet)return STILL;
        return seen?QUICK:INTRO;
    }

    long remaining(long elapsed){
        return Math.max(0,bodyMs-Math.max(0,elapsed));
    }

    static float ease(float start,float end,float time){
        float t=Math.max(0,Math.min(1,(time-start)/(end-start)));
        return t*t*(3-2*t);
    }

    float shape(float ms){
        if(this==STILL)return 1;
        return this==INTRO?ease(500,1500,ms):ease(55,395,ms);
    }

    float ring(float ms){
        if(this==STILL)return 0;
        return this==INTRO?ease(1500,2450,ms):ease(305,605,ms);
    }
}
