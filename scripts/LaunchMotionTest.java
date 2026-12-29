package ir.mehdieslami.navachin;

import static ir.mehdieslami.navachin.LaunchMotion.*;

/** Run on the host JVM with -ea. No device or Android runtime required. */
public class LaunchMotionTest {
    private static void normalStart(int fps,long start){
        LaunchMotion m=new LaunchMotion(true,false);
        assert m.animated()&&!m.finished();
        assert m.shape()==0&&m.ring()==0;
        int firstReadable=-1;
        boolean morph=false,bars=false,pulse=false,ripple=false;
        for(int frame=0;frame<=fps*5;frame++){
            int t=Math.round(1000f*frame/fps);
            boolean finalFrame=m.advance(start+t);
            assert m.elapsedMs()==Math.min(t,BODY_MS);
            assert m.finished()==(t>=BODY_MS);
            assert finalFrame==(t==BODY_MS);
            if(t<=500)assert m.shape()==0;
            if(t>=1500)assert m.shape()==1;
            if(t<=1500)assert m.ring()==0;
            if(t>=2400)assert m.ring()==1;
            assert m.title()>=m.tagline()&&m.tagline()>=m.credit();
            if(m.credit()==1&&firstReadable<0)firstReadable=t;
            if(t>=3000)assert m.title()==1&&m.tagline()==1&&m.credit()==1;
            morph|=m.shape()>0&&m.shape()<1;
            bars|=m.ring()>0&&m.ring()<1;
            pulse|=m.beat()>.95f;
            ripple|=m.ripple()>0&&m.ripple()<1;
        }
        assert morph&&bars&&pulse&&ripple;
        assert firstReadable>0&&BODY_MS-firstReadable>=1500;
        assert m.ripple()==1&&m.beat()==0;
        assert !m.advance(start+12000)&&m.finished()&&m.credit()==1;
    }

    private static void interruptedFrames(){
        LaunchMotion m=new LaunchMotion(true,false);
        m.advance(8000);
        assert m.elapsedMs()==0;
        for(int t=8010;t<=8600;t+=10)m.advance(t);
        assert m.shape()>0&&m.shape()<1;
        // A stall longer than the whole sequence cannot jump straight to Home.
        m.advance(15000);
        assert m.elapsedMs()<=700&&m.shape()<1&&!m.finished();
        for(int t=15010;t<20000;t+=10)m.advance(t);
        assert m.finished()&&m.credit()==1&&m.ripple()==1;
    }

    private static void bypass(LaunchMotion m){
        assert m.finished()&&!m.animated();
        assert m.shape()==1&&m.ring()==0&&m.beat()==0&&m.title()==0;
        assert !m.advance(0)&&!m.advance(12000);
    }

    public static void main(String[] args) {
        assert BODY_MS==4500&&REVEAL_MS==500;
        for(int fps:new int[]{30,60,90,120}){
            normalStart(fps,0);
            normalStart(fps,78123456);
        }
        interruptedFrames();
        bypass(new LaunchMotion(false,false));
        bypass(new LaunchMotion(true,true));
        bypass(new LaunchMotion(false,true));
        LaunchMotion interrupted=new LaunchMotion(true,false);
        for(int t=0;t<=3720;t+=20)interrupted.advance(t);
        assert interrupted.beat()==1;
        interrupted.skip();
        bypass(interrupted);
        System.out.println("Full repeat launches at 30/60/90/120 Hz, text hold, frame stalls and bypasses passed.");
    }
}
