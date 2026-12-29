package ir.mehdieslami.navachin;

import android.content.SharedPreferences;
import android.os.SystemClock;
import java.io.*;
import java.util.Calendar;

/** Keep the daily counter current in memory, batching only the preference writes.
 * Reserve quota before reading so parallel streams cannot each spend the same bytes. */
final class TransferUsage {
    private final SharedPreferences prefs;
    private int day;
    private long tomorrow,started,used,reserved,dirty,lastFlush;
    TransferUsage(SharedPreferences prefs){this.prefs=prefs;rollDay();}
    private void rollDay(){
        long wall=System.currentTimeMillis();
        if(wall>=started&&wall<tomorrow)return;
        Calendar date=Calendar.getInstance();
        int today=date.get(Calendar.YEAR)*1000+date.get(Calendar.DAY_OF_YEAR);
        date.set(Calendar.HOUR_OF_DAY,0);date.set(Calendar.MINUTE,0);
        date.set(Calendar.SECOND,0);date.set(Calendar.MILLISECOND,0);
        started=date.getTimeInMillis();date.add(Calendar.DATE,1);tomorrow=date.getTimeInMillis();
        if(day!=today){
            flush();day=today;
            used=prefs.getInt("day",-1)==day?prefs.getLong("used",0):0;
        }
    }
    private long limit(){return prefs.getInt("quota",0)*1048576L;}
    synchronized boolean allowed(){rollDay();long cap=limit();return cap<=0||used<cap;}
    synchronized void flushIfDue(){
        if(dirty>0&&SystemClock.elapsedRealtime()-lastFlush>=1000)flush();
    }
    synchronized void flush(){
        if(dirty==0)return;
        prefs.edit().putInt("day",day).putLong("used",used).apply();
        dirty=0;lastFlush=SystemClock.elapsedRealtime();
    }
    InputStream wrap(InputStream stream){
        return new FilterInputStream(stream){
            // A buffer must deliver all previously charged bytes before attempting
            // another read that may report quota exhaustion.
            @Override public int available()throws IOException{return limit()>0?0:super.available();}
            @Override public int read(byte[] b,int off,int len)throws IOException{
                return countedRead(in,b,off,len);
            }
            @Override public int read()throws IOException{
                byte[] b=new byte[1];
                return read(b,0,1)<0?-1:b[0]&255;
            }
        };
    }
    private int countedRead(InputStream in,byte[] buf,int off,int wanted)throws IOException{
        if(wanted==0)return 0;
        synchronized(this){
            rollDay();
            long cap=limit();
            if(cap>0){
                while(used<cap&&used+reserved>=cap){
                    try{wait(300);}catch(InterruptedException e){Thread.currentThread().interrupt();throw new InterruptedIOException();}
                    rollDay();cap=limit();if(cap<=0)break;
                }
                if(cap>0){
                    if(used>=cap)throw new IOException("quota");
                    wanted=(int)Math.min(wanted,cap-used-reserved);
                }
            }
            reserved+=wanted;
        }
        int n=0;
        try{n=in.read(buf,off,wanted);return n;}
        finally{
            synchronized(this){
                reserved-=wanted;notifyAll();
                if(n>0){
                    used+=n;dirty+=n;
                    long cap=limit();
                    if(dirty>=1048576||SystemClock.elapsedRealtime()-lastFlush>=1000||cap>0&&used>=cap)flush();
                }
            }
        }
    }
}
