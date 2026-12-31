"""Run with the packaged assets and offline Android bridge."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from graphite_test import bridge

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROME') or None)
    for w,en,mode in [(320,False,'dark'),(390,False,'light'),(360,True,'dark')]:
        page=browser.new_page(viewport={'width':w,'height':740},is_mobile=True,has_touch=True)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.set_default_timeout(5000)
        page.route('https://**',lambda r:r.abort())
        page.add_init_script(bridge+"localStorage.en='"+str(en).lower()+"';localStorage.options=JSON.stringify({theme:'"+mode+"'})")
        page.goto((Path(os.environ['NAVA_ASSETS']).resolve()/'index.html').as_uri())
        page.wait_for_selector('body.rendered21')
        ev=page.evaluate
        ev("historyList=['پاپ','داریوش'];go(0)")
        assert not page.locator('#recentRows').count()
        ev('go(1)')
        assert page.locator('#recentRows .recentItem').count()==2
        ev('sources=[];go(2)')
        page.wait_for_selector('.noSources')
        page.fill('#site','https://example.org/album')
        page.tap('[data-a=clearLink]')
        assert not page.input_value('#site')
        page.tap('.sourceGuide summary')
        assert page.is_visible('.sourceGuide p')
        page.tap('.sourceGuide summary')
        ev("sources=Array.from({length:6},(_,i)=>'https://music'+i+'.example.org/'+'album'.repeat(40));draw()")
        page.fill('#sourceFilter','music3')
        assert page.locator('.savedSource:visible').count()==1
        page.fill('#sourceFilter','')
        if w==320: ev("document.documentElement.style.fontSize='20px'")
        page.wait_for_timeout(400)
        assert ev("document.documentElement.scrollWidth<=innerWidth && document.querySelector('.sourcePanel .wide').offsetHeight>=44")
        assert not errors,errors
        page.screenshot(path=f'shots/sources-{w}.png',full_page=True)
        page.tap('.sourceByName')
        assert ev('tab===1 && historyList.length===2')
        print('Sources passed',w,en,mode)
        page.close()
    browser.close()
