package ir.mehdieslami.navachin;

import java.util.LinkedHashMap;
import java.util.Map;

/** Pure scheduling and source selection. All time inputs are monotonic milliseconds. */
final class DownloadPolicy {
    static final int SMART=0, MAX=5;
    static int mode(int raw){return raw>=SMART&&raw<=MAX?raw:3;}

    // Probe one more slot at a time. Never interrupt an already running job.
    static final class Slots {
        private int limit=3;
        private long duration,volume,baseline,cooldown;
        private boolean trial,errors;
        int target(int setting){return setting==SMART?limit:mode(setting);}
        void error(){errors=true;}
        void reset(){
            limit=3;duration=volume=baseline=cooldown=0;trial=errors=false;
        }
        void sample(int running,boolean waiting,long millis,long bytes){
            if(errors){
                errors=false;
                limit=Math.max(1,limit-1);
                trial=false;duration=volume=baseline=0;cooldown=6000;return;
            }
            if(running<limit||millis>3000){
                duration=volume=0;
                if(running==0)reset();
                return;
            }
            if(cooldown>0){cooldown-=millis;return;}
            duration+=millis;volume+=bytes;
            if(duration<2000)return;
            long rate=volume*1000/duration;
            duration=volume=0;
            if(rate==0||(trial&&rate<baseline*1.05)||(!trial&&baseline>0&&rate<baseline*.65)){
                limit=Math.max(1,limit-1);baseline=0;trial=false;cooldown=6000;
            }else if(trial){
                trial=false;baseline=rate;cooldown=2000;
            }else if(waiting&&limit<MAX){
                baseline=rate;limit++;trial=true;
            }else baseline=rate;
        }
    }

    /** In-memory, bounded, per-host history. No paths, track names, queries or network probes. */
    static final class Sources {
        private static final long TTL=30*60*1000L;
        private static final class Score { long rate,time;int failures; }
        private final LinkedHashMap<String,Score> samples=new LinkedHashMap<String,Score>(32,.75f,true){
            protected boolean removeEldestEntry(Map.Entry<String,Score> e){return size()>64;}
        };
        synchronized void clear(){samples.clear();}
        synchronized void record(String host,long bytes,long millis,long now,boolean success){
            if(host.isEmpty()||success&&(bytes<65536||millis<100))return;
            Score s=samples.get(host);
            if(s==null||now-s.time>TTL){s=new Score();samples.put(host,s);}
            s.time=now;
            if(!success){s.failures=Math.min(4,s.failures+1);return;}
            long rate=1000*bytes/millis;
            s.rate=s.rate==0?rate:(2*s.rate+rate)/3;s.failures=0;
        }
        private long value(String host,long now){
            Score s=samples.get(host);
            if(s==null||now-s.time>TTL)return 0;
            return s.failures>0? -s.failures:s.rate;
        }
        synchronized boolean prefer(String candidate,String current,long now){
            if(candidate.isEmpty()||candidate.equals(current))return false;
            long before=value(current,now),after=value(candidate,now);
            // Keep the original when evidence is weak or rates are close.
            return before<0?after>before:after>before*1.1;
        }
    }
}
