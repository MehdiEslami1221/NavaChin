"""Offline picks UI with one real image response and three missing covers."""
from graphite_test import assets, bridge, os, sync_playwright
from urllib.parse import urlparse

def serve(route):
    path = urlparse(route.request.url).path.lstrip('/')
    if path == 'pick-art/file%3A1':
        route.fulfill(path=assets/'wall0.jpg')
    elif '/' not in path and (assets/path).is_file():
        route.fulfill(path=assets/path)
    else:
        route.abort()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME') or None)
    for width, english in [(320, False), (390, False), (360, True)]:
        p = browser.new_page(viewport=dict(width=width, height=840), is_mobile=True, has_touch=True)
        p.set_default_timeout(5000)
        p.route('**/*', serve)
        p.add_init_script(bridge + "localStorage.en='"+str(english).lower()+"';folders[2].title='Long track title '.repeat(15)")
        p.goto('https://ui.test/index.html')
        p.wait_for_selector('body.rendered21')
        ev = p.evaluate
        assert ev("document.querySelectorAll('.pick9').length===4")
        assert ev("document.querySelectorAll('.pickCover img[hidden]').length===3")
        assert ev("document.querySelectorAll('.pickCover img')[1].naturalWidth>0")
        for palette in ('carbon','classic','custom','seasonal','muharram','ramadan','cover'):
            for theme in ('light','dark'):
                ev("([mode,theme])=>{opt.styleMode=mode;opt.theme=theme;Themes.apply()}", [palette,theme])
                assert ev("""()=>{
                  const box=$('.picks9'), card=$('.pick9');
                  return box.clientWidth<box.scrollWidth && document.body.scrollWidth<=innerWidth &&
                    getComputedStyle(card).touchAction==='manipulation' &&
                    [...box.children].every(b=>b.scrollWidth<=b.clientWidth+1 &&
                      Math.abs(b.querySelector('.pickCover').clientWidth-b.querySelector('.pickCover').clientHeight)<2)
                }""")
        ev("opt.styleMode='carbon';mount({title:'شب آرام',key:'file:0',playing:true,local:true,count:1,ready:true,index:0,duration:180000})")
        assert ev("$('.pick9.current16 .pickBars').offsetWidth>0")
        ev("document.documentElement.classList.add('eco6')")
        assert ev("getComputedStyle($('.pickBars i')).animationName==='none'")
        ev("mount({...now,playing:false})")
        assert ev("$('.pick9.paused16 .pickBars').offsetWidth===0")
        ev("$('.picks9').lastChild.scrollIntoView({block:'center',behavior:'instant'})")
        p.wait_for_function("Math.abs(document.querySelector('.picks9').scrollLeft)>40")
        ev("window.picked=[];playKeys=keys=>window.picked=keys")
        p.locator('.pick9').last.tap()
        assert ev("picked[0]===$('.picks9').lastChild.dataset.v")
        p.close()
        print('Picks OK',width,english)
    browser.close()
