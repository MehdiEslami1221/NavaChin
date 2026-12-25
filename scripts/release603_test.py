"""Browser integration against the UI source or the assets inside a freshly built APK."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

assets = Path(os.getenv('NAVA_ASSETS', Path(__file__).resolve().parents[1]/'app/src/main/assets'))
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME') or None)
    page = browser.new_page(viewport=dict(width=390,height=812),is_mobile=True,has_touch=True)
    page.set_default_timeout(4000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.add_init_script("""window.actions=[];window.reply='';window.reads=0;
        window.Nava={network:()=>'online',api:()=>34,jobs:()=>'[]',shared:()=>'',stats:()=>'{}',
        systemBars:(...v)=>window.edges=v,music:(...v)=>actions.push(v),
        trackWave:()=>{reads++;return reply}}""")
    page.goto((assets.resolve()/'index.html').as_uri())
    page.wait_for_selector('body.rendered21')
    ev=page.evaluate
    ev("""window.ticks=0;Nava.lockFeedback=()=>ticks++;en=false;car=false;go(0);
        mount({key:'view:test',title:'آهنگ بسیار طولانی '.repeat(11),duration:95000,ms:6000,ready:true,playing:true,local:true,index:0,count:1})""")
    page.tap('.deck13 small')
    assert ev("dialog.open&&$('#player .artBox').dataset.fx==='plain'")
    for driving in (False,True):
        ev("x=>{car=x;showPlayer()}",driving)
        assert ev("$('.playerBody .artBox').dataset.fx==='plain'")
        for width in (320,360,412):
            page.set_viewport_size(dict(width=width,height=760))
            assert ev("""(()=>{const t=$('#songtitle'),b=$('#listPlus button').getBoundingClientRect();
                return b.width>=32&&b.x>=0&&b.right<=t.getBoundingClientRect().left+1&&t.scrollWidth>t.clientWidth&&getComputedStyle(t).textOverflow==='ellipsis'})()""")
            page.tap('#songtitle')
            assert ev("!notice.hidden&&notice.textContent.includes(now.title.trim())")
            ev('dismissNotice()')
    ev("car=false;showPlayer();save('skin','comets');skin();car=true;showPlayer()")
    assert ev("$('.roadArt').dataset.fx==='comets'&&!!$('.roadArt .fine630')")
    ev("guardPick();releaseGuard();setGuard('full');releaseGuard();setGuard('stay');releaseGuard()")
    assert ev('ticks===4')
    assert not errors,errors
    browser.close()
    print('Home card, external file, title, cover preference and lock events passed')
