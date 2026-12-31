"""Full-screen shelf, sorted queue and transitions with a mock playback bridge."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME') or None)
 p=b.new_page(viewport={'width':360,'height':750},is_mobile=True,has_touch=True)
 p.add_init_script("""window.Nava={network:()=>'online',api:()=>34,jobs:()=>'[]',shared:()=>'',stats:()=>'{}',local:()=>'[]',music:(k,v)=>window.cmd=[k,v]}""")
 p.goto((Path(os.getenv('NAVA_ASSETS','app/src/main/assets')).resolve()/'index.html').as_uri())
 ev=p.evaluate
 p.wait_for_timeout(2400)
 ev("""for(let i=0;i<60;i++)tracks.set('k'+i,{key:'k'+i,title:'قطعه '+(60-i),artist:'خواننده',links:{auto:'https://example.org/a.mp3'}});musicShelf()""")
 assert ev("!dialog.matches(':modal')&&dialog.offsetWidth===innerWidth&&dialog.offsetHeight===innerHeight")
 p.click('[data-a=shelfSort]')
 p.click('[data-a=sortShelf][data-v=title]')
 assert ev("shelf[0].key==='k59'")
 if os.getenv('PREVIEW'):p.screenshot(path='page510.jpg')
 p.click('[data-a=mixShelf]')
 assert ev("new Set(JSON.parse(cmd[1]).songs.map(t=>t.key)).size===60")
 ev("dialog.close();save('mini15',true);mount({key:'s',title:'آهنگ',ms:45000,duration:80000,playing:true,ready:true})")
 p.wait_for_timeout(300)
 ev("switchDock(true)")
 p.wait_for_timeout(450)
 assert ev("folded()&&!$('.dockMorph')&&$('.miniDisc').offsetWidth===43")
 if os.getenv('PREVIEW'):p.screenshot(path='bubble510.jpg')
 ev("switchDock(false);switchDock(true);switchDock(false)")
 p.wait_for_timeout(500)
 assert ev("!folded()&&!$('.dockMorph')")
