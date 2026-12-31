"""Compare NavaChin builds 677 (04a59e3) and 678 on the same fixtures.

Run from a checkout with Python 3.10+ and Playwright installed.
    python -m playwright install chromium
    python scripts/search_audit_678.py
NAVA_ASSETS may point at an extracted assets directory.
CHROME may specify a local Chromium executable.
Results are observations to compare across builds, not pass thresholds.
The harness reads the app in isolated browser contexts. Source replies, file
headers, local tracks and the Android bridge are synthetic. It sends no
requests to music providers, performs no playback and changes no app files.
"""
import json
import os
import re
from contextlib import contextmanager
from pathlib import Path
from statistics import median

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
        a.requests.push({host, probe:Boolean(probe), wp});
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


def emit(label, result):
    print(json.dumps({label: result}, ensure_ascii=False), flush=True)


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
    emit("source_count", len(BUNDLE["hosts"]))
    for album in (False, True):
        for size in (3, 4):
            q = ALBUM if album else ARTIST
            with isolated(browser) as p:
                out = search(p, q, size=size, album=album)
                emit(f"{q} | first source {size}/10", out)
                if size == 4 and out["queue"]:
                    emit(f"{q} | after continuation", search(p, q, more=True))
    for q in ["ابی گریز", "داریوش بوی گندم", "دانلود پاپ جدید", ARTIST, "سخنرانی دانشمند"]:
        for economy in (False, True):
            with isolated(browser) as p:
                emit(q + (" | economy" if economy else " | normal"),
                     search(p, q, economy=economy))
    for noise in (0, 90):
        with isolated(browser) as p:
            p.evaluate("save('sourcePlan8',{off:auditPack.hosts.slice(1)})")
            rows = ["یاس - آزمون"] + [f"نام فرضی - قطعه {i}" for i in range(noise)]
            out = search(p, ARTIST, rows=rows)
            rec = p.evaluate("""()=>Store5.read('sourceLearning5').map(JSON.parse)
                .find(x=>x.id===auditPack.hosts[0])""")
            emit("irrelevant items " + str(noise), {
                "accepted": out["visible"], "irrelevant": rec["irrelevant"],
                "learned": rec["history"]["mean"], "metrics": rec["metrics"]})
    for names in (["الف", "ب", "ج"], ["ج", "ب", "الف"]):
        with isolated(browser) as p:
            p.evaluate("save('sourcePlan8',{off:auditPack.hosts.slice(1)})")
            search(p, "محبوب‌ترین آهنگ‌های یاس", rows=["یاس - " + n for n in names])
            emit("popular", p.evaluate("visible().map(t=>[t.title,t.popularity??null])"))
    with isolated(browser) as p:
        p.evaluate("save('sourcePlan8',{off:auditPack.hosts.slice(1)})")
        emit("private mode", search(p, ARTIST, rows=["یاس - قطعه آزمایشی"], private=True))
    with isolated(browser) as p:
        emit("offline", search(p, ARTIST, offline=True))
        pairs = [
            ["ابی گریز","ابی","گریز"], ["ابی گریز","Ebi","Goriz"],
            ["نقاب قمیشی","Siavash Ghomayshi","Neghab"],
            ["سیاوش قمیشی پرنده مهاجر","Siavash Ghomayshi","Parandeh Mohajer"],
            ["آوا میمیرم","آوا","می‌میرم"], ["آوا میمیرم","Ava","Mimiram"],
            ["باران عشق","کیان","عشق باران"], ["باران عشق","کیان","باران عشق"],
            ["دل دل","کیان","دل"], ["یاس","یاس و مهمان","همکاری"],
            ["آبی","ابی","نمونه"], ["آبی","دیگری","آبی"],
            ["آهنگ‌های شاد معین","معین","غمگین"],
            ["بوی گندوم از داریوش","داریوش","بوی گندم"],
        ]
        emit("ranking", p.evaluate("""pairs=>pairs.map(([q,artist,title])=>{
            const info5=Knowledge5.analyze(q),intent=info5.intent,t={artist,title};
            const term=intent?.text||info5.q;
            const subject=languagePlan(term,intent,info5).subject||term;
            const r={query:q,words:musicWords(subject),info5,intent,term:subject};
            return {q,artist,title,score:intentRank(r,t),widget:voiceMatches(q,[t]).length===1}
        })""", pairs))
        emit("query_analysis", p.evaluate("""qs=>qs.map(q=>[q,Knowledge5.analyze(q)])""",
             [ARTIST, "Yas", "رضا پیشرو", "آبی", ALBUM, "جنگل آسفالت سروش هیچکس",
              "علیرضا امین روان حس دیوونگی من", "حس دیوونگی من از علیرضا امین روان",
              "حضرت زینب", "سخنرانی دانشمند"]))
        emit("stop_rule", p.evaluate("""()=>['قدیمی','جدید','محبوب'].map(order=>{
            const info5=Knowledge5.analyze('آهنگ‌های '+order+' یاس');
            const r={info5, intent:info5.intent, plan:readPlan(), hits:new Set(),exact:true};
            const test=date=>{
                tracks.clear();r.hits.clear();
                for(let i=0;i<10;i++){
                   const key='t'+i;
                   tracks.set(key,{key,artist:'یاس',title:'قطعه '+i,release4:date});
                   r.hits.add(key)
                }
                return enough5(r)
            };
            return [order,info5.mode,test(Date.UTC(2001,0,1)),test(Date.now()-86400000*3)]
        })"""))
    with isolated(browser) as p:
        emit("widget_selection", p.evaluate("""()=>{
           audit.local=['عشق باران','باران عشق'].map((title,i)=>({title,artist:'کیان',key:'synthetic-'+i,id:'synthetic-'+i}));
           const launch=launchList;
           try{
               let selected=null;
               launchList=(rows,i)=>{selected=rows[i].title};
               widgetVoiceResult('باران عشق');
               return selected
           }finally{launchList=launch}
        }"""))
    with isolated(browser) as p:
        for size in [100, 1000, 5000]:
            times = p.evaluate("""n=>{
                audit.local=Array.from({length:n},(_,i)=>({id:''+i,key:'k'+i,title:'آزمون قطعه شماره '+(i+1),
                    artist:'نام آزمایشی '+i%53,album:'نمونه '+(i%130),genre:'فولک'}));
                const query='ابی گریز',info5=Knowledge5.analyze(query),intent=info5.intent;
                const r={query,info5,intent,term:intent.text,words:musicWords(intent.text)};
                local13(r);
                return Array.from({length:5},()=>{const t=performance.now();local13(r);return performance.now()-t});
            }""", size)
            emit("local13 milliseconds " + str(size), {
                "samples": [round(x, 1) for x in times], "median": round(median(times), 1)})


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROME") or None)
        try:
            run(browser)
        finally:
            browser.close()
