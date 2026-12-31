"""End-to-end search in Chromium using deterministic, synthetic provider replies."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME') or None)
 p=b.new_page(viewport={'width':360,'height':740})
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 fixture="""<article><h1>دانلود آهنگ داریوش بوی گندم</h1><p>دانلود آهنگ <strong>داریوش</strong> به نام <strong>بوی گندم</strong></p>
 <a href="https://example.org/Dariush%20-%20Booye%20Gandom.mp3">320</a><a href="https://example.org/Dariush%20-%20Booye%20Gandom.mp3">128</a></article>"""
 if os.getenv('PAGE'):fixture=Path(os.environ['PAGE']).read_text()
 p.add_init_script("""window.calls=[];window.Nava={jobs:()=>'[]',local:()=>'[]',stats:()=>'{}',network:()=>'online',shared:()=>'',api:()=>34,
 request:(id,url,probe)=>{
 calls.push(url);const hit=decodeURIComponent(url)==='https://gisomusic.com/داریوش-بوی-گندم/';
 setTimeout(()=>answer(id,hit?window.fixture:probe?'mp3|20943767':'',hit||probe?'':'network'),5)
 }}""")
 p.goto((Path(__file__).resolve().parents[1]/'app/src/main/assets/index.html').as_uri())
 p.wait_for_selector('body.rendered21')
 ev=p.evaluate
 ev('s=>{window.fixture=s;go(1);webListening=true;voiceResult("آهنگ بوی گندم از داریوش")}',fixture)
 for _ in range(80):
  p.wait_for_timeout(100)
  if ev('!run'):break
 assert ev('!run'),errors
 assert ev("visible().length===1&&visible()[0].title==='بوی گندم'&&visible()[0].artist==='داریوش'&&!!visible()[0].links.auto"),(errors,ev('calls'))
 assert ev("calls.filter(u=>u.endsWith('.mp3')).length===1")
 assert ev("calls.includes(persianPages('داریوش بوی گندم')[0])")
 assert ev("pageTracks(fixture,'https://gisomusic.com/','بوی گندم از شادمهر').found.length===0")
 assert ev("pageTracks(fixture+'<a href=\"/other.mp3\">Other</a>','https://gisomusic.com/').found.every(t=>t.title!=='بوی گندم')")
 assert not errors,errors
 print(ev("visible()[0].links"),'voice to web result, duplicate link, wrong artist, multi-file checks passed')
