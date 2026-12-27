"""Simulate site scans and inspect computed bidirectional styles in Chromium."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME') or None)
 p=b.new_page(viewport={'width':378,'height':790},has_touch=True,is_mobile=True)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.set_default_timeout(2300)
 p.add_init_script("""window.calls=[];window.Nava={network:()=>'online',api:()=>34,shared:()=>'',jobs:()=>'[]',stats:()=>'{}',local:()=>'[]',request:(id,u)=>{calls.push(u);setTimeout(()=>answer(id,'',''),5)}}""")
 p.goto((Path(__file__).resolve().parents[1]/'app/src/main/assets/index.html').as_uri())
 p.wait_for_selector('body.rendered21')
 ev=p.evaluate
 def shot(name):
  p.wait_for_timeout(330)
  if os.getenv('PREVIEW'):p.screenshot(path=name+'481.png')
 def style(sel):
  return p.locator(sel).evaluate('x=>[getComputedStyle(x).direction,getComputedStyle(x).textAlign]')
 url='https://music12.example.org/album-39?track=2&token=a%2Fb'
 for lang in ['fa','en']:
  ev('en='+str(lang=='en').lower()+';site="";sources=[];go(2)')
  shot(lang)
  hint=['rtl','right'] if lang=='fa' else ['ltr','left']
  assert style('#site')==hint,style('#site')
  p.click('[data-a=scan]')
  assert p.is_visible('#siteWarning') and not ev('calls.length')
  p.fill('#site','http://example.org')
  p.press('#site','Enter')
  assert p.is_visible('#siteWarning') and not ev('calls.length')
  p.fill('#site',url)
  assert style('#site')==['ltr','left'] and ev('site')==url
  p.press('#site','Enter')
  p.wait_for_timeout(400)
  assert ev('calls')==[url] and ev("!run&&sources.length===1")
  assert p.inner_text('.sourceName bdi')=='music12.example.org'
  assert p.inner_text('.sourceName small')=='/album-39'
  p.click('[data-a=clearLink]')
  assert p.input_value('#site')=='' and style('#site')==hint
  ev("calls=[];sources.push(...Array.from({length:5},(_,i)=>'https://example'+i+'.org/long/'+'x'.repeat(90)));result=null;scope=null;draw()")
  assert style('#sourceFilter')==hint
  p.fill('#sourceFilter','example3')
  assert p.locator('.savedSource:visible').count()==1
  p.click('.savedSource:visible [data-a=forget]')
  assert ev("sources.every(u=>!u.includes('example3'))")
  p.click('summary')
  for w,h in [(320,640),(740,360),(378,790)]:
   p.set_viewport_size({'width':w,'height':h})
   assert ev('document.documentElement.scrollWidth<=innerWidth'),(lang,w)
  shot(lang+'list')
  ev('go(1)')
  assert style('#q')==hint
  for term,d in [('داریوش','rtl'),('English','ltr')]:
   p.fill('#q',term)
   assert style('#q')[0]==d
  ev("query=''")
 assert not errors,errors
 print('FA/EN hints, mixed typing, exact URLs, validation, scan, saved items and mobile layouts passed')
 b.close()
