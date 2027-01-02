"""Player long press, wallpaper selection, mocked gallery and preset colours."""
import os
from graphite_test import assets
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME') or None)
    page = browser.new_page(viewport={'width': 320, 'height': 550}, has_touch=True, is_mobile=True,offline=True)
    page.set_default_timeout(3000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.add_init_script("""localStorage.mini15='true';window.calls=[];window.netState='online';
      window.Nava={network:()=>netState,api:()=>34,jobs:()=>'[]',shared:()=>'',stats:()=>'{}',
      snowMotionEnabled:v=>calls.push(v),vpnSettings:()=>calls.push('vpn')}""")
    page.goto((assets.resolve()/'index.html').as_uri())
    ev, tap = page.evaluate, page.tap
    page.set_viewport_size({'width':384,'height':790})
    page.wait_for_selector('body.rendered21')
    ev("historyList=['sample'];go(1)")
    assert ev("getComputedStyle(document.querySelector('.bulkKey[data-v=recent]')).backgroundColor !== 'rgba(0, 0, 0, 0)'")
    ev("historyList=[];go(0)")
    ev("""en=false;Object.assign(opt,{theme:'light',styleMode:'classic'});Themes.apply();draw();
    mount({title:'Doaye Komyl',artist:'Farhamand',key:'test',duration:267000,ms:50000,playing:true,count:8,index:0,ready:true,pointA:-1,pointB:-1});car=false;toggleDock(false)""")
    page.wait_for_timeout(550)
    page.screenshot(path='/tmp/dock4.png')
    ev("showPlayer()")
    page.wait_for_timeout(480)
    box=page.locator('#player .sleeve').bounding_box()
    page.mouse.move(box['x']+60,box['y']+60);page.mouse.down();page.wait_for_timeout(3150);page.mouse.up()
    assert ev("pane.open && !accessDialog.open && $('#artTab').ariaPressed==='true'"),errors
    for fx in ['comets','stars','tides','notes','petals','aurora','orbit','halo','prism','solar','eclipse']:
        tap('[data-a=coverStyle][data-v='+fx+']')
        frame = "$('#fxPreview .fine630').toDataURL()"
        page.wait_for_timeout(130)
        first = ev(frame)
        page.wait_for_timeout(190)
        assert first != ev(frame), (fx, errors)
    tap('#wallTab')
    assert ev("[...document.querySelectorAll('[data-wall]')].map(b=>b.dataset.wall).join()===',0,1,2,3,4,5,6,7'")
    for i in range(3,6):
        tap('[data-wall="'+str(i)+'"]')
        assert ev("get('wall4')") == str(i)
    page.wait_for_timeout(330)
    page.screenshot(path='/tmp/wall4.png')
    print(ev("$('#wallSize').innerText"),errors)
    tap('[data-wall="2"]')
    tap('#themeApply')
    page.wait_for_timeout(370)
    page.screenshot(path='/tmp/play4.png')
    assert ev("getComputedStyle(dialog).backgroundImage.includes('wall2.jpg')"),errors
    ev("coverMenu()")
    tap('#wallTab')
    ev("Nava.pickWall=()=>wallResult('12345');Nava.removeWall=()=>calls.push('remove')")
    tap('#pickWall')
    assert ev("get('wall4')==='personal/12345'")
    tap('#clearWall')
    assert ev("calls.includes('remove')&&!localStorage.getItem('wall4')")
    tap('#appTab')
    tap('[data-value=custom]')
    tap('[data-value="342"]')
    tap('#themeApply')
    assert ev('opt.hue===342 && dialog.open')
    ev('dialog.close();settings("player")')
    tap('#hideCover')
    ev("dialog.close()")
    ev('showPlayer()')
    assert ev("getComputedStyle($('#player .artBox')).visibility==='hidden' && getComputedStyle($('#player .transport')).visibility==='visible' && get('options').hideCover")
    ev('car=true;showPlayer()')
    assert ev("getComputedStyle($('.roadArt')).visibility==='hidden'")
    assert not errors,errors
    print('Studio passed')
