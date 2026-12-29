"""Offline selection, horizontal rails and shared artwork regression."""
from graphite_test import bridge, assets, results_fixture, player, os, sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME') or None)
    for width,height,english in [(390,840,False),(320,640,True),(412,915,False),(360,720,False)]:
        page=browser.new_page(viewport=dict(width=width,height=height),is_mobile=True,has_touch=True)
        page.set_default_timeout(5000)
        page.route('https://**',lambda route:route.abort())
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.add_init_script(bridge+"localStorage.en='"+str(english).lower()+"'")
        page.goto((assets.resolve()/'index.html').as_uri())
        page.wait_for_selector('body.rendered21')
        ev=page.evaluate
        page.wait_for_timeout(300)
        assert ev("""()=>{
          const rail=$('.picks9'),dx=getComputedStyle(rail).direction==='rtl'?-45:45;
          for(const [type,x] of [['touchstart',110],['touchmove',110+dx],['touchend',110+dx]]){
            const t=new Touch({identifier:1,target:rail,clientX:x,clientY:100});
            rail.dispatchEvent(new TouchEvent(type,{bubbles:true,touches:type==='touchend'?[]:[t]}))
          }
          return rail.getAnimations().length>0
        }""")
        page.wait_for_timeout(420)
        assert ev("!$('.picks9').getAnimations().length")
        page.locator('.pick9').first.click(delay=1130)
        assert ev("pane.open&&pane.querySelectorAll('.markBox:checked').length===1")
        ev("hidePane()")
        ev(results_fixture)
        ev("go(4)")
        page.wait_for_timeout(350)
        assert not page.locator('.markTrack').count()
        assert ev("document.querySelectorAll('.songs .recordCover').length===6")
        assert ev("document.body.scrollWidth<=innerWidth")
        assert ev("new Set([...document.querySelectorAll('.genreStrip button')].map(b=>b.offsetWidth)).size===1")
        if os.getenv('UI_SHOTS_DIR'):
            page.screenshot(path=os.environ['UI_SHOTS_DIR']+'/library'+str(width)+'.png')
        track=page.locator('.songs .track').first
        track.evaluate("el=>el.scrollIntoView({block:'center',behavior:'instant'})")
        page.wait_for_timeout(120)
        box=track.bounding_box()
        page.mouse.move(box['x']+10,box['y']+12)
        page.mouse.down()
        page.wait_for_timeout(750)
        assert not page.locator('.markTrack').count()
        page.wait_for_timeout(360)
        page.mouse.up()
        assert ev("selected.size===1&&$('.markTrack').ariaChecked==='true'")
        page.locator('.songs .track').nth(1).tap()
        assert ev("selected.size===2")
        ev("back()")
        assert ev("tab===4&&!selected.size&&!$('.markTrack')")
        ev(player)
        def size():
            page.wait_for_timeout(250)
            return ev("()=>{const el=$('.playerBody .sleeve');return [el.offsetWidth,el.offsetHeight,getComputedStyle(el).borderRadius]}")
        assert ev("getComputedStyle($('.playerBody .plainRecord')).display==='grid'")
        normal=size()
        ev("car=true;showPlayer()")
        drive=size()
        print(width,normal,drive,errors,flush=True)
        assert normal==drive and normal[0]>0
        assert not errors,errors
        page.close()
    browser.close()
