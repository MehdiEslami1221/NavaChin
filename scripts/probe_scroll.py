"""Touch scrolling, last-row reachability and consistent playlist actions."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME') or None)
    page = browser.new_page(viewport={'width': 320, 'height': 550}, has_touch=True, is_mobile=True)
    page.set_default_timeout(3000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.add_init_script("""window.calls=[];window.netState='online';
      window.Nava={network:()=>netState,api:()=>34,jobs:()=>'[]',shared:()=>'',stats:()=>'{}',
      snowMotionEnabled:v=>calls.push(v),vpnSettings:()=>calls.push('vpn')}""")
    page.goto((Path(os.getenv('NAVA_ASSETS',root/'app/src/main/assets')).resolve()/'index.html').as_uri())
    ev, tap = page.evaluate, page.tap
    page.set_viewport_size({'width':384,'height':790})
    page.wait_for_selector('body.rendered21')
    session=page.context.new_cdp_session(page)
    def swipe():
        for i in range(13):
            session.send('Input.dispatchTouchEvent',{'type':'touchStart' if not i else 'touchMove','touchPoints':[{'x':190,'y':670-i*31}]})
            page.wait_for_timeout(16)
        session.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
        page.wait_for_timeout(450)
    for count,theme in [(18,'light'),(120,'dark')]:
        ev(f"en=false;opt.theme='{theme}';historyList=['Test'];draw();lists=[{{name:'داریوش',keys:Array.from({{length:{count}}},(_,i)=>'آهنگ '+i)}}];openList(0)")
        page.wait_for_timeout(350)
        ev("""window.trace=[];for(const type of ['pointerdown','pointerup','click','touchcancel','scrollend']){
            document.addEventListener(type,e=>window.trace.push([Math.round(performance.now()),type,e.target.closest?.('[data-a]')?.dataset.a]),true)
        }""")
        swipe()
        assert ev("dialog.scrollTop===0 && dialog.querySelector('.shelfList').scrollTop>0")
        assert ev("""dialog.querySelector('.playlistSummary [data-a=playList]') &&
            dialog.querySelector('.playlistSummary .addFromPhone') &&
            !dialog.querySelector('[data-a=askDelete]')""")
        print('before',count,ev("[performance.now(),dialog.querySelector('.shelfList').scrollTop]"))
        tap('.playlistPanel [data-a=playlistOptions]')
        print('after',ev("[performance.now(),dialog.querySelector('.shelfList').scrollTop,pane.open,window.trace]"))
        page.wait_for_timeout(650)
        print('settled',ev("[performance.now(),dialog.querySelector('.shelfList').scrollTop,pane.open,window.trace]"))
        if not ev("pane.open"):
            tap('.playlistPanel [data-a=playlistOptions]')
            print('after settled tap',ev("[performance.now(),dialog.querySelector('.shelfList').scrollTop,pane.open,window.trace]"))
        assert ev("""pane.open && pane.querySelector('[data-a=multi][data-v=playlist]') &&
            !!pane.querySelector('[data-a=askDelete]')""")
        ev("hidePane()")
        ev("dialog.querySelector('.shelfList').scrollTop=999999")
        page.wait_for_timeout(250)
        assert page.locator(f'.playlistPanel .track[data-v="{count-1}"]').is_visible()
        assert ev("dialog.scrollWidth<=dialog.clientWidth && dialog.querySelector('.shelfList').scrollHeight>dialog.clientHeight")
        ev("dialog.close()")
    assert not errors,errors
    print('Playlist touch and last row passed in light and dark modes')
