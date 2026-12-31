"""End-to-end search in Chromium using deterministic, synthetic provider replies."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME') or None)
 p=b.new_page(viewport={'width':360,'height':740})
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.add_init_script("""window.calls=[];window.plays=[];window.Nava={
 jobs:()=>'[]',local:()=>'[]',stats:()=>'{}',network:()=>'online',shared:()=>'',api:()=>34,
 music:(op,arg)=>plays.push(op),
 request:(id,url,probe)=>{
  const u=new URL(url),host=u.hostname;
  calls.push([host,probe,url]);
  let body=probe?'mp3|80000':host==='archive.org'?'{"response":{"docs":[]}}':host==='itunes.apple.com'||host==='api.openverse.org'?'{"results":[]}':u.pathname.startsWith('/wp-json')?'[]':window.fixture||'';
  setTimeout(()=>answer(id,body,''),probe&&host===window.slow?180:4)
 }}""")
 assets=Path(os.environ.get('NAVA_ASSETS',Path(__file__).resolve().parents[1]/'app/src/main/assets'))
 p.goto((assets.resolve()/'index.html').as_uri())
 p.wait_for_selector('body.rendered21')
 ev=p.evaluate
 ev("opt.showSources=true")
 expected='behmusics.com www.teh-music.com gisomusic.com nakaman-music.ir musictag.ir kashoob.com nicmusic.net musico.ir rozmusic.com musicshah.ir biamusic.ir musiceman.net sevilmusics.com 4zarb.com itunes.apple.com pop-music.ir abanmelody.com tiarin.ir mytehranmusic.com beatmastering.ir musicdel.ir bir-music.com archive.org nexoramusic.ir vaezin.com navaapp.com ava-music.com worldofmusic.ir rapop.ir yme.ir api.openverse.org upmusics.com musics-fa.com musics-mehr.com mokhtalefmusic.com'.split()
 assert ev('hostList(readPlan())')==expected
 def search(q,sites=len(expected),slow='',fixture=''):
  ev("""([q,n,s,f])=>{save('sourcePlan8',{off:defaultSites.slice(n)});
   tracks.clear();cache6.clear();calls=[];window.slow=s;window.fixture=f;query=q;begin(true)}""",[q,sites,slow,fixture])
  for _ in range(250):
   p.wait_for_timeout(40)
   if ev('!run'):break
  assert ev('!run'),errors
  return ev('visible().map(x=>x.title)')
 search('ساحل خاموش')
 seen=ev('[...new Set(calls.map(x=>x[0]))]')
 assert set(seen)==set(expected) and seen[:4]==expected[:4],seen
 assert not set(seen[:8]).intersection({'vaezin.com','navaapp.com'}),seen
 assert [h for h in seen if h not in ('navaapp.com','vaezin.com')]==[h for h in expected if h not in ('navaapp.com','vaezin.com')],seen
 print('Ordered hosts',len(seen))
 song='<a href="/داریوش - شب.mp3"></a>'
 # Run both response-order permutations with the same unlearned priorities.
 # Otherwise per-page yield in the preceding run can legitimately move a host.
 ev('nova.privateMode=true')
 for slow in expected[:2]:
  assert search('شب از داریوش',2,slow,song)==['شب']
  assert ev("""()=>{let t=visible()[0];return new URL(t.links.auto).hostname===defaultSites[0]&&searchSite(t).includes(defaultSites[0])&&new URL(t.mirrors.auto[0]).hostname===defaultSites[1]}""")
  assert ev('[...new Set(calls.map(x=>x[0]))]')==expected[:2]
 ev('nova.privateMode=false')
 assert search('آهنگ شب از داریوش پخش کن',len(expected),'',song)==['شب']
 print('Exact search requests, pages',ev('[calls.length,result.pages]'))
 assert ev('result.satisfied && result.pages<12 && result.todo.length>0')
 for q in ['آهنگ‌های داریوش','آهنگ‌های جدید داریوش','لطفا شب از داریوش رو پخش کن']:
  assert search(q,1,'',song)==['شب'],q
 assert ev("spokenMusic('یه روز از کیان').title==='یه روز'&&spokenMusic('یک لحظه از کیان').title==='یک لحظه'")
 assert search('باران عشق',1,'','<a href="/کیان - عشق باران.mp3"></a><a href="/کیان - باران عشق.mp3"></a>')==['باران عشق']
 ev("""save('sourcePlan8',{custom:['www.behmusics.com','teh-music.com','www.bing.com','music.example.org'],off:['www.behmusics.com'],removed:[]});filterPanel(true)""")
 assert ev("hostList(readPlan()).length===defaultSites.length+1&&document.querySelectorAll('.hostRow').length===1&&document.querySelector('[data-host=\"0\"]').checked")
 assert ev("document.documentElement.scrollWidth<=innerWidth")
 assert ev("""lyricPhrase13("گل سفید پنجره","گل سفید کنار پنجره")&&!lyricPhrase13("گل سفید","گل سفید کنار پنجره")""")
 assert ev("""pageTracks('<form action="/search"><input name="q"></form>',"https://example.org/?s=test","test").alternate==="https://example.org/search?q=test" """)
 assert ev("""similarWord("abcdefghij","abcxefgyij")&&!similarWord("abcd","abxy")""")
 assert not errors,errors
 print('Priority, mirrors, commands, title order, disabled sources, dedup and mobile source list passed')
 b.close()
