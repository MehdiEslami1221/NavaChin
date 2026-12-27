package ir.mehdieslami.navachin;

import java.util.*;
import org.json.*;
import static ir.mehdieslami.navachin.KnowledgePack.*;
import static ir.mehdieslami.navachin.Feedback.DAY;

/**
 * Two independent outboxes. Only KnowledgeSync's serial executor opens this row.
 * A single SQLite replacement commits both sides of each observation together.
 * The per-day sent flags survive cancellation, but carry no samples or user key.
 */
final class SearchSignals {
    static final String STRUCTURE="structure", LIVE="live";
    static final long QUIET=30*60000L, SPACING=15*60000L;
    static final int MAX_GROUPS=48, MAX_SAMPLES=12;
    private static final List<String> KINDS=Arrays.asList("track","category","remix","search");
    private static final String[] COUNTERS={"requests","access","parsed","starts","played"};
    private final KnowledgePack pack;
    private final JSONObject s;
    private final long now,day,window;
    private final boolean structure,live;
    private final Set<String> blocked=new HashSet<>();

    SearchSignals(JSONObject state,KnowledgePack current,long time,boolean patterns,boolean health)throws Exception{
        s=state;pack=current;now=time;day=now/DAY;window=day/14;
        boolean allowed=pack!=null&&pack.data.getBoolean("acceptReports");
        structure=allowed&&patterns;live=allowed&&health;
        JSONArray off=s.optJSONArray("blocked");
        if(off!=null)for(int i=0;i<off.length();i++)blocked.add(off.getString(i));
        if(allowed){
            JSONArray disabled=pack.data.getJSONArray("disabled");
            for(int i=0;i<disabled.length();i++)blocked.add(disabled.getString(i));
        }
        if(s.optLong("day",-1)!=day){
            resetLive();s.remove("sent");s.remove("done");s.put("day",day);
        }
        if(s.optLong("window",-1)!=window||s.optLong("version")!=(pack==null?0:pack.version)){
            // Never stamp evidence from the old version with a new version.
            resetLive();resetPatterns();
            if(s.optLong("version")!=(pack==null?0:pack.version))s.remove("known");
            s.put("window",window).put("version",pack==null?0:pack.version);
        }
        if(!live)resetLive();
        if(!structure){resetPatterns();s.remove("known");}
        if(!allowed||!patterns&&!health){s.remove("paused");s.remove("refresh");}
        prune();
    }
    // A canceled send may already have reached the server. Keep just the daily
    // exclusion, never a body, a digest or a period key after withdrawal.
    private void resetPatterns()throws Exception{
        JSONObject groups=s.optJSONObject("groups");
        if(groups!=null)for(String id:keys(groups)){
            if(groups.getJSONObject(id).has("packet"))child(s,"sent").put(id,true);
        }
        s.remove("groups");
    }
    private void resetLive()throws Exception{
        if(s.optJSONObject("batch")!=null&&s.getJSONObject("batch").has("packet"))s.put("done",true);
        s.remove("batch");
    }
    private static JSONObject child(JSONObject parent,String key)throws Exception{
        if(!parent.has(key))parent.put(key,new JSONObject());
        return parent.getJSONObject(key);
    }
    private JSONObject profile(String h)throws Exception{
        if(pack==null||!host(h)||blocked.contains(h))return null;
        JSONObject p=pack.data.getJSONObject("profiles").optJSONObject(h);
        return p==null||blocked.contains(p.getString("id"))?null:p;
    }
    private void prune()throws Exception{
        JSONObject groups=s.optJSONObject("groups"),batch=s.optJSONObject("batch");
        if(groups!=null)for(String id:keys(groups)){
            JSONObject g=groups.getJSONObject(id),p=profile(g.getString("host"));
            if(p==null||p.optLong("rev",1)!=g.getLong("rev")||g.getLong("first")+14*DAY<=now||
               !different(p,g.getString("kind"),g.getJSONObject("rules"))){
                if(g.has("packet"))child(s,"sent").put(id,true);
                groups.remove(id);
            }
        }
        if(batch!=null){
            JSONObject rows=batch.getJSONObject("rows");
            for(String h:keys(rows))if(profile(h)==null){
                // An in-flight batch may only be retried byte-for-byte.
                if(batch.has("packet")){resetLive();return;}
                rows.remove(h);
            }
            if(rows.length()==0)s.remove("batch");
        }
    }
    void restriction(JSONArray ids)throws Exception{
        require(ids.length()<=200);
        JSONArray allowed=new JSONArray();
        for(int i=0;i<ids.length();i++){
            String id=string(ids.get(i));require(host(id));
            if(pack==null)continue;
            JSONObject specs=pack.data.getJSONObject("profiles");
            for(String h:keys(specs)){
                if(id.equals(h)||specs.getJSONObject(h).getString("id").equals(id)){
                    allowed.put(id);break;
                }
            }
        }
        // Recreate this object after changing the local exclusions.
        s.put("blocked",allowed);
    }
    void afterSync() {
        s.remove("refresh");s.remove("paused");
    }
    private boolean stop(){return s.optBoolean("paused")||s.optBoolean("refresh");}
    boolean available(String h)throws Exception{return !stop()&&profile(h)!=null;}
    // Fresh terminal results only. Native playback calls this directly; WebView
    // has no operation for adding player counts or supplying primary totals.
    void count(String h,boolean playback,boolean access,boolean parsed)throws Exception{
        if(!live||!available(h)||s.optBoolean("done"))return;
        JSONObject batch=child(s,"batch");
        if(batch.has("packet"))return;
        JSONObject rows=child(batch,"rows");
        if(!rows.has(h)&&rows.length()>=80)return;
        JSONObject row=child(rows,h);
        String total=playback?"starts":"requests";
        if(row.optInt(total)>=20)return;
        if(!row.has("host")){
            row.put("host",h);
            for(String field:COUNTERS)row.put(field,0);
        }
        row.put(total,row.getInt(total)+1);
        if(access){
            String good=playback?"played":"access";
            row.put(good,row.getInt(good)+1);
            if(!playback&&parsed)row.put("parsed",row.getInt("parsed")+1);
        }
        // Prefer a quiet half-hour, with a hard bound and no midnight rollover.
        if(!batch.has("first"))batch.put("first",now);
        batch.put("at",Math.min((day+1)*DAY-30000,Math.min(now+QUIET,batch.getLong("first")+3*QUIET)));
    }
    private static void validateRules(String kind,JSONObject r)throws Exception{
        require(KINDS.contains(kind));only(r,"title","artist","cover","published");
        require(Arrays.asList("json:name","meta:og:title","h1").contains(r.get("title")));
        if(r.has("artist")||"track".equals(kind))
            require(Arrays.asList("json:byArtist","meta:music:musician").contains(r.get("artist")));
        if(r.has("cover"))require(Arrays.asList("json:image","meta:og:image").contains(r.get("cover")));
        if(r.has("published"))require(Arrays.asList("json:datePublished","meta:article:published_time","time").contains(r.get("published")));
    }
    private static boolean different(JSONObject profile,String kind,JSONObject rules)throws Exception{
        validateRules(kind,rules);
        if(!"track".equals(kind))return true; // list rules are diagnostic only
        JSONObject old=profile.getJSONObject("rules");
        for(String k:keys(rules))if(!rules.get(k).equals(old.opt(k)))return true;
        return false;
    }
    private static String signature(JSONObject rules)throws Exception{
        StringBuilder b=new StringBuilder();
        for(String name:new String[]{"title","artist","cover","published"})b.append('|').append(rules.optString(name,""));
        return b.toString();
    }
    void page(JSONObject x)throws Exception{
        only(x,"host","version","day","outcome","sample");
        if(pack==null||integer(x.get("version"),1,9007199254740991L)!=pack.version||
           integer(x.get("day"),0,9007199254740991L)!=day)return;
        String h=string(x.get("host"));
        if(!available(h))return;
        if(x.has("outcome")){
            int result=(int)integer(x.get("outcome"),0,2);
            count(h,false,result>0,result==2);
        }
        if(!structure||!x.has("sample"))return;
        JSONObject a=x.getJSONObject("sample"),p=profile(h);
        only(a,"kind","rev","rules","page","value");
        String kind=string(a.get("kind")),id=h+"|"+kind;
        String page=string(a.get("page")),value=string(a.get("value"));
        long rev=integer(a.get("rev"),1,9007199254740991L);
        require(page.matches("[a-f0-9]{32}")&&value.matches("[a-f0-9]{32}"));
        JSONObject rules=a.getJSONObject("rules");
        if(rev!=p.optLong("rev",1)||!different(p,kind,rules))return;
        String sig=signature(rules);
        if(sig.equals(child(s,"known").optString(id))||child(s,"sent").has(id))return;
        JSONObject groups=child(s,"groups"),g=groups.optJSONObject(id);
        if(g!=null&&(g.has("packet")||g.getJSONObject("pages").has(page)))return;
        if(g==null||!sig.equals(signature(g.getJSONObject("rules")))){
            if(g!=null&&g.has("at"))return;
            if(g==null&&groups.length()>=MAX_GROUPS){
                String oldest=null;
                for(String k:keys(groups)){
                    JSONObject other=groups.getJSONObject(k);
                    if(!other.has("at")&&(oldest==null||other.getLong("first")<groups.getJSONObject(oldest).getLong("first")))oldest=k;
                }
                if(oldest==null)return;
                groups.remove(oldest);
            }
            g=new JSONObject().put("host",h).put("rev",rev).put("kind",kind).put("rules",rules)
                .put("first",now).put("pages",new JSONObject());
            groups.put(id,g);
        }
        JSONObject pages=g.getJSONObject("pages");
        if(pages.length()>=MAX_SAMPLES)return;
        for(String k:keys(pages))if(value.equals(pages.getString(k)))return;
        pages.put(page,value);
        if(pages.length()>=3&&!g.has("at"))g.put("at",now+QUIET);
    }
    static final class Delivery {
        final String route,id,body;
        final long day,version;
        Delivery(String path,String group,String text,long d,long v){
            route=path;id=group;body=text;day=d;version=v;
        }
    }
    private long due(JSONObject row){
        if(row==null||!row.has("at"))return Long.MAX_VALUE;
        long limited=s.optLong(row.has("rows")?"liveBlock":"patternBlock");
        return Math.max(limited,Math.max(row.optLong("at"),s.optLong("delay")));
    }
    long next()throws Exception{
        if(stop())return 0;
        long at=due(s.optJSONObject("batch"));
        JSONObject groups=s.optJSONObject("groups");
        if(groups!=null)for(String id:keys(groups))at=Math.min(at,due(groups.getJSONObject(id)));
        return at==Long.MAX_VALUE?0:at;
    }
    private JSONObject item(String h,JSONObject r)throws Exception{
        require(available(h));
        JSONObject out=new JSONObject().put("host",h);
        for(String k:COUNTERS)out.put(k,integer(r.get(k),0,20));
        require(out.getInt("parsed")<=out.getInt("access")&&out.getInt("access")<=out.getInt("requests")&&
            out.getInt("played")<=out.getInt("starts")&&out.getInt("starts")+out.getInt("requests")>0);
        return out;
    }
    Delivery prepare(String key)throws Exception{
        if(next()==0||next()>now)return null;
        require(key.matches("[a-f0-9]{32}"));
        JSONObject row=s.optJSONObject("batch"),groups=s.optJSONObject("groups");
        boolean isLive=due(row)<=now;
        String id="";
        if(!isLive){
            row=null;
            if(groups!=null)for(String k:keys(groups)){
                JSONObject group=groups.getJSONObject(k);
                if(due(group)<=now&&due(group)<due(row)){row=group;id=k;}
            }
        }
        if(row==null)return null;
        JSONObject body=new JSONObject().put("version",pack.version).put("key",key).put("consent",true);
        if(isLive){
            JSONObject rows=row.getJSONObject("rows");
            List<String> names=keys(rows);
            if(!row.has("selection")){
                Collections.shuffle(names);
                JSONArray selected=new JSONArray();
                for(int i=0;i<Math.min(12,names.size());i++)selected.put(names.get(i));
                row.put("selection",selected);
            }
            JSONArray selection=row.getJSONArray("selection"),items=new JSONArray();
            require(selection.length()>0&&selection.length()<=12);
            Set<String> seen=new HashSet<>();
            for(int i=0;i<selection.length();i++){
                String h=selection.getString(i);require(seen.add(h));
                items.put(item(h,rows.getJSONObject(h)));
            }
            body.put("day",day).put("items",items);
        }else{
            String h=row.getString("host"),kind=row.getString("kind");
            require(available(h)&&row.getLong("rev")==profile(h).optLong("rev",1));
            require(different(profile(h),kind,row.getJSONObject("rules")));
            int n=row.getJSONObject("pages").length();require(n>=3&&n<=1000);
            body.put("host",h).put("kind",kind).put("window",window).put("samples",n)
                .put("rev",row.getLong("rev")).put("rules",row.getJSONObject("rules"));
        }
        String bytes=body.toString();
        require(bytes.getBytes(java.nio.charset.StandardCharsets.UTF_8).length<=4096);
        if(row.has("packet")){
            // Revalidate the exact allowlisted packet from disk before reuse.
            JSONObject frozen=parse(row.getString("packet"));
            require(frozen.toString().equals(parse(bytes).toString()));
            bytes=row.getString("packet");
        }else row.put("packet",bytes);
        s.put("delay",now+SPACING);
        return new Delivery(isLive?LIVE:STRUCTURE,id,bytes,day,pack.version);
    }
    void complete(Delivery sent,int status,String receipt,long retryAfter)throws Exception{
        boolean health=LIVE.equals(sent.route);
        if(pack==null||sent.version!=pack.version||sent.day/14!=window||health&&sent.day!=day)return;
        JSONObject groups=s.optJSONObject("groups");
        JSONObject row=health?s.optJSONObject("batch"):groups==null?null:groups.optJSONObject(sent.id);
        if(row==null||!sent.body.equals(row.optString("packet")))return;
        boolean accepted=status==200&&("received".equals(receipt)||"duplicate".equals(receipt));
        if(status==200&&"paused".equals(receipt)){s.put("paused",true);return;}
        if(status==409){s.put("refresh",true);return;}
        if(status==429){
            long until=Math.max((day+1)*DAY,retryAfter);
            s.put(health?"liveBlock":"patternBlock",until);
            if(!health){row.put("at",until);return;}
        }else if(!accepted&&status!=400&&status!=405&&status!=415){
            int failures=row.optInt("failures")+1;
            if(failures<=6){
                long at=Math.max(retryAfter,KnowledgeSync.later(now,failures));
                row.put("failures",failures).put("at",at);
                if(retryAfter>now)s.put(health?"liveBlock":"patternBlock",retryAfter);
                return;
            }
        }
        if(health){s.put("done",true);s.remove("batch");}
        else{
            if(accepted)child(s,"known").put(sent.id,signature(row.getJSONObject("rules")));
            child(s,"sent").put(sent.id,true);groups.remove(sent.id);
        }
    }
}
