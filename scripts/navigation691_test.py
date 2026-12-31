"""Run with the packaged assets and offline Android bridge."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from graphite_test import bridge

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROME') or None)
    for w,en,mode in [(320,False,'dark'),(390,False,'light'),(360,True,'dark'),(410,False,'dark')]:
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
        def shot(label):
            page.wait_for_timeout(340)
            page.screenshot(path=f'shots/{label}-{w}.png')
        page.tap('body>nav [data-v="1"]')
        cdp=page.context.new_cdp_session(page)
        def swipe(selector,forward=True,vertical=False):
            loc=page.locator(selector).first
            loc.scroll_into_view_if_needed()
            b=loc.bounding_box()
            sign=1 if forward!=en else -1
            x=b['x']+b['width']/2
            y=b['y']+b['height']/2
            for i in range(7):
                t={'x':x+(0 if vertical else sign*(i-3)*20),'y':y-i*14 if vertical else y}
                cdp.send('Input.dispatchTouchEvent',{'type':'touchMove' if i else 'touchStart','touchPoints':[t]})
            if not vertical and not selector.startswith('#phoneRows'):
                assert ev("!$('.modePreview') && !$('#searchModes .modePill[style*=transform]') && !$('#modeBody').style.transform")
            elif not vertical and ev('canSlide()'):
                assert ev("!!$('.modePreview') && !!$('.modePill[style*=transform]')")
            cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
            page.wait_for_timeout(950 if vertical else 340)
        shot('name')
        ev("result={tab:1,radar:{pages:2},hits:new Set(['demo']),todo:['next'],probes:[],cancelled5:true};updateLive()")
        pos=page.locator('#searchModes').bounding_box()['y']
        page.tap('#mode2')
        assert page.is_visible('#live') and page.locator('#searchModes').bounding_box()['y']==pos
        page.tap('#mode1')
        ev('result=null;updateLive()')
        page.wait_for_timeout(300)
        ev("sources=['https://example.org/song']")
        swipe('#recentRows>span')
        swipe('#searchModes')
        assert ev("tab===1&&!run")
        page.tap('#mode2')
        page.wait_for_timeout(340)
        swipe('#savedRows .savedSource',False)
        swipe('#searchModes',False)
        assert ev("tab===2&&!run")
        page.tap('#mode1')
        swipe('#recentRows>span',vertical=True)
        assert ev("tab===1&&!run")
        page.fill('#q','داریوش')
        page.tap('#mode2')
        assert ev("tab===2 && document.querySelector('body>nav .active').dataset.v==='1'")
        page.fill('#site','https://example.org/album')
        page.tap('#mode1')
        assert page.input_value('#q')=='داریوش'
        page.tap('#mode2')
        assert page.input_value('#site')=='https://example.org/album'
        page.tap('#mode1')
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
        page.tap('.clearSourceFilter')
        ev("""sources=['https://masaf.ir/content/16949','https://masaf.ir/units',
        'https://kashoob.com/audio/123/فاطمه-من-دلم-ریخت','https://kashoob.com/audio/456/مداحی-شب-قدر',
        'https://example.org/other','https://example.com/test'];draw();scrollTo(0,0)""")
        page.fill('#sourceFilter','دلم ریخت')
        assert page.locator('.savedSource:visible').count()==1
        page.tap('.savedSource:visible .removeSource')
        page.tap('[data-a=later]')
        assert ev('sources.length===6')
        page.fill('#sourceFilter','no-match')
        assert page.is_visible('#noSources') and page.is_disabled('.selectSources')
        page.tap('.clearSourceFilter')
        page.locator('#sourceFilter').blur()
        page.tap('.savedPanel .moreRecent')
        assert page.locator('.savedSource:visible').count()==6
        page.tap('.savedPanel .moreRecent')
        ev("scrollTo(0,0)")
        if w==320: ev("document.documentElement.style.fontSize='20px'")
        page.wait_for_timeout(400)
        assert ev("document.documentElement.scrollWidth<=innerWidth && document.querySelector('.sourcePanel .wide').offsetHeight>=44")
        assert not errors,errors
        page.screenshot(path=f'shots/sources-{w}.png',full_page=True)
        page.fill('#sourceFilter','units')
        page.tap('.savedSource:visible .removeSource')
        page.tap('[data-a=allowAccess]')
        page.wait_for_selector('#noSources')
        assert ev("sources.length===5&&!sources.some(s=>s.endsWith('/units'))")
        page.tap('.clearSourceFilter')
        page.tap('#mode1')
        assert ev('tab===1 && historyList.length===2')
        ev("window.navBefore=$('body>nav');window.navY=navBefore.getBoundingClientRect().top")
        page.tap('body>nav [data-a=openDeviceTab]')
        page.wait_for_selector('body>nav.phoneNav .active')
        assert ev("navBefore===$('body>nav') && navY===navBefore.getBoundingClientRect().top && !$('.phoneNav .active').textContent && !!$('.phoneNav .active').ariaLabel")
        shot('device')
        assert ev("$('#phoneRows').clientHeight>0&&$('.phoneNav .active').dataset.v==='2'")
        ev("window.cachedIndex=phoneOrder.ordered")
        swipe('#phoneRows .localLine')
        page.wait_for_selector('.phoneTile')
        shot('groups')
        swipe('#phoneRows .folderBand',False)
        assert ev("phoneCfg.view==='songs'&&phoneOrder.ordered===cachedIndex&&!!phoneOrder.grid")
        swipe('#phoneRows .localLine',vertical=True)
        assert ev("phoneCfg.view==='songs'&&!selectPhone")
        page.tap('[data-a=deviceView][data-v=folders]')
        page.wait_for_selector('.phoneTile')
        page.tap('.phoneNav [data-v="4"]')
        assert ev("tab===4&&!dialog.open")
        ev("Nava.shared=()=> 'https://example.org/demo';receive();Nava.shared=()=>''")
        assert page.input_value('#site')=='https://example.org/demo'
        page.emulate_media(reduced_motion='reduce')
        page.tap('#mode1')
        assert ev("$('#searchModes').classList.contains('noSlide')")
        page.tap('body>nav [data-a=openDeviceTab]')
        ev('back()')
        assert ev("tab===1&&!dialog.open")
        ev("Nava.scanPhone=()=>{}")
        page.tap('body>nav [data-a=openDeviceTab]')
        assert ev("phoneBusy && !$('#deviceModes button').disabled")
        page.tap('[data-a=deviceView][data-v=folders]')
        ev("phonePage(JSON.stringify([true,folders]))")
        page.wait_for_selector('.phoneTile')
        page.tap('.phoneNav [data-v="3"]')
        assert ev("tab===3&&!dialog.open")
        print('Sources passed',w,en,mode)
        page.close()
    browser.close()
