from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
 p=b.new_page(viewport={'width':360,'height':800})
 p.on('pageerror',lambda e: print(e))
 p.on('dialog',lambda d:d.accept())
 p.set_default_timeout(8000)
 p.goto('http://127.0.0.1:8392/admin')
 p.fill('#key','local-simulation')
 p.click('#enter button')
 p.wait_for_selector('#dash')
 p.click('nav button:last-child')

 for n in range(1,7):
  p.click(f'nav button:nth-child({n})')
  assert p.evaluate("document.documentElement.scrollWidth<=360"),n
  if n==1:p.screenshot(path='/tmp/mobile.png')
 p.click('nav button:nth-child(2)')
 p.fill('#host','newmusic.ir')
 p.click('[data-a=add]')
 p.click('[data-a=save]')
 p.wait_for_selector('#save',state='hidden')
 assert p.locator('#list .row').count()==35
 p.set_viewport_size({'width':1280,'height':820})
 p.click('nav button:first-child')
 p.click('[data-a=out]')
 print('Mobile panel OK')
