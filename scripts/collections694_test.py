"""Offline palette, compact search and player checks on the bundled WebView UI."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
from graphite_test import bridge

assets = Path(os.environ["NAVA_ASSETS"]).resolve()
rows = """() => {
 opt.showSources=true;
 const sample=Array.from({length:80},(_,i)=>({key:'s'+i,title:['شب بارانی (بی‌کلام)','روز آبی','راه روشن','Shadow (Instrumental)'][i%4]+' '+i,
  artist:'Artist '+['Orchid','Moon','Rain'][i%3],cat:i%3===0?10:4,album:'Album '+(i%5),date:Date.now()-i*86400000,
  links:{[i%2?128:320]:'https://example.test/'+i+'.mp3'},source:'https://example.test',sizes:{128:1234567,320:3456789}}));
 for(const t of sample)tracks.set(t.key,t);
 fav=new Set(['s0','s3']);query='موسیقی بی کلام';go(1);
 scope=new Set(sample.map(t=>t.key));
 result={query,tab:1,hits:scope,ranks:new Map(sample.map(t=>[t.key,99])),meta:new Map(),
  forms13:[],pages:3,todo:[],probes:[],strong:true,local13:[]};
 results()
}"""

palettes = """() => {
 const errors=[];
 const color=selector=>getComputedStyle($(selector)).color;
 const check=(where,selectors)=>{
  const probe=document.createElement('i');probe.style.color='var(--purple)';document.body.append(probe);
  const target=getComputedStyle(probe).color;probe.remove();
  for(const s of selectors)if(color(s)!==target)errors.push([where,s,color(s),target]);
 };
 for(const name of ['carbon','classic','custom','cover','muharram','ramadan','spring','summer','autumn','winter']){
  for(const theme of ['dark','light']){
   const seasonal=['spring','summer','autumn','winter'].includes(name);
   Object.assign(opt,{styleMode:seasonal?'seasonal':name,season:name,theme,hue:14,intensity:0});
   go(0);
   const html=document.documentElement;
   if((html.dataset.palette||'classic')!==name||html.dataset.theme!==theme)errors.push(['theme',name,theme]);
   check(name+theme,['.musicAsk [data-a=search] svg','.deck13 small svg','.askMic',...[1,2,3,4].map(k=>'.tools13 button:nth-child('+k+') svg')]);
   go(1);
   check(name+theme,['.musicAsk [data-a=search] svg','.askMic','#filter6','.collectionOrder svg','.searchTools [data-a=libraryMix]','#searchModes [aria-selected=true]']);
   musicShelf();
   check(name+theme,['[data-a=voiceSearch]','[data-a=shelfFilters]','.shelfTools [data-a=mixShelf]']);
   dialog.close()
  }
 }
 return errors
}"""


def scenario(b, width, height, english):
    p=b.new_page(viewport={'width':width,'height':height},is_mobile=True,has_touch=True,offline=True)
    p.set_default_timeout(5000)
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.add_init_script(bridge+"localStorage.en='"+str(english).lower()+"';Nava.stats=()=>JSON.stringify({s3:6,s0:1});")
    p.goto((assets/'index.html').as_uri())
    p.wait_for_selector('body.rendered21')
    ev=p.evaluate
    ev(rows)
    if width==380:
        unexpected=ev(palettes)
        assert not unexpected, unexpected
    ev("opt.styleMode='muharram';opt.theme="+("'light'" if english else "'dark'")+";go(1)")
    assert ev("document.body.scrollWidth<=innerWidth&&resultCount===80&&$('.songs .rowArrow [d]')&&!!$('.songs .searchSite')")
    assert ev("$('.resultRail').scrollWidth<=$('.resultRail').clientWidth+1&&$('.searchTools').scrollWidth<=$('.searchTools').clientWidth+1")
    p.tap('[data-a=sourceMenu8]')
    assert ev("$('#pool8').open&&!$('#quality6')")
    p.tap('dialog [data-a=close]')
    p.tap('[data-a=libraryLikes]')
    p.tap('[data-a=artists]')
    p.tap('[data-a=artistChoice][data-v="Artist Orchid"]')
    p.tap('[data-a=albums]')
    p.tap('[data-a=chooseAlbum][data-v="Album 0"]')
    assert ev("mode==='★'&&artistFilter==='Artist Orchid'&&album==='Album 0'&&resultCount===1")
    p.tap('#filter6')
    assert ev("!$('#pool8')&&!!$('#resultKind')")
    p.tap('#quality6')
    p.tap('[role=option][data-option="1"]')
    p.tap('#apply6')
    assert ev("!resultCount&&resultFilters.quality==='128'&&$('.searchTools .collectionPlay').disabled")
    p.tap('[data-a=clearResultsFilters]')
    assert ev("resultCount===80&&query==='موسیقی بی کلام'&&!mode&&!artistFilter&&!album")
    p.tap('[data-a=librarySort]')
    p.tap('[data-a=sortLibrary][data-v=name]')
    assert ev("sort==='name'")
    p.tap('[data-a=libraryMore]')
    assert ev("['pick','batch','addGroup','removeHits'].every(a=>pane.querySelector('[data-a='+a+']'))")
    p.tap('[data-a=pick]')
    p.fill('#count','2')
    p.tap('[data-a=select]')
    assert ev("selection().length===2&&!!$('.searchTools [data-a=cancelLibrarySelection]')")
    p.tap('[data-a=cancelLibrarySelection]')
    p.tap('#mode2')
    assert ev("tab===2&&!!$('[data-a=sourceMenu8]')&&!$('#filter6')")
    p.tap('#mode1')
    ev('musicShelf()')
    assert ev("dialog.scrollWidth<=innerWidth&&!$('.shelfDialog [data-a=shelfMode]')&&!!$('.collectionSearch [data-a=shelfFilters]')")
    assert ev("shelf.length===84&&$('.shelfList').clientHeight>100&&$('.shelfList .song').offsetHeight===88")
    for value, n in [('fav',2),('hits',2),('offline',4),('online',80)]:
        p.tap('[data-a=shelfFilters]')
        assert p.locator('#choicePane [data-a=shelfMode]').count()==5
        assert p.locator('#choicePane [aria-pressed=true]').get_attribute('data-v')==ev('shelfMode')
        p.tap('[data-a=shelfMode][data-v='+value+']')
        assert ev("shelf.length")==n
    p.fill('#shelfSearch','Artist Orchid')
    assert ev("shelf.length===27")
    p.tap('.shelfDialog .clearCollection')
    p.tap('[data-a=shelfSort]')
    p.tap('[data-a=sortShelf][data-v=artist]')
    assert ev("get('shelfOrder')==='artist'&&shelf.length===80")
    p.tap('[data-a=shelfMore]')
    assert ev("!!pane.querySelector('[data-a=listShelf]')&&!!pane.querySelector('[data-a=lists]')")
    ev('hidePane()')
    p.tap('[data-a=shelfFilters]')
    p.tap('[data-a=shelfMode][data-v=hits]')
    p.tap('[data-a=shelfMore]')
    assert ev("!!pane.querySelector('[data-a=multi][data-v=stats]')")
    assert not errors,errors
    p.close()
    print('Search and player passed',width,height,english)


if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv("CHROME") or None)
        for args in [(380,800,False),(320,680,True),(360,710,False),(680,325,False)]:
            scenario(browser,*args)
        browser.close()
