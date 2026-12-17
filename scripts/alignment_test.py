"""Run locally with Python Playwright and Chromium. Synthetic rows, no network."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME') or None)
    page = browser.new_page(viewport={'width': 360, 'height': 720})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.add_init_script("""window.Nava={
        jobs:()=> '[]',local:()=> '[]',stats:()=> '{}',network:()=> 'online',shared:()=> '',api:()=>34,
        queueView:()=>JSON.stringify([...tracks.values()].map(t=>t.title)),
        music:(op,arg)=>{window.action=[op,arg]}
    }""")
    page.goto((root/'app/src/main/assets/index.html').as_uri())
    page.evaluate("""()=>{
        for(let i=0;i<10000;i++){
            const t={key:'k'+i,title:'Song '+i,artist:'Artist '+i,album:'Album '+i,
                     date:i,cat:1,links:{128:'https://example.org/'+i+'.mp3'},sizes:{128:1048576}};
            tracks.set(t.key,t)
        }
        go(4)
    }""")
    for lang in ['fa','en']:
        page.evaluate("""lang=>{en=lang==='en';document.documentElement.dir=en?'ltr':'rtl';now.index=0;artistRows=[['!SNAX',1],['داریوش',2],['Test '.repeat(24),11]];artistPicker(false);artistRows=[['!SNAX',1],['داریوش',2],['Test '.repeat(24),11]];paintArtists('')}""",lang)
        for width in [320,380,430]:
            page.set_viewport_size({'width':width,'height':755})
            page.wait_for_timeout(240)
            assert page.evaluate("""()=>[...document.querySelectorAll('.artistRow:not(.allArtists)')].every(row=>{
                const name=row.querySelector('bdi').getBoundingClientRect(),count=row.querySelector('small').getBoundingClientRect(),side=en?'left':'right';
                return Math.abs(name[side]-count[side])<2 && row.scrollWidth<=row.clientWidth+1})""")
        if os.getenv('PREVIEW'):page.screenshot(path='artists'+lang+'521.jpg')
        page.evaluate("()=>{now.index=0;playerExtras()}")
        page.wait_for_timeout(300)
        assert page.locator('.playEntry.isNow .trashKey').count()==0
        assert page.locator('.playEntry .trashKey').count()>1
        assert page.evaluate("""()=>[...document.querySelectorAll('.playEntry')].every(r=>r.scrollWidth<=r.clientWidth+1)""")
        if os.getenv('PREVIEW'):page.screenshot(path='queue'+lang+'521.jpg')
    assert not errors,errors
    print('Artist alignment and current queue item passed')
