"""Offline WebView content checks. Visual theme upgrade and synthetic playback state."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from graphite_test import bridge, player

assets=Path(os.environ['NAVA_ASSETS']).resolve()
out=Path(os.environ.get('UI_SHOTS_DIR','/tmp/ramadan686'))
out.mkdir(exist_ok=True,parents=True)
mock=bridge+"""
localStorage.lyricGuideSeen='true';
window.obsolete=[];
for(const key of ['ramadanPlaces','ramadanInfo','ramadanAllowed','ramadanSet']){
 Nava[key]=()=>{obsolete.push(key);throw Error('Retired bridge accessed')}
}
if(!localStorage.options)localStorage.options=JSON.stringify({
  styleMode:'ramadan',ramadanScene:'sahar',theme:'dark',intensity:1,parallel:2,
  ramadanCity:'bojnord',ramadanTimes:true,ramadanShift:-1,quality:'320',wifi:true
});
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
        assert ev("opt.ramadanScene==='sahar'&&document.documentElement.dataset.rmScene==='sahar'")
        assert ev("opt.quality==='320'&&opt.wifi&&opt.parallel===2")
        assert ev("['ramadanCity','ramadanTimes','ramadanShift'].every(k=>!(k in opt)&&!(k in get('options')))")
        assert ev("!$('#rmSlot')&&!$('.rmSchedule')&&$('#homeMix').nextElementSibling.classList.contains('tools13')")
        open_theme()
        p.wait_for_selector('#rmOptions')
        assert ev("!$('#rmOptions select, #rmOptions input, #rmOptions details, #rmSample, #rmPermission')")
        assert ev("!(/اذان|اوقات شرعی|شمارش معکوس|یادآوری|شهر|Maghrib|Suhoor|Fajr|countdown|reminders/i.test($('#rmOptions').textContent))")
        assert ev("$('#themeBody').scrollWidth<=$('#themeBody').clientWidth+1")
        for scene in ['auto','iftar','qadr','sahar','najaf']:
            p.tap('[data-field=ramadanScene][data-value='+scene+']')
            if scene!='auto':assert ev("$('#paletteDemo').dataset.rmScene")==scene
        assert ev("opt.ramadanScene==='sahar'")
        shot('studio')
        p.tap('#wallTab')
        p.tap('[data-wall="7"]')
        ok()
        assert ev("get('wall4','')==='7'&&get('options').styleMode==='ramadan'&&opt.ramadanScene==='najaf'&&opt.quality==='320'&&opt.wifi")
        assert ev('!obsolete.length')
        p.reload()
        p.wait_for_selector('body.rendered21')
        assert ev("opt.ramadanScene==='najaf'&&!$('#rmSlot, .rmSchedule, .rmPlace')&&opt.quality==='320'&&opt.wifi")
        shot('home')
        assert ev("document.documentElement.dataset.rmScene==='najaf'&&!$('.rmSchedule')&&!!$('.deck13 .rmArt')&&!$('#seasonCanvas')")
        assert ev("document.body.scrollWidth<=innerWidth+1")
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
        ev("opt.ramadanScene='qadr';opt.theme='dark';draw()")
        assert ev("document.documentElement.dataset.rmScene==='qadr'&&now.playing")
        shot('qadr')
        ev("opt.ramadanScene='auto';document.dispatchEvent(new Event('visibilitychange'));draw()")
        assert ev("!!document.documentElement.dataset.rmScene&&now.playing&&!$('#rmSlot')")
        ev("opt.intensity=0;draw()")
        assert ev("getComputedStyle($('.deck13 .rmArt')).display==='none'")
        ev("opt.intensity=2;nova.contrast=true;draw()")
        assert ev("!document.documentElement.dataset.palette&&getComputedStyle($('.deck13 .rmArt')).display==='none'")
        ev("nova.contrast=false;draw()")
        open_theme()
        p.tap('[data-value=classic]')
        ok()
        assert ev("!obsolete.length&&!document.documentElement.dataset.rmScene&&!$('.deck13 .rmArt')&&!$('#rmSlot')")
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
