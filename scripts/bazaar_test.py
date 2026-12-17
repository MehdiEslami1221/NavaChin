"""Exercise both Bazaar entry points and fallback UI without submitting a review."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME') or None)
    p = browser.new_page(viewport={'width': 360, 'height': 780},has_touch=True,is_mobile=True)
    errors=[]
    p.set_default_timeout(3400)
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.add_init_script("""window.calls=[];window.perms={mic:'ask',alerts:'ask'};
      window.Nava={network:()=>'online',api:()=>34,jobs:()=>'[]',shared:()=>'',stats:()=>'{}',
      permissionState:k=>perms[k],managePermission:k=>calls.push(k),
      pick:()=>calls.push('pick'),findSong:()=>calls.push('speech')}""")
    p.goto((root/'app/src/main/assets/index.html').as_uri())
    ev=p.evaluate
    ev("""Object.assign(Nava,{rateBazaar:()=>calls.push('review'),share:()=>calls.push('share'),siteClipboard:()=>calls.push('clipboard')})""")
    ev('go(2);suggestSite();go(0)')
    assert ev('!calls.length')
    for lang in [False,True]:
        ev("flag=>{en=flag;draw();calls=[]}",lang)
        p.tap('#info')
        button=p.locator('.pref[data-a=rateBazaar]')
        button.scroll_into_view_if_needed()
        assert ev("!$('#suggestLinks').checked")
        button.tap()
        assert ev("calls.join()==='review'")
        p.tap('.pref[data-a=about]')
        p.wait_for_timeout(300)
        if os.getenv('PREVIEW'):p.screenshot(path='about-'+str(lang)+'.png')
        p.tap('#accessDialog .marketRate')
        p.tap('#accessDialog [data-a=share]')
        assert ev("calls.join()==='review,review,share'")
        p.tap('#accessDialog [data-a=privacy]')
        assert ev("!!$('#accessDialog article')")
        p.tap('#accessDialog [data-a=later]')
        p.tap('.prefTop [data-a=close]')
        p.tap('footer [data-a=about]')
        p.tap('.marketRate')
        assert ev("calls.join()==='review,review,share,review'")
        ev("bazaarUnavailable('https://cafebazaar.ir/app/ir.mehdieslami.navachin')")
        assert p.is_visible('.marketURL')
        ev('closeAccess();dialog.close();go(0)')
    assert not errors,errors
    print('Persian/English rating, sharing, privacy, clipboard default and missing browser passed')
