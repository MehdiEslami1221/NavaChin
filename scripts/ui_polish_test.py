"""Offline regression checks for the home, search, widget and player UI."""
import os
from pathlib import Path
from urllib.parse import urlparse

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1] / 'app/src/main'
assets = Path(os.getenv('NAVA_ASSETS', root / 'assets')).resolve()
shots = os.getenv('UI_SHOTS_DIR')
fixture = """
window.pins=[];
window.Nava={network:()=>'online',api:()=>34,jobs:()=>'[]',shared:()=>'',stats:()=>'{}',
 pin:key=>pins.push(key),music:()=>{},
 local:()=>JSON.stringify(['یادداشت روزانه','One','صدای طبیعت','Two'].map((title,i)=>({
    title,artist:'نواچین',key:'file:'+i})))};
localStorage.setItem('options',JSON.stringify({styleMode:'custom',theme:'dark',hue:24}));
localStorage.setItem('history',JSON.stringify(['موسیقی سنتی','Morning','پاپ جدید','موسیقی بی‌کلام',
 'دوچرخه‌سواری','کتاب صوتی','باران','دریا','صدای پرنده','تمرکز','سفر','آخرین عبارت نمونه برای بررسی عنوان‌های خیلی طولانی و چندزبانه']));
localStorage.setItem('sources',JSON.stringify(Array.from({length:11},(_,i)=>'https://example.test/post'+i)));
window.separators=()=>{
 const box=document.querySelector('.picks9'), stroke=getComputedStyle(box).borderBottomColor;
 const rows=[...box.children].map(b=>{
   const style=getComputedStyle(b);
   return [style.borderBottomWidth,style.borderBottomColor,
           b.getAnimations().some(a=>a.transitionProperty==='border-bottom-color')];
 });
 return {stroke,rows};
};
// Inspect the render before the normal MutationObserver can assign row classes.
const watch=new MutationObserver(()=>{
 if(document.querySelector('.pick9')){watch.disconnect();window.firstRows=separators()}
});
watch.observe(document,{subtree:true,childList:true});
"""


def run(browser, width, height, english):
    page = browser.new_page(viewport=dict(width=width, height=height), is_mobile=True, has_touch=True)
    page.set_default_timeout(4500)
    errors, previews = [], []
    page.on('pageerror', lambda e: errors.append(str(e)))

    def serve(route):
        path = urlparse(route.request.url).path.lstrip('/')
        if path in ('widget-preview/voice.png', 'widget-preview/deck.png', 'widget-preview/lists.png'):
            previews.append(path)
            route.fulfill(path=root / 'res/drawable-nodpi' / ('preview_' + Path(path).name))
        elif Path(path).name == path and (assets / path).is_file():
            route.fulfill(path=assets / path)
        else:
            route.abort()

    page.route('**/*', serve)
    page.add_init_script(fixture)
    page.goto('https://ui.test/index.html')
    page.wait_for_selector('body.rendered21')
    ev, tap = page.evaluate, page.tap

    def shot(name):
        if shots and width == 411:
            Path(shots).mkdir(exist_ok=True, parents=True)
            page.screenshot(path=str(Path(shots) / (name + '.png')))

    def verify_rows(snapshot):
        assert len(snapshot['rows']) == 4, snapshot
        assert all(width == '0px' and not changing for width, _, changing in snapshot['rows']), snapshot
        assert ev("document.querySelector('.picks9').scrollWidth > document.querySelector('.picks9').clientWidth")

    first = ev('window.firstRows')
    print(width, 'first separators', first, flush=True)
    verify_rows(first)
    ev("lang=>{en=lang;draw()}", english)
    verify_rows(ev('separators()'))
    shot('home')
    page.locator('.moreRecent').scroll_into_view_if_needed()
    page.wait_for_timeout(300)
    shot('recent')
    assert page.locator('.recentItem:visible').count() == 3
    assert ev("historyList.length===12 && $('.moreRecent').getAttribute('aria-expanded')==='false'")
    tap('.moreRecent')
    assert page.locator('.recentItem:visible').count() == 12
    tap('.moreRecent')
    assert page.locator('.recentItem:visible').count() == 3
    ev('go(1)')
    page.wait_for_timeout(300)
    shot('search')
    assert page.locator('.recentItem:visible').count() == 4
    assert ev("main.scrollWidth<=main.clientWidth+1 && !$('.empty')")
    tap('.moreRecent')
    assert ev("$('.recentItem[data-v=\"11\"] bdi').scrollWidth > $('.recentItem[data-v=\"11\"] bdi').clientWidth")
    tap('[data-a=dropRecent][data-v="5"]')
    ev('back()')
    assert ev("historyList.length===12 && !accessDialog.open")
    tap('[data-a=dropRecent][data-v="5"]')
    tap('#accessDialog [data-a=allowAccess]')
    assert ev("historyList.length===11 && !historyList.includes('کتاب صوتی') && get('history').length===11")
    assert page.locator('.recentItem:visible').count() == 11
    tap('.moreRecent')
    tap('[data-a=multi][data-v=recent]')
    tap('.bulkRow [data-index="1"]')
    tap('#choicePane .removeNow')
    tap('#accessDialog [data-a=allowAccess]')
    assert ev("historyList.length===10 && !historyList.includes('Morning') && historyList.at(-1).startsWith('آخرین')")
    ev('go(2,false)')
    assert page.locator('.savedSource:visible').count() == 4
    page.fill('#sourceFilter', 'post9')
    assert ev("!$('#noSources').offsetWidth && $('.moreRecent').hidden")
    assert page.locator('.savedSource:visible .openSource').get_attribute('data-v') == '9'
    page.fill('#sourceFilter', '')
    tap('.moreRecent')
    assert page.locator('.savedSource:visible').count() == 11
    ev("historyList=[];go(1)")
    assert ev("!!$('.empty') && !$('.moreRecent')")
    ev("historyList=['یک','دو','سه'];go(0)")
    assert ev("$('.moreRecent').hidden && get('history').length===10")
    ev("settings();$('[data-a=pinWidget]').scrollIntoView({block:'start',behavior:'instant'})")
    page.wait_for_timeout(310)
    shot('settings')
    assert not previews and page.locator('.preferences img.widgetSample').count() == 0
    for key in ('voice', 'deck', 'lists'):
        scroll = ev("$('#prefScroll').scrollTop")
        tap('[data-a=pinWidget][data-v=' + key + ']')
        page.wait_for_selector('#accessDialog .widgetSample')
        page.wait_for_timeout(160)
        assert ev("""key=>{const img=$('#accessDialog .widgetSample');
          return img.naturalWidth>0 && img.src.endsWith('/'+key+'.png') && !pins.length &&
            accessDialog.scrollWidth<=accessDialog.clientWidth+1}""", key), (key, previews, errors)
        if key == 'deck':
            shot('widget')
        ev('back()')
        assert ev("dialog.open && !accessDialog.open && !pins.length && !$('.widgetSample')")
        assert abs(scroll - ev("$('#prefScroll').scrollTop")) <= 1
    assert len(previews) == 3
    tap('[data-a=pinWidget][data-v=deck]')
    tap('#accessDialog [data-a=allowAccess]')
    assert ev("pins.join()==='deck' && !accessDialog.open && dialog.open")
    tap('[data-a=themes]')
    page.wait_for_timeout(310)
    for field, value in [('styleMode', 'ramadan'), ('styleMode', 'muharram'), ('styleMode', 'seasonal'),
                         ('season', 'autumn'), ('season', 'winter'), ('styleMode', 'classic'),
                         ('styleMode', 'carbon'), ('styleMode', 'custom'), ('hue', '217'), ('hue', '196')]:
        tap(f'[data-field="{field}"][data-value="{value}"]')
        page.wait_for_timeout(38)
        assert ev("""([field,value])=>{
            const selected=$('#themeBody [data-field='+field+'][aria-pressed=true]');
            return selected.dataset.value===value && selected.tabMotion?.effect.pseudoElement==='::before' &&
              selected.tabMotion.effect.getTiming().duration===285 &&
              getComputedStyle(selected).borderWidth==='1px' &&
              $('#themeBody').scrollWidth<=$('#themeBody').clientWidth+1
        }""", [field, value]), (field, value, errors)
        if value in ('seasonal', '196'):
            shot('tabs-' + value)
    for key in ('wallTab', 'artTab', 'appTab', 'wallTab', 'appTab'):
        ev("key=>document.getElementById(key).click()", key)
        page.wait_for_timeout(32)
        assert ev("""key=>$('.studioTabs [aria-pressed=true]').id===key &&
            [...document.querySelectorAll('.studioTabs button')].every(b=>
              b.id===key || b.tabMotion?.playState!=='running')""", key)
    ev("""hidePane();dialog.close();save('wall4','0');opt.styleMode='classic';Themes.apply();car=false;
       mount({title:'یک عنوان خیلی بلند برای نمایش نحوه عملکرد',key:'file:0',playing:true,local:true,
       count:9,index:1,ready:true,duration:234000,ms:47000});showPlayer()""")
    for mode in ('normal', 'drive', 'normal'):
        if not ev("m=>$('.chosenMode').dataset.a===m", mode):
            tap('.switcher [data-a=' + mode + ']')
        page.wait_for_timeout(330)
        shot('player-' + mode)
        assert ev("""getComputedStyle($('.playerHead')).backgroundColor==='rgba(0, 0, 0, 0)' &&
          [...document.querySelectorAll('.switcher button')].every(b=>{
           const s=getComputedStyle(b);
           return s.fontWeight===(b.classList.contains('chosenMode')?'600':'500') && s.fontFamily.includes('IRANSansX') &&
             b.offsetHeight>=48 && b.scrollWidth<=b.clientWidth+1
          })""")
        if mode == 'normal':
            assert ev("""['.lyrics8','#listPlus button'].every(q=>{
             const b=$(q),svg=b.querySelector('svg').getBoundingClientRect();
             return b.offsetWidth===48 && b.offsetHeight===48 && svg.width===19 && svg.height===19
            }) && $('#trackBy svg').getBoundingClientRect().width===16 &&
              getComputedStyle($('#songtitle')).textOverflow==='ellipsis' &&
              dialog.scrollWidth<=innerWidth+1"""), errors
    assert not errors, errors
    page.close()
    print(width, 'English' if english else 'Persian', 'UI checks passed')


with sync_playwright() as pw:
    chrome = pw.chromium.launch(executable_path=os.getenv('CHROME') or None)
    for config in [(411, 833, False), (320, 640, False), (360, 780, True)]:
        run(chrome, *config)
    chrome.close()
