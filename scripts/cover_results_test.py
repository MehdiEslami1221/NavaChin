"""Simulated media amplitude, touch gestures and non-destructive scan result removal."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME') or None)
 p=b.new_page(viewport={'width':378,'height':790},has_touch=True,is_mobile=True)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.set_default_timeout(2800)
 p.add_init_script("""window.amp=0;window.Nava={network:()=>'online',api:()=>34,shared:()=>'',jobs:()=>'[]',stats:()=>'{}',local:()=>'[]',level:()=>amp,permissionState:()=>'on'}""")
 p.goto((Path(os.getenv('NAVA_ASSETS','app/src/main/assets')).resolve()/'index.html').as_uri())
 p.wait_for_selector('body.rendered21',timeout=6500)
 ev=p.evaluate
 def shot(name):
  if os.getenv('PREVIEW'):p.screenshot(path=name+'490.png')
 ev("""()=>{
 for(let i=0;i<77;i++)tracks.set('k'+i,{key:'k'+i,title:'آهنگ '+i,artist:'داریوش',cat:1,date:i,sizes:{auto:4000000},links:{auto:'https://example.org/'+i+'.mp3'}});
 scope=new Set(tracks.keys());result={hits:scope,radar:{sources:new Map()},tab:2,pages:3,fresh:77,probes:[],todo:[],ranks:new Map(),hiddenKeys:new Set()};lists=[{name:'saved',keys:['k76']}];go(2)
 }""")
 p.wait_for_timeout(380)
 p.evaluate('window.scrollTo(0,420)');p.wait_for_timeout(350)
 shot('results')
 p.click('.songs [data-a=rowDetails]')
 p.click('dialog [data-a=removeHits]')
 p.click('[data-a=allowAccess]')
 assert ev("scope.size===76&&!scope.has('k76')&&tracks.size===77&&lists[0].keys.length===1")
 p.click('.track[data-v=k75]',delay=1120)
 p.click('[data-a=toggle][data-v=k74]')
 p.click('[data-a=libraryMore]')
 p.click('#choicePane [data-a=removeHits]')
 p.click('[data-a=allowAccess]')
 assert ev("scope.size===74&&selected.size===0")
 p.click('[data-a=libraryMore]')
 p.click('#choicePane [data-a=removeHits]')
 p.click('[data-a=later]')
 assert ev('scope.size===74')
 p.click('[data-a=libraryMore]')
 p.click('#choicePane [data-a=removeHits]')
 p.click('[data-a=allowAccess]')
 assert ev('!scope&&!result&&tracks.size===77&&lists[0].keys.length===1')
 ev("""reactAudio=true;mount({title:'شب‌های روشن',artist:'داریوش',duration:272000,playing:true,key:'k75',local:true,index:0,count:4,ms:75000,ready:true,eqOk:true,bassOk:true,hz:[60,230,910,3600,14000],sound:{on:true,bands:[3,1,4,-3,5]},pointA:-1,pointB:-1,sleep:0});car=false;showPlayer()""")
 p.wait_for_timeout(360)
 el=p.locator('#player .sleeve')
 el.tap()
 assert not ev('pane.open||accessDialog.open')
 rect=el.bounding_box()
 touch=p.context.new_cdp_session(p)
 def finger(what,dx=0):
  touch.send('Input.dispatchTouchEvent',{'type':what,'touchPoints':[] if what=='touchEnd' else [{'x':rect['x']+rect['width']/2+dx,'y':rect['y']+rect['height']/2}]})
 finger('touchStart');finger('touchMove',35);finger('touchEnd')
 p.wait_for_timeout(1300)
 assert not ev('pane.open||accessDialog.open')
 finger('touchStart');p.wait_for_timeout(3200);finger('touchEnd')
 assert ev("pane.open&&$('#artTab').ariaPressed==='true'") and p.locator('.coverChoices button').count()==16,errors
 shot('picker')
 for fx in ('notes','aurora'):
  p.tap('[data-a=coverStyle][data-v='+fx+']')
  p.tap('#themeApply')
  p.wait_for_timeout(350)
  assert ev("get('skin')")==fx and not ev("pane.open")
  assert ev("""()=>{
    paintBeat({power:.85,kick:.5,beat:true,bands:quietBands});
    return $('#player .sleeve').energy630>0 && !!$('#player .fine630')
  }""")
  shot(fx)
  ev("mount({...now,playing:false})")
  assert ev("$('#player .sleeve').energy630===0")
  if fx=='notes':ev("mount({...now,playing:true});coverMenu()")
 assert not errors,errors
 print('77 results, clear, cancel, selection, touch hold, drag cancellation, cover response and pause passed')
 b.close()
