package ir.mehdieslami.navachin;

// A single noisy reading must not reset a user's choice during a warm period.
final class HeatState {
    private long coolingSince=-1;
    // Episode bits are metadata. Battery saver and low RAM are separate from heat.
    static boolean conserve(int flags,boolean limitHeat){
        return (flags&6)!=0 || (limitHeat && (flags&1)!=0);
    }
    private boolean warm;
    private int episode;
    synchronized int sample(int status,long now){
        if(status>=2){
            if(!warm)episode++;
            warm=true;
            coolingSince=-1;
        }else if(status>=0&&warm){
            if(coolingSince<0)coolingSince=now;
            if(now-coolingSince>=20000)warm=false;
        }
        return warm?(episode<<3)|1:0;
    }
}
