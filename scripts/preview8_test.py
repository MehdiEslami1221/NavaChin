"""Playback indicators, both cover renderers, themed hold and winter glass."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

assets=Path(os.environ.get('NAVA_ASSETS',Path(__file__).resolve().parents[1]/'app/src/main/assets'))
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME') or None)
    p=browser.new_page(viewport=dict(width=390,height=812),device_scale_factor=2,is_mobile=True,has_touch=True)
    p.set_default_timeout(4000)
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.add_init_script("""window.Nava={network:()=>'online',api:()=>34,jobs:()=>'[]',shared:()=>'',stats:()=>'{}',
        queueInfo:()=>JSON.stringify([{key:'a'},{key:'b'}]),queueView:()=>JSON.stringify(['آواز باران','خانه'])}""")
    p.goto((assets.resolve()/'index.html').as_uri())
    p.wait_for_selector('body.rendered21')
    ev=p.evaluate
    ev("""en=false;opt.styleMode='classic';opt.theme='dark';historyList=['پاپ جدید'];go(1);
       mount({title:'آواز باران',artist:'نواچین',key:'a',duration:185000,ms:98000,playing:true,
        route:'phone',count:2,index:0,ready:true,pointA:-1,pointB:-1,local:false});car=false""")
    def shot(name):
        if os.getenv('PREVIEW'): p.screenshot(path='/tmp/'+name+'.png')
    ev("dockPanel.hidden=true;$('.recentItem').classList.add('holding')")
    first=ev("getComputedStyle($('.recentItem bdi')).getPropertyValue('--purple')")
    ev("Object.assign(opt,{styleMode:'seasonal',season:'autumn'});Themes.apply()")
    assert ev("getComputedStyle($('.recentItem bdi')).getPropertyValue('--purple')")!=first
    p.wait_for_timeout(760)
    shot('recent8')
    ev("dockPanel.hidden=false;$('.recentItem').classList.remove('holding');showPlayer();playerExtras()")
    p.wait_for_timeout(400)
    assert ev("!!$('.queuePage [data-a=queueOptions]')&&!$('.queueButtons')")
    bars="getComputedStyle($('.nowMark'),'::before')"
    assert ev(bars+".animationName")== 'levels16'
    sizes=ev(bars+'.backgroundSize')
    p.wait_for_timeout(240)
    assert ev(bars+'.backgroundSize')!=sizes
    shot('queue8')
    ev('mount({...now,playing:false})')
    assert ev(bars+'.animationName')=='none'
    ev("mount({...now,playing:true,index:1,key:'b'})")
    assert ev("$('.current16 .nowMark').closest('.playEntry').dataset.index16==='1'")
    ev("back();opt.styleMode='classic';Themes.apply();showPlayer()")
    for fx in ('comets','eclipse'):
        ev("fx=>{save('skin',fx);skin()}",fx)
        p.wait_for_timeout(500)
        canvas="$('#player .fine630').toDataURL()"
        before=ev(canvas)
        p.wait_for_timeout(250)
        assert before!=ev(canvas)
        shot(fx+'8')
    ev("""Object.assign(opt,{styleMode:'seasonal',season:'winter',intensity:2});Themes.apply();
        window.snowFills=0;
        const c=$('#seasonCanvas').getContext('2d'),old=c.fill.bind(c);
        c.fill=(...args)=>{if(c.fillStyle==='#f1faff')snowFills++;old(...args)};void 0""")
    for _ in range(80):
        if ev('snowFills>5'): break
        p.wait_for_timeout(100)
    assert ev('snowFills>5'),errors
    p.wait_for_timeout(950)
    shot('snow8')
    ev("nova.calm=true;Themes.apply()")
    assert ev("!$('#seasonCanvas')")
    assert not errors,errors
    print('Themed hold, queue, pause, track switch, comets, eclipse, winter and reduced motion passed')
    browser.close()
