"""Simulate the Android bridge with synthetic audio responses. No external traffic."""
from graphite_test import bridge, assets, results_fixture
from playwright.sync_api import sync_playwright
import os

fixture = """
window.sent=[];window.plays=[];window.probes=[];
Nava.shareTrack=(...args)=>{sent.push(args);return true};
Nava.music=(op,s)=>{if(op==='start')plays.push(JSON.parse(s))};
Nava.request=(id,url,kind)=>probes.push({id,url,kind});
window.receiveSong=(url,title='شب آرام')=>{
 Nava.shared=()=>'#track:'+JSON.stringify([title,'خواننده',url]);receive(); Nava.shared=()=>'';
};
"""
def scenario(browser, width, english):
    page=browser.new_page(viewport=dict(width=width,height=720),is_mobile=True,has_touch=True,offline=True)
    page.set_default_timeout(3900)
    errors=[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.add_init_script(bridge+fixture+"localStorage.en='"+str(english).lower()+"';")
    page.goto((assets.resolve()/'index.html').as_uri())
    page.wait_for_selector('body.rendered21')
    ev=page.evaluate
    ev(results_fixture.replace('example.test','media.example.org'))
    page.tap('[data-song16="s0"] [data-a=rowMenu]')
    send=page.locator('#choicePane [data-a=shareTrack]')
    send.wait_for()
    assert send.inner_text().strip()==('Send track link' if english else 'ارسال لینک آهنگ')
    page.wait_for_timeout(430)
    assert ev("pane.scrollWidth<=innerWidth && pane.scrollHeight<=innerHeight+1")
    if os.getenv('UI_SHOTS_DIR'):
        page.screenshot(path=os.path.join(os.environ['UI_SHOTS_DIR'],f'menu{width}.png'))
    send.tap()
    assert ev("sent.length===1 && sent[0][2]==='https://media.example.org/0.mp3' && sent[0][3]===en && !pane.open")
    ev("""Nava.jobs=()=>JSON.stringify([{key:'s0',id:'22',title:'Saved',state:'done'}]);syncJobs()""")
    page.tap('[data-song16="s0"] [data-a=rowMenu]')
    assert not send.count()
    ev('hidePane()')
    assert ev("""['file:10','view:12'].every(key=>!onlineShareUrl({key,links:{128:'https://media.example.org/1.mp3'}}))""")
    ev("""for(const url of ['content://media/1','http://example.org/a','https://127.0.0.1/x','https://navachin.mehdieslami.ir/admin','https://user:pass@example.org/','https://example.org/x?token=s'])receiveSong(url);
        Nava.shared=()=>'#track:bad';receive();""")
    assert ev('!probes.length&&!plays.length')
    ev("""receiveSong('https://media.example.org/x.mp3');receiveSong('https://media.example.org/y.mp3');
          answer(probes[0].id,'mp3|500000','')""")
    assert ev("!plays.length && probes[1].kind==='probe'")
    ev("answer(probes[1].id,'mp3|500000','')")
    page.wait_for_selector('#player')
    assert ev("plays.length===1 && plays[0].songs.length===1 && plays[0].songs[0].url===probes[1].url")
    ev("""receiveSong('https://media.example.org/gone.mp3');answer(probes.at(-1).id,'','HTTP 404');
          Nava.network=()=>'offline';receiveSong('https://media.example.org/x.mp3')""")
    assert ev("plays.length===1 && probes.length===3")
    assert not errors,errors
    page.close()
    print('Track links passed',width,english)

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv("CHROME") or None)
        for args in [(360,False),(320,True)]:scenario(browser,*args)
        browser.close()
