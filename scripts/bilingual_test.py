"""Feed archived HTML or a synthetic page into the real web search pipeline."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
fixture="""<h1>دانلود آهنگ امیر تتلو نوازش</h1>
<meta name="description" content="دانلود آهنگ امیر تتلو نوازش Download Amir Tataloo Navazesh">
<p>Download Music <strong>Amir Tataloo</strong> <strong>Navazesh</strong></p>
<audio src="https://example.org/Amir%20Tataloo%20-%20Navazesh%20%5B320%5D.mp3"></audio>
<a href="https://example.org/Amir%20Tataloo%20-%20Navazesh%20%5B128%5D.mp3">128</a>"""
if os.getenv('MOK_PAGE'):fixture=Path(os.environ['MOK_PAGE']).read_text()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME') or None)
 p=b.new_page(viewport={'width':360,'height':750})
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.add_init_script("""window.calls=[];window.Nava={jobs:()=>'[]',local:()=>'[]',stats:()=>'{}',network:()=>'online',shared:()=>'',api:()=>34,
 request:(id,url,probe)=>{
 calls.push(decodeURIComponent(url));const hit=decodeURIComponent(url)==='https://mokhtalefmusic.com/دانلود-آهنگ-امیر-تتلو-نوازش/';
 setTimeout(()=>answer(id,hit?window.fixture:probe?'mp3|5000000':'',hit||probe?'':'network'),5)
 }}""")
 for q,spoken in [('نوازش تتلو',True),('Amir Tataloo – Navazesh',False)]:
  assets=Path(os.environ.get('NAVA_ASSETS',Path(__file__).resolve().parents[1]/'app/src/main/assets'))
  p.goto((assets.resolve()/'index.html').as_uri())
  p.wait_for_selector('body.rendered21')
  ev=p.evaluate
  ev("""([s,q,spoken])=>{window.fixture=s;go(1);tracks.clear();if(spoken){webListening=true;voiceResult(q)}else{query=q;begin(true)}}""",[fixture,q,spoken])
  for _ in range(110):
   p.wait_for_timeout(100)
   if ev('!run'):break
  assert ev('!run'),errors
  assert ev("visible().length===1&&visible()[0].title==='نوازش'&&visible()[0].artist==='امیر تتلو'&&!!visible()[0].links[128]&&!!visible()[0].links[320]"),(ev('[calls,visible()]'),errors)
  assert ev("calls.some(s=>s.toLowerCase().includes('amir tataloo navazesh')||s.toLowerCase().includes('amir tataloo – navazesh'))&&calls.some(s=>s.includes('امیر تتلو نوازش')||s.includes('نوازش تتلو'))"),ev('calls')
  assert ev("pageTracks(fixture,'https://mokhtalefmusic.com/','نوازش از داریوش').found.length===0")
  print(q,ev('result.variants'))
 assert not errors,errors
 b.close()
