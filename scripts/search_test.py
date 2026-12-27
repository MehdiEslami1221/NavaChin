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
  const u=new URL(url),q=u.searchParams.get('s');calls.push(q||url);
  let html='';
  if(probe)html='mp3|80000';
  else if(url.includes('openverse.org'))html=JSON.stringify({results:[{title:'شب',creator:'دیگری',url:'https://example.org/no.mp3'}]});
  else if(url.includes('archive.org'))html='{"response":{"docs":[]}}';
  else if(url.includes('bing.com'))html='<rss></rss>';
  else if(q==='داریوش اقبال شب')html='<a href="/داریوش - شب آخر.mp3"></a>';
  else if(q==='داریوش شب')html='<article><h2><a href="/single">شب از داریوش اقبالی</a></h2></article>';
  else if(u.pathname==='/single')html='<article><h1>داریوش - شب</h1><a href="/enc123.mp3">دانلود</a></article>';
  setTimeout(()=>answer(id,html,''),5)
 }}""")
 assets=Path(os.environ.get('NAVA_ASSETS',Path(__file__).resolve().parents[1]/'app/src/main/assets'))
 p.goto((assets.resolve()/'index.html').as_uri())
 p.wait_for_selector('body.rendered21')
 ev=p.evaluate
 rank=lambda q,t,a:ev('([q,title,artist])=>musicRank(musicWords(q),{title,artist})',[q,t,a])
 for q in ['داریوش اقبال شب','شب از داريوش اقبالی','دانلود آهنگ شب داریوش','Dariush Eghbali شب']:
  assert rank(q,'شب','داریوش')==100,q
 assert rank('داریوش شب','شب آخر','داریوش')==70
 assert rank('داریوش شب','شبنم','داریوش')==0
 assert rank('داریوش شب','شب','دیگری')==0
 assert rank('داریوش شب','Shab','Dariush')==96
 assert rank('سفر سامن','سفر','سامان')==60
 assert rank('بارانِ بهاری کیان','باران بهاری','كيان')==100
 assert ev("voiceMatches('داریوش شب',[{title:'داریوش شب آخر'}]).length===0")
 assert ev("""pageTracks('<a href="/x.mp3">x</a>','https://example.org/').found.length===1""")
 ev("query='داریوش اقبال شب';begin(true)")
 for _ in range(70):
  p.wait_for_timeout(100)
  if ev('!run'):break
 assert ev("!run&&result.hits.size===2&&visible().length===1&&!calls.some(s=>s.endsWith('/no.mp3'))"),(ev('[calls,visible(),run?.pages]'),errors)
 p.locator('#filters14 summary').first.click(timeout=2000)
 p.locator('[data-a=related]').click(timeout=4000)
 assert ev("visible().length===2&&visible()[0].title==='شب'&&visible()[0].artist==='داریوش'&&document.body.scrollWidth<=innerWidth")
 assert not errors,errors
 print('Search aliases, variants, typo, mixed scripts, near matches, voice, provider rejection, HTML extraction and ranking passed')
 b.close()
