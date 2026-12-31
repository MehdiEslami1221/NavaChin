"""Offline WebView content checks. Synthetic playback state and native clock."""
import json, os, re
from pathlib import Path
from playwright.sync_api import sync_playwright
from graphite_test import bridge, player

assets=Path(os.environ['NAVA_ASSETS']).resolve()
out=Path(os.environ.get('UI_SHOTS_DIR','/tmp/ramadan686'))
out.mkdir(exist_ok=True,parents=True)
clock=(Path(__file__).resolve().parents[1]/'app/src/main/java/ir/mehdieslami/navachin/RamadanClock.java')
cities=re.findall(r'(?:iran|add)\("([^"]+)","([^"]+)","([^"]+)",',clock.read_text(encoding="utf-8"))
assert len(cities)>=59 and len({c[0] for c in cities})==len(cities)
mock=bridge+'\nNava.ramadanPlaces=()=>JSON.stringify('+json.dumps(cities)+');\n'+"""
localStorage.lyricGuideSeen='true';
window.rmTest={date:918,night:false,mask:0};
Nava.ramadanInfo=(city,shift)=>{
 rmTest.lastCity=city;
 const n=Date.now();
 return JSON.stringify({date:rmTest.date+shift,night:rmTest.night,
  set:n+4000000,rise:n-3000000,fajr:n-7100000,maghrib:n+5200000,tomorrow:n+40000000,
  morning:289,evening:1104,nextMorning:288});
};
Nava.ramadanAllowed=()=>true;
Nava.ramadanSet=(city,offset,mask,en)=>{
 rmTest.configured=city;
 return mask<0?rmTest.mask:(rmTest.mask=mask);
};
"""
def scenario(browser,width,english):
    p=browser.new_page(viewport={'width':width,'height':800 if width>340 else 660},is_mobile=True,has_touch=True)
    p.set_default_timeout(4500)
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.route('https://**',lambda r:r.abort())
    p.add_init_script(mock+"localStorage.en='"+str(english).lower()+"'")
    ev=p.evaluate
    def shot(name):
        p.wait_for_timeout(370)
        p.screenshot(path=str(out/f'{name}-{width}.png'))
    def open_theme():
        ev("settings('look')")
        p.tap('[data-a=themes]')
        p.wait_for_selector('#paletteDemo')
    def ok():
        p.tap('#themeApply')
        p.wait_for_selector('#choicePane[open]',state='detached')
        ev('dialog.close();go(0)')
    try:
        p.goto((assets/'index.html').as_uri())
        p.wait_for_selector('body.rendered21')
        open_theme()
        p.tap('[data-value=ramadan]')
        p.wait_for_selector('#rmOptions')
        p.tap('[data-value=najaf]')
        shot('studio')
        assert ev("$('#themeBody').scrollWidth<=$('#themeBody').clientWidth+1")
        # A programmatic select_option bypasses the application's capturing click handler.
        city='[data-rm-key=ramadanCity]'
        shift='[data-rm-key=ramadanShift]'
        search='.studioPicker .choiceSearch'
        row='.studioPicker [role=option]'
        assert p.locator(city+' option').count()==len(cities)
        p.tap(city)
        p.wait_for_selector(search)
        shot('cities')
        assert ev("$('.studioPicker .optionRows').clientHeight>100")
        p.fill(search,'xyzzy')
        assert not p.locator(row).count()
        p.fill(search,'شيروان' if not english else 'Shirvan')
        assert p.locator(row).count()==1
        ev('back()')
        assert p.input_value(city)=='tehran' and p.locator('#themeApply').is_visible()
        p.tap(city)
        p.fill(search,'بجنورد' if english else 'BojNOrd')
        assert p.locator(row).count()==1
        p.tap(row)
        assert p.input_value(city)=='bojnord' and ev("rmTest.lastCity==='bojnord'&&opt.ramadanCity!=='bojnord'")
        assert p.locator('#rmSample .rmDate span').inner_text()==('Bojnord' if english else 'بجنورد')
        p.tap(shift)
        assert p.locator(row).count()==5
        p.tap('.studioPicker [data-option="3"]')
        assert p.input_value(shift)=='1' and p.input_value(city)=='bojnord'
        p.tap(shift)
        p.tap('.studioPicker [data-option="2"]')
        assert p.input_value(shift)=='0'
        shot('chosen')
        p.tap('[data-rm-key=ramadanTimes]')
        p.tap('#rmOptions summary')
        for k in (1,2,4):p.tap('[data-rm-bit="'+str(k)+'"]')
        assert ev('rmTest.mask===0')
        p.tap('#wallTab')
        p.tap('[data-wall="7"]')
        ok()
        assert ev("get('wall4','')==='7'&&get('options').styleMode==='ramadan'&&opt.ramadanCity==='bojnord'&&rmTest.mask===7")
        assert ev("rmTest.configured==='bojnord'&&get('options').ramadanCity==='bojnord'")
        p.reload()
        p.wait_for_selector('.rmPlace')
        assert ev("opt.ramadanCity==='bojnord'&&rmTest.configured==='bojnord'&&rmTest.lastCity==='bojnord'")
        assert ('Bojnord' if english else 'بجنورد') in p.locator('.rmPlace').inner_text()
        open_theme()
        assert p.input_value(city)=='bojnord'
        p.tap(city)
        assert p.locator(row+'[aria-selected=true]').count()==1
        p.tap('#choicePane [data-dismiss]')
        assert p.input_value(city)=='bojnord'
        p.tap(city)
        p.fill(search,'نجف')
        p.tap(row)
        assert p.input_value(city)=='najaf'
        ev('back();dialog.close();go(0)')
        assert ev("opt.ramadanCity==='bojnord'&&get('options').ramadanCity==='bojnord'")
        shot('home')
        assert ev("document.documentElement.dataset.rmScene==='najaf'&&!!$('.rmSchedule')&&!!$('.deck13 .rmArt')&&!$('#seasonCanvas')")
        assert ev("document.body.scrollWidth<=innerWidth+1&&$('.rmDate').scrollWidth<=$('.rmDate').clientWidth+1")
        assert ev("""async()=>{const i=new Image();i.src='najaf.webp';await i.decode();return i.naturalWidth===960}""")
        ev(player)
        shot('personal')
        assert ev("document.documentElement.classList.contains('hasWall')&&getComputedStyle(dialog).backgroundImage.includes('wall7.webp')")
        ev("save('wall4','');Themes.apply()")
        shot('player')
        assert ev("!!$('#player .rmFrame')&&getComputedStyle($('#player .rmFrame')).display==='block'")
        ev("drive()")
        assert ev("document.documentElement.dataset.ornament===''&&!$('.rmFrame')")
        ev("dialog.close();go(0);Themes.tick()")
        assert ev("document.documentElement.dataset.ornament==='1'&&getComputedStyle($('.rmArt')).display==='block'")
        ev("car=false;save('car',false);flags=9;refreshPower6();Themes.weather()")
        assert ev("motionEco&&!document.documentElement.classList.contains('rmHomeMotion')")
        ev("flags=0;refreshPower6();nova.calm=true;Themes.weather()")
        assert ev("!document.documentElement.classList.contains('rmHomeMotion')")
        ev("nova.calm=false;opt.intensity=2;opt.theme='light';opt.ramadanScene='iftar';draw()")
        shot('light')
        assert ev("document.documentElement.dataset.rmScene==='iftar'&&getComputedStyle($('.rmArt')).getPropertyValue('--rmAmp').trim()==='1'")
        ev("opt.ramadanScene='auto';opt.theme='dark';rmTest.night=true;rmTest.date=919;document.dispatchEvent(new Event('visibilitychange'));draw()")
        assert ev("document.documentElement.dataset.rmScene==='kufa'")
        shot('kufa')
        ev("opt.ramadanShift=2;draw()")
        assert ev("document.documentElement.dataset.rmScene==='ali'")
        ev("opt.intensity=0;draw()")
        assert ev("getComputedStyle($('.deck13 .rmArt')).display==='none'")
        ev("opt.intensity=2;nova.contrast=true;draw()")
        assert ev("!document.documentElement.dataset.palette&&getComputedStyle($('.deck13 .rmArt')).display==='none'")
        ev("nova.contrast=false;draw()")
        open_theme()
        p.tap('[data-value=classic]')
        ok()
        assert ev("rmTest.mask===0&&!document.documentElement.dataset.rmScene&&!$('.deck13 .rmArt')&&$('#rmSlot').hidden")
        assert not errors,errors
    finally:
        if errors:print('Page errors',errors)
        shot('last')
        p.close()
if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROME') or None)
        for width,english in [(390,False),(320,False),(360,True)]:
            scenario(browser,width,english)
            print('Ramadan UI passed',width,english)
        browser.close()
