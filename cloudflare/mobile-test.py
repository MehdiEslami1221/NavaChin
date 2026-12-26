from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
 p=b.new_page(viewport={'width':360,'height':800})
 p.on('pageerror',lambda e: print(e))
 p.on('dialog',lambda d:d.accept())
 p.set_default_timeout(8000)
 p.goto('http://127.0.0.1:8392/admin')
 p.wait_for_function("!document.querySelector('main').inert")
 assert p.evaluate("async()=> (await document.fonts.load('14px PanelSans','نواچین')).length===1")
 p.fill('#key','local-simulation')
 p.check('#remember')
 p.click('#show')
 assert p.locator('#key').get_attribute('type')=='text'
 p.click('#show')
 p.click('#enter button.primary')
 p.wait_for_selector('#dash')
 assert any(c['httpOnly'] and c['secure'] and c['expires']>0 for c in p.context.cookies())
 p.reload()
 p.wait_for_selector('#dash')
 p.click('nav button:last-child')

 for n in range(1,9):
  p.click(f'nav button:nth-child({n})')
  assert p.evaluate("document.documentElement.scrollWidth<=360"),n
  if n==1:p.screenshot(path='/tmp/mobile.png')
 assert p.locator('#labRows .row').count()==3
 assert 'اثر تازه' in p.locator('#labRows .row').first.inner_text()
 for n in (9,10):
  p.click(f'nav button:nth-child({n})')
  assert p.evaluate("document.documentElement.scrollWidth<=360"),n
 p.click('nav button:nth-child(9)')
 p.select_option('#mode5','manual')
 p.fill('#route5','/find?q={q}')
 p.click('[data-a=route5]')
 p.click('[data-a=save]')
 p.wait_for_selector('#save',state='hidden')
 assert p.input_value('#route5')=='/find?q={q}'
 p.click('nav button:nth-child(2)')
 p.fill('#host','newmusic.ir')
 p.click('[data-a=add]')
 p.click('[data-a=save]')
 p.wait_for_selector('#save',state='hidden')
 assert p.locator('#list .row').count()==35
 p.set_viewport_size({'width':1280,'height':820})
 p.click('nav button:first-child')
 p.click('[data-a=out]')
 p.wait_for_selector('#login')
 p.reload()
 p.wait_for_function("!document.querySelector('main').inert")
 assert p.is_visible('#login') and not p.context.cookies()
 print('Mobile panel OK: font, persistence, logout')
