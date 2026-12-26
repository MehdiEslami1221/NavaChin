"""Player, typography and responsive layout checks using a simulated Android bridge."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME') or None)
 p=b.new_page(viewport={'width':378,'height':790},has_touch=True,is_mobile=True)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.set_default_timeout(2500)
 p.add_init_script("""window.calls=[];window.Nava={network:()=>'online',api:()=>34,shared:()=>'',jobs:()=>'[]',stats:()=>'{}',local:()=>'[]',music:(op,v)=>calls.push([op,v])}""")
 p.goto((Path(__file__).resolve().parents[1]/'app/src/main/assets/index.html').as_uri())
 p.wait_for_selector('body.rendered21')
 ev=p.evaluate
 def shot(name):
  p.wait_for_timeout(380)
  if os.getenv('PREVIEW'):p.screenshot(path=name+'480.png')
 shot('home')
 assert ev("Array.from(document.fonts).some(f=>f.family==='IRANSansX'&&f.status==='loaded')"),ev('Array.from(document.fonts).map(f=>[f.family,f.status])')
 ev("""mount({title:'شب‌های روشن',artist:'داریوش',duration:272000,playing:true,key:'test',local:true,index:0,count:4,ms:75000,ready:true,eqOk:true,bassOk:true,hz:[60,230,910,3600,14000],sound:{on:true,bands:[3,1,4,-3,5]},pointA:-1,pointB:-1,sleep:0});car=false;showPlayer()""")
 shot('player')
 p.click('dialog [data-a=studio]')
 shot('studio')
 assert ev("document.querySelectorAll('.bands input').length===5")
 p.click('[data-a=preset][data-v="5"]')
 assert ev("JSON.parse(calls.at(-1)[1]).bands[0]===-5")
 ev("""()=>{for(const k of ['pitch','bass']){const el=document.querySelector('[data-mix='+k+']');el.value=k==='pitch'?3:45;for(const t of ['input','change'])el.dispatchEvent(new Event(t,{bubbles:true}))}}""")
 assert ev("JSON.parse(calls.at(-1)[1]).bass===45&&JSON.parse(calls.at(-1)[1]).pitch===3")
 p.click('[data-a=keepSound]')
 p.click('[data-a=resetSound]')
 assert ev("JSON.parse(calls.at(-1)[1]).pitch===0")
 p.click('[data-a=useSound]')
 assert ev("JSON.parse(calls.at(-1)[1]).pitch===3")
 assert not p.locator('#studio [data-a=skin]').count()
 p.click('#studio [data-a=fullPlayer]')
 assert p.is_visible('.playerBody')
 shot('returnPlayer')
 for w,h in [(320,640),(412,890),(740,360)]:
  p.set_viewport_size({'width':w,'height':h})
  for lang in ['true','false']:
   ev('dialog.close();en='+lang+';draw()')
   assert ev("document.body.scrollWidth<=innerWidth+1&&getComputedStyle(document.querySelector('input')).fontFamily.includes('IRANSansX')")
   ev("studio()")
   assert ev("dialog.scrollWidth<=dialog.clientWidth+1"),(w,h,lang)
 assert not errors,errors
 print('Home, font, equalizer, pitch, bass, artwork and mobile sizes passed')
 b.close()
