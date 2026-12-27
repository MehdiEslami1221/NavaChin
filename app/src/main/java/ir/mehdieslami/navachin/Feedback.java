package ir.mehdieslami.navachin;

import java.security.SecureRandom;
import java.util.*;
import org.json.*;
import static ir.mehdieslami.navachin.KnowledgePack.*;

/** Bounded, versioned and consent-scoped. No raw search inputs, page paths or installation ID. */
final class Feedback {
    static final long DAY=86400000L, GAP=3600000L;
    static final List<String> EVENTS=Arrays.asList("structure","empty","timeout","dns","restricted","rate","server","redirect","discover","recovered","regression");
    private static final String HEX="0123456789abcdef";
    private static String key(){
        byte[] bytes=new byte[16];new SecureRandom().nextBytes(bytes);
        StringBuilder k=new StringBuilder();
        for(byte b:bytes)k.append(HEX.charAt((b&255)>>>4)).append(HEX.charAt(b&15));
        return k.toString();
    }
    private final JSONObject state;
    private JSONObject rows;
    final long window,day,now;
    private final KnowledgePack pack;
    Feedback(JSONObject state,KnowledgePack pack,long now)throws Exception{
        this.now=now;this.pack=pack;this.state=state;
        day=now/DAY;window=day/14;
        if(state.optLong("window",-1)!=window){
            for(String k:keys(state))state.remove(k);
            state.put("window",window);
        }
        if(state.optLong("day",-1)!=day)state.put("day",day).put("sent",new JSONObject());
        if(pack==null||state.optLong("version",-1)!=pack.version){
            state.put("version",pack==null?0:pack.version).put("rows",new JSONObject());
            state.remove("paused");
        }
        rows=state.getJSONObject("rows");
        for(String k:keys(rows)){
            JSONObject r=rows.getJSONObject(k);
            if(!active(r.optString("host"))||now-r.optLong("time")>=14*DAY)rows.remove(k);
        }
    }
    String periodKey()throws Exception{
        if(!state.has("key"))state.put("key",key());
        return state.getString("key");
    }
    private boolean active(String h)throws Exception{
        if(pack==null||!pack.data.getBoolean("acceptReports")||!pack.data.getJSONObject("profiles").has(h))return false;
        JSONArray off=pack.data.getJSONArray("disabled");
        for(int i=0;i<off.length();i++)if(h.equals(off.get(i)))return false;
        return true;
    }
    private boolean sent(String h)throws Exception{return state.getJSONObject("sent").has(h);}
    private boolean statsSent(){return state.optBoolean("stats");}
    private void count(String h,String type,String name,String candidate,boolean hit)throws Exception{
        boolean incident=type.equals("kind");
        if(incident?sent(h):statsSent())return;
        String id=h+"|"+type+"|"+name+"|"+candidate;
        JSONObject row=rows.optJSONObject(id);
        if(row==null){
            if(rows.length()>=64){
                String worst=null;double low=Double.POSITIVE_INFINITY;
                for(String k:keys(rows)){
                    JSONObject other=rows.getJSONObject(k);
                    double score=(other.has("kind")?other.getInt("trials")*4:other.getInt("trials"))+(other.getLong("time")-now)/(14.0*DAY);
                    if(score<low){low=score;worst=k;}
                }
                if(low>=(incident?4:1))return;
                rows.remove(worst);
            }
            row=new JSONObject().put("host",h).put(type,name);
            if(!candidate.isEmpty())row.put("candidate",candidate);
            rows.put(id,row);
        }
        // At most one observation per source/dimension per search. Events require
        // separate time slots so a single burst of requests cannot form an alert.
        if(incident&&row.has("time")&&now-row.getLong("time")<60000)return;
        if(row.optInt("trials")>=1000)return;
        row.put("time",now).put("trials",1+row.optInt("trials")).put("hits",row.optInt("hits")+(hit?1:0));
    }
    void add(JSONObject input)throws Exception{
        only(input,"version","rows");
        if(pack==null||input.getLong("version")!=pack.version||state.optBoolean("paused"))return;
        JSONArray batch=input.getJSONArray("rows");require(batch.length()<=80);
        Set<String> seen=new HashSet<>();
        for(int i=0;i<batch.length();i++){
            JSONObject row=batch.getJSONObject(i);
            only(row,"host","genre","hit","kind","candidate","metric","value");
            String h=string(row.get("host"));
            if(!active(h)||!seen.add(h))continue;
            if(row.has("kind")){
                String kind=string(row.get("kind")),c=string(row.optString("candidate",""));
                boolean transfer=kind.equals("redirect")||kind.equals("discover");
                if(EVENTS.contains(kind)&&(transfer?host(c)&&!pack.data.getJSONObject("profiles").has(c):c.isEmpty())){
                    for(String k:keys(rows)){
                        JSONObject existing=rows.getJSONObject(k);
                        if(h.equals(existing.optString("host"))&&existing.has("kind")&&
                            ("recovered".equals(kind)!=("recovered".equals(existing.getString("kind")))))rows.remove(k);
                    }
                    count(h,"kind",kind,c,true);
                }
            }
            if(GENRES.contains(row.opt("genre"))&&row.opt("hit") instanceof Boolean)
                count(h,"genre",row.getString("genre"),"",row.getBoolean("hit"));
            if(METRICS.contains(row.opt("metric"))&&row.opt("value") instanceof Boolean)
                count(h,"metric",row.getString("metric"),"",row.getBoolean("value"));
        }
    }
    JSONObject packet()throws Exception{
        if(pack==null||state.optBoolean("paused"))return null;
        List<JSONObject> eligible=new ArrayList<>();
        for(String k:keys(rows)){
            JSONObject r=rows.getJSONObject(k);boolean event=r.has("kind");
            if(r.getInt("trials")<(event?3:12)||(event?sent(r.getString("host")):statsSent()))continue;
            eligible.add(r);
        }
        if(eligible.isEmpty())return null;
        eligible.sort((a,b)->{
            int c=Boolean.compare(b.has("kind"),a.has("kind"));
            return c!=0?c:Integer.compare(b.optInt("trials"),a.optInt("trials"));
        });
        JSONObject request=new JSONObject().put("consent",true).put("version",pack.version)
            .put("window",window).put("key",periodKey());
        JSONObject first=eligible.get(0);
        if(first.has("kind")){
            JSONObject event=new JSONObject().put("host",first.getString("host")).put("kind",first.getString("kind"))
                .put("attempts",first.getInt("trials"));
            if(first.has("candidate"))event.put("candidate",first.getString("candidate"));
            request.put("event",event);
        }else{
            JSONArray items=new JSONArray();
            for(JSONObject r:eligible){
                String label=r.has("genre")?"genre":"metric";
                items.put(new JSONObject().put("host",r.getString("host")).put(label,r.getString(label))
                    .put("trials",r.getInt("trials")).put("hits",r.getInt("hits")));
                if(items.length()==8)break;
            }
            request.put("items",items);
        }
        return request;
    }
    void acknowledge(JSONObject sent,String status,long serverWindow,long serverVersion)throws Exception{
        if(sent==null||!sent.optString("key").equals(state.optString("key"))||sent.optLong("window",-1)!=window)return;
        if(status.equals("paused")){state.put("paused",true);return;}
        if(status.equals("refresh")){
            if(serverVersion!=sent.optLong("version")||serverWindow!=window){
                rows=new JSONObject();state.put("rows",rows);
            }
            return;
        }
        if(!status.equals("received")&&!status.equals("duplicate"))return;
        if(sent.has("event")){
            String host=sent.getJSONObject("event").getString("host");
            state.getJSONObject("sent").put(host,true);
            for(String k:keys(rows))if(k.startsWith(host+"|kind|"))rows.remove(k);
        }else{
            state.put("stats",true);
            for(String k:keys(rows))if(!rows.getJSONObject(k).has("kind"))rows.remove(k);
        }
    }
}
