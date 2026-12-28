"""Check both tab orders and real Chromium touch events on the mini player."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME') or None)
    page = browser.new_page(viewport={'width': 360, 'height': 780},has_touch=True,is_mobile=True)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.add_init_script("""localStorage.setItem('mini15','true');window.Nava={network:()=>'online',api:()=>34,jobs:()=>'[]',shared:()=>'',music:(op,v)=>window.action=[op,v]}""")
    page.goto((root/'app/src/main/assets/index.html').as_uri())
    page.wait_for_selector('body.rendered21')
    for english in (True,False):
        page.evaluate('v=>{en=v;go(0)}',english)
        for i,name in enumerate(['home','search','globe','down','note']):
            selector=f'nav button[data-v="{i}"]'
            page.tap(selector)
            assert page.evaluate('tab')==i
            assert page.locator(selector+' path').get_attribute('d')==page.evaluate('name=>paths[name]',name)
        print('Tabs passed',english,flush=True)
    page.evaluate("""()=>{go(0);mount({key:'track',playing:true,ready:true,title:'NavaChin',ms:20000,duration:90000})}""")
    client=page.context.new_cdp_session(page)
    def drag(selector,x,y):
        rect=page.locator(selector).bounding_box()
        start=(rect['x']+rect['width']/2,rect['y']+rect['height']/2)
        def touch(event,points):
            client.send('Input.dispatchTouchEvent',{'type':event,'touchPoints':points})
        touch('touchStart',[{'x':start[0],'y':start[1]}])
        for i in range(1,9):
            touch('touchMove',[{'x':start[0]+(x-start[0])*i/8,'y':start[1]+(y-start[1])*i/8}])
        touch('touchEnd',[])
        page.wait_for_timeout(400)
    drag('#dock [data-a=fullPlayer]',180,300)
    assert page.locator('#dock').bounding_box()['y']==80 and not page.is_visible('dialog')
    page.tap('#miniSeek')
    assert page.evaluate('action[0]')=='seek'
    page.wait_for_timeout(5400)
    drag('.bubble',265,248)
    r=page.locator('.bubble').bounding_box()
    print('After drag',r,flush=True)
    assert abs(r['x']+r['width']-351)<2 and abs(r['y']+r['height']/2-248)<4
    drag('.bubble',132,456)
    r=page.locator('.bubble').bounding_box()
    assert abs(r['x']-9)<2 and abs(r['y']+r['height']/2-456)<4
    page.tap('.bubble')
    page.wait_for_timeout(330)
    assert page.is_visible('#miniSeek')
    drag('#dock [data-a=fullPlayer]',187,590)
    assert page.evaluate("Math.abs($('nav').getBoundingClientRect().top-$('#dock').getBoundingClientRect().bottom-8)<2")
    page.reload()
    page.wait_for_selector('body.rendered21')
    page.evaluate("""()=>mount({key:'track',playing:true,ready:true,title:'NavaChin',ms:20000,duration:90000})""")
    page.wait_for_timeout(5400)
    restored=page.locator('.bubble').bounding_box()
    assert abs(r['x']-restored['x'])<2 and abs(r['y']-restored['y'])<2
    page.set_viewport_size({'width':780,'height':360})
    page.wait_for_timeout(300)
    drag('.bubble',776,355)
    assert page.evaluate("$('#dock').getBoundingClientRect().bottom<$('nav').getBoundingClientRect().top")
    assert not errors,errors
    print('Touch, seek, tap, persistence and rotation passed')
    browser.close()
