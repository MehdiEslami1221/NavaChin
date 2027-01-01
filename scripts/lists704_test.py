"""List defaults, theme-coloured search and press feedback on offline packaged UI."""
import os
from playwright.sync_api import sync_playwright
from graphite_test import bridge, assets
from home703_test import fixture
from collections694_test import rows

lens = """button=>{
 const style=getComputedStyle(button);
 const swatch=document.createElement('span');
 swatch.style.color='var(--purple)';button.append(swatch);
 const tint=getComputedStyle(swatch).color;swatch.remove();
 return [style.backgroundColor,style.backgroundImage,style.boxShadow,style.borderWidth,
  getComputedStyle(button.querySelector('svg')).color===tint,button.offsetWidth>=44,
  button.offsetHeight>=44,!!button.getAttribute('aria-label')]
}"""
press = """(target,[expect,reduce])=>{
 const row=target.closest('.musicRow17')||target;
 const send=(type,x=0)=>target.dispatchEvent(new PointerEvent(type,{bubbles:true,isPrimary:true,pointerId:22,clientX:x}));
 const end=label=>{getComputedStyle(label).transform;for(const a of label.getAnimations())if(a instanceof CSSTransition)a.finish()};
 const width=row.offsetWidth,height=row.offsetHeight;
 send('pointerdown');
 const label=row.querySelector('.textPressed');
 if(!expect){
  send('pointercancel');
  return label?'unexpected motion':true
 }
 if(!label){send('pointercancel');return 'no label'}
 const s=getComputedStyle(label), delay=s.transitionDelay;
 end(label);
 const move=s.transform==='none'?0:new DOMMatrix(s.transform).m41;
 const probe=document.createElement('span');probe.style.color='var(--purple)';row.append(probe);
 const tinted=getComputedStyle(probe).color===s.color;probe.remove();
 const stable=width===row.offsetWidth&&height===row.offsetHeight;
 send('pointermove',21);
 const clear=!row.querySelector('.textPressed');
 end(label);
 send('pointercancel');
 return [move,tinted,stable,clear,s.transform,reduce||delay==='0.09s']
}"""

def scenario(browser, en):
    page=browser.new_page(viewport=dict(width=320 if en else 380,height=790),is_mobile=True,has_touch=True,offline=True)
    page.set_default_timeout(4000)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.add_init_script(bridge+fixture+"localStorage.removeItem('offlineFolders');localStorage.en='"+str(en).lower()+"';")
    page.goto((assets.resolve()/'index.html').as_uri())
    page.wait_for_selector('body.rendered21')
    ev=page.evaluate
    def icon(selector):
        data=page.locator(selector).first.evaluate(lens)
        assert data==['rgba(0, 0, 0, 0)','none','none','0px',True,True,True,True],(selector,data)
    def check(selector,expect=True,reduce=False):
        result=page.locator(selector).first.evaluate(press,[expect,reduce])
        wanted=[0 if reduce else (3 if en else -3),True,True,True,'none',True] if expect else True
        assert result==wanted,(selector,result)
    ev("opt.styleMode='carbon';opt.theme=en?'light':'dark';go(0)")
    icon('.musicAsk [data-a=search]')
    check('.pick9',False)
    ev(rows)
    icon('.musicAsk [data-a=search]')
    check('#results .song .track')
    check('#results .song .rowArrow',False)
    ev("filterPanel()")
    check('.filterField')
    ev("dialog.close();albumPicker()")
    check('.albumItem')
    ev("dialog.close();artistPicker(false)")
    check('.artistRow')
    ev('dialog.close();go(4);libraryFilters($(".libraryPage .collectionFilters"))')
    check('.collectionSheet .wide')
    ev('hidePane();settings()')
    icon('[data-a=prefFind]')
    check('[data-pref-panel=home] [data-v=player]')
    ev('dialog.close();go(3)')
    icon('[data-a=qFind]')
    page.tap('[data-a=qFind]')
    icon('[data-a=qFind]')
    page.tap('[data-a=qStatus]')
    check('#qFilters [data-v=waiting]')
    ev('hidePane();startPhone()')
    assert ev("phoneCfg.layout==='list'&&phoneCfg.columns===1")
    check('#phoneRows .listTrack .localPlay')
    page.tap('[data-a=deviceView][data-v=folders]')
    check('.folderList .tileMain')
    page.tap('[data-a=phoneFilters]')
    check('[data-a=deviceSort].wide')
    ev('hidePane();phoneSettings(true)')
    check('.phoneOption')
    ev('optionsFor($("#orderFolders"))')
    check('.optionRows [role=option]')
    page.emulate_media(reduced_motion='reduce')
    check('.optionRows [role=option]',reduce=True)
    ev('hidePane();closeAccess();dialog.close();musicShelf()')
    check('#shelfRows .track',False)
    ev("dialog.close();car=false;mount(sample);showPlayer();openLines()")
    assert ev("!!$('#lyHead') && !!$('.screen')")
    check('.lyPlay',False)
    assert not errors,errors
    page.close()
    print('List press, exclusions, phone defaults and icon-only search passed',en)

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROME') or None)
        for en in [False,True]:
            scenario(browser,en)
        browser.close()
