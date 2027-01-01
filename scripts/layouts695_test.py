"""Offline checks for tool sheets, status filters and device track layouts."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
from graphite_test import bridge
from collections694_test import rows as search_fixture

assets = Path(os.environ["NAVA_ASSETS"]).resolve()
shots = os.getenv("UI_SHOTS_DIR")
fixture = """
window.folders=Array.from({length:501},(_,i)=>({
 key:'file:'+i,volume:'external_primary',folder:i%2?'Music/':'Travel/',added:10000-i,
 title:['کوچه‌های شهر','شب آرام','The sound of a long summer afternoon','نغمهٔ باران'][i%4]+' '+Math.floor(i/8),
 artist:['آوای بهار','نواچین','Orchid','آسمان'][i%4],filename:i+'.mp3',duration:187000,size:2345678
}));
Nava.savePhone=keys=>{window.saved=JSON.parse(keys)};
Nava.jobs=()=>JSON.stringify(Array.from({length:1234},(_,i)=>({
 id:'j'+i,key:'s'+i,title:'شب آرام '+i,state:i<1230?'done':['running','waiting','paused','failed'][i-1230],
 bytes:1234567,size:2345678,quality:'128',speed:0,folder:'Music',downloadHost:'example.test'
})));
localStorage.offlineFolders=JSON.stringify([JSON.stringify({sort:'added',columns:3})]);
"""


def scenario(browser, width, height, english):
    page = browser.new_page(viewport=dict(width=width,height=height), is_mobile=True,has_touch=True,offline=True)
    page.set_default_timeout(5000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.add_init_script(bridge + fixture + "localStorage.en='"+str(english).lower()+"';")
    ev, tap = page.evaluate, page.tap

    def shot(name):
        # Always measure the final geometry, even when no images are requested.
        ev("""async()=>{
          await document.fonts.ready;
          const targets=document.querySelectorAll('dialog[open] .sheetPanel, #phoneRows, main');
          await Promise.allSettled([...targets].flatMap(x=>x.getAnimations())
            .filter(a=>a.playState==='running' && Number.isFinite(a.effect.getComputedTiming().endTime))
            .map(a=>a.finished));
        }""")
        if shots:
            page.screenshot(path=str(Path(shots)/f"layout-{width}-{name}.png"))

    def choose(view):
        tap('[data-a=phoneFilters]')
        if view=='grid':
            shot("layouts")
        tap(f'.trackLayouts [data-v={view}]')
        assert ev("v=>phoneCfg.layout===v && phonePrefs().layout===v && !pane.open",view)

    try:
        page.goto((assets/"index.html").as_uri())
        page.wait_for_selector("body.rendered21")
        ev("opt.theme="+("'light'" if english else "'dark'"))
        ev(search_fixture)
        shot('search')
        assert ev("""()=>{
          const rect=q=>$(q).getBoundingClientRect();
          const tabs=rect('#searchModes'),title=rect('.findHead');
          const sideBySide=tabs.left-title.right>=12 || title.left-tabs.right>=12;
          return (tabs.top-title.bottom>=8 || sideBySide) &&
           rect('.musicAsk').top-rect('#searchModes').bottom>=12 &&
           rect('.resultRail').top-rect('.musicAsk').bottom>=10 &&
           $('.collectionFacets').scrollWidth<=$('.collectionFacets').clientWidth+1
        }""")
        tap('#filter6')
        shot("filters")
        assert ev("""$('.formActions').getBoundingClientRect().bottom<=innerHeight+1 &&
            $('.formSheet .sheetBody').scrollWidth<=$('.formSheet .sheetBody').clientWidth+1""")
        tap('#saved6 input[value=yes]')
        tap('#apply6')
        assert ev("resultFilters.saved==='yes' && !dialog.open")
        tap('#filter6')
        tap('#clear6')
        assert ev("!resultFilters.saved && query==='موسیقی بی کلام'")
        ev("go(3)")
        shot("download")
        tap('[data-a=qStatus]')
        shot("status")
        assert ev("""()=>{
          const bar=$('#qFilters'),all=[...bar.children];
          return all.length===6 && bar.scrollWidth<=bar.clientWidth+1 &&
          all.every(b=>b.offsetWidth && b.offsetHeight>=44 && b.scrollWidth<=b.clientWidth+1) &&
          $('#qRows').clientHeight>60
        }"""),ev("[...$('#qFilters').children].map(b=>[b.innerText,b.offsetHeight,b.scrollWidth,b.clientWidth])")
        tap('#qFilters [data-v=failed]')
        assert ev("managerFilter==='failed' && managerRows.length===1")
        ev("startPhone(false,true)")
        assert ev("deviceFiltered.length===501 && phoneCfg.layout==='list'")
        choose('grid')
        shot("grid")
        assert ev("""()=>{
          const box=$('#phoneRows'), rows=box.querySelectorAll('.gridTrack');
          return rows.length>1 && rows.length<50 && box.scrollWidth<=box.clientWidth+1 &&
            rows[0].getBoundingClientRect().bottom<=box.getBoundingClientRect().bottom+1 &&
            rows[1].offsetTop===rows[0].offsetTop &&
            rows[1].querySelector('.localPlay').dataset.v==='1'
        }""")
        tap('[data-a=startSelect]')
        tap('.gridTrack [data-a=phoneOne][data-v="1"]')
        choose('compact')
        shot('compact')
        assert ev("chosenPhone.has('file:1') && $('.compactTrack').offsetHeight===56 && $('.picked').dataset.v==='1'")
        tap('[data-a=exitSelect]')
        ev("now={key:'file:411',title:'Test'};currentJump()")
        page.wait_for_selector('.localLine[data-song16="file:411"]')
        choose('grid')
        page.wait_for_selector('.gridTrack[data-song16="file:411"]')
        ev('currentJump()')
        assert ev("""()=>{
          const r=$('.gridTrack[data-song16="file:411"]').getBoundingClientRect(),b=$('#phoneRows').getBoundingClientRect();
          return r.top<b.bottom && r.bottom>b.top
        }""")
        ev("now={};$('#phoneRows').scrollTop=1e7")
        page.wait_for_selector('.gridTrack[data-song16="file:500"]')
        tap('[data-a=deviceView][data-v=folders]')
        assert ev("phoneGroups.length===2 && phoneCfg.columns===3")
        tap('[data-a=deviceOpen][data-v="0"]')
        assert ev("!!$('.gridTrack') && !!phoneFolder")
        tap('[data-a=deviceView][data-v=songs]')
        page.fill('#phoneSearch','Orchid')
        choose('list')
        assert ev("deviceFiltered.every(s=>s.artist==='Orchid')&&deviceFiltered.length===125")
        ev("startPhone(false,true)")
        choose('grid')
        ev("startPhone(false,true)")
        assert ev("phoneCfg.layout==='grid' && !!$('.gridTrack')")
        tap('.gridTrack [data-a=phoneNow][data-v="1"]')
        assert ev("phoneAction.index===1 && saved[1]==='file:1' && saved.length===501")
        assert not errors,errors
        print("Layouts, search and status filters passed",width,height,english)
    except Exception:
        shot("failure")
        print("Browser errors",errors)
        raise
    finally:
        page.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROME") or None)
        for args in [(380,800,False),(320,660,True),(360,710,False),(690,340,False)]:
            scenario(browser,*args)
        browser.close()
