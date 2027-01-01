from pathlib import Path
import sys,os
from playwright.sync_api import sync_playwright
sys.path.insert(0,str(Path("scripts").resolve()))
from graphite_test import bridge,assets
from collections694_test import rows
dst=assets.parent
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'))
 p=b.new_page(viewport=dict(width=410,height=815),has_touch=True,is_mobile=True,offline=True)
 p.set_default_timeout(3900)
 p.on('pageerror',lambda e: print(e))
 p.add_init_script(bridge)
 p.goto((assets/'index.html').as_uri())
 p.wait_for_selector('body.rendered21')
 ev=p.evaluate
 c=p.context.new_cdp_session(p)
 def check(name,sel,press=True):
  el=p.locator(sel).first
  el.wait_for()
  p.wait_for_timeout(330)
  a=el.bounding_box()
  if press:c.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=[dict(x=a['x']+a['width']*.52,y=a['y']+a['height']*.51)]))
  p.wait_for_timeout(200)
  print(name,el.evaluate("""e=>[e.className,getComputedStyle(e).backgroundColor,...['opacity','borderRadius','inset','backgroundColor','boxShadow'].map(k=>getComputedStyle(e,'::after')[k])]"""),flush=True)
  p.screenshot(path=str(dst/(name+'.png')))
  if press:c.send('Input.dispatchTouchEvent',dict(type='touchCancel',touchPoints=[]))
 ev(rows)
 ev('for(let i=0;i<8;i++)tracks.get("s"+i).cat=i;libraryDirty=true')
 ev("""opt.styleMode='carbon';opt.theme='dark';go(4);lists=[{name:'بهار',keys:['s1','s2']},{name:'بی کلام',keys:Array.from({length:8},(_,i)=>'s'+i)},{name:'دورهمی و جاده',keys:['s4']}];listMenu()""")
 check('lists','.choice17[data-v="1"]')
 ev('openList(1)')
 check('list','.playlistPanel .song .track')
 ev('dialog.close();go(3);managerFilter="paused";paintManager(true);queueStatusSheet($("[data-a=qStatus]"))')
 check('status','#qFilters [data-v=paused]',False)
 ev('hidePane();go(4)')
 p.tap('[data-a=libraryGenres]')
 check('genre','[data-a=chooseGenre]')
 ev("hidePane();opt.styleMode='muharram';opt.theme='light';go(4);listMenu()")
 check('light','.choice17[data-v="1"]')
 ev('openList(1)')
 check('lightlist','.playlistSummary .collectionPlay, .playlistSummary .playlistPlay',False)
 b.close()
