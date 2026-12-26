from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
 p=b.new_page(viewport={'width':360,'height':800})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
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
 for width in (320,360,390,430,768):
  p.set_viewport_size({'width':width,'height':800})
  for n in range(10):
   p.select_option('#sectionPick',str(n))
   p.click('.guide summary')
   assert p.locator('.guide li').count()==3
   assert p.evaluate("window.scrollX===0 && document.documentElement.scrollWidth<=innerWidth"),(width,n)
   assert p.evaluate("""[...document.querySelectorAll('#view button,#view input,#view select,.guide summary')].every(e=>{
    const r=e.getBoundingClientRect();return !r.width||e.type==='checkbox'||(r.left>=-1&&r.right<=innerWidth+1&&r.width>=40)
   })"""),(width,n)
   if n==7:
    assert p.locator('#labRows .row').count()==3
    assert 'اثر تازه' in p.locator('#labRows .row').first.inner_text()
 print('All ten guides and mobile controls passed at 320, 360, 390, 430 and 768')
 p.set_viewport_size({'width':360,'height':800})
 p.select_option('#sectionPick','6')
 p.locator('#view [data-a=inspect]').first.click()
 assert p.input_value('#sectionPick')=='8'
 host=p.input_value('#pick5')
 p.evaluate("""h=>{const clipboardData=new DataTransfer();
 clipboardData.setData('text',[1,2,3].map(n=>'https://'+h+'/track/'+n).join(' '));
 document.querySelector('#path0').dispatchEvent(new ClipboardEvent('paste',{clipboardData,bubbles:true,cancelable:true}))}""",host)
 assert p.is_enabled('[data-a=probe5]')
 assert p.evaluate('sampleStatus()')==['/track/1','/track/2','/track/3']
 p.fill('#path2','https://outside.invalid/test')
 assert p.is_disabled('[data-a=probe5]')
 p.select_option('#sectionPick','5')
 p.click('[data-a=recommended]')
 assert p.is_visible('#save')
 p.click('[data-a=cancel]')
 p.wait_for_selector('#save',state='hidden')
 p.select_option('#sectionPick','8')
 p.locator('details:has(#mode5) summary').click()
 p.select_option('#mode5','manual')
 p.click('#more5 summary')
 p.fill('#route5','/find?q={q}')
 p.click('[data-a=route5]')
 p.click('[data-a=save]')
 p.wait_for_selector('#save',state='hidden')
 assert p.input_value('#route5')=='/find?q={q}'
 p.select_option('#sectionPick','1')
 p.fill('#host','https://newmusic.ir/song/1')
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
 assert not errors,errors
 print('Mobile panel OK: font, persistence, logout')
