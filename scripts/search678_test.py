"""Search regression checks for build 678. All requests use synthetic local replies.

Uses Python 3.10+ and Playwright. Run at the repository root.
CHROME can override Chromium and NAVA_ASSETS can point to an unpacked APK.
"""
import json
import os
import re
from contextlib import contextmanager
from pathlib import Path

from playwright.sync_api import sync_playwright


ROOT = Path(os.environ.get("NAVA_ASSETS", "app/src/main/assets")).resolve()
if not (ROOT / "index.html").is_file():
    raise SystemExit("Set NAVA_ASSETS to the app's local assets directory.")
BUNDLE = json.loads((ROOT / "knowledge-base.json").read_text(encoding="utf-8"))
ARTIST = "یاس"
ALBUM = "آلبوم جنگل آسفالت از سروش هیچکس"

BRIDGE = r"""
window.audit={requests:[], operations:[], local:[], offline:false};
const a=audit;
window.Nava={
    jobs:()=> '[]', local:()=>JSON.stringify(a.local), stats:()=> '{}',
    network:()=>a.offline?'offline':'online', shared:()=>'', api:()=>34,
    music:(op)=>a.operations.push('player-'+op),
    knowledge:(id,op)=>{
        a.operations.push(op);
        if(op==='boot')setTimeout(()=>window.postMessage('nc5:state:'+id+':'+JSON.stringify({
            version:0,pack:window.auditPack,last:0,consent:false,busy:false}),'*'),4)
    },
    request:(id,url,probe)=>{
        const u=new URL(url), host=u.hostname, wp=u.pathname.startsWith('/wp-json/');
        a.requests.push({host, url, probe:Boolean(probe), wp});
        let body='<html><body></body></html>', type='html';
        if(probe){body='mp3|80000';type=''}
        else if(wp){body='[]';type='json'}
        else if(host==='archive.org'){body='{"response":{"docs":[]}}';type='json'}
        else if(['itunes.apple.com','api.openverse.org'].includes(host)){body='{"results":[]}';type='json'}
        else{
            const links=names=>names.map(name=>'<a href="/'+encodeURIComponent(name)+'.mp3">test</a>').join('');
            const first=a.requests.length===1;
            if(a.size && (first || host==='musico.ir')){
                const start=first?1:a.size+1, count=first?a.size:10-a.size;
                const names=Array.from({length:count},(_,i)=>{
                    const n=start+i;
                    return (a.album?String(n).padStart(2,'0')+' - ':'یاس - ')+'قطعه '+n
                });
                body=(a.album?'<h1>دانلود آلبوم جنگل آسفالت از سروش هیچکس</h1>':'')+links(names);
            }
            if(first && a.rows)body=links(a.rows);
            if(first && a.schema)body='<script type="application/ld+json">'+JSON.stringify(a.schema)+'</script>';
        }
        setTimeout(()=>answer(id,body,'',type),4);
    }
};
"""
REPORT = """() => ({
    economy:economy6,
    pages:result.pages,
    requests:audit.requests.length,
    indexCalls:audit.requests.filter(x=>x.wp).length,
    fileChecks:audit.requests.filter(x=>x.probe).length,
    sources:new Set(audit.requests.map(x=>x.host)).size,
    firstEight:audit.requests.filter(x=>!x.probe).slice(0,8).map(x=>x.host),
    reachedSecondSource:audit.requests.some(x=>x.host==='musico.ir'),
    queue:result.todo.length,
    visible:visible().map(x=>x.key),
    scores:Array.from(result.ranks.entries()),
    errors:result.errors,
    mode:result.info5.mode,
    stored:Store5.has('tracks')?Store5.read('tracks').length:null,
    history:historyList.length,
    operations:audit.operations
})"""


def wait_until(page, expression):
    for _ in range(600):
        if page.evaluate(expression):
            return
        page.wait_for_timeout(40)
    raise RuntimeError(f"Timed out while checking {expression}")


@contextmanager
def isolated(browser):
    context = browser.new_context(viewport={"width": 380, "height": 780},
                                  offline=True, service_workers="block")
    context.route(re.compile("^https?://"), lambda route: route.abort())
    try:
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda exc: errors.append(str(exc)))
        page.set_default_timeout(25000)
        page.add_init_script("window.auditPack=" + json.dumps(BUNDLE) + ";\n" + BRIDGE)
        page.goto((ROOT / "index.html").as_uri())
        page.wait_for_selector("body.rendered21")
        wait_until(page, "Knowledge5.pack().schema===5")
        yield page
        if errors:
            raise RuntimeError(errors)
    finally:
        context.close()


def search(page, q, *, more=False, economy=False, private=False, **fixture):
    page.evaluate("""v=>{
        Object.assign(audit,v.fixture);
        Nava.powerLimits=()=>v.economy?2:0;
        refreshPower6();
        nova.privateMode=v.private;
        query=v.q;
        if(v.more) audit.requests=[];
        begin(true,v.more)
    }""", dict(q=q, more=more, economy=economy, private=private, fixture=fixture))
    wait_until(page, "!run && result!==null")
    data = page.evaluate(REPORT)
    if data["errors"]:
        raise RuntimeError(data)
    return data


def run(browser):
    for album in (False, True):
        for size in (3, 4):
            q = ALBUM if album else ARTIST
            with isolated(browser) as p:
                out = search(p, q, size=size, album=album)
                assert len(out['visible']) == 10 and out['reachedSecondSource'], out
                assert out['operations'] == ['boot'], out['operations']
                if album:
                    assert p.evaluate("visible().map(x=>x.order)")==list(range(1,11))
                if size==4 and out['queue']:
                    probed="audit.requests.filter(x=>x.probe).map(x=>x.url)"
                    old_probes=set(p.evaluate(probed))
                    more = search(p,q,more=True)
                    assert set(more['visible'])==set(out['visible'])
                    assert not old_probes.intersection(p.evaluate(probed)),more
    print("Both splits of the artist and album, order, continuation, no sync passed",flush=True)
    for q in ["ابی گریز","سخنرانی دانشمند"]:
        for economy in (False, True):
            with isolated(browser) as p:
                out = search(p,q,economy=economy)
                religious = {"vaezin.com","navaapp.com"}
                in_first = religious.intersection(out["firstEight"])
                assert in_first==(religious if q.startswith("سخنرانی") else set()),out
                assert out["requests"] <= (24 if economy else 49),out
                if not economy:
                    assert out["sources"]==len(BUNDLE["hosts"]),out
    print("Source coverage, special routes and economy passed",flush=True)
    credits=[]
    for noise in (0,90):
        with isolated(browser) as p:
            p.evaluate("save('sourcePlan8',{off:auditPack.hosts.slice(1)})")
            rows = ["یاس - آزمون"] + [f"نام فرضی - قطعه {i}" for i in range(noise)]
            out=search(p,ARTIST,rows=rows)
            assert len(out['visible'])==1,out
            rec = p.evaluate("""()=>Store5.read('sourceLearning5').map(JSON.parse)
                .find(x=>x.id===auditPack.hosts[0])""")
            credits.append(rec["history"]["mean"])
            assert rec["irrelevant"]==noise
            # History is independent of play/download evidence. Credit once
            # on a real transition and never credit an unrecognized mirror.
            assert p.evaluate("""()=>{
                const t=visible()[0],host=auditPack.hosts[0];
                const n=()=>Knowledge5.backup().learning.find(x=>x.id===host).metrics.playable.n;
                const j={id:'one',key:t.key,title:t.title,quality:'auto',downloadHost:host,state:'running',position:0};
                const delta=(seq,state,h)=>{Nava.changes=()=>JSON.stringify([seq,seq===1,[{...j,state,downloadHost:h}]]);syncJobs()};
                const before=n();delta(1,'running',host);delta(2,'done',host);delta(3,'done',host);
                delta(4,'running','invalid.example');delta(5,'done','invalid.example');
                nova.privateMode=true;delta(6,'running',host);delta(7,'done',host);
                return n()===before+1
            }""")
    assert credits[0]>credits[1]+15,credits
    print("Top-20 relevance, download completion, origin and privacy passed",credits,flush=True)
    with isolated(browser) as p:
        ev=p.evaluate
        assert ev("""()=>{
           const rank=(q,artist,title)=>{
            const info5=Knowledge5.analyze(q),intent=info5.intent,term=intent?.text||info5.q;
            return intentRank({intent,info5,query:q,words:musicWords(term),term},{title,artist})
           };
           const kind=q=>Knowledge5.analyze(q).intent?.kind;
           return rank('ابی گریز','Ebi','Goriz')===115&&
            rank('سیاوش قمیشی پرنده مهاجر','Siavash Ghomayshi','Parandeh Mohajer')===115&&
            rank('آوا میمیرم','Ava','Mimiram')===115&&rank('آوا میمیرم','آوا','می‌میرم')===115&&
            rank('یاس','یاس و مهمان','همکاری')>=80&&rank('آبی','ابی','شب')<80&&
            rank('بی علی بی خدایی','گروه','بی علی بی خدایی')>=94&&
            rank('دل دل','کیان','دل دل')>=94&&rank('دل دل','کیان','دل')<80&&rank('دل','کیان','دل دل')<80&&
            rank('باران عشق','کیان','عشق باران')<80&&
            kind('جنگل آسفالت سروش هیچکس')==='album'&&kind('آهنگ جنگل آسفالت سروش هیچکس')==='song'&&
            kind('آبی')!=='artist'&&['یاس','Yas','رضا پیشرو'].every(q=>Knowledge5.analyze(q).style==='rap')&&
            Knowledge5.analyze('علیرضا امین روان حس دیوونگی من').intent.artist==='علیرضا امین روان'&&
            recordingId('آوا','می‌میرم')===recordingId('Ava','Mimiram')&&
            recordingId('آوا','می‌میرم')!==recordingId('Ava','Mimiram Remix')
        }""")
        assert ev("""()=>{
            const same=['کیان','امید'].map(artist=>({artist,title:'باران عشق'}));
            const test=(q,t)=>voiceMatches(q,[t]).length===0;
            return voiceMatches('باران عشق',same).length===0&&
             test('باران عشق',{artist:'کیان',title:'عشق باران'})&&test('دل دل',{title:'دل'})&&
             test('ابی گریز',{artist:'داریوش',title:'گریز'})&&
             test('ابی گریز',{artist:'ابی',title:'گریز ریمیکس'})&&
             test('یاس',{artist:'یاس',title:'آزمون'})&&test('آلبوم جنگل آسفالت از هیچکس',{artist:'هیچکس',title:'جنگل آسفالت'})
        }""")
        assert ev("""()=>{
            audit.local=['عشق باران','باران عشق'].map((title,i)=>({title,artist:'کیان',key:'synthetic-'+i,id:'synthetic-'+i}));
            const original=launchList;let title;
            launchList=(rows,i)=>{title=rows[i].title};
            try{widgetVoiceResult('باران عشق');return title}finally{launchList=original}
        }""")=='باران عشق'
        # Native version stamp invalidates the index even with an unchanged item count.
        ev("""()=>{audit.rev=1;Nava.localRevision=()=>audit.rev;Nava.local=()=>{
          audit.reads=(audit.reads||0)+1;return JSON.stringify(audit.local)};
          audit.local=[{title:'گریز',artist:'ابی',key:'test',id:'file:1'}]}""")
        for _ in range(2):
            out=search(p,'ابی گریز',offline=True)
            assert out['requests']==0 and ev("result.local13.length===1")
        assert ev("audit.reads===1")
        ev("audit.local[0].title='عنوان دیگر';audit.rev++")
        search(p,'ابی گریز',offline=True)
        assert ev("audit.reads===2&&result.local13.length===0")
        assert ev("""()=>{
           const check=(mode,date)=>{
             tracks.clear();
             const r={intent:{kind:'artist'},info5:{mode},plan:readPlan(),hits:new Set()};
             for(let i=0;i<10;i++){tracks.set(i,{artist:'یاس',title:'قطعه '+i,release4:date});r.hits.add(i)}
             return enough5(r)
           };
           const old=Date.UTC(2001,0,1),fresh=Date.now()-3*86400000;
           const ok=check('old',old)&&!check('old',fresh)&&check('newest',fresh)&&!check('newest',old)
             &&!check('popular',fresh)&&!check('popular',old);
           tracks.clear();return ok
        }""")
    print("Alias, version, artist, order, date, voice, local and offline checks passed",flush=True)
    with isolated(browser) as p:
        p.evaluate("save('sourcePlan8',{off:auditPack.hosts.slice(1)})")
        def row(n):
            return dict(name=f'قطعه {n}',contentUrl=f'https://behmusics.com/t{n}.mp3',
                        position=n,interactionStatistic=dict(interactionType='ListenAction',userInteractionCount=n*5))
        album={'@type':'MusicAlbum','name':'جنگل آسفالت','byArtist':{'name':'هیچکس'},'numTracks':3,
               'track':[row(n) for n in (3,1,2)]}
        out=search(p,ALBUM,schema=album)
        assert p.evaluate("visible().map(t=>t.order)")==[1,2,3],out
        assert p.evaluate("""()=>{if(!enough5(result))return false;
           result.hits.delete(visible()[1].key);return !enough5(result)}""")
    with isolated(browser) as p:
        p.evaluate("save('sourcePlan8',{off:auditPack.hosts.slice(1)})")
        out=search(p,'محبوب‌ترین آهنگ‌های یاس',schema={'@type':'MusicPlaylist','byArtist':{'name':'یاس'},
                   'track':[row(n) for n in (2,1,3)]})
        assert p.evaluate("visible().map(t=>t.title)")==['قطعه 3','قطعه 2','قطعه 1'],out
    print("Declared album length, missing positions, and per-source play counts passed")


if __name__=="__main__":
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv("CHROME") or None)
        try:
            run(browser)
        finally:
            browser.close()
