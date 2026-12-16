"""Settings layout, permission paths and state changes with a mock Android bridge."""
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
    p.tap('#info')
    p.wait_for_timeout(300)
    for lang in (False,True):
        p.evaluate('v=>{en=v;draw();settings()}',lang)
        for width,height in [(320,550),(360,720),(412,840),(640,320),(860,390)]:
            p.set_viewport_size({'width':width,'height':height})
            p.wait_for_timeout(80)
            assert p.evaluate("""()=>{
              const el=document.querySelector('.preferences'),r=el.getBoundingClientRect();
              const list=document.querySelector('#prefScroll');
              return r.height===innerHeight&&r.width===innerWidth&&list.scrollWidth<=list.clientWidth&&
                document.querySelector('.prefBottom button').getBoundingClientRect().bottom<=innerHeight&&
                ![...el.querySelectorAll('path')].some(path=>path.getAttribute('d')==='undefined')
            }"""),(width,height)
    p.set_viewport_size({'width':360,'height':780})
    p.select_option('#quality','320')
    p.tap('#reactAudio')
    assert p.is_visible('#accessDialog') and not p.is_checked('#reactAudio')
    p.tap('[data-a=later]')
    assert p.evaluate('calls')==[]
    p.tap('#reactAudio')
    p.tap('[data-a=allowAccess]')
    assert p.evaluate('calls')==['mic']
    p.evaluate("perms.mic='settings';accessResult('mic')")
    assert not p.is_checked('#reactAudio')
    p.tap('#reactAudio')
    assert p.inner_text('[data-a=allowAccess]')=='Android settings'
    p.tap('[data-a=allowAccess]')
    p.evaluate("perms.mic='on';refreshAccess()")
    assert p.is_checked('#reactAudio') and p.input_value('#quality')=='320'
    p.tap('[data-a=permission][data-v=alerts]')
    p.evaluate('back()')
    assert p.is_visible('#prefScroll')
    p.tap('.preferences [data-a=about]')
    p.evaluate('back()')
    assert p.input_value('#quality')=='320'
    p.tap('[data-a=save]')
    p.reload()
    p.evaluate("perms.mic='on'")
    p.tap('#info')
    assert p.is_checked('#reactAudio') and p.input_value('#quality')=='320'
    p.evaluate("perms.mic='ask';refreshAccess()")
    assert not p.is_checked('#reactAudio')
    p.evaluate('back();offerAlerts()')
    p.tap('[data-a=later]')
    p.evaluate('offerAlerts()')
    assert not p.is_visible('#accessDialog')
    p.evaluate('musicShelf()')
    p.tap('[data-a=files]')
    p.tap('[data-a=later]')
    assert not p.evaluate('calls')
    p.tap('[data-a=files]')
    p.tap('[data-a=allowAccess]')
    p.tap('[data-a=voiceSearch]')
    p.tap('[data-a=allowAccess]')
    assert p.evaluate('calls')==['pick','speech'] and not errors, errors
    print('Settings, grant, decline, revocation, file and voice disclosures passed')
    browser.close()
