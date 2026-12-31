"""Offline responsive checks for phone music, library filters and selections."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from graphite_test import bridge

assets = Path(os.environ["NAVA_ASSETS"]).resolve()
shots = Path("shots")
shots.mkdir(exist_ok=True)
data = """
localStorage.offlineFolders=JSON.stringify([JSON.stringify({sort:'added'})]);
window.folders=Array.from({length:96},(_,i)=>({
 key:'file:'+i,added:10000-i,folder:['Download/','Music/','Audio/','Radio/','سفر/','پاپ/'][i%6],
 title:['راه باران','کوچه‌های شهر','روزهای آفتابی','بهار','سفر','آخرین ایستگاه','Dawn','شب آرام'][i%8],
 artist:['آوای بهار','نسیم','نواچین','آسمان','نسیم','ندا','Nava','نواچین'][i%8],
 size:1234567,filename:i+'.mp3',duration:i%3===2?30000:190000+i*21000,volume:'external_primary'
}));
Nava.savePhone=keys=>{window.saved=JSON.parse(keys);phoneSaved('ok')};
Nava.music=(cmd,info)=>{if(cmd==='start')window.payload=JSON.parse(info)};
Nava.jobs=()=>JSON.stringify([{key:'song0',id:'17',state:'done',title:'باران'}]);
"""
library = """()=>{
 for(let i=0;i<1903;i++){
  const m=folders[i%8],key='song'+i;
  tracks.set(key,{key,title:m.title,artist:m.artist,album:'Album '+(i%9),cat:i%3+3,
    date:2000-i,links:{128:'https://example.test/a'+i+'.mp3'},sizes:{128:1234567+i}})
 }
 fav.add('song0');fav.add('song1');fav.add('file:1')
}"""


def scenario(browser, width, english, theme):
    p = browser.new_page(viewport=dict(width=width,height=740),is_mobile=True,has_touch=True)
    p.set_default_timeout(5000)
    errors = []
    p.on('pageerror',lambda e: (print(e.stack),errors.append(str(e))))
    p.route('https://**',lambda route:route.abort())
    p.add_init_script(bridge+data+"localStorage.en='"+str(english).lower()+"';localStorage.options=JSON.stringify({styleMode:'carbon',theme:'"+theme+"'})")
    ev = p.evaluate

    # Poll through the automation API. Inline eval is forbidden by the app's CSP.
    def until(expr):
        for _ in range(60):
            if ev(expr):
                return
            p.wait_for_timeout(40)
        raise AssertionError(expr)

    def shot(name):
        p.wait_for_timeout(340)
        p.screenshot(path=str(shots/f"{name}-{width}.png"))

    def check_layout(tool):
        assert ev("document.documentElement.scrollWidth<=innerWidth")
        assert ev("""sel=>{const el=$(sel);
          return el.scrollWidth<=el.clientWidth+1&&el.getBoundingClientRect().right<=innerWidth+1&&
            [...el.querySelectorAll('button')].filter(b=>b.offsetWidth).every(b=>b.offsetHeight>=44)
        }""",tool),ev("s=>$(s).outerHTML",tool)

    try:
        p.goto((assets/"index.html").as_uri())
        p.wait_for_selector('body.rendered21')
        ev(library)
        if width==320:
            ev("opt.showSources=true;tracks.get('song1').title='کوچه‌های شهر '.repeat(10)")
        ev("window.bar=$('body>nav');window.y=bar.getBoundingClientRect().y")
        p.tap('.tools13 [data-a=phoneMusic]')
        p.wait_for_selector('#phoneRows .localLine')
        shot("phone")
        assert ev("""bar===$('body>nav')&&bar.getBoundingClientRect().y===y&&main.inert&&!dialog.matches(':modal')&&
          !!$('.phoneNav [aria-current=page][data-a=openDeviceTab]')&&!$('#phoneFoot')&&
          $('#phoneRows').getBoundingClientRect().bottom<=y&&$('#phoneRows').clientHeight>=300&&
          $('[data-a=phonePlay]').getBoundingClientRect().bottom<=$('#phoneRows').getBoundingClientRect().top""")
        check_layout('.phoneHeader')
        p.tap('[data-a=phoneFilters]')
        shot("phone-filters")
        p.tap('[data-a=phoneMode][data-v=long]')
        assert ev("deviceFiltered.length===64&&deviceFiltered.every(s=>s.duration>=60000)&&!pane.open")
        p.tap('#phoneTools [data-a=phoneMode]')
        assert ev('deviceFiltered.length===96')
        p.fill('#phoneSearch','Dawn')
        until('deviceFiltered.length===12')
        p.tap('.phoneBar .clearCollection')
        until('deviceFiltered.length===96')
        p.tap('[data-a=startSelect]')
        p.locator('[data-a=phoneOne]').first.tap()
        assert ev("chosenPhone.size===1&&!$('[data-a=phoneSave]').disabled")
        shot("selection")
        p.tap('[data-a=phoneFilters]')
        p.tap('[data-a=phoneMode][data-v=chosen]')
        assert ev("deviceFiltered.length===1")
        p.tap('[data-a=exitSelect]')
        assert ev("!chosenPhone.size&&!selectPhone&&deviceFiltered.length===96")
        p.tap('[data-a=deviceSort]')
        p.tap('[data-a=later]')
        p.set_viewport_size(dict(width=700,height=320))
        shot("landscape")
        assert ev("$('#phoneRows').clientHeight>=90 && dialog.scrollWidth<=innerWidth+1")
        p.set_viewport_size(dict(width=width,height=740))
        p.tap('[data-a=phoneFilters]')
        p.tap('[data-a=phoneMode][data-v=liked]')
        p.tap('[data-a=phonePlay]')
        p.wait_for_selector('.screen')
        assert ev("saved.join()==='file:1'&&payload.songs[0].key==='file:1'")
        p.wait_for_timeout(400)
        ev("back()")
        p.wait_for_selector('.phoneNav .active')
        assert ev("phoneMode==='liked'&&deviceFiltered.length===1")
        p.tap('.phoneNav [data-v="4"]')
        p.wait_for_selector('.libraryPage')
        shot('library')
        assert ev("!dialog.open&&!main.inert&&tab===4&&resultCount===1903&&!$('.groupActions')&&document.querySelectorAll('.songs .song').length===40")
        check_layout('.libraryTools')
        assert ev("$('.collectionFacets').scrollWidth<=$('.collectionFacets').clientWidth+1")
        if width==320:
            assert ev("!!$('.libraryPage .searchSite')")
            assert ev("$('.libraryPage .song').offsetHeight<95"),ev("$('.libraryPage .song').offsetHeight")
        p.fill('#filter','zz-no-match')
        until("!resultCount&&!!$('[data-a=resetLibrary][data-v=all]')")
        assert p.is_disabled('.libraryTools .collectionPlay')
        p.tap('[data-a=resetLibrary][data-v=all]')
        assert ev("!filter&&resultCount===1903")
        assert ev("$('.songs').getBoundingClientRect().top<innerHeight*0.49")
        p.tap('[data-a=libraryLikes]')
        assert ev("resultCount===2")
        p.tap('[data-a=libraryFilters]')
        p.tap('[data-a=librarySaved][data-v=yes]')
        assert ev("resultCount===1&&visible()[0].key==='song0'")
        p.tap('[data-a=clearFacet][data-v=saved]')
        p.tap('[data-a=libraryLikes]')
        p.tap('[data-a=librarySort]')
        p.tap('[data-a=sortLibrary][data-v=name]')
        assert ev("sort==='name'&&resultCount===1903")
        p.fill('#filter','Dawn')
        until('resultCount===238')
        p.tap('[data-a=artists]')
        p.tap('[data-a=artistChoice][data-v=Nava]')
        assert ev("artistFilter==='Nava'&&filter==='Dawn'&&resultCount===238")
        p.tap('.libraryPage .clearCollection')
        until("!filter&&artistFilter==='Nava'")
        p.tap('[data-a=clearFacet][data-v=artist]')
        p.tap('[data-a=albums]')
        p.tap('[data-a=chooseAlbum][data-v="Album 0"]')
        assert ev("album==='Album 0'&&visible().every(t=>t.album===album)")
        p.tap('[data-a=clearFacet][data-v=album]')
        p.tap('[data-a=libraryGenres]')
        p.locator('[data-a=chooseGenre]').first.tap()
        assert ev("libraryGenre&&visible().every(t=>cat(t)===libraryGenre)")
        p.tap('[data-a=libraryLikes]')
        assert ev("libraryGenre&&mode==='★'&&visible().every(t=>cat(t)===libraryGenre&&fav.has(t.key))")
        p.tap('[data-a=libraryLikes]')
        p.tap('[data-a=clearFacet][data-v=genre]')
        p.tap('[data-a=libraryFilters]')
        p.tap('[data-a=moreFilters]')
        assert not p.locator('#pool8').count()
        p.select_option('#quality6','128')
        p.tap('#apply6')
        assert ev("resultFilters.quality==='128'&&resultCount===1903")
        p.tap('[data-a=clearFacet][data-v=quality]')
        p.tap('[data-a=libraryMore]')
        shot('library-options')
        p.tap('[data-a=pick]')
        p.fill('#count','2')
        p.tap('[data-a=select]')
        assert ev("selected.size===2&&!!$('[data-a=cancelLibrarySelection]')")
        p.locator('.songs .markTrack').first.tap()
        assert ev("selected.size===1")
        p.tap('[data-a=cancelLibrarySelection]')
        assert ev("selected.size===0")
        p.tap('[data-a=libraryLikes]')
        p.tap('[data-a=libraryMix]')
        assert ev("payload.songs.map(s=>s.key).sort().join()==='song0,song1'")
        assert not errors,errors
        print("Collections passed",width,english,theme)
    except Exception:
        print("At failure",ev("({tab,filter,mode,resultCount,libraryGenre,album,artistFilter,phoneMode,phone:deviceFiltered.length,view:dialog.className,selected:selected.size,chosen:chosenPhone.size})"))
        shot("failed")
        raise
    finally:
        p.close()


with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROME') or None)
    for config in [(390,False,'dark'),(320,False,'light'),(360,True,'dark'),(412,False,'light')]:
        scenario(browser,*config)
    browser.close()
