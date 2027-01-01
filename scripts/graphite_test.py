"""Offline regression checks for the Graphite UI with a simulated Android bridge."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

assets = Path(os.environ.get("NAVA_ASSETS", Path(__file__).resolve().parents[1]/"app/src/main/assets"))
shots = os.getenv("UI_SHOTS_DIR")
bridge = """
window.flags=0;window.requests=[];
window.folders=['بی‌کلام','پاپ','ریمیکس','سایر','سنتی','موسیقی محلی','ADM','Samsung Messages','Download'].map((f,i)=>({
 folder:f+'/',title:['شب آرام','راه باران','کوچه‌های شهر','هوای تازه'][i%4],
 artist:'نواچین',key:'file:'+i,volume:'external_primary',filename:i+'.mp3',duration:90000,size:3000000}));
window.Nava={network:()=>'online',api:()=>34,jobs:()=>'[]',shared:()=>'',stats:()=>'{}',music:()=>{},
 request:()=>requests.push(1),local:()=>JSON.stringify(folders.slice(0,4)),permissionState:()=>'on',
 powerLimits:()=>flags,heatLimitEnabled:()=>localStorage.limit!=='false',setHeatLimitEnabled:v=>localStorage.limit=v,
 scanPhone:()=>phonePage(JSON.stringify([true,folders]))};
"""
results_fixture = """
query='موسیقی سنتی';go(1);
const rows=Array.from({length:6},(_,i)=>({key:'s'+i,title:'نمونه '+i,artist:'خوانندهٔ '+(i%3+1),cat:4,
 album:'آلبوم '+(i%2+1),date:Date.now()-i*86400000,links:{128:'https://example.test/'+i+'.mp3'},sizes:{128:1234567}}));
for(const t of rows)tracks.set(t.key,t);
scope=new Set(rows.map(t=>t.key));
result={query,tab:1,hits:scope,ranks:new Map(rows.map(t=>[t.key,99])),meta:new Map(),
 forms13:['Reza Narimani Hossein Agham','   Reza Narimani   Hossein Agham  ','پیشنهاد فارسی','<img src=x>','A very long search suggestion '.repeat(5)],
 pages:3,todo:[],probes:[],strong:false,local13:[]};
results()
"""
player = """car=false;mount({key:'file:0',title:'شب آرام',artist:'نواچین',duration:180000,ms:4400,
 playing:true,local:true,count:1,ready:true,index:0,pointA:-1,pointB:-1});showPlayer()"""


def scenario(browser, width, english):
    p = browser.new_page(viewport={"width":width, "height":820},is_mobile=True,has_touch=True)
    p.set_default_timeout(5500)
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.route("https://**", lambda r: r.abort())
    p.add_init_script(bridge+"localStorage.en='"+str(english).lower()+"'")
    ev = p.evaluate

    def shot(name):
        if shots:
            p.wait_for_timeout(340)
            p.screenshot(path=str(Path(shots)/f'{name}-{width}.png'))

    def boot():
        p.goto((assets.resolve()/"index.html").as_uri())
        p.wait_for_selector("body.rendered21")

    try:
        boot()
        assert ev("document.documentElement.dataset.palette==='carbon' && document.documentElement.dataset.theme==='dark'")
        shot('home')
        ev("settings('look')")
        p.tap("[data-a=themes]")
        p.wait_for_selector("#paletteDemo")
        shot("graphite")
        assert ev("""()=>{
          const button=v=>document.querySelector('[data-value="'+v+'"]'), demo=$('#paletteDemo');
          // Graphite spans the grid and can share a center with Seasonal.
          // Start one column away to exercise an actual horizontal slide.
          button('classic').click();
          button('classic').tabMotion?.finish();
          button('seasonal').click();
          const a=button('seasonal').tabMotion;
          if(!a||!demo.querySelector('canvas'))return false;
          a.pause();a.currentTime=47;
          button('ramadan').click();
          return a.playState==='idle'&&button('ramadan').tabMotion?.playState==='running'&&
           demo===$('#paletteDemo')&&!demo.querySelector('canvas')&&!!$('#themeOptions').resizeMotion
        }""")
        p.wait_for_selector('.paletteFade',state='detached')
        assert ev("!$('.paletteFade')&&$('#themeBody').scrollWidth<=$('#themeBody').clientWidth+1")
        p.tap('[data-value=seasonal]')
        shot('season')
        p.tap('[data-value=classic]')
        p.wait_for_selector('[data-value=classic][aria-pressed=true]')
        p.tap('#themeApply')
        p.wait_for_selector('#choicePane[open]',state='detached')
        assert ev("!pane.open && get('options',{}).styleMode==='classic'")
        boot()
        assert ev("opt.styleMode==='classic' && !document.documentElement.dataset.palette"), ev("[opt,localStorage.options,document.documentElement.dataset.palette]")
        ev("opt.styleMode='carbon';draw();flags=9;settings('look')")
        p.tap('#heatLimit')
        assert ev("heatActive&&!economy6&&canSlide()&&searchBudget()===28&&localStorage.limit==='false'")
        boot()
        assert ev("flags=17;refreshPower6();!heatLimitEnabled&&!motionEco&&!economy6&&searchBudget()===28")
        ev("opt.styleMode='carbon';draw()")
        ev(player)
        assert ev("!!$('#lyGuide')&&!$('#lyFound')&&!requests.length&&!lyricAuto()")
        shot('guide')
        p.tap('#lyGuide button')
        p.wait_for_selector('#lyLines')
        assert ev("!requests.length && !lyricAuto()")
        boot()
        ev(player)
        assert ev("!$('.lyricNotice')&&!requests.length")
        ev("dialog.close();opt.styleMode='carbon';draw();go(0)")
        p.tap("[data-a=phoneMusic]")
        p.tap('[data-a=phoneFilters]')
        p.tap('[data-a=phoneMode][data-v=long]')
        shot("phone")
        p.tap('[data-a=deviceView][data-v=folders]')
        p.wait_for_selector('.phoneTile')
        shot("folders")
        ev('dialog.close()')
        ev(results_fixture)
        assert ev("""()=>{
          const rows=[...document.querySelectorAll('.suggest13 button')];
          return rows.length===4&&!$('.suggest13 img')&&new Set(rows.map(b=>b.offsetWidth)).size===1&&
            rows.every(b=>b.scrollWidth<=b.clientWidth+1)&&document.body.scrollWidth<=innerWidth
        }""")
        shot('suggestions')
        p.tap('[data-a=libraryGenres]')
        p.tap('[data-a=chooseGenre]')
        assert ev("libraryGenre===cat(tracks.get('s0'))&&visible().length===6")
        shot('filters')
        p.tap('#filter6')
        p.select_option('#resultKind','album')
        p.tap('#apply6')
        assert ev("""result.kind==='album'&&visible().length===6&&
            document.body.scrollWidth<=innerWidth&&$('.resultRail').scrollWidth<=$('.resultRail').clientWidth+1""")
        p.emulate_media(reduced_motion="reduce")
        p.tap('[data-a=clearFacet][data-v=genre]')
        assert ev("!libraryGenre&&result.kind==='album'")
        ev("musicShelf()")
        p.tap('[data-a=shelfFilters]')
        p.tap('[data-a=shelfMode][data-v=offline]')
        assert ev("shelfMode==='offline'&&!pane.open&&!!$('[data-a=shelfFilters][aria-pressed=true]')")
        assert not errors, errors
    finally:
        if errors:
            print(errors)
        p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROME") or None)
        for width, english in [(390,False),(320,True),(360,False)]:
            scenario(browser,width,english)
            print('Graphite, heat, lyrics guide, phone and search filters passed',width,english)
        browser.close()
