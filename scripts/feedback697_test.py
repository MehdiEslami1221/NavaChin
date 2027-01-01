"""Rendered hover, touch cancellation and divider clearance on bundled WebView assets."""
import os
from playwright.sync_api import sync_playwright
from graphite_test import bridge, assets
from collections694_test import rows

play_style = """b=>{
 const s=getComputedStyle(b), icon=b.querySelector('svg'), i=getComputedStyle(icon);
 return [b.offsetWidth,b.offsetHeight,s.borderRadius,i.width,i.height,b.ariaLabel,
         s.backgroundColor,s.color,i.fill,i.transform,icon.innerHTML]
}"""
surface = """e=>{
 const s=getComputedStyle(e), layer=getComputedStyle(e,'::after');
 return [layer.content,layer.pointerEvents,parseFloat(layer.top),parseFloat(layer.bottom),
         parseFloat(layer.borderRadius),+layer.opacity,s.backgroundColor,s.transform]
}"""
palette_checks = """()=>{
 const failures=[];
 for(const name of ['carbon','classic','custom','cover','muharram','ramadan','spring','summer','autumn','winter']){
  for(const theme of ['dark','light']){
   const seasonal=['spring','summer','autumn','winter'].includes(name);
   Object.assign(opt,{styleMode:seasonal?'seasonal':name,season:name,theme,hue:14,intensity:0});
   go(4);listMenu();
   const row=$('.choice17'), probe=document.createElement('span');
   probe.style.color='var(--purple)';row.append(probe);
   row.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,isPrimary:true,pointerId:7}));
   const s=getComputedStyle(row,'::after'), color=getComputedStyle(probe).color;
   if(s.color!==color || +s.opacity<=0 || +s.opacity>.05 || s.transitionDuration!=='0s')
    failures.push([name,theme,color,s.color,s.opacity,s.transitionDuration]);
   row.dispatchEvent(new PointerEvent('pointercancel',{bubbles:true,pointerId:7}));
   if(+s.opacity!==0)failures.push([name,theme,'cancel']);
   dialog.close()
  }
 }
 return failures
}"""


def scenario(browser, width, english, touch):
    page = browser.new_page(viewport=dict(width=width, height=800), has_touch=touch,
                            is_mobile=touch, offline=True)
    page.set_default_timeout(5000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.add_init_script(bridge + "localStorage.en='" + str(english).lower() + "';")
    page.goto((assets.resolve() / 'index.html').as_uri())
    page.wait_for_selector('body.rendered21')
    ev = page.evaluate
    ev(rows)
    ev("""lists=['سفر','بی کلام','نسخهٔ طولانی '.repeat(5)].map(name=>({name,keys:['s1','s3']}));
        for(let i=0;i<8;i++)tracks.get('s'+i).cat=i;
        libraryDirty=true;go(4)""")
    session = page.context.new_cdp_session(page)

    def check(selector, selected=False):
        item = page.locator(selector).first
        # Compare positions after the containing sheet has finished sliding in.
        item.evaluate("""async el=>{
          await document.fonts.ready;
          const running=[];
          for(let node=el;node;node=node.parentElement){
            running.push(...node.getAnimations().filter(a=>a.playState==='running' &&
                Number.isFinite(a.effect.getComputedTiming().endTime)).map(a=>a.finished))
          }
          await Promise.allSettled(running)
        }""")
        item.scroll_into_view_if_needed()
        rect = item.bounding_box()
        before = item.evaluate(surface)
        assert before[:5] == ['""','none',5,5,12] and before[6:] == ['rgba(0, 0, 0, 0)','none'], (selector,before)
        assert (0 < before[5] <= .06 if selected else before[5] == 0), (selector,before)
        if touch:
            point = dict(x=rect['x']+rect['width']/2, y=rect['y']+rect['height']/2)
            session.send('Input.dispatchTouchEvent', dict(type='touchStart',touchPoints=[point]))
        else:
            item.hover()
        page.wait_for_timeout(200)
        during = item.evaluate(surface)
        assert 0 < during[5] <= .05 and during[5] != before[5] and during[6:] == before[6:], (selector,before,during)
        # Verify the painted layer is clear of dividers and artwork on both sides.
        clearance = item.evaluate("""el=>{
          const layer=getComputedStyle(el,'::after'), row=el.getBoundingClientRect();
          const left=parseFloat(layer.left), right=parseFloat(layer.right);
          const art=el.querySelector('.phoneSleeve,.folderArt,.listCover');
          if(left!==4 || right!==4 || layer.boxShadow!=='none')return false;
          if(!art)return true;
          const r=art.getBoundingClientRect();
          return [r.left-row.left-left,row.right-r.right-right,r.top-row.top-5,row.bottom-r.bottom-5]
        }""")
        assert clearance is True or (clearance and min(clearance)>=4), (selector,clearance)
        after = item.bounding_box()
        assert rect == after and rect['height'] >= 44, (selector,rect,after)
        if touch:
            assert item.evaluate("e=>e.classList.contains('held675') && !e.querySelector('.held675')")
            session.send('Input.dispatchTouchEvent', dict(type='touchMove',touchPoints=[dict(point,x=point['x']+24)]))
            assert not page.locator('.held675').count()
            session.send('Input.dispatchTouchEvent', dict(type='touchCancel',touchPoints=[]))
        else:
            page.mouse.move(1,1)
        page.wait_for_function(
            "([sel,opacity])=>+getComputedStyle(document.querySelector(sel),'::after').opacity===opacity",
            arg=[selector,before[5]],timeout=1800)
        restored=item.evaluate(surface)
        assert restored == before, (selector,before,restored)

    def plain(selector):
        item = page.locator(selector).first
        item.scroll_into_view_if_needed()
        rect = item.bounding_box()
        assert rect and rect['height'] > 0, selector
        original = item.evaluate("e=>[e.ariaPressed,e.getAttribute('aria-current'),e.ariaSelected]")
        if touch:
            point = dict(x=rect['x']+rect['width']/2, y=rect['y']+rect['height']/2)
            session.send('Input.dispatchTouchEvent', dict(type='touchStart',touchPoints=[point]))
        else:
            item.hover()
        page.wait_for_timeout(180)
        assert item.evaluate("e=>e.matches(':hover,:active')") or touch, selector
        assert not page.locator('.held675').count(), selector
        assert item.evaluate("e=>getComputedStyle(e,'::after').content") == 'none', selector
        assert item.evaluate("e=>[e.ariaPressed,e.getAttribute('aria-current'),e.ariaSelected]") == original
        if touch:
            session.send('Input.dispatchTouchEvent', dict(type='touchCancel',touchPoints=[]))
        else:
            page.mouse.move(1,1)

    ev('listMenu()')
    check('.choice17[data-v="1"]')
    ev('openList(1)')
    play = page.locator('.playlistSummary .collectionPlay')
    expected = play.evaluate(play_style)
    assert expected[:6] == [46,46,'50%','22px','22px','Play all' if english else 'پخش همه'], expected
    assert play.get_attribute('data-v') == '0' and play.get_attribute('data-a') == 'playList'
    assert ev("dialog.scrollWidth<=dialog.clientWidth && $('.playlistSummary').scrollWidth<=$('.playlistSummary').clientWidth")
    plain('.playlistSummary .collectionPlay')
    check('.playlistPanel .song')
    assert ev("getComputedStyle($('.playlistPanel .song .rowArrow'),'::after').content==='none'")
    ev('dialog.close();startPhone()')
    assert page.locator('.phoneHeader .collectionPlay').evaluate(play_style) == expected
    check('#phoneRows .localLine')
    page.locator('[data-a=deviceView][data-v=folders]').click()
    check('#phoneRows .folderList .phoneTile')
    assert ev("getComputedStyle($('.folderList .tileMain'),'::after').content==='none'")
    ev("dialog.close();go(3);managerFilter='paused';paintManager(true)")
    page.locator('[data-a=qStatus]').click()
    check('#qFilters [data-v=paused]', selected=True)
    check('#qFilters [data-v=waiting]')
    assert ev("managerFilter==='paused' && $('#qFilters [aria-pressed=true]').dataset.v==='paused'")
    ev('hidePane();go(4)')
    page.locator('[data-a=libraryGenres]').click()
    check('[data-a=chooseGenre]:nth-child(2)')
    ev('hidePane();settings()')
    plain('[data-pref-panel=home] [data-v=player]')
    plain('.prefTop [data-a=prefFind]')
    ev("dialog.close();go(1);result.radar={pages:3};result.todo=[{}];liveRadar.update()")
    page.wait_for_timeout(350)
    assert page.locator('body>nav [aria-current=page]').get_attribute('data-v') == '1'
    for selector in ['body>nav [data-v="2"]','body>nav .active','#liveOpen','#live [data-a=continue]',
                     '#mode1','#mode2','.findHead .collectionLists']:
        plain(selector)
    ev("Object.assign(now,{title:'Sample',key:'s1',ready:true,duration:90000,ms:1000});car=false;showPlayer()")
    for driving in [False,True]:
        if driving:
            ev('car=true;showPlayer()')
        page.wait_for_timeout(350)
        selected = 'drive' if driving else 'normal'
        assert page.locator('.switcher [aria-pressed=true]').get_attribute('data-a') == selected
        for selector in ['.switcher [data-a=normal]','.switcher [data-a=drive]','.transport .primary']:
            plain(selector)
    ev('dialog.close();car=false;result=null;go(4)')
    if touch and not english:
        page.emulate_media(reduced_motion='reduce')
        mismatches = ev(palette_checks)
        assert not mismatches, mismatches
        print('10 palettes × 2 modes passed')
    assert not errors, errors
    page.close()
    print('Touch' if touch else 'Hover', width, 'en' if english else 'fa', 'passed')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROME') or None)
        for args in [(410,False,True),(320,True,True),(390,False,False)]:
            scenario(browser,*args)
        browser.close()
