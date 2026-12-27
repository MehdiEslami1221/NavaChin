package ir.mehdieslami.navachin;

import java.util.*;
import java.util.concurrent.*;
import java.net.*;
import android.content.Context;
import org.json.*;
import static ir.mehdieslami.navachin.Feedback.DAY;
import static ir.mehdieslami.navachin.SyncTest.*;
import static ir.mehdieslami.navachin.KnowledgePack.only;

/** Real queue, serializer, scheduler entrypoint and SQLite, with a closed mock transport. */
final class SignalTest {
    static final long T=(window*14+1)*DAY+3600000;
    static String testKey;
    static JSONObject page(int n){
        JSONObject rules=new JSONObject().put("title","json:name").put("artist","json:byArtist");
        JSONObject a=new JSONObject().put("kind","track").put("rev",1).put("rules",rules)
            .put("page",String.format("%032x",n)).put("value",String.format("%032x",200+n));
        return new JSONObject().put("host",h).put("version",1).put("day",T/DAY).put("sample",a);
    }
    static void progress(PlaybackSample p){
        p.networkData();
        for(int i=0;i<16;i++)p.sample(500*i,500*i,true,false,1f);
        p.failed();
    }
    static void player(){
        List<Boolean> results=new ArrayList<>();
        PlaybackSample p=new PlaybackSample(results::add);
        for(int i=0;i<13;i++)p.sample(500*i,500*i,true,false,1f);
        p.failed(); // no fresh bytes
        p=new PlaybackSample(results::add);p.cancel();progress(p);
        p=new PlaybackSample(results::add);p.networkData();
        for(int i=0;i<=4;i++)p.sample(500*i,500*i,true,false,1f);
        p.seek();p.sample(2500,120000,true,false,1f);p.resumed();
        p.sample(3000,120500,false,false,1f);
        p.sample(3500,120500,true,true,1f);
        for(int i=0;i<6;i++)p.sample(4000+500*i,120500+500*i,true,false,1f);
        assert results.isEmpty();
        p.sample(7000,123500,true,false,1f);p.failed();p.failed();
        assert results.equals(List.of(true));
        p=new PlaybackSample(results::add);p.networkData();p.sample(0,0,true,false,1f);
        p.sample(500,120000,true,false,1f);p.failed();p.failed();
        assert results.equals(List.of(true,false));
    }
    static void responses()throws Exception{
        Map<String,String> headers=new HashMap<>();
        HttpURLConnection c=new HttpURLConnection(new URL("https://"+h)){
            public String getHeaderField(String name){return headers.get(name);}
            public String getContentType(){return "text/html; charset=utf-8";}
            public void disconnect(){}public void connect(){}public boolean usingProxy(){return false;}
        };
        headers.put("X-Android-Response-Source","NETWORK 200");
        assert SourceResponse.kind(c).equals("html")&&new SourceResponse.Refusal("",c,403).live;
        assert !new SourceResponse.Refusal("",c,304).live;
        for(String tag:List.of("CACHE 200","CONDITIONAL_CACHE 304")){
            headers.put("X-Android-Response-Source",tag);
            assert SourceResponse.kind(c).isEmpty()&&!new SourceResponse.Refusal("",c,403).live;
        }
        headers.clear();headers.put("Age","42");assert !SourceResponse.fresh(c);
        headers.clear();headers.put("CF-Cache-Status","HIT");assert !SourceResponse.fresh(c);
    }
    static void verify(JSONObject body,boolean live){
        assert body.toString().getBytes(java.nio.charset.StandardCharsets.UTF_8).length<=4096;
        assert body.getBoolean("consent")&&body.getLong("version")==1&&body.getString("key").matches("[a-f0-9]{32}");
        if(live){
            only(body,"version","day","key","consent","items");assert body.getLong("day")==T/DAY;
            JSONArray items=body.getJSONArray("items");assert items.length()>=1&&items.length()<=12;
            Set<String> hosts=new HashSet<>();
            for(int i=0;i<items.length();i++){
                JSONObject it=items.getJSONObject(i);
                only(it,"host","requests","access","parsed","starts","played");
                assert hosts.add(it.getString("host"));
                int req=it.getInt("requests"),ok=it.getInt("access"),parse=it.getInt("parsed");
                int starts=it.getInt("starts"),played=it.getInt("played");
                assert req+starts>0&&req<=20&&req>=ok&&ok>=parse&&parse>=0&&starts<=20&&starts>=played&&played>=0;
            }
        }else{
            only(body,"host","version","rev","window","key","consent","samples","kind","rules");
            assert body.getLong("window")==window&&body.getInt("rev")==1&&h.equals(body.getString("host"));
            assert body.getString("kind").equals("track")&&body.getInt("samples")==3;
            JSONObject r=body.getJSONObject("rules");only(r,"title","artist");
            assert r.getString("title").equals("json:name")&&r.getString("artist").equals("json:byArtist");
        }
    }
    static SearchSignals queue(JSONObject s,KnowledgePack pack,long at)throws Exception{
        return new SearchSignals(s,pack,at,true,true);
    }
    static void admission(KnowledgePack one,KnowledgePack two)throws Exception{
        JSONObject s=new JSONObject();
        SearchSignals q=queue(s,one,T);
        q.page(page(1));q.page(page(1));
        JSONObject clone=page(2);clone.getJSONObject("sample").put("value",page(1).getJSONObject("sample").get("value"));q.page(clone);
        q.page(page(2));q.page(page(3).put("version",2));q.page(page(3).put("day",T/DAY-1));
        q.page(page(3).put("host","unsupported.example"));
        JSONObject invalid=page(3);
        invalid.getJSONObject("sample").getJSONObject("rules").put("title","div.name");
        rejected(()->q.page(invalid));rejected(()->q.page(page(3).put("url","forbidden")));
        invalid.getJSONObject("sample").getJSONObject("rules").put("title","h1").remove("artist");
        rejected(()->q.page(invalid));
        assert q.next()==0;
        q.page(page(3));assert q.next()==T+SearchSignals.QUIET;
        assert q.prepare(testKey)==null;
        assert queue(new JSONObject(s.toString()),two,T).next()==0;
        assert queue(new JSONObject(s.toString()),one,T+14*DAY).next()==0;
        JSONObject b=new JSONObject(s.toString());queue(b,one,T).restriction(new JSONArray().put(h));
        assert queue(b,one,T).next()==0;
        KnowledgePack known=KnowledgePack.replay(one.chain,1);
        known.data.getJSONObject("profiles").getJSONObject(h).put("rules",page(1).getJSONObject("sample").getJSONObject("rules"));
        assert queue(new JSONObject(s.toString()),known,T).next()==0;
        known.data.getJSONArray("disabled").put(h);
        assert !queue(new JSONObject(),known,T).available(h);
        JSONObject rows=new JSONObject();
        SearchSignals cap=queue(rows,one,T);
        for(int i=0;i<25;i++){
            cap.count(h,false,i!=0,i>=2);cap.count(h,true,i!=0,false);
        }
        JSONObject it=rows.getJSONObject("batch").getJSONObject("rows").getJSONObject(h);
        assert it.getInt("requests")==20&&it.getInt("access")==19&&it.getInt("parsed")==18;
        assert it.getInt("starts")==20&&it.getInt("played")==19;
        JSONArray hosts=one.data.getJSONArray("hosts");
        for(int i=0;i<hosts.length();i++)cap.count(hosts.getString(i),false,true,true);
        SearchSignals.Delivery d=queue(rows,one,cap.next()).prepare(testKey);
        JSONObject live=new JSONObject(d.body);verify(live,true);
        assert live.getJSONArray("items").length()==12;
        assert queue(rows,one,T+DAY).next()==0&&!rows.has("batch");
        System.out.println("Structure threshold, duplicate content/paths, allowed fields, profile, disabled hosts, UTC expiry, 20/20 caps and 12 distinct sources passed");
    }
    static void status(KnowledgePack one,KnowledgePack two,boolean live)throws Exception{
        for(String result:List.of("received","duplicate","paused","400","405","415","409","429","503","0","malformed")){
            JSONObject s=new JSONObject();
            SearchSignals q=queue(s,one,T);
            if(live)q.count(h,false,false,false);
            else for(int i=1;i<=3;i++)q.page(page(i));
            long at=q.next();q=queue(s,one,at);
            SearchSignals.Delivery d=q.prepare(testKey);
            assert d.route.equals(live?"live":"structure");verify(new JSONObject(d.body),live);
            int code=result.matches("[0-9]+")?Integer.parseInt(result):200;
            q.complete(d,code,result,code==429?T+DAY+5000:0);
            if(code==409||result.equals("paused")){
                assert q.next()==0;
                JSONObject other=new JSONObject(s.toString());
                SearchSignals updated=queue(other,two,at);updated.afterSync();
                assert updated.next()==0;
                q.afterSync();assert q.next()>at;
            }else if(code==429){
                if(live){assert q.next()==0&&!s.has("batch");continue;}
                assert q.next()==T+DAY+5000;
            }else if(code==503||code==0||result.equals("malformed")){
                assert q.next()>=at+900000&&q.next()<at+990000;
            }else{
                assert q.next()==0;
                q.count(h,true,true,false);
                if(live)assert q.next()==0;
                else {
                    for(int i=4;i<=6;i++)q.page(page(i));
                    assert s.getJSONObject("groups").length()==0;
                    if(result.equals("received")){
                        q=queue(s,one,T+DAY);
                        for(int i=4;i<=6;i++)q.page(page(i).put("day",T/DAY+1));
                        assert q.next()==0;
                    }
                }
                continue;
            }
            long next=q.next();
            JSONObject reloaded=new JSONObject(s.toString());
            q=queue(reloaded,one,next);
            assert q.prepare(testKey).body.equals(d.body);
            if(code==503&&!live){
                for(int attempts=2;attempts<=7;attempts++){
                    q.complete(d,503,"",0);
                    if(attempts==7){assert q.next()==0;break;}
                    assert q.next()>next;next=q.next();
                    q=queue(reloaded,one,next);
                    assert q.prepare(testKey).body.equals(d.body);
                }
                assert next>T+7*DAY;
            }
        }
    }
    static void await(KnowledgeSync k,MainActivity ui)throws Exception{
        k.attach(ui,9);assert !ui.next().optBoolean("busy");
    }
    static Mock send(KnowledgeSync k,MainActivity ui,int status,String receipt)throws Exception{
        assert KnowledgeJob.next>now;
        now=KnowledgeJob.next+1;
        Mock m=new Mock(status,0,new JSONObject().put("receipt",receipt).toString());
        CountDownLatch done=new CountDownLatch(1);
        int n=calls.size();k.due(done::countDown);
        assert done.await(6,TimeUnit.SECONDS);ui.result();
        assert calls.size()==n+1&&mocks.isEmpty();
        return m;
    }
    static void integration(KnowledgePack one)throws Exception{
        now=T;
        var ctor=KnowledgeSync.class.getDeclaredConstructor(Context.class);ctor.setAccessible(true);
        Context app=new Context("signals");
        KnowledgeSync k=ctor.newInstance(app);MainActivity ui=new MainActivity();
        Mock initial=new Mock(200,1,seal(one.data).toString());
        k.attach(ui,1);ui.next();JSONObject boot=ui.result();
        assert boot.getInt("version")==1&&!boot.getBoolean("live")&&!boot.getBoolean("structure");
        assert initial.path.equals("/v5/sync");
        KnowledgeStore db=new KnowledgeStore(app);db.load();
        k.page(page(4).put("outcome",2).toString());assert k.playback(h)==null;
        k.consent(true);ui.next();assert k.playback(h)==null;
        k.optSignal("live",true);ui.next();k.optSignal("structure",true);ui.next();
        assert k.playback("cdn.gisomusic.com")==null;
        int n=calls.size();
        for(int i=1;i<=3;i++)k.page(page(i).put("outcome",i==3?1:2).toString());
        progress(k.playback(h));
        PlaybackSample fail=k.playback(h);fail.networkData();fail.failed();fail.failed();
        PlaybackSample stop=k.playback(h);stop.networkData();stop.cancel();stop.failed();
        k.playback(h).failed();
        await(k,ui);
        assert calls.size()==n&&KnowledgeJob.next==T+SearchSignals.QUIET;
        JSONObject row=db.signals().getJSONObject("batch").getJSONObject("rows").getJSONObject(h);
        assert row.getInt("requests")==3&&row.getInt("access")==3&&row.getInt("parsed")==2&&
            row.getInt("starts")==2&&row.getInt("played")==1;
        k.transfer(ui,14,"export","");JSONObject backup=ui.next();
        only(backup,"chain","ok");assert backup.getJSONArray("chain").length()==1;
        Mock failed=send(k,ui,503,"");
        assert failed.path.equals("/v5/live");
        // New process reads the frozen SQLite body. No sync on reopen.
        k=ctor.newInstance(app);await(k,ui);
        // An independent pattern can become due while the live retry is backing off.
        Mock first=send(k,ui,200,"received"),second=send(k,ui,200,"duplicate");
        Mock success=first.path.equals("/v5/live")?first:second,pattern=success==first?second:first;
        assert success.path.equals("/v5/live")&&Arrays.equals(failed.body.toByteArray(),success.body.toByteArray());
        JSONObject live=new JSONObject(success.body.toString("UTF-8"));verify(live,true);
        assert live.getJSONArray("items").getJSONObject(0).toString().equals(row.toString());
        assert pattern.path.equals("/v5/structure");
        JSONObject report=new JSONObject(pattern.body.toString("UTF-8"));verify(report,false);
        assert report.getString("key").equals(live.getString("key"))&&KnowledgeJob.next==0;
        now+=DAY;
        k.page(page(6).put("day",now/DAY).put("outcome",2).toString());await(k,ui);
        assert db.signals().has("batch");
        k.optSignal("live",false);ui.next();assert !db.signals().has("batch");
        k.optSignal("live",true);ui.next();
        PlaybackSample stale=k.playback(h);
        k.page(page(6).put("day",now/DAY).put("outcome",2).toString());await(k,ui);
        app.prefs.put("private",true);k.privacy();ui.next();
        assert k.playback(h)==null&&!db.signals().has("batch")&&!db.signals().has("groups")&&db.queue().length()==0;
        app.prefs.put("private",false);k.privacy();ui.next();progress(stale);await(k,ui);
        assert !db.signals().has("batch");
        app.network.online=false;progress(k.playback(h));await(k,ui);
        assert !db.signals().has("batch");app.network.online=true;
        k.page(page(6).put("day",now/DAY).put("outcome",0).toString());await(k,ui);
        assert db.signals().getJSONObject("batch").getJSONObject("rows").getJSONObject(h).getInt("access")==0;
        k.consent(false);ui.next();assert !db.signals().has("batch")&&!db.signals().has("groups");
        k.consent(true);ui.next();k.optSignal("live",true);ui.next();k.optSignal("structure",true);ui.next();
        k.page(page(6).put("day",now/DAY).put("outcome",2).toString());await(k,ui);
        JSONObject paused=new JSONObject(one.data.toString()).put("version",2).put("acceptReports",false);
        Mock sync=new Mock(200,2,seal(paused).toString());k.manual(ui,3);
        assert ui.result().getInt("version")==2&&sync.path.equals("/v5/sync");
        only(new JSONObject(sync.body.toString("UTF-8")),"version");
        assert !db.signals().has("batch")&&!db.signals().has("groups")&&k.playback(h)==null;
        assert mocks.isEmpty();
        System.out.println("Independent POSTs, fresh 3/3/2/2/1, no foreground reports, retry after restart, opt-out, private, offline, signed disable and backup exclusion passed");
    }
    static void run(KnowledgePack one,KnowledgePack two)throws Exception{
        JSONObject keyState=new JSONObject();testKey=new Feedback(keyState,one,T).periodKey();
        assert new Feedback(keyState,one,T+DAY).periodKey().equals(testKey);
        assert !new Feedback(keyState,one,T+14*DAY).periodKey().equals(testKey);
        player();responses();
        System.out.println("5s playback, pause, buffer, seek, manual stop, duplicate terminal callbacks, 304 and cache exclusions passed");
        admission(one,two);status(one,two,true);status(one,two,false);
        System.out.println("Both routes: receipts, 400/405/415/409/429/503, timeout, malformed response, multi-day outage, limited retries and rotation passed");
        integration(one);
    }
}
