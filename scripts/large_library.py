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
    assert page.locator('.songs .song').count()==40
    page.click('[data-a=page][data-v="1"]')
    assert page.locator('.songs .song').count()==40
    assert page.locator('.songs [data-a=details]').first.get_attribute('data-v')=='k9959'
    for opener,selector in [('artistPicker(false)','#artistRows'),('albumPicker()','#albumRows'),
                            ('playerExtras()','dialog .shelfList'),('musicShelf()','#shelfRows .shelfList')]:
        page.evaluate('()=>{'+opener+'}')
        for fraction in [1,.5,0,1]:
            page.eval_on_selector(selector,'(box,r)=>box.scrollTop=r*box.scrollHeight',fraction)
            page.wait_for_timeout(120)
            rows=page.locator(selector+' .windowRow')
            assert 0<rows.count()<40
            if fraction==1:
                assert '۹۹۹۹' in rows.last.inner_text(), rows.last.inner_text()
            if fraction==0:
                assert rows.first.get_attribute('data-row')=='0'
    page.fill('#shelfSearch','Song ۹۹۹۹')
    page.wait_for_timeout(250)
    assert page.locator('#shelfRows .song').count()==1
    page.fill('#shelfSearch','')
    page.wait_for_timeout(250)
    page.eval_on_selector('#shelfRows .shelfList','box=>box.scrollTop=box.scrollHeight')
    page.click('#shelfRows .song [data-a=playShelf][data-v="9999"]')
    assert page.evaluate("""()=>{const p=JSON.parse(action[1]);return p.songs.length===10000&&p.index===9999&&p.songs[p.index].key==='k9999'}""")
    assert page.evaluate("""()=>{
        const rows=Array.from({length:10000},(_,i)=>({id:String(i),position:i,state:'waiting',key:'k'+i}));
        let changes=[[1,true,rows],[2,false,[{...rows[500],state:'done'}]],[3,true,[]]];
        Nava.changes=()=>JSON.stringify(changes.shift());
        syncJobs();syncJobs();
        const ok=jobs.length===10000&&jobs[500].state==='done'&&jobs[501].state==='waiting';
        syncJobs();return ok&&!jobs.length
    }""")
    assert not errors, errors
    print('Passed with 10,000 tracks, queue entries, artists, albums and download records')
    browser.close()
