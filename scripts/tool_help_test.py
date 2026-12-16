"""Playback tool hold, normal tap, modal toast and localization checks."""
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
 p.goto((Path(__file__).resolve().parents[1]/'app/src/main/assets/index.html').as_uri())
 ev=p.evaluate
 ev("tracks.set(\x27k75\x27,{key:\x27k75\x27,title:\x27test\x27,links:{auto:\x27https://example.org/song.mp3\x27}})")
 ev("""reactAudio=true;mount({title:'شب‌های روشن',artist:'داریوش',duration:272000,playing:true,key:'k75',local:false,index:0,count:4,ms:75000,ready:true,eqOk:true,bassOk:true,hz:[60,230,910,3600,14000],sound:{on:true,bands:[3,1,4,-3,5]},pointA:-1,pointB:-1,sleep:65000});car=false;showPlayer()""")
 p.wait_for_timeout(2400)
 touch=p.context.new_cdp_session(p)
 buttons=p.locator('.playerTools button')
 assert buttons.count()==5,errors
 for i in [0,1,2,3,4]:
  box=buttons.nth(i).bounding_box()
  touch.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':box['x']+box['width']/2,'y':box['y']+box['height']/2}]})
  p.wait_for_timeout(1320)
  touch.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
  p.wait_for_timeout(170)
  assert ev("dialog.open&&!accessDialog.open&&!!$('#player')&&!!$('dialog #toast.keyGuide:not([hidden])')"),(i,errors)
  assert p.locator('#toast b').text_content()==buttons.nth(i).get_attribute('aria-label')
  if i==2 and os.getenv('PREVIEW'):p.screenshot(path='tools491.png')
 buttons.first.tap()
 assert p.locator('.sleepPanel').count()==1
 ev("toast('آزمایش 12 <test>')")
 assert ev("notice.textContent.includes('۱۲ <test>')&&notice.parentNode===dialog")
 ev("dialog.close();en=true;document.documentElement.dir='ltr';document.documentElement.dataset.theme='light';toast('12');")
 assert ev("notice.textContent==='12'&&notice.parentNode===document.body")
 p.wait_for_timeout(3400)
 assert ev("notice.hidden")
 assert not errors,errors
 print('5 hold gestures, short tap, timer, RTL and LTR, toast passed')
 b.close()
