package ir.mehdieslami.navachin;

import java.util.BitSet;
import java.util.concurrent.ThreadLocalRandom;

final class PlayOrder {
    static final int OFF=0, ALL=1, ONE=2, STOP=3;
    int mode=OFF;
    boolean shuffle;
    private final BitSet played=new BitSet();

    void resetRound(){played.clear();}
    void start(boolean single){
        mode=single?STOP:OFF;
        shuffle=false;
        resetRound();
    }
    void select(String requested){
        if("0".equals(requested)||"1".equals(requested)||"2".equals(requested)||"3".equals(requested))
            mode=Integer.parseInt(requested);
        else mode=(mode+1)%4;
    }
    // A negative result pauses playback. Manual navigation can always wrap.
    int next(int current,int count,int direction,boolean automatic){
        if(count<=0)return -1;
        if(automatic){
            if(mode==STOP)return -1;
            if(mode==ONE)return current;
        }
        if(!shuffle){
            if(automatic&&mode==OFF&&current==count-1)return -1;
            return (current+count+direction)%count;
        }
        played.set(current);
        if(played.cardinality()>=count){
            if(automatic&&mode==OFF)return -1;
            resetRound();
            if(count==1)return current;
            return (current+ThreadLocalRandom.current().nextInt(1,count))%count;
        }
        int rank=ThreadLocalRandom.current().nextInt(count-played.cardinality());
        int candidate=played.nextClearBit(0);
        while(rank-->0)candidate=played.nextClearBit(candidate+1);
        return candidate;
    }
}
