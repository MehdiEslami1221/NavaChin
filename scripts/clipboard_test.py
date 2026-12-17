"""One-shot clipboard suggestion tests with a simulated foreground Android bridge."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME') or None)
 p=b.new_page(viewport={'width':360,'height':750},has_touch=True,is_mobile=True)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.set_default_timeout(2500)
 p.add_init_script("""window.reads=[];window.webCalls=[];window.Nava={network:()=>'online',api:()=>34,shared:()=>'',jobs:()=>'[]',stats:()=>'{}',siteClipboard:(id,tap)=>reads.push([id,tap]),request:(id,u)=>webCalls.push(u)}""")
 p.goto((Path(__file__).resolve().parents[1]/'app/src/main/assets/index.html').as_uri())
 ev=p.evaluate
 url='https://music23.example.com/song-42.mp3?private=123&token=A%2Fb'
 def reply(u):
  ev("u=>siteClipResult(reads.at(-1)[0],u)",u)
 assert ev("reads.length===0")
 ev("save('suggestSite',true)")
 p.tap('nav [data-v="2"]')
 assert ev('reads.length===1&&!reads[0][1]')
 reply(url)
 assert p.is_visible('#accessDialog') and p.inner_text('.clipHost')=='music23.example.com'
 assert 'private' not in p.inner_text('#accessDialog')
 if os.getenv('PREVIEW'):
  p.wait_for_timeout(400)
  p.screenshot(path='clip482.png')
 p.tap('[data-a=later]')
 assert ev("!site&&!sources.length")
 p.tap('[data-a=pasteLink]')
 assert ev('reads.at(-1)[1]')
 reply(url)
 assert p.input_value('#site')==url and ev("site") == url
 p.tap('[data-a=clearLink]')
 p.tap('[data-a=pasteLink]')
 reply('javascript:alert(1)')
 assert p.is_visible('#siteWarning') and ev("!site")
 p.fill('#site','https://keep.example.org')
 ev("go(0);go(2)")
 reply('https://new.example.org')
 p.tap('[data-a=allowAccess]')
 assert ev('site')=='https://new.example.org'
 ev("go(0);go(2)")
 p.fill('#site','https://typed.example.org')
 reply('https://late.example.org')
 assert not p.is_visible('#accessDialog') and ev('site')=='https://typed.example.org'
 ev("go(0);go(2);go(4)")
 reply('https://late.example.org')
 assert not p.is_visible('#accessDialog')
 ev("reads=[];save('suggestSite',false);en=true;go(2)")
 assert ev("!reads.length")
 p.tap('[data-a=pasteLink]')
 reply(url)
 assert p.input_value('#site')==url and ev("!sources.length&&!webCalls.length")
 assert not errors,errors
 print('Clipboard: automatic, manual, reject, confirm, delayed result, opt-out and no network passed')
 b.close()
