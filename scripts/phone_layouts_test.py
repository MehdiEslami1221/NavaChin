"""Offline WebView tests for track layouts, including paged and grouped rows."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from graphite_test import bridge

assets = Path(os.environ["NAVA_ASSETS"]).resolve()
shots = Path("shots")
shots.mkdir(exist_ok=True)
fixture = """
if(!localStorage.offlineFolders) localStorage.offlineFolders=JSON.stringify([JSON.stringify({
  columns:3,sort:'added',hidden:['external_primary/Hidden/'],pinned:[],tree:true
})]);
window.scans=0;
window.folders=Array.from({length:10003},(_,i)=>({
 key:'file:'+i,volume:'external_primary',added:20000-i,
 title:i<3?'باران':i<5?'نسیم':i===5?'یک عنوان خیلی بلند '.repeat(9):'آهنگ '+i,
 artist:i<16?'Dawn':'نواچین',filename:i+'.mp3',folder:i>9900?'Music/Trip/':'Music/',
 duration:i===8?34000:200000,size:4288040
}));
Nava.scanPhone=()=>{scans++;phonePage(JSON.stringify([true,folders]))};
Nava.savePhone=keys=>{window.saved=JSON.parse(keys);phoneSaved('ok')};
Nava.music=(cmd,data)=>{if(cmd==='start')window.payload=JSON.parse(data)};
"""


def scenario(browser, width, english, theme):
    p = browser.new_page(viewport=dict(width=width,height=785),is_mobile=True,has_touch=True)
    p.set_default_timeout(6500)
    p.emulate_media(reduced_motion="reduce")
    errors = []
    p.on("pageerror",lambda e: errors.append(e.stack))
    p.route("https://**",lambda r:r.abort())
    p.add_init_script(bridge+fixture+"localStorage.en='"+str(english).lower()+
                      "';localStorage.options=JSON.stringify({theme:'"+theme+"',styleMode:'carbon'});")
    ev = p.evaluate

    def tap(action, value=None):
        target = '[data-a="'+action+'"]'
        if value is not None:
            target += '[data-v="'+str(value)+'"]'
        p.locator(target).first.tap()

    def until(expr):
        for _ in range(100):
            if ev(expr):
                return
            p.wait_for_timeout(40)
        raise AssertionError(expr)

    def layout(name):
        tap("phoneFilters")
        assert ev("""pane.querySelectorAll('.layoutChoice').length===4&&$('.sheetBody').scrollWidth<=$('.sheetBody').clientWidth+1&&
          pane.querySelectorAll('.layoutChoice[aria-pressed=true]').length===1&&
          $('.layoutChoice[aria-pressed=true]').dataset.v===phoneCfg.layout&&
          [...pane.querySelectorAll('.layoutChoice')].every(b=>b.offsetHeight>=44&&b.querySelector('span').scrollWidth<=b.clientWidth+1)""")
        if name=="compact":
            p.screenshot(path=str(shots/f"layout-picker-{width}.png"))
        tap("phoneLayout",name)
        assert ev("name=>!pane.open&&phoneCfg.layout===name&&phonePrefs().layout===name",name)
        assert ev("""()=>{
         const box=$('#phoneRows');
         return box.scrollWidth<=box.clientWidth+1&&dialog.scrollWidth<=innerWidth+1&&
          [...box.querySelectorAll('.localLine')].every(row=>{
           const play=row.querySelector('.localPlay'),i=+play.dataset.v;
           return row.dataset.song16===deviceFiltered[i].key&&row.classList.contains('track-'+phoneCfg.layout)&&
            play.offsetHeight>=44&&play.scrollWidth<=play.clientWidth+1&&
            row.querySelector('.trackTime').textContent===digits(clock(deviceFiltered[i].duration))
          })
        }""")
        assert ev("!canSlide()&&!$('#phoneRows').reveal")

    def start():
        p.wait_for_selector("body.rendered21")
        p.tap('.tools13 [data-a=phoneMusic]')
        p.wait_for_selector("#phoneRows .localLine")

    try:
        p.goto((assets/"index.html").as_uri())
        start()
        assert ev("phoneCfg.layout==='list'&&deviceFiltered.length===10003&&$('.track-list').offsetHeight===74")
        ev("window.cachedIndex=phoneOrder.ordered")
        for name in ("compact","cards","grid"):
            layout(name)
            assert ev("scans===1&&phoneOrder.ordered===cachedIndex&&$('#phoneRows').querySelectorAll('.localLine').length<65")
            p.screenshot(path=str(shots/f"layout-{name}-{width}.png"))
            if name=="compact":
                assert ev("!$('.localLine .phoneSleeve')&&$('.localLine').offsetHeight===52")
            if name=="cards":
                assert ev("$('.cardFacts').textContent.includes('MB')")
        assert ev("""$('.coverBand').childElementCount===2&&
          Math.abs($('.phoneSleeve').clientHeight-$('.phoneSleeve').clientWidth)<=1""")
        tap("phoneInfo",1)
        assert ev("pane.dataset.key==='file:1'")
        ev("back()")
        p.locator('.localPlay[data-v="1"]').click(delay=1120)
        assert ev("selectPhone&&chosenPhone.has('file:1')&&!window.saved")
        layout("cards")
        assert ev("$('.localCheck.picked').dataset.v==='1'&&chosenPhone.size===1")
        tap("phoneNow",0)
        layout("grid")
        assert ev("chosenPhone.size===2&&document.querySelectorAll('.localCheck.picked').length===2")
        tap("exitSelect")
        assert ev("!$('.localCheck.picked')&&!chosenPhone.size")
        ev("mount({...deviceFiltered[8533],playing:true,local:true,ready:true,index:0});updateJump()")
        tap("currentJump")
        until("!!$('#phoneRows .current16')")
        ev("""window.anchor=+Array.from(document.querySelectorAll('#phoneRows .localPlay')).find(
          b=>b.getBoundingClientRect().bottom>$('#phoneRows').getBoundingClientRect().top+1).dataset.v""")
        layout("compact")
        assert ev("anchor>8500&&Math.abs($('#phoneRows').scrollTop/52-anchor)<1")
        layout("grid")
        p.set_viewport_size(dict(width=730,height=360))
        until("$('.coverBand').childElementCount===4")
        assert ev("$('#phoneRows').scrollWidth<=$('#phoneRows').clientWidth+1&&$('#phoneRows').scrollTop>100000")
        p.set_viewport_size(dict(width=width,height=785))
        until("$('.coverBand').childElementCount===2")
        ev("$('#phoneRows').scrollTop=1e8")
        until("!!$('.localPlay[data-v=\"10002\"]')")
        assert ev("$('#phoneRows .endRow .coverBand').childElementCount===1")
        p.fill('#phoneSearch','Dawn')
        until("deviceFiltered.length===16")
        tap("phoneFilters")
        tap("phoneMode","long")
        layout("list")
        assert ev("phoneMode==='long'&&$('#phoneSearch').value==='Dawn'&&deviceFiltered.length===15")
        layout("grid")
        tap("phoneNow",3)
        p.wait_for_selector(".screen")
        assert ev("payload.index===3&&payload.songs[3].key==='file:3'&&saved.length===15&&!saved.includes('file:8')")
        ev("back()")
        p.wait_for_selector(".coverBand")
        assert ev("phoneMode==='long'&&$('#phoneSearch').value==='Dawn'&&phoneCfg.layout==='grid'")
        tap("clearCollection")
        until("deviceFiltered.length===10002")
        tap("phoneFilters")
        tap("phoneMode","duplicate")
        assert ev("""deviceFiltered.length===5&&document.querySelectorAll('.similarTitle').length===2&&
          [...document.querySelectorAll('.coverBand')].every(b=>new Set([...b.querySelectorAll('.localPlay')].map(
           el=>similarKey(deviceFiltered[+el.dataset.v]))).size===1)""")
        tap("deviceView","folders")
        assert ev("!$('.coverBand')&&!!$('.folderBand')&&phoneCfg.columns===3")
        tap("deviceOpen",0)
        assert ev("phoneFolder==='external_primary/'")
        tap("deviceOpen",0)
        assert ev("!!$('.folderBand')&&!!$('.coverBand')&&phoneFolder==='external_primary/Music/'")
        layout("compact")
        ev("mount({...deviceFiltered[7400],playing:true,local:true,ready:true,index:0});updateJump()")
        tap("currentJump")
        until("!!$('#phoneRows .current16')")
        assert ev("$('#phoneRows .current16').dataset.song16==='file:7400'")
        p.reload()
        start()
        assert ev("""phoneCfg.layout==='compact'&&phoneCfg.view==='songs'&&phoneCfg.tree&&phoneCfg.sort==='added'&&
           phoneCfg.hidden.length===1&&phoneCfg.columns===3&&!!$('.track-compact')""")
        p.fill('#phoneSearch','xxxx-no-match')
        until("!deviceFiltered.length")
        layout("grid")
        assert ev("!!$('#phoneRows [data-a=devicePrefs]')&&$('[data-a=phonePlay]').disabled")
        tap("clearCollection")
        p.wait_for_selector(".coverBand")
        assert not errors,errors
        print("Phone layouts passed",width,english,theme)
    except Exception:
        print(errors,ev("({view:phoneCfg.view,layout:phoneCfg.layout,phoneMode,tracks:deviceFiltered.length,folder:phoneFolder})"))
        p.screenshot(path=str(shots/f"failed-layout-{width}.png"))
        raise
    finally:
        p.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROME") or None)
        for args in [(390,False,"dark"),(320,False,"light"),(360,True,"dark")]:
            scenario(browser,*args)
        browser.close()
