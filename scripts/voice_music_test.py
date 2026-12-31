"""End-to-end search in Chromium using deterministic, synthetic provider replies."""
from pathlib import Path
import os, time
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
  else if(q==='نقاب سیاوش قمیشی')html='<a href="/سیاوش قمیشی - نقاب.mp3"></a><a href="/دیگری - نقاب.mp3"></a>';
  else if(q==='داریوش اقبال شب')html='<a href="/داریوش - شب آخر.mp3"></a>';
  else if(q==='داریوش شب')html='<article><h2><a href="/single">شب از داریوش اقبالی</a></h2></article>';
  else if(u.pathname==='/single')html='<article><h1>داریوش - شب</h1><a href="/enc123.mp3">دانلود</a></article>';
  setTimeout(()=>answer(id,html,''),5)
 }}""")
 assets=Path(os.environ.get('NAVA_ASSETS',Path(__file__).resolve().parents[1]/'app/src/main/assets'))
 p.goto((assets.resolve()/'index.html').as_uri())
 p.wait_for_selector('body.rendered21')
 ev=p.evaluate
 ev("Nava.findSong=lang=>window.spoken=lang;go(1)")
 p.set_default_timeout(3900)
 p.wait_for_timeout(2400)
 p.click('.askMic')
 p.click('[data-a=allowAccess]')
 assert ev("spoken==='fa-IR'")
 ev("voiceResult('لطفاً آهنگ نقاب از سیاوش قمیشی رو برام پیدا کن')")
 deadline=time.monotonic()+12
 while not ev("!run&&result!==null"):
  assert time.monotonic()<deadline, "Voice search did not finish"
  p.wait_for_timeout(75)
 assert ev("query==='نقاب سیاوش قمیشی'&&visible().length===1&&!plays.length&&!!$('.heard')")
 if os.getenv('PREVIEW'):p.screenshot(path='voice493.png')
 for text,want in [('آلبوم نقاب از سیاوش قمیشی','album'),('آهنگ‌های داریوش','artist'),('Find the album Neghab by Siavash Ghomayshi','album'),('آهنگ سیاوش قمیشی به نام نقاب','song')]:
  intent=ev('q=>spokenMusic(q)',text)
  assert intent['kind']==want,intent
 assert ev("""()=>{const intent=spokenMusic('آلبوم نقاب از سیاوش قمیشی'),r={intent,words:musicWords(intent.text)};
 return intentRank(r,{title:'الف',album:'نقاب',artist:'سیاوش قمیشی'})>intentRank(r,{title:'نقاب',artist:'سیاوش قمیشی'})}""")
 before=ev("calls.length")
 p.click('.askMic');ev("voiceResult('')")
 assert ev("calls.length")==before
 assert not errors,errors
 print('Voice, intent, ranking, consent, web search, cancel passed')
