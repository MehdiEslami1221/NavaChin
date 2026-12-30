package ir.mehdieslami.navachin;

import android.util.JsonReader;
import android.util.JsonToken;
import java.io.StringReader;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.regex.Pattern;
import org.json.*;

/** The only boundary at which external public knowledge becomes trusted. */
final class KnowledgePack {
    static final int MAX_CHAIN=4, MAX_BODY=265000;
    static final List<String> GENRES=Arrays.asList("pop","traditional","rap","religious","classic","remix","international","other");
    static final List<String> METRICS=Arrays.asList("dateTrust","timely","playable","fast","unique","structured","relevant");
    private static final String[] FIELDS={"hosts","disabled","quality","words","genres","acceptReports","metrics","aliases","dateRules","profiles","ageDays","sourceRoutes"};
    private static final Pattern NAME=Pattern.compile("(?=.{4,120}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\\.)+[a-z]{2,24}");
    private static final Pattern DENIED=Pattern.compile("(^|\\.)(google\\.com|bing\\.com|radiojavan\\.com|spotify\\.com|music\\.youtube\\.com|soundcloud\\.com|musicbrainz\\.org|localhost|local|internal|test|invalid|example|home|lan|arpa|onion|navachin\\.mehdieslami\\.ir)$");
    private static final Pattern RULE=Pattern.compile("h1|time|[.#][a-zA-Z][a-zA-Z0-9_-]{1,48}|json:(name|byArtist|image|datePublished)|meta:(og:title|og:image|music:musician|article:published_time)|a\\.[a-zA-Z0-9_-]{2,48}");
    private static final Pattern SEARCH=Pattern.compile("/[a-zA-Z0-9_/-]{0,60}\\?[a-zA-Z]{1,24}=\\{q\\}");
    static boolean host(String h){return h!=null&&NAME.matcher(h).matches()&&!DENIED.matcher(h).find();}
    static void require(boolean ok){if(!ok)throw new SecurityException("Invalid knowledge");}
    static String utf8(byte[] bytes)throws Exception{
        return StandardCharsets.UTF_8.newDecoder().decode(ByteBuffer.wrap(bytes)).toString();
    }
    // org.json's Android parser alone also accepts comments, single quotes and duplicate keys.
    static JSONObject parse(String s)throws Exception{
        try(JsonReader in=new JsonReader(new StringReader(s))){
            in.setLenient(false);
            Object result=read(in,0);
            require(result instanceof JSONObject && in.peek()==JsonToken.END_DOCUMENT);
            return (JSONObject)result;
        }
    }
    private static Object read(JsonReader in,int depth)throws Exception{
        require(depth<=12);
        switch(in.peek()){
            case BEGIN_OBJECT:
                JSONObject o=new JSONObject();in.beginObject();
                while(in.hasNext()){
                    String k=in.nextName();require(k.length()<=160&&!o.has(k));
                    o.put(k,read(in,depth+1));
                }
                in.endObject();return o;
            case BEGIN_ARRAY:
                JSONArray a=new JSONArray();in.beginArray();
                while(in.hasNext()){require(a.length()<1024);a.put(read(in,depth+1));}
                in.endArray();return a;
            case BOOLEAN:return in.nextBoolean();
            case NUMBER:
                String n=in.nextString();require(n.matches("0|[1-9][0-9]{0,15}"));
                long value=Long.parseLong(n);require(value<=9007199254740991L);return value;
            case STRING:return in.nextString();
            default:throw new SecurityException();
        }
    }
    static List<String> keys(JSONObject o){
        List<String> a=new ArrayList<>();Iterator<String> it=o.keys();
        while(it.hasNext())a.add(it.next());
        return a;
    }
    static void only(JSONObject o,String... fields){require(Arrays.asList(fields).containsAll(keys(o)));}
    static String string(Object x){require(x instanceof String);return (String)x;}
    static long integer(Object x,long min,long max){
        require(x instanceof Long||x instanceof Integer);
        long v=((Number)x).longValue();require(min<=v&&v<=max);return v;
    }
    private static long version(JSONObject o,String key)throws Exception{return integer(o.get(key),1,9007199254740991L);}
    private static Set<String> names(JSONArray a)throws Exception{
        Set<String> out=new HashSet<>();
        for(int i=0;i<a.length();i++){
            String h=string(a.get(i));require(host(h)&&out.add(h));
        }
        return out;
    }
    private static void dictionary(JSONArray a,boolean alias)throws Exception{
        require(a.length()<=(alias?100:200));Set<String> seen=new HashSet<>();
        Pattern word=Pattern.compile(alias?"[-a-zA-Z0-9 .‌آ-غف-ی]{2,64}":"[ء-غف-يپچژگکیۀآ‌ ]{2,48}");
        for(int i=0;i<a.length();i++){
            JSONArray row=a.getJSONArray(i);require(row.length()==2);
            String left=string(row.get(0)),right=string(row.get(1));
            require(!left.equals(right)&&seen.add(left.toLowerCase(Locale.ROOT)));
            for(String s:new String[]{left,right})require(word.matcher(s).matches()&&s.trim().equals(s));
        }
    }
    private static void values(JSONArray a,String... expected)throws Exception{
        require(a.length()==expected.length);
        for(int i=0;i<a.length();i++)require(expected[i].equals(a.get(i)));
    }
    static void validate(JSONObject p)throws Exception{
        require(p.length()==FIELDS.length+(p.has("sourceRoutes")?2:1)&&integer(p.get("schema"),5,5)==5);
        for(String k:FIELDS)if(!k.equals("sourceRoutes"))require(p.has(k));
        version(p,"version");
        Set<String> hosts=names(p.getJSONArray("hosts")),disabled=names(p.getJSONArray("disabled"));
        require(hosts.size()<=80&&disabled.size()<hosts.size()&&hosts.containsAll(disabled));
        if(p.has("sourceRoutes")){
            JSONObject routes=p.getJSONObject("sourceRoutes");
            only(routes,"navaapp.com","vaezin.com");
            for(String h:keys(routes)){
                require(hosts.contains(h)&&!disabled.contains(h)&&!p.getJSONObject("profiles").getJSONObject(h).has("search"));
                JSONObject r=routes.getJSONObject(h);
                require("religious".equals(r.get("genre"))&&integer(r.get("limit"),6,6)==6);
                if(h.equals("navaapp.com")){
                    only(r,"adapter","genre","limit","search");
                    require("nava-v1".equals(r.get("adapter"))&&"/search/{q}?tab=nava".equals(r.get("search")));
                }else{
                    only(r,"adapter","genre","limit","detail","archive");
                    require("vaezin-v1".equals(r.get("adapter"))&&"/{slug}/".equals(r.get("detail"))&&
                            "/category/homepost/sokhanraniha/".equals(r.get("archive")));
                }
            }
        }
        require(p.get("acceptReports") instanceof Boolean);
        require(Arrays.asList(7L,14L,30L,60L,90L).contains(integer(p.get("ageDays"),7,90)));
        values(p.getJSONArray("genres"),GENRES.toArray(new String[0]));
        dictionary(p.getJSONArray("aliases"),true);dictionary(p.getJSONArray("words"),false);
        JSONObject q=p.getJSONObject("quality"),m=p.getJSONObject("metrics"),profiles=p.getJSONObject("profiles");
        for(String key:keys(q)){
            String[] parts=key.split("@",-1);
            require(hosts.contains(parts[0])&&(parts.length==1||parts.length==2&&GENRES.contains(parts[1])));
            integer(q.get(key),0,100);
        }
        for(String h:keys(m)){
            require(hosts.contains(h));JSONObject entry=m.getJSONObject(h);
            for(String k:keys(entry)){require(METRICS.contains(k));integer(entry.get(k),0,100);}
        }
        require(profiles.length()==hosts.size());Set<String> ids=new HashSet<>();
        for(String h:hosts){
            JSONObject profile=profiles.getJSONObject(h);only(profile,"id","rev","rules","search");
            String id=string(profile.get("id"));require(host(id)&&ids.add(id));version(profile,"rev");
            JSONObject rules=profile.getJSONObject("rules");only(rules,"title","artist","cover","published","track");
            for(String k:keys(rules))require(RULE.matcher(string(rules.get(k))).matches());
            if(profile.has("search")){
                String s=string(profile.get("search"));require(!s.startsWith("//")&&SEARCH.matcher(s).matches());
            }
        }
        JSONObject d=p.getJSONObject("dateRules");
        only(d,"revision","weights","verified","weak","ignored","future","agreementDays");
        integer(d.get("revision"),1,1);integer(d.get("agreementDays"),0,7);
        require("exclude".equals(d.get("future")));
        values(d.getJSONArray("verified"),"official","catalog","recording");
        values(d.getJSONArray("weak"),"page","archive","url","firstSeen");
        values(d.getJSONArray("ignored"),"modified","title","bitrate","upload");
        JSONArray weights=d.getJSONArray("weights");require(weights.length()==7);
        int sum=0;for(int i=0;i<7;i++)sum+=integer(weights.get(i),0,100);
        require(sum==100);
    }
    static final class MissingBase extends Exception {}
    final JSONObject data;
    final JSONArray chain;
    final long version;
    private KnowledgePack(JSONObject pack,JSONArray history)throws Exception{
        validate(pack);data=pack;chain=history;version=pack.getLong("version");
    }
    static KnowledgePack apply(KnowledgePack active,JSONObject envelope,long floor,boolean full)throws Exception{
        only(envelope,"kid","algorithm","payload","signature");
        String payload=string(envelope.get("payload")),sig=string(envelope.get("signature"));
        byte[] raw=VerifyPack.verify(string(envelope.get("kid")),string(envelope.get("algorithm")),payload,sig);
        require(Base64.getEncoder().encodeToString(raw).equals(payload)&&
            Base64.getEncoder().encodeToString(Base64.getDecoder().decode(sig)).equals(sig));
        JSONObject msg=parse(utf8(raw));
        integer(msg.get("schema"),5,5);
        long next=version(msg,"version");require(next>=floor);
        JSONArray history=new JSONArray();
        if(msg.has("changes")||msg.has("base")){
            only(msg,"version","schema","base","changes");
            JSONObject changes=msg.getJSONObject("changes");only(changes,FIELDS);
            long base=version(msg,"base");require(next>base);
            if(full||active==null||base!=active.version||active.chain.length()>=MAX_CHAIN)throw new MissingBase();
            JSONObject merged=new JSONObject(active.data.toString());
            for(String key:keys(changes))merged.put(key,changes.get(key));
            msg=merged.put("version",next);
            for(int i=0;i<active.chain.length();i++)history.put(active.chain.get(i));
        }else if(active!=null)require(next>=active.version&&(full||next>active.version));
        return new KnowledgePack(msg,history.put(envelope));
    }
    static KnowledgePack replay(JSONArray history,long floor)throws Exception{
        require(history.length()>0&&history.length()<=MAX_CHAIN);
        KnowledgePack result=null;
        for(int i=0;i<history.length();i++){
            result=apply(result,history.getJSONObject(i),result==null?0:result.version,i==0);
            require(result.chain.length()==i+1);
        }
        require(result.version>=floor);return result;
    }
}
