"""Check both tab orders and real Chromium touch events on the mini player."""
import os
from graphite_test import bridge, assets
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME') or None)
    page = browser.new_page(viewport={'width': 360, 'height': 780},has_touch=True,is_mobile=True,offline=True)
    page.set_default_timeout(4500)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.add_init_script(bridge + """
        localStorage.mini15='true';
        window.actions=[];
        Nava.music=(op,v)=>actions.push([op,v]);
    """)
    # Serve only the APK's assets from the WebView origin, including on reload.
    origin='https://navachin.invalid/'
    files={origin+f.name:f for f in assets.iterdir() if f.is_file()}
    page.route(origin+'**',lambda route:route.fulfill(path=files[route.request.url])
               if route.request.url in files else route.abort())
    page.goto(origin+'index.html')
    page.wait_for_selector('body.rendered21')
    for english in (True,False):
        page.evaluate('v=>{en=v;go(0)}',english)
        for i,name in enumerate(['home','search','phoneNote','down','note']):
            selector=f'body>nav button[data-v="{i}"]'
            page.tap(selector)
            if i==2:
                page.wait_for_selector('dialog.fromBottomNav')
            else:
                assert page.evaluate('tab')==i
            assert page.locator(selector+' path').get_attribute('d')==page.evaluate('name=>paths[name]',name)
        print('Tabs passed',english,flush=True)
    page.evaluate("""()=>{go(0);mount({key:'track',playing:true,ready:true,title:'NavaChin',ms:72000,duration:219000})}""")
    # An early switch on pointerup would expose the range to a compatibility
    # mousedown. Check both the visible preview and commands sent to Android.
    def unchanged():
        assert page.evaluate("""!actions.length && previewSeek===null && !seekPending &&
                               +$('#miniSeek').value===72000 && now.ms===72000""")
    def fits():
        assert page.evaluate("""()=>{
            const rect=s=>$(s).getBoundingClientRect(),dock=rect('#dock'),body=rect('body');
            return dock.bottom<=rect('nav').top-7 && (dock.top>=body.bottom || dock.bottom<=body.top)
                && dock.height<=84 && $('#dock').scrollWidth<=$('#dock').clientWidth
        }""")
    fits()
    for ratio in (.5,.25,.8):
        page.tap('[data-a=foldDock]')
        page.wait_for_timeout(260)
        r=page.locator('.bubble').bounding_box()
        page.touchscreen.tap(r['x']+r['width']/2,r['y']+r['height']*ratio)
        page.wait_for_timeout(250)
        assert page.is_visible('#miniSeek')
        unchanged()
    page.tap('#dock [data-a=fullPlayer]')
    page.wait_for_selector('dialog.screen')
    assert page.evaluate("+$('#seek').value===72000")
    unchanged()
    page.evaluate('back()')
    page.wait_for_selector('dialog.screen',state='hidden')
    page.tap('#dock [data-v=toggle]')
    page.tap('#dock [data-v=next]')
    assert page.evaluate('actions.splice(0).map(a=>a[0])')==['toggle','next']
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
    assert page.locator('#dock').bounding_box()['y']==8 and not page.is_visible('dialog')
    fits()
    unchanged()
    page.tap('#miniSeek')
    assert page.evaluate("actions.length===1 && actions[0][0]==='seek' && Math.abs(+actions[0][1]-109500)<1200")
    page.evaluate("actions.length=0;mount({...now,playing:false,ms:109500})")
    page.wait_for_selector('.bubble',timeout=6500)
    page.wait_for_timeout(270)
    assert page.evaluate("folded() && !actions.length")
    page.evaluate("mount({...now,playing:true})")
    assert page.evaluate('folded()')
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
    fits()
    assert page.evaluate('!actions.length && !dialog.open')
    page.reload()
    page.wait_for_selector('body.rendered21')
    page.evaluate("""()=>mount({key:'track',playing:true,ready:true,title:'NavaChin',ms:72000,duration:219000})""")
    page.wait_for_selector('.bubble',timeout=6500)
    page.wait_for_timeout(270)
    restored=page.locator('.bubble').bounding_box()
    assert abs(r['x']-restored['x'])<2 and abs(r['y']-restored['y'])<2
    page.set_viewport_size({'width':780,'height':360})
    page.wait_for_timeout(300)
    drag('.bubble',776,355)
    assert page.evaluate("$('#dock').getBoundingClientRect().bottom<$('nav').getBoundingClientRect().top")
    page.emulate_media(reduced_motion='reduce')
    page.tap('.bubble')
    fits()
    assert page.evaluate("!$('.dockMorph')")
    unchanged()
    page.locator('[data-a=foldDock]').press('Enter')
    assert page.evaluate("folded() && document.activeElement.matches('.bubble')")
    page.keyboard.press('Enter')
    assert page.evaluate("!folded() && document.activeElement.matches('[data-a=fullPlayer]')")
    unchanged()
    assert not errors,errors
    print('Touch, seek, tap, persistence and rotation passed')
    browser.close()
