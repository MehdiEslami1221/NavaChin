package ir.mehdieslami.navachin;

import static ir.mehdieslami.navachin.LaunchMotion.*;

/** Run on the host JVM with -ea. No device or Android runtime required. */
public class LaunchMotionTest {
    public static void main(String[] args) {
        assert choose(true,false,false)==INTRO;
        assert choose(true,true,false)==QUICK;
        for(boolean seen:new boolean[]{false,true}){
            assert choose(false,seen,false)==STILL;
            assert choose(true,seen,true)==STILL;
        }
        assert INTRO.bodyMs+INTRO.revealMs==5000;
        assert QUICK.bodyMs+QUICK.revealMs==1000;
        assert STILL.bodyMs+STILL.revealMs==0;
        assert STILL.shape(0)==1&&STILL.ring(0)==0;
        assert INTRO.shape(500)==0&&INTRO.shape(1500)==1;
        assert INTRO.ring(1500)==0&&INTRO.ring(2500)==1;
        for(LaunchMotion mode:new LaunchMotion[]{INTRO,QUICK}){
            assert mode.remaining(0)==mode.bodyMs;
            assert mode.remaining(mode.bodyMs-1)==1;
            assert mode.remaining(12000)==0;
            assert mode.shape(0)==0&&mode.ring(0)==0;
            assert mode.shape(mode.bodyMs)==1&&mode.ring(mode.bodyMs)==1;
            for(int t=1;t<=mode.bodyMs;t++){
                assert mode.shape(t)>=mode.shape(t-1);
                assert mode.ring(t)>=mode.ring(t-1);
            }
        }
        System.out.println("Intro, quick launch, direct entry and late-frame timing passed.");
    }
}
