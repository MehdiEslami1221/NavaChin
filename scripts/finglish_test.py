"""Local WebView assets, simulated Android bridge and inert HTML. No live sites or audio."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
assets = Path(os.getenv('NAVA_ASSETS', root / 'app/src/main/assets')).resolve()
base = json.loads((assets / 'knowledge-base.json').read_text())
hosts = base['hosts'][:4]
base.update(version=7, hosts=hosts, profiles={
    h: dict(id=h, rev=1, rules={}, search='/find?q={q}') for h in hosts
})
activity = (root / 'app/src/main/java/ir/mehdieslami/navachin/MainActivity.java').read_text()
for filename in ('finglish-data.js', 'finglish.js'):
    assert (assets / filename).is_file()
    assert filename.replace('.', '[.]') in activity

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME') or None)
    p = browser.new_page(viewport={'width': 360, 'height': 740}, is_mobile=True)
    p.set_default_timeout(12000)
    errors, unexpected = [], []
    p.on('pageerror', lambda e: errors.append(e.stack))
    p.route('https://**', lambda route: (unexpected.append(route.request.url), route.abort()))
    p.add_init_script('window.fixture='+json.dumps(base)+';'+r"""
    window.log=[];window.ops=[];window.auto=[];window.offline=false;
    window.Nava={
      jobs:()=>'[]',stats:()=>'{}',shared:()=>'',local:()=>'[]',
      network:()=>offline?'offline':'online',
      music:(op,arg)=>{if(op==='start')auto.push(arg)},
      knowledge:(id,op)=>{
       ops.push(op);
       if(op==='boot')setTimeout(()=>window.postMessage('nc5:state:'+id+':'+JSON.stringify({
         version:fixture.version,pack:fixture,last:Date.now(),consent:false,busy:false}),'*'),5)
      },
      request:(id,url,probe)=>{
       const u=new URL(url),q=u.searchParams.get('q');
       log.push({url,host:u.hostname,q,probe:!!probe});
       let body='<p>Empty</p>';
       if(q===window.need)body='<article><h2><a href="/post/42">'+window.fileName.replaceAll('_',' ')+'</a></h2></article>';
       if(u.pathname==='/post/42')body='<a href="/'+window.fileName+'.mp3"></a><a href="/Unrelated_Title.mp3"></a>';
       if(probe)body='mp3|80000';
       setTimeout(()=>answer(id,body,probe&&window.bad?'format':''),4)
      }
    };
    """)
    p.goto((assets / 'index.html').as_uri())
    p.wait_for_selector('body.rendered21')
    ev = p.evaluate

    def wait(condition):
        for _ in range(300):
            if ev(condition):
                return
            p.wait_for_timeout(40)
        raise AssertionError((condition, errors, ev('log.slice(-5)')))

    wait('Knowledge5.pack().version===7')
    ev('go(1)')
    cases = {
        'شخصیت حضرت زینب':'shakhsiat hazrat zeynab',
        'شَخْصِيَّتِ حضرتِ زينب':'shakhsiat hazrat zeynab',
        'امید فردا':'omid farda', 'پرواز پروانه':'parvaz parvaneh',
        'كوچه‌های  باراني':'koocheh haye barani', 'لبخند':'labkhand',
        'درخت کاج':'derakht kaj', 'گل سرخ':'gol sorkh', 'شب یلدا':'shab yalda',
        'نقاب قمیشی':'neghab ghomayshi', 'بوی گندم داریوش':'booye gandom dariush',
        'جمعه فرهاد':'jomeh farhad', 'صدای بارون':'sedaye baroon',
        'حسین جان':'hossein jan', 'اردیبهشت':'ordibehesht',
        'ایران ۱۴۰۵ ReMix':'iran 1405 remix', 'باران۲':'baran2',
        'امیر تتلو':'amir tataloo', 'نوازش تتلو':'navazesh tataloo',
        'به نام خداوند بخشنده مهربان':'be nam khodavand bakhshandeh mehraban',
        'ماهک':'mahak', 'بارانک':'baranak', 'شبگردی':'shabgardi',
        'دلبسته':'delbasteh', 'کوهپایه':'koohpayeh', 'گلـنار':'golnar'
    }
    # Guarantee out-of-dictionary coverage even if the embedded vocabulary grows.
    assert ev("""()=>['ماهک','بارانک','شبگردی','دلبسته','کوهپایه','گلنار'].every(w=>
      !finglishData.blocks[w.slice(0,2)]?.includes(' '+w.slice(2)+':'))""")
    for q, expected in cases.items():
        forms = ev('q=>Finglish.expand(q)', q)
        assert forms and forms[0] == expected, (q, forms)
        assert len(forms) == len(set(forms)) <= 8
        assert {expected.replace(' ', sep) for sep in (' ', '-', '_')} <= set(forms)
    assert ev("""['','۱۴۰۴','Music 2026','Coldplay','پ'.repeat(241)].every(q=>!Finglish.expand(q).length)""")
    assert ev("languagePlan('پاپ جدید').finglish.length===0")
    assert ev("languagePlan('Coldplay').finglish.length===0")
    assert ev("musicRank(musicWords('امید فردا'),{title:'Omid Farda'})>0")
    assert ev("musicRank(musicWords('Omid Farda'),{title:'امید فردا'})>0")
    assert ev("voiceMatches('شخصیت حضرت زینب',[{title:'Shakhsiat_Hazrat_Zeynab'}]).length===0")
    print(len(cases), 'pronunciation fixtures passed, including six outside the lexicon', flush=True)

    def search(q, target, file, count=3, voice=False, eco=False, bad=False, offline=False):
        ev("""([need,file,n,eco,bad,offline])=>{
            save('sourcePlan8',{off:fixture.hosts.slice(n)});
            log=[];cache6.clear();if(!offline)tracks.clear();
            Object.assign(window,{need,fileName:file,bad,offline});economy6=eco;
        }""", [target, file, count, eco, bad, offline])
        if voice:
            ev("q=>{webListening=true;voiceResult(q)}", q)
        else:
            p.locator('#q').fill(q)
            p.locator('#q').press('Enter')
        wait('!run && !!result')
        assert not errors, errors
        logs = ev('log')
        assert set(item['host'] for item in logs) <= set(hosts[:count])
        assert len({item['url'] for item in logs}) == len(logs)
        assert ev('!auto.length && ops.length===1 && ops[0]==="boot"')
        return [item['q'] for item in logs if item['q']], ev('visible().map(t=>t.title)')

    text = 'شخصیت حضرت زینب'
    target = 'shakhsiat-hazrat-zeynab'
    filename = 'Shakhsiat_Hazrat_Zeynab'
    terms, rows = search(text, target, filename)
    for spelling in ('shakhsiat hazrat zeynab','shakhsiyat hazrat zeinab'):
        assert {spelling.replace(' ', sep) for sep in (' ','-','_')} <= set(terms), terms
    assert text in terms and 'shkhsit hzrt zinb' not in terms and terms[0] == text
    assert 'shakhsiat hazrat zeynab' in terms[:4], terms
    assert rows == ['Shakhsiat Hazrat Zeynab'], (rows, terms, ev('log'))
    assert ev("query===historyList[0] && historyList.length===1 && log.every(r=>!r.url.includes('Unrelated'))")
    assert ev('Math.max(...result.ranks.values())<94 && !result.exact')
    print('Typed query, real separators in custom site URLs, listing, detail, probe, relevance and dedup passed', flush=True)
    terms, rows = search('درخت کاج','darakht-kaj','Darakht_Kaj',count=1)
    assert 'darakht-kaj' in terms and rows == ['Darakht Kaj'], (terms,rows)
    terms, rows = search('پرواز پروانه','parvaz_parvaneh','Parvaz_Parvaneh',count=2,eco=True)
    assert rows == ['Parvaz Parvaneh'] and 'parvaz_parvaneh' in terms
    terms, rows = search('لطفاً آهنگ امید فردا رو پخش کن','omid farda','Omid_Farda',voice=True)
    assert rows == ['Omid Farda'] and ev('query')=='امید فردا'
    terms, rows = search('امید فردا','omid farda','Omid_Farda',offline=True)
    assert not ev('log.length') and rows==['Omid Farda'], (terms,rows)
    terms, rows = search('درخت کاج','darakht-kaj','Darakht_Kaj',count=1,bad=True)
    assert not rows and ev('log.some(x=>x.probe)')
    ev("nova.privateMode=true;window.prev=historyList.slice()")
    terms, rows = search('شبگردی ماهک','shabgardi-mahak','Shabgardi_Mahak')
    assert rows==['Shabgardi Mahak'] and ev('prev.join()===historyList.join()'), (rows,terms)
    ev("log=[];cache6.clear();query='پنجره بارانی';begin(true);stopSearch();window.nCalls=log.length")
    p.wait_for_timeout(330)
    assert ev('!run&&log.length===nCalls&&!pending.size')
    assert not errors and not unexpected, (errors,unexpected)
    print('Single source, blocked sources, economy, voice, offline, failed probe, private and cancellation passed')
    browser.close()
