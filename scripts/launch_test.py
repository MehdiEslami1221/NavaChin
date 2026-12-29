"""Test the WebView handoff, touch input and synthetic downloads without a device."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
assets=Path(os.getenv('NAVA_ASSETS',root/'app/src/main/assets')).resolve()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME') or None)
    p = browser.new_page(viewport={'width': 360, 'height': 780},has_touch=True,is_mobile=True)
    p.set_default_timeout(3900)
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.route('https://**',lambda route:route.abort())
    p.add_init_script("""if(!localStorage.history)localStorage.history=JSON.stringify(['داریوش','محسن چاوشی','ابی']);
      window.rows=Array.from({length:85},(_,i)=>({id:String(i),title:'آهنگ '+i,
       state:['waiting','running','done','paused','failed'][i%5],size:1230000,bytes:500000,speed:0,folder:'Music'}));
      window.ready=0;window.prefs=[];
      window.Nava={local:()=>'[]',stats:()=>'{}',music:()=>{},
        launchPreferences:en=>prefs.push(en),
        homeReady:()=>{if(!document.body.classList.contains('rendered21'))throw Error('Early reveal');ready++},
        network:()=>'online',api:()=>34,jobs:()=>JSON.stringify(rows),shared:()=>'',
        action:(op,id)=>{if(id!=='')throw Error('Missing global target');
          for(const j of rows){
            if(op==='pause'&&['waiting','running'].includes(j.state))j.state='paused';
            if(op==='resume'&&j.state==='paused')j.state='waiting';
          }}}""")
    p.goto((assets/'index.html').as_uri())
    p.wait_for_selector('body.rendered21')
    p.evaluate('() => new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))')
    assert p.evaluate('window.ready')==1,errors
    ev=p.evaluate
    mark=p.locator('#brandTap .mark603')
    assert ev('prefs')==[False]
    assert ev("document.fonts.check('14px IRANSansX')")
    for width,height,english in [(320,550,False),(780,360,True),(960,1100,False),(360,780,True)]:
        p.set_viewport_size(dict(width=width,height=height))
        ev('lang=>{en=lang;draw()}',english)
        assert ev('prefs.at(-1)')==english
        r=mark.bounding_box()
        target=ev("launchBrand(true)")
        assert target and not mark.is_visible(),(width,target)
        left,top,right,bottom=target
        assert (left>.5)==english and 0<=top<bottom<1
        assert abs(width*left-r['x'])<.1 and abs(height*top-r['y'])<.1
        assert abs(width*(right-left)-r['width'])<.1 and abs(height*(bottom-top)-r['height'])<.1
        ev("launchBrand(false)")
        assert mark.is_visible() and mark.bounding_box()==r
    ev('en=false;nova.calm=true;draw()')
    assert not ev("prefs.at(-1)") and ev("launchBrand(true)")
    ev("launchBrand(false)")
    ev('nova.calm=false;draw()')
    p.emulate_media(reduced_motion='reduce')
    assert ev('reduced.matches')
    assert ev("launchBrand(true)")
    ev("launchBrand(false)")
    p.emulate_media(reduced_motion='no-preference')
    assert not ev('reduced.matches')
    ev('accessDialog.showModal()')
    assert ev('launchBrand(true)') is None
    ev('accessDialog.close()')
    assert ev('launchBrand(true)')
    mark.wait_for(state='visible')  # page watchdog if the native animation is interrupted
    assert ev('ready')==1
    if os.getenv('PREVIEW'):p.screenshot(path='launch-home.png')
    client=p.context.new_cdp_session(p)
    def hold(index,move=False):
        el=p.locator('.recentItem').nth(index)
        el.scroll_into_view_if_needed()
        box=el.bounding_box()
        x,y=box['x']+box['width']/2,box['y']+box['height']/2
        client.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
        if move:client.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x+40,'y':y}]})
        p.wait_for_timeout(1550)
        client.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
        p.wait_for_timeout(100)
    hold(1,True)
    assert not p.is_visible('#accessDialog')
    hold(1)
    assert 'محسن' in p.inner_text('#accessDialog')
    p.tap('[data-a=later]')
    assert p.locator('.recentItem').count()==3
    p.evaluate('go(1)')
    hold(1)
    p.tap('[data-a=allowAccess]')
    p.wait_for_function("historyList.length===2")
    # Queue a read behind the asynchronous profile write before reloading.
    ev("async () => {if(Store5.has('history'))await (await Store5.openDisk()).load()}")
    p.reload()
    p.wait_for_selector('body.rendered21')
    p.evaluate('() => new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))')
    assert p.evaluate('window.ready')==1,errors
    assert mark.is_visible()
    assert p.evaluate('historyList')==['داریوش','ابی']
    p.evaluate('go(3)')
    assert ev('launchBrand(true)') is None
    if os.getenv('PREVIEW'):p.screenshot(path='queue421.png')
    for lang in (True,False):
        p.evaluate('v=>{en=v;draw()}',lang)
        p.set_viewport_size({'width':320,'height':590})
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        p.tap('[data-a=pauseAll]')
        p.wait_for_timeout(360)
        assert not p.is_visible('[data-a=pauseAll]')
        assert p.evaluate("jobs.filter(j=>j.state==='paused').length")==51
        p.tap('[data-a=resumeAll]')
        p.wait_for_timeout(360)
        assert p.evaluate("jobs.filter(j=>j.state==='waiting').length")==51
        assert p.evaluate("jobs.filter(j=>j.state==='done'||j.state==='failed').length")==34
    ev("Nava.powerLimits=()=>9;refreshPower6()")
    assert ev("heatActive && motionEco")
    ev("heatLimitEnabled=false;refreshPower6()")
    assert ev("heatActive && !motionEco")
    ev("Nava.powerLimits=()=>17;refreshPower6()")
    assert ev("heatActive && !motionEco && !heatLimitEnabled && searchBudget()===28")
    assert not errors,errors
    print('Launch handoff, RTL/LTR, quiet mode, long press, scroll, cancellation, reload and 85 queue items passed')
    browser.close()
