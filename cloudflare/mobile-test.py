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
 p.emulate_media(color_scheme='dark')
 p.wait_for_selector('html[data-scheme=dark]')
 def pick(where,value):
  p.click(where)
  p.wait_for_selector('#choiceSheet[open]')
  assert p.locator('#choiceRows [aria-pressed=true]').count()==1
  assert p.locator('#choiceRows button span svg').count()==p.locator('#choiceRows button').count()
  p.click(f'#choiceRows [data-value="{value}"]')
  assert p.is_hidden('#choiceSheet')
 pick('#login .choiceTrigger','sun')
 assert p.locator('html').get_attribute('data-scheme')=='light'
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
 assert p.locator('html').get_attribute('data-scheme')=='light'
 # Exercise actual touch start/end, including Chrome's synthetic click.
 touch=b.new_page(viewport={'width':393,'height':852},has_touch=True,is_mobile=True,storage_state=p.context.storage_state())
 touch.on('pageerror',lambda e:errors.append(str(e)))
 touch.set_default_timeout(8000)
 touch.goto('http://127.0.0.1:8392/admin')
 touch.wait_for_selector('#dash')
 touch.wait_for_function("!document.querySelector('main').inert")
 dev=touch.context.new_cdp_session(touch)
 def samples():
  return touch.evaluate("""()=> {
   const b=document.querySelector('#sectionPick'),r=b.getBoundingClientRect();
   const v=document.querySelector('#view').getBoundingClientRect();
   return [r.x,r.y,r.width,r.height,v.y,scrollY,getComputedStyle(b).backgroundColor]
  }""")
 for scheme in ('moon','sun'):
  touch.tap('header .choiceTrigger')
  touch.tap(f'#choiceRows [data-value="{scheme}"]')
  touch.evaluate("document.fonts.ready.then(()=>window.scrollTo(0,0))")
  assert touch.evaluate("""()=>[...document.querySelectorAll('#mobileMenu, #mobileMenu *')].every(e=>getComputedStyle(e).webkitTapHighlightColor==='rgba(0, 0, 0, 0)')""")
  before=samples()
  for opened in (True,False,True,False):
   point={'x':before[0]+before[2]*0.77,'y':before[1]+before[3]/2}
   dev.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[point]})
   touch.wait_for_timeout(90)
   assert samples()==before,('press',samples(),before)
   dev.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
   touch.wait_for_selector('#sectionList',state='visible' if opened else 'hidden')
   assert samples()==before,('release',samples(),before)
   assert touch.get_attribute('#sectionPick','aria-expanded')==str(opened).lower()
   assert touch.evaluate("document.querySelector('#sectionPick').getAnimations({subtree:true}).length===0")
  touch.tap('#sectionPick')
  assert touch.is_visible('#menuShade')
  assert touch.evaluate("""()=>{
   const menu=document.querySelector('#sectionList'),s=getComputedStyle(menu);
   return s.scrollbarWidth==='none' && s.backgroundColor!==getComputedStyle(document.querySelector('#view section')).backgroundColor
    && s.boxShadow!=='none' && menu.scrollHeight>menu.clientHeight
    && document.elementFromPoint(10,12).id==='menuShade';
  }""")
  touch.eval_on_selector('#sectionList','e=>e.scrollTop=e.scrollHeight')
  assert touch.evaluate("""()=>{
   const menu=document.querySelector('#sectionList');
   return menu.scrollTop>0 && menu.lastElementChild.getBoundingClientRect().bottom<=menu.getBoundingClientRect().bottom+1
  }""")
  touch.touchscreen.tap(10,12)
  touch.wait_for_selector('#sectionList',state='hidden')
  assert touch.is_hidden('#menuShade') and samples()==before
  # Short pages used to clip the menu at the body's lower edge.
  for menuIndex in (2,9):
   touch.tap('#sectionPick')
   touch.tap(f'#sectionList [data-i="{menuIndex}"]')
   touch.tap('#sectionPick')
   touch.eval_on_selector('#sectionList','e=>e.scrollTop=e.scrollHeight')
   assert touch.evaluate("""()=>{
    const menu=document.querySelector('#sectionList'),last=menu.lastElementChild;
    const rect=last.getBoundingClientRect(),box=menu.getBoundingClientRect();
    const hit=document.elementFromPoint(rect.left+rect.width/2,rect.bottom-6);
    return box.bottom<=visualViewport.height && box.bottom>document.body.getBoundingClientRect().bottom
      && rect.bottom<=box.bottom && last.contains(hit);
   }"""),menuIndex
   touch.tap('#sectionList [data-i="9"]')
   assert touch.is_hidden('#sectionList')
   assert 'کشف و انتقال' in touch.inner_text('#sectionPick')
  touch.tap('#sectionPick')
  touch.tap('#sectionList [data-i="0"]')
 print('Short-page menu verified: last item visible, hit-tested and tapped in both themes')
 print('Menu surface, hidden scrollbar, last option and backdrop dismissal verified in both themes')
 touch.context.close()
 print('Verified mobile touch press/release, transparent native highlight and stable layout in both themes')
 def choose(index):
  p.click('#sectionPick')
  p.click(f'#sectionList [data-i="{index}"]')
  assert p.is_hidden('#sectionList')
 assert p.is_visible('.empty') and p.locator('.chart').count()==0
 p.click('#sectionPick')
 assert p.locator('#sectionList button span svg').count()==12
 assert p.locator('#sectionList [aria-current=page]').count()==1
 p.keyboard.press('Escape')
 assert p.is_hidden('#sectionList')
 for width in (320,360,390,430,768):
  p.set_viewport_size({'width':width,'height':800})
  for n in range(12):
   pick('header .choiceTrigger','moon' if n%2 else 'sun')
   choose(n)
   if n==11:
    try: p.wait_for_selector("#upName, #updates button",timeout=3500)
    except Exception:
     print(errors,p.inner_text("#view")[:220],p.evaluate("tab"))
     raise
    assert p.is_visible('#upName') and not errors,(errors,p.inner_text('#updates')[:100])
   p.click('.guide summary')
   assert p.locator('.guide li').count()==3
   assert p.evaluate("window.scrollX===0 && document.documentElement.scrollWidth<=innerWidth"),(width,n)
   assert p.evaluate("""[...document.querySelectorAll('#view button,#view input,#view select,.guide summary')].every(e=>{
    const r=e.getBoundingClientRect();return !r.width||e.type==='checkbox'||(r.left>=-1&&r.right<=innerWidth+1&&r.width>=40)
   })"""),(width,n)
   if n==1:
    p.focus('#host')
    assert p.eval_on_selector('#host', '''e=>{const s=getComputedStyle(e);return s.borderWidth==='1px'&&s.outlineStyle==='none'&&s.boxShadow==='none'}''')
    assert p.evaluate("getComputedStyle(document.querySelector('#mobileMenu')).position==='relative'")
    assert p.evaluate("document.querySelector('#list .row label').getBoundingClientRect().right<=innerWidth")
   if n==5:
    p.eval_on_selector('[data-a=recommended]',"e=>e.scrollIntoView({block:'start'})")
    assert p.evaluate("document.querySelector('#sectionPick').getBoundingClientRect().bottom<=document.querySelector('[data-a=recommended]').getBoundingClientRect().top")
    assert p.locator('[data-a=revoke]').count()==0
    option=p.locator('[data-flag=automatic]')
    assert not option.is_checked()
    assert p.inner_text('[data-flag=automatic]+span')=='خاموش'
    option.click()
    assert option.is_checked() and p.inner_text('[data-flag=automatic]+span')=='روشن'
    option.click()
    assert p.is_hidden('#save')
   if n==7:
    assert p.locator('#labRows .row').count()==3
    assert 'اثر تازه' in p.locator('#labRows .row').first.inner_text()
 print('Verified input focus, menu position, switch state and single-session controls')
 choose(11)
 p.fill('#upName','6.0.14')
 p.fill('#upLatest','647')
 p.fill('#upNotes','تغییرات تازه <b>متن</b>')
 assert p.locator('#upBody b').count()==0
 pick('[data-choice=upMode]','mixed')
 p.fill('#upMinimum','645')
 p.click('#updateForm button[type=submit]')
 p.wait_for_selector('#upReady')
 assert p.is_disabled('[data-a=updatePublish]')
 p.check('#upReady')
 p.click('[data-a=updatePublish]')
 p.click('[data-a=updateOff]')
 p.wait_for_selector('[data-a=updateOff]',state='detached')
 p.wait_for_selector('[data-a=updateRestore]')
 assert p.locator('[data-a=updateOff]').count()==0
 p.click('[data-a=updateRestore]')
 p.wait_for_selector('#upReady')
 assert p.input_value('#upMinimum')=='645'
 print('Verified mobile update draft, publication, stop and recovery')
 choose(10)
 p.click('#watchButton')
 p.wait_for_selector('#liveSync section')
 p.evaluate('''async()=>{await fetch('/v5/sync',{method:'POST',headers:{'Content-Type':'application/json'},body:'{"version":1}'})}''')
 p.wait_for_selector('#liveSync .syncEvent',timeout=12000)
 assert '۲۰۴' in p.inner_text('#liveSync')
 p.click('[data-days="30"]')
 assert p.locator('.syncBars div').count()==30
 p.click('#watchButton')
 p.wait_for_selector('#liveSync section',state='hidden')
 print('Live sync and 30 day chart verified')
 print('All eleven guides and mobile controls passed at 320, 360, 390, 430 and 768')
 p.set_viewport_size({'width':360,'height':800})
 choose(6)
 pick('[data-choice=measure]','playable')
 assert p.input_value('#measure')=='playable'
 p.locator('#view [data-a=inspect]').first.click()
 p.click('[data-choice=pick5]')
 p.fill('#choiceSearch','gisomusic')
 assert p.locator('#choiceRows button').count()==1
 p.click('#choiceRows button')
 assert p.input_value('#pick5')=='gisomusic.com'
 assert p.locator('select:visible').count()==0
 assert 'خودترمیمی' in p.inner_text('#sectionPick')
 host=p.input_value('#pick5')
 p.evaluate("""h=>{const clipboardData=new DataTransfer();
 clipboardData.setData('text',[1,2,3].map(n=>'https://'+h+'/track/'+n).join(' '));
 document.querySelector('#path0').dispatchEvent(new ClipboardEvent('paste',{clipboardData,bubbles:true,cancelable:true}))}""",host)
 assert p.is_enabled('[data-a=probe5]')
 assert p.evaluate('sampleStatus()')==['/track/1','/track/2','/track/3']
 p.evaluate('''()=>{state.v5.probes=[{host:focus5,checked:1700000000,paths:['سهیل-غنی-پور-سراب','آه-من-الفراق','دانلود-ریمیکس-ماهان-خادمی-آنا-جان'].map(s=>'/'+encodeURIComponent(s)+'/'),result:{failure:'http-403',local:true,samples:[1,2,3].map(()=>({kind:'unknown',failure:'http-403',status:403}))}}];render()}''')
 assert p.locator('.pageReport').count()==3
 assert 'سهیل' in p.input_value('#path0') and 'سهیل' in p.locator('.pageReport').first.inner_text()
 assert p.locator('.localNotice').is_visible()
 assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
 assert 'هنوز گزارشی' in p.inner_text('.liveHealth')
 p.evaluate('state.v5.live=[{host:focus5,recent:20000,batches:1,requests:3,access:3,parsed:2,starts:0,played:0}];render()')
 assert 'استخراج موفق' in p.inner_text('.liveHealth') and 'بدون نمونه' in p.inner_text('.liveHealth')
 assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
 p.evaluate('state.v5.probes=[];state.v5.live=[];render()')
 p.fill('#path2','https://outside.invalid/test')
 assert p.is_disabled('[data-a=probe5]')
 choose(5)
 p.click('[data-palette=moon]')
 p.reload()
 p.wait_for_selector('#dash')
 assert p.locator('html').get_attribute('data-scheme')=='dark'
 choose(5)
 p.click('[data-a=recommended]')
 assert p.is_visible('#save')
 p.click('[data-a=cancel]')
 p.wait_for_selector('#save',state='hidden')
 choose(8)
 p.locator('details:has(#mode5) summary').click()
 pick('[data-choice=mode5]','manual')
 pick('[data-choice=age5]','14')
 p.click('#more5 summary')
 p.fill('#route5','/find?q={q}')
 p.click('[data-a=route5]')
 p.click('[data-a=save]')
 p.wait_for_selector('#save',state='hidden')
 assert p.input_value('#route5')=='/find?q={q}'
 choose(1)
 pick('[data-choice=filter]','on')
 pick('[data-choice=genre]','pop')
 choose(7)
 pick('[data-choice=labMode]','old')
 p.click('[data-a=lab]')
 choose(1)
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
