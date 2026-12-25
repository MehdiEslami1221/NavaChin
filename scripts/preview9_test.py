"""Check actual hold, stable tab buttons and aligned cover sliders with touch."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
assets=Path(os.environ.get('NAVA_ASSETS',Path(__file__).resolve().parents[1]/'app/src/main/assets'))
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME') or None)
    p=browser.new_page(viewport=dict(width=390,height=812),device_scale_factor=2,is_mobile=True,has_touch=True)
    p.set_default_timeout(3500)
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.add_init_script("""window.Nava={network:()=>'online',api:()=>34,jobs:()=>'[]',shared:()=>'',stats:()=>'{}'}""")
    p.goto((assets.resolve()/'index.html').as_uri())
    p.wait_for_selector('body.rendered21')
    ev=p.evaluate
    ev("en=false;historyList=['پاپ جدید'];draw()")
    p.locator('.recentItem').hover()
    p.mouse.down()
    p.wait_for_timeout(480)
    assert ev("""(()=>{const b=$('.recentItem');return getComputedStyle(b,'::after').content==='none'&&
        getComputedStyle(b,'::before').content==='none'&&getComputedStyle(b).transform==='none'&&
        getComputedStyle(b.querySelector('bdi')).animationName==='holdSearch'})()""")
    p.mouse.move(1,1)
    p.mouse.up()
    assert ev("!$('.recentItem.holding')&&!accessDialog.open")
    for lang in [False,True]:
        ev("x=>{en=x;go(0);window.firstNav=$('nav button')}",lang)
        p.wait_for_timeout(400)
        p.tap('nav button[data-v="4"]')
        p.wait_for_timeout(100)
        offset=ev("new DOMMatrix(getComputedStyle($('nav'),'::before').transform).m41")
        assert 0<offset*(1 if lang else -1)<304,offset
        p.tap('nav button[data-v="1"]')
        p.wait_for_timeout(380)
        assert ev("""firstNav===$('nav button')&&$('nav [aria-current=page]').dataset.v==='1'&&
            Math.abs($('nav').getBoundingClientRect().bottom-innerHeight)<1""")
    ev("en=false;go(0);settings();Themes.open($('[data-a=themes]'))")
    p.tap('#artTab')
    for w in [320,360,390,520]:
        p.set_viewport_size(dict(width=w,height=812))
        ev("$('#themeBody').scrollTop=9999")
        p.wait_for_timeout(150)
        for lang in [False,True]:
            ev("x=>{en=x;document.documentElement.dir=x?'ltr':'rtl';$('#artTab').click();$('#themeBody').scrollTop=9999}",lang)
            rects=ev("""Array.from(document.querySelectorAll('.fxRange input'),e=>[e.offsetLeft,e.offsetWidth,e.offsetHeight])""")
            assert len(rects)==4 and len(set(map(tuple,rects)))==1 and rects[0][2]>=48,(w,rects)
            assert ev("$('#themeBody').scrollWidth<=$('#themeBody').clientWidth+1")
    ev("en=false;document.documentElement.dir='rtl';$('#artTab').click()")
    p.set_viewport_size(dict(width=390,height=812))
    ev("$('#themeBody').scrollTop=9999")
    p.wait_for_timeout(250)
    for i,k in enumerate(['response','sensitivity','glow','motion']):
        r=p.locator('[data-fxp='+k+']').bounding_box()
        p.touchscreen.tap(r['x']+8+(r['width']-16)*(.2+i*.2),r['y']+r['height']/2)
        assert ev("""([k,v])=>{const el=$('[data-fxp='+k+']');return Math.abs(fxPrefs[k]-v)<2&&
            el.style.getPropertyValue('--level')===el.value+'%'&&get('fxPrefs')[k]===+el.value&&
            el.nextElementSibling.textContent===num(el.value)}""",[k,20*(i+1)]),(k,ev('fxPrefs'))
    p.tap('[data-fxp=eco]')
    p.tap('[data-fxp=auto]')
    if os.getenv('PREVIEW'):p.screenshot(path='/tmp/options9.png')
    ev("$('#artTab').click()")
    assert ev("!$('[data-fxp=auto]').checked&&$('[data-fxp=eco]').checked&&+$('#themeBody .fxRange input').value===fxPrefs.response")
    p.emulate_media(reduced_motion='reduce')
    assert ev("getComputedStyle($('nav'),'::before').transitionDuration==='0s'")
    assert not errors,errors
    print('Hold, both navigation directions, rapid switching, 4 widths, slider values and persistence passed')
    browser.close()
