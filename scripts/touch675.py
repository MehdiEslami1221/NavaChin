from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
 for direction,theme,width in [('rtl','dark',360),('ltr','light',390)]:
  p=b.new_page(viewport=dict(width=width,height=740),has_touch=True,is_mobile=True)
  c=p.context.new_cdp_session(p)
  p.set_content(f'<html dir="{direction}" data-theme="{theme}"><meta name="viewport" content="width=device-width"><body><div id="choicePane" class="qOptions"><div class="sheetBody"><button class="wide">تنظیمات دانلود</button></div></div><div class="picks9">'+6*'<div class="pickCard"><button class="pick9 musicRow17"><span style="height:100px" class="pickCover"></span><span class="pickCopy">آهنگ</span></button><button class="rowArrow">+</button></div>'+'</div><div class="chips filterStrip">'+6*'<button>Genre</button>'+'</div>')
  for f in [sys.argv[1],'app/src/main/assets/themes.css']:p.add_style_tag(content=open(f).read())
  p.evaluate("document.addEventListener('touchstart',()=>{}, {passive:true})")
  p.add_script_tag(content=open('app/src/main/assets/app.js').read().split('// Keep press feedback independent')[1].split('\n',1)[1])
  def touch(t,x=0,y=0):c.send('Input.dispatchTouchEvent',dict(type='touch'+t,touchPoints=[] if t=='End' else [dict(x=x,y=y)]))
  for sel in ['.wide','.pick9','.rowArrow','.filterStrip button']:
   el=p.locator(sel).first
   a=el.bounding_box();x=a['x']+a['width']*.65;y=a['y']+a['height']*.6
   touch('Start',x,y);p.wait_for_timeout(330)
   state=lambda:el.evaluate("e=>[getComputedStyle(e).transform,getComputedStyle(e,'::after').opacity,getComputedStyle(e,'::after').borderRadius]")
   print(sel,state(),a,el.evaluate("e=>[e.matches(':active'),document.elementFromPoint(e.getBoundingClientRect().x+e.offsetWidth*.65,e.getBoundingClientRect().y+e.offsetHeight*.6)?.outerHTML.slice(0,90)]"),flush=True)
   assert a==el.bounding_box() and state()[0]=='none'
   if sel!='.rowArrow':assert 0<float(state()[1])<.2
   touch('End');p.wait_for_timeout(270)
   if sel!='.rowArrow':assert float(state()[1])==0
  for sel in ['.picks9','.filterStrip']:
   el=p.locator(sel);a=el.bounding_box();y=a['y']+a['height']*.55
   for i in range(10):touch('Start' if not i else 'Move',60+i*20 if direction=='rtl' else 310-i*20,y)
   touch('End');p.wait_for_timeout(350)
   assert abs(el.evaluate('e=>e.scrollLeft'))>20
   assert not p.locator('button.held675').count()
  print(direction,'passed')
