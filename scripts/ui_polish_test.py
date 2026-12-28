"""Probe layout and theme changes in the WebView assets with local fixtures."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os
out=Path(os.getenv('UI_SHOTS_DIR','/tmp/nava-shots'))
out.mkdir(exist_ok=True)
root=Path("app/src/main").resolve()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME'))
 p=b.new_page(viewport={'width':411,'height':833},device_scale_factor=1,has_touch=True,is_mobile=True)
 p.set_default_timeout(3400)
 p.on('pageerror',lambda e: print(e))
 p.add_init_script("""window.Nava={network:()=>'online',api:()=>34,jobs:()=>'[]',shared:()=>'',stats:()=>'{}',pin:s=>window.pin=s,music:()=>{},
 local:()=>JSON.stringify(['یادداشت روزانه','One','صدای طبیعت','Two'].map((title,i)=>({title,artist:'نواچین',key:'file:'+i})))};
 window.checkBorder=()=>{const el=document.querySelector('.pick9'),s=getComputedStyle(el);return [s.borderBottomColor,s.borderBottomWidth,s.transitionProperty,el.getAnimations().map(a=>a.transitionProperty)]};
 localStorage.setItem('options',JSON.stringify({styleMode:'custom',theme:'dark',hue:24}));
 localStorage.setItem('history',JSON.stringify(Array.from({length:12},(_,i)=>'عبارت نمونه '+i)));
 const observer=new MutationObserver(()=>{if(document.querySelector('.pick9')){observer.disconnect();window.first=checkBorder()}});observer.observe(document,{subtree:true,childList:true})""")
 p.route('**/widget-preview/*',lambda r:r.fulfill(path=root/'res/drawable-nodpi'/('preview_'+r.request.url.split('/')[-1])))
 p.goto((root/'assets/index.html').as_uri())
 p.wait_for_selector('body.rendered21')
 ev=p.evaluate
 def shot(name,wait=320):
  p.wait_for_timeout(wait)
  p.screenshot(path=str(out/(name+'.png')))
 print("home",ev('[window.first,checkBorder()]'))
 p.wait_for_timeout(380)
 print("after",ev("checkBorder()"))
 print("redraw",ev("draw();getComputedStyle($('.pick9')).borderBottomColor;new Promise(r=>requestAnimationFrame(()=>r(checkBorder())))"))
 shot("home",30)
 ev("window.scrollTo(0,document.documentElement.scrollHeight)")
 shot("recent")
 ev("go(1)")
 shot("search")
 ev("go(0);settings();$('[data-a=pinWidget]').scrollIntoView({block:'start',behavior:'instant'})")
 shot("settings")
 ev("$('[data-a=pinWidget][data-v=deck]').click()")
 if ev("accessDialog.open"):
  shot("widget")
  ev("back()")
 ev("document.querySelector('[data-a=themes]').click()")
 p.wait_for_timeout(380)
 ev("$('[data-value=seasonal]').click()")
 p.wait_for_timeout(66)
 print("tab",ev("getComputedStyle($('[data-value=seasonal]'),'::before').transform"))
 shot("tabs",0)
 ev("""hidePane();dialog.close();save('wall4','0');opt.styleMode='classic';Themes.apply();car=false;
 mount({title:'یک عنوان خیلی بلند برای نمایش نحوه عملکرد',key:'file:0',playing:true,local:true,count:9,index:1,ready:true,duration:234000,ms:47000});showPlayer()""")
 print("player",ev("""['.playerHead','.switcher button','.lyrics8 svg','#listPlus svg','#trackBy svg'].map(s=>{const el=$(s);if(!el)return null;const c=getComputedStyle(el);return [s,c.width,c.height,c.fontWeight,c.webkitTextStrokeWidth,c.backgroundColor]})"""))
 shot("player")
 ev("car=true;showPlayer()")
 shot("car")
 b.close()
