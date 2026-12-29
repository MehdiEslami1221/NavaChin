package ir.mehdieslami.navachin;

import org.json.*;
import java.util.*;

/** One live service session. Counts payload bytes, including retries, independently of WebView polling. */
final class TransferMeter {
    private static final int LENGTH=40;
    private static final class Source { int streams; long pending,rate; }
    private final Map<String,Source> hosts=new LinkedHashMap<>();
    private final long[] history=new long[LENGTH];
    private int pos,count;
    private long previous=-1,volume,elapsed,pending,rate,peak;

    synchronized void open(String host){hosts.computeIfAbsent(host,h->new Source()).streams++;}
    synchronized void close(String host){hosts.get(host).streams--;}
    synchronized void add(String host,int bytes){
        pending+=bytes;
        hosts.get(host).pending+=bytes;
    }
    synchronized long sample(long now,boolean live,DownloadPolicy.Slots policy,int running,boolean waiting){
        if(previous<0){previous=now;return 0;}
        long ms=now-previous;
        if(ms<400)return rate;
        previous=now;
        if(!live&&pending==0){
            rate=0;
            hosts.values().removeIf(s->s.streams==0);
            return 0;
        }
        volume+=pending;elapsed+=ms;
        rate=pending*1000/ms;peak=Math.max(peak,rate);
        if(policy!=null)policy.sample(running,waiting,ms,pending);
        pending=0;history[pos]=rate;pos=(pos+1)%LENGTH;count=Math.min(count+1,LENGTH);
        for(Iterator<Source> it=hosts.values().iterator();it.hasNext();){
            Source s=it.next();
            if(s.streams==0&&s.pending==0){it.remove();continue;}
            s.rate=s.pending*1000/ms;s.pending=0;
        }
        return rate;
    }
    synchronized String summary(){
        try{
            JSONObject result=new JSONObject(snapshot(false,0));
            return result.put("open",0).put("speed",0).toString();
        }catch(JSONException ex){return "{}";}
    }
    synchronized String snapshot(boolean names,int limit){
        try{
            JSONArray points=new JSONArray(),sources=new JSONArray();
            for(int i=0;i<count;i++)points.put(history[(pos+LENGTH-count+i)%LENGTH]);
            int open=0;
            for(Map.Entry<String,Source> e:hosts.entrySet()){
                Source s=e.getValue();open+=s.streams;
                if(names&&(s.streams>0||s.rate>0))
                    sources.put(new JSONObject().put("host",e.getKey()).put("speed",s.rate).put("streams",s.streams));
            }
            return new JSONObject().put("speed",rate).put("average",elapsed==0?0:volume*1000/elapsed)
                .put("peak",peak).put("limit",limit).put("open",open).put("points",points).put("sources",sources).toString();
        }catch(JSONException ex){return "{}";}
    }
}
