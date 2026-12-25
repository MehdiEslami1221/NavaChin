"""Full screen themes, persistence, motion lifecycle and VPN transitions with a mock bridge."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME') or None)
    page = browser.new_page(viewport={'width': 320, 'height': 550}, has_touch=True, is_mobile=True)
    page.set_default_timeout(3000)
    errors = []
    page.on('pageerror', lambda e: errors.append(e.stack))
    page.add_init_script("""window.calls=[];window.netState='online';
      window.Nava={network:()=>netState,api:()=>34,jobs:()=>'[]',shared:()=>'',stats:()=>'{}',
      snowMotionEnabled:v=>calls.push(v),vpnSettings:()=>calls.push('vpn')}""")
    page.goto((root/'app/src/main/assets/index.html').as_uri())
    page.wait_for_selector('body.rendered21')
    ev, tap = page.evaluate, page.tap
    for english in (True, False):
        ev('v=>{en=v;draw();settings()}', english)
        tap('[data-a=themes]')
        tap('[data-value=seasonal]')
        tap('[data-value=winter]')
        assert ev('pane.clientHeight===innerHeight && pane.scrollWidth===pane.clientWidth')
        if os.getenv('PREVIEW'):
            page.screenshot(path='/tmp/theme'+str(english)+'.png')
        tap('#themeApply')
        assert ev("document.documentElement.dataset.palette==='winter'")
        ev('back()')
    page.reload()
    page.wait_for_selector('body.rendered21')
    assert ev("opt.season==='winter' && Themes.current(new Date(2026,11,25))==='winter'")
    assert ev("Themes.dominant([255,0,0,255,0,200,0,255,0,200,0,255])===120")
    assert ev("Themes.dominant([100,100,100,255])===null")
    ev("""mount({title:'Track',key:'test',duration:60000,ms:1000,playing:true,count:1,
      index:0,ready:true,pointA:-1,pointB:-1});car=false;showPlayer()""")
    page.wait_for_selector('#seasonCanvas')
    page.wait_for_timeout(350)
    ev("scatterSnow();car=true;showPlayer()")
    assert ev("!$('#seasonCanvas') && calls[0]===true && calls.at(-1)===false")
    ev("dialog.close();netState='VPN';network()")
    tap('[data-a=allowAccess]')
    assert ev("network();calls.at(-1)==='vpn'&&!accessDialog.open")
    ev("netState='online';network();netState='VPN';network()")
    tap('[data-a=later]')
    tap('#info')
    tap('#vpnWarning')
    tap('[data-a=save]')
    page.reload()
    page.wait_for_selector('body.rendered21')
    page.wait_for_selector('body.rendered21')
    assert ev("netState='VPN';network();opt.vpnWarning===false&&!accessDialog.open")
    for mode in ('cover','custom','classic'):
        tap('#info')
        tap('[data-a=themes]')
        tap('[data-value='+mode+']')
        tap('[data-value=light]')
        tap('#themeApply')
        assert ev('opt.styleMode') == mode
        ev('back()')
        if mode == 'cover':
            ev('''window.Image=function(){
              const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
              ctx.fillStyle='#00ff00';ctx.fillRect(0,0,300,150);
              Object.defineProperty(canvas,'src',{set(){queueMicrotask(()=>canvas.onload())}});
              return canvas
            };now.cover='a'.repeat(36);Themes.apply()''')
            page.wait_for_function("document.documentElement.style.getPropertyValue('--tone')==='120'")
            assert ev("now.cover='';Themes.apply();document.documentElement.style.getPropertyValue('--tone')==='260'")
    assert ev("!document.documentElement.dataset.palette && document.documentElement.dataset.theme==='light'")
    assert not errors, errors
    browser.close()
    print('Theme and VPN checks passed')
