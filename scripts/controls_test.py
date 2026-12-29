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
    ev=p.evaluate
    def shot(name):
        p.wait_for_timeout(300)
        if os.getenv('PREVIEW'):p.screenshot(path=name+'520.jpg')
    p.tap('#info')
    shot('settings')
    p.tap('#exitMode')
    assert ev('pane.open')
    shot('option')
    p.tap('[data-option="1"]')
    assert ev("$('#exitMode').selectedIndex===1&&!pane.open")
    b=p.locator('#quality')
    b.scroll_into_view_if_needed()
    box=b.bounding_box()
    p.mouse.move(box['x']+8,box['y']+12)
    p.mouse.down()
    p.wait_for_timeout(1250)
    p.mouse.up()
    assert ev("pane.open&&!!$('.hintCopy')")
    shot('guide')
    ev('back()')
    p.wait_for_selector('#choicePane[open]',state='detached')
    ev("back();sources=['https://example.org/a','https://example.org/b','https://example.org/c'];go(2)")
    p.tap('[data-v=sites]')
    p.tap('#markAll')
    p.tap('[data-index="1"]')
    shot('bulk')
    p.tap('.removeNow')
    shot('confirm')
    p.tap('[data-a=allowAccess]')
    assert ev("sources.join()==='https://example.org/b'")
    ev("""en=true;draw();Nava.local=()=>JSON.stringify(Array.from({length:10000},(_,i)=>({key:'file:'+i,title:'Track '+i})));
    Nava.removeEntries=(kind,items)=>calls.push(JSON.parse(items).length);musicShelf()""")
    shot('shelf')
    p.tap('[data-v=files]')
    p.tap('#markAll')
    ev("pane.querySelector('.optionRows').scrollTop=560000")
    p.wait_for_timeout(250)
    p.tap('[data-index="9999"]')
    p.tap('#choicePane .removeNow')
    p.tap('[data-a=allowAccess]')
    assert ev('calls.includes(9999)'),ev('calls')
    assert not errors,errors
    print('Custom options, long press, scoped removal and virtual checkboxes passed')
