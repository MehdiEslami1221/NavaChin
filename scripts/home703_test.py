"""Offline regression for the home card, feedback and independent phone sorting."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from graphite_test import bridge, assets

fixture = """
window.folders=['Beta','Beta','Beta','Alpha','Gamma','Gamma'].map((name,i)=>({
 folder:name+'/',volume:'external_primary',key:'file:'+i,filename:i+'.mp3',
 title:['Sun','Cloud','Moon','Blue','Night','Sky'][i],artist:'Roya',
 duration:120000,size:2000000,added:1000-i
}));
localStorage.offlineFolders=JSON.stringify([JSON.stringify({sort:'added',reverse:true,columns:3})]);
window.sample={title:"شهر بارانی",artist:"آوای بهار",key:"file:0",duration:219000,ms:72000,
 playing:true,ready:true,local:true,cover:"12345678-1234-1234-1234-123456789abc"};
"""

def scenario(browser, width, english):
    page = browser.new_page(viewport=dict(width=width,height=790),is_mobile=True,has_touch=True,offline=True)
    page.set_default_timeout(4500)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.add_init_script(bridge + fixture + "localStorage.en='"+str(english).lower()+"';")
    # Local stand-in for the Android cover handler.
    page.route('**/cover/*',lambda route:route.fulfill(path=assets/'wall0.jpg',content_type='image/jpeg'))
    page.goto((assets.resolve()/'index.html').as_uri())
    page.wait_for_selector('body.rendered21')
    ev,tap=page.evaluate,page.tap
    session=page.context.new_cdp_session(page)

    def shot(name):
        if os.getenv('UI_SHOTS_DIR'):
            page.wait_for_timeout(360)
            page.screenshot(path=str(Path(os.environ['UI_SHOTS_DIR'])/f'{name}-{width}.png'))

    def hold(selector,settings=False):
        item=page.locator(selector).first
        item.scroll_into_view_if_needed()
        box=item.bounding_box()
        point=dict(x=box['x']+box['width']/2,y=box['y']+box['height']/2)
        session.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=[point]))
        page.wait_for_timeout(310)
        assert not page.locator('.held675').count()
        assert item.evaluate("e=>getComputedStyle(e,'::after').content==='none'")
        if settings:
            assert item.evaluate("e=>e.classList.contains('prefPressed') && getComputedStyle(e.querySelector('.prefName')).transform!=='none'")
        session.send('Input.dispatchTouchEvent',dict(type='touchMove',touchPoints=[dict(point,x=point['x']+23)]))
        session.send('Input.dispatchTouchEvent',dict(type='touchCancel',touchPoints=[]))
        assert not page.locator('.prefPressed').count()

    ev("opt.styleMode='carbon';opt.theme=en?'light':'dark';go(0);mount(sample)")
    assert ev("$('#homeTime span').textContent===digits('1:12') && $('#homeTime b').textContent===digits('−2:27')")
    assert ev("!$('.deck13 [data-a=studio]') && $('.homeArtist').textContent===sample.artist")
    assert ev("$('.playingCard').scrollWidth<=$('.playingCard').clientWidth && $('.sleeve13').getAttribute('src')==='cover/'+sample.cover")
    shot('home')
    assert ev("""()=>{
        const time=$('#homeTime'), label=time.lastElementChild, fill=time.querySelector('i');
        const rail=fill.parentElement;
        const geometry=()=>[rail.offsetLeft,rail.offsetWidth,label.offsetLeft,label.offsetWidth].join();
        const frame=ms=>{now={...sample,ms,duration:1200000};paintClock();return geometry()};
        const before=frame(599000);
        const still=[600000,601000,601500].every(ms=>frame(ms)===before);
        const fade=label.getAnimations().some(a=>a.effect.getKeyframes().every(k=>'opacity' in k && !('transform' in k)));
        return still && fade && getComputedStyle(label).fontWeight==='700' &&
          getComputedStyle(label).transform==='none' && getComputedStyle(fill,'::after').animationName==='homeGlint' &&
          getComputedStyle(fill).transitionDuration!=='0s' &&
          Math.abs(parseFloat(time.style.getPropertyValue('--fraction'))-601500/1200000)<1e-6
    }""")
    assert ev("""()=>{
        const fill=$('#homeTime i');
        const color=()=>getComputedStyle(fill).backgroundImage;
        const before=color();
        opt.styleMode='muharram';Themes.apply();
        const next=color();
        opt.styleMode='carbon';Themes.apply();
        return before!=='none' && next!=='none' && before!==next
    }""")
    for mode in ('fxPrefs.eco=true','flags=2;refreshPower6()','nova.calm=true;novaAppearance()',''):
        if not mode:
            page.emulate_media(reduced_motion="reduce")
        ev(mode+";now.ms+=1000;paintClock()")
        assert ev("getComputedStyle($('#homeTime i'),'::after').animationName==='none' && getComputedStyle($('#homeTime i')).transitionDuration==='0s'")
        ev('fxPrefs.eco=false;flags=0;refreshPower6();nova.calm=false;novaAppearance()')
    page.emulate_media(reduced_motion="no-preference")
    hold('.picks9 .pick9')
    ev("mount({...sample,playing:false,tags:{artist:'New artist'},ms:73000})")
    assert ev("$('.homeArtist').textContent==='New artist' && $('#homeTime b').textContent===digits('−2:26')")
    assert ev("!$('#homeTime.flowing') && getComputedStyle($('#homeTime i'),'::after').animationName==='none'")
    ev("mount({...sample,duration:0,ms:0})")
    assert ev("$('#homeTime b').textContent==='–:––' && !$('#homeTime.flowing') && $('#homeTime').style.getPropertyValue('--fraction')==='0'")
    ev("mount({...sample,playing:false,title:'Long title '.repeat(14),artist:'Long artist '.repeat(12),duration:7200000,ms:3600000})")
    assert ev("$('#homeTime span').textContent===digits('1:00:00') && document.documentElement.scrollWidth<=innerWidth")
    assert ev("$('.homeRail').offsetWidth>24 && $('#homeTime').scrollWidth<=$('#homeTime').clientWidth+1")
    ev("mount({})")
    assert ev("!$('#homeTime') && !!$('.deck13 [data-a=mixPlay]')")
    for idx in [0,1]:
        ev(f'go({idx})')
        assert ev("$('.musicAsk [data-a=search] path').getAttribute('d')===paths.search")
    ev("go(4)")
    assert ev("getComputedStyle($('.libraryPage .collectionLists'),'::before').top==='6px'")
    shot('library')
    ev("settings()")
    hold('[data-pref-panel=home] [data-v=player]',True)
    tap('[data-a=prefFind]')
    assert ev("!!$('#prefQuery').parentNode.querySelector('svg')")
    ev("dialog.close();startPhone()")
    assert ev("phoneCfg.folderSort==='added' && phoneCfg.folderReverse")
    tap('[data-a=deviceView][data-v=folders]')
    tap('[data-a=phoneFilters]')
    assert ev("!$('[data-a=phoneLayout]') && !!$('[data-a=folderColumns]')")
    shot('folderOptions')
    tap('[data-a=folderColumns][data-v="1"]')
    assert ev("phonePrefs().columns===1 && !!$('.folderList') && phoneCfg.layout==='list'")
    tap('[data-a=deviceSort]')
    shot('sort')
    ev("$('#orderFolders').value='count';$('#reverseFolders').checked=false;$('#orderLocal').value='title';$('#reverseLocal').checked=true")
    tap('[data-a=localApply]')
    assert ev("phoneGroups.map(g=>g.rows.length).join()==='3,2,1'")
    shot('folders')
    tap('[data-a=deviceOpen][data-v="0"]')
    assert ev("deviceFiltered.map(s=>s.title).join()==='Sun,Moon,Cloud'")
    tap('[data-a=phoneFilters]')
    tap('[data-a=phoneLayout][data-v=compact]')
    assert ev("phonePrefs().layout==='compact' && phonePrefs().columns===1")
    ev("startPhone();phoneNavigate('folders')")
    assert ev("phoneGroups[0].name==='Beta' && phoneCfg.reverse && !phoneCfg.folderReverse")
    ev("phoneCfg.pinned=[phoneGroups[2].path];phoneCommit();filterPhone()")
    assert ev("phoneGroups[0].name==='Alpha'")
    for cols in [2,3]:
        tap('[data-a=phoneFilters]')
        tap(f'[data-a=folderColumns][data-v="{cols}"]')
        assert ev(f"$('.folderBand').children.length==={cols} && phoneCfg.layout==='compact'")
    assert not errors,errors
    page.close()
    print('Home, search, settings and phone views passed',width,english)

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROME') or None)
        for width,english in [(380,False),(320,True),(320,False)]:
            scenario(browser,width,english)
        browser.close()
