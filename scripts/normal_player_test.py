"""Browser integration against the UI source or the assets inside a freshly built APK."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

assets = Path(os.getenv('NAVA_ASSETS', Path(__file__).resolve().parents[1]/'app/src/main/assets'))
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME') or None)
    page = browser.new_page(viewport=dict(width=390,height=812),is_mobile=True,has_touch=True)
    page.set_default_timeout(4000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.add_init_script("""window.actions=[];window.reply='';window.reads=0;
        window.Nava={network:()=>'online',api:()=>34,jobs:()=>'[]',shared:()=>'',stats:()=>'{}',
        systemBars:(...v)=>window.edges=v,music:(...v)=>actions.push(v),
        trackWave:()=>{reads++;return reply}}""")
    page.goto((assets.resolve()/'index.html').as_uri())
    page.wait_for_selector('body.rendered21')
    ev=page.evaluate
    ev("""go(1);car=false;en=true;
        mount({key:'a',title:'One',duration:383000,ms:149000,ready:true,playing:true,
        local:true,index:0,count:42,route:'bt'});showPlayer()""")
    assert ev("$('.artBox').dataset.fx==='plain'&&coverModes().length===16")
    ev("save('skin','orbit');skin()")
    assert ev("$('#source').ariaLabel.includes('Local file')&&$('#source').ariaLabel.includes('Bluetooth')&&$('.playOrder').textContent==='1 / 42'")
    assert ev("[...document.querySelectorAll('#player .readout span')].map(e=>e.textContent)") == ['2:29','6:23','−3:54']
    ev("mount({...now,key:'b',index:1})")
    assert ev("!$('.playerBody .timeline canvas')&&$('.playOrder').textContent==='2 / 42'&&reads===0&&!$('#seek').disabled")
    ev("""window.slider=$('#seek');slider.value=123000;slider.dispatchEvent(new Event('input',{bubbles:true}))""")
    assert ev("$('.seekTip.visible').textContent==='2:03'&&slider.getAttribute('aria-valuetext').includes('2:03')")
    ev("slider.dispatchEvent(new Event('change',{bubbles:true}))")
    assert ev("!$('.seekTip.visible')&&actions.at(-1).join()==='seek,123000'")
    ev("""window.beforeReads=reads;tracks.set('c',{key:'c',title:'Stream',links:{auto:'https://example.org/a'}});
       mount({...now,local:false,key:'c',index:0,count:0,route:'phone'})""")
    assert ev("reads===beforeReads&&!$('#player .hasPeaks')&&!slider.disabled&&$('#source').ariaLabel.includes('Online')&&!$('.playOrder').textContent")
    ev("mount({...now,shuffle:true,repeatMode:2});studio()")
    assert ev("!!$('#studio .mixLevels')&&!$('#studio [data-a=skin]')&&!$('#studio .tip15')&&!$('#studio [data-a=bluetooth]')")
    assert ev("!!$('#studio [data-a=resetSound] svg')&&!!$('#studio [data-a=fullPlayer] svg')")
    ev("back()")
    assert ev("dialog.open&&!!$('#player')&&!$('#dock canvas.wave')&&!!$('#miniSeek')")
    for mode in [True,False]:
        ev("m=>{car=m;showPlayer()}",mode)
        player='#carPlayer' if mode else '#player'
        page.tap('#listPlus [data-a=addSong]')
        page.tap('dialog[open] [data-a=later]')
        assert ev("!accessDialog.open&&dialog.open") and page.is_visible(player)
        ev("playerExtras()")
        assert not ev("dialog.querySelector('[data-a=timer],[data-a=single],[data-a=fullPlayer]')")
        page.tap('.queuePage [data-a=close]')
        assert page.is_visible(player)
        if mode: ev('openTimer()')
        else: page.tap(player+' [data-a=timer]')
        assert page.is_visible('.sleepPanel')
        page.tap('dialog[open] [data-a=close]')
        assert page.is_visible(player)
        ev("playerExtras();back()")
        assert page.is_visible(player)
        ev("openTimer();dialog.close()")
        page.wait_for_selector(player)
        assert ev("dialog.open&&tab===1&&!$('#roadEq')")
        ev("Object.assign(opt,{styleMode:'seasonal',season:'autumn'});Themes.apply();dialog.dataset.cover='test';dialog.scrollTop=100")
        assert ev("dialog.scrollTop===0&&$('.playerHead').getBoundingClientRect().top>=0&&$('.homeGrip').getBoundingClientRect().bottom<=innerHeight+1")
    ev("opt.styleMode='classic';Themes.apply()")
    ev("car=false;showPlayer()")
    assert ev("""[...document.querySelectorAll('#player .transport [data-v=shuffle],#player .transport [data-v=repeat]')].every(b=>{
        const s=getComputedStyle(b);
        return s.boxShadow==='none'&&s.borderTopWidth==='0px'&&s.backgroundColor==='rgba(0, 0, 0, 0)'
    })""")
    sizes=ev("[$('.chosenMode').offsetHeight,getComputedStyle($('.chosenMode'),'::before').top]")
    ev("now.route='bt';car=true;showPlayer()")
    def plain(selector):
        return ev("sel=>{const s=getComputedStyle($(sel));return s.boxShadow==='none'&&s.borderTopWidth==='0px'&&s.backgroundColor==='rgba(0, 0, 0, 0)'}",selector)
    assert plain('.playerHead .linked')

    assert ev("!!$('#carPlayer #seek')&&!$('.playerBody .timeline canvas')&&!!$('.voiceKey')&&!!$('.homeGrip')&&!$('.playerHead [data-a=close]')&&!!$('.playerHead [data-a=bluetooth]')")
    assert sizes==ev("[$('.chosenMode').offsetHeight,getComputedStyle($('.chosenMode'),'::before').top]")==[48,'7px']
    for w,h in [(320,550),(390,812),(568,280),(844,390),(480,480),(720,500)]:
        page.set_viewport_size(dict(width=w,height=h))
        page.wait_for_timeout(60)
        layout=ev("[dialog.scrollWidth,dialog.scrollHeight,$('.homeGrip').getBoundingClientRect().bottom,$('.voiceKey').getBoundingClientRect().bottom]")
        assert layout[0]<=w+1 and layout[1]<=h+2 and layout[3]<=layout[2]-46,(w,h,layout)
    page.set_viewport_size(dict(width=390,height=812))
    ev("setGuard('stay');dismissPlayer();back()")
    assert ev("dialog.open&&$('.homeGrip').inert")
    assert plain('.guardKey')
    ev("releaseGuard()")
    page.wait_for_timeout(300)
    box=page.locator('.homeGrip').bounding_box()
    x,y=box['x']+45,box['y']+30
    def gesture(*positions):
        page.mouse.move(x,y)
        page.mouse.down()
        for dy in positions:
            page.mouse.move(x,y-dy,steps=6)
        # Isolate distance from fling velocity (the last 110 ms).
        page.wait_for_timeout(145)
        page.mouse.up()
    threshold = ev("dialog.clientHeight") * .4
    for path in [(81,), (threshold-8,), (620,15), (640,520)]:
        gesture(*path)
        # Inspect the rebound immediately. Locator retries can outlast the
        # 420 ms light effect that starts when the rebound completes.
        for _ in range(80):
            if ev("!dialog.hasAttribute('data-pulling')"):
                break
            page.wait_for_timeout(20)
        assert ev("!dialog.hasAttribute('data-pulling')"),path
        assert ev("dialog.open&&Math.abs(dialog.getBoundingClientRect().top)<1"),path
        assert ev("$('.gripLight').getAnimations().length>0"),path
    gesture(threshold+8)
    page.wait_for_selector('dialog[open]',state='detached')
    assert ev('tab===1&&now.playing')
    ev("car=false;showPlayer()")
    locks={ev("$('.guardKey svg').innerHTML")}
    for mode in ('full','stay'):
        ev("setGuard('"+mode+"');back();dismissPlayer()")
        assert ev("dialog.open&&$('.homeGrip').inert")
        assert plain('.guardKey')
        locks.add(ev("$('.guardKey svg').innerHTML"))
        ev("releaseGuard()")
    assert len(locks)==3
    for width,height in [(320,550),(390,812),(568,280),(844,390),(480,480),(720,500)]:
        page.set_viewport_size(dict(width=width,height=height))
        page.wait_for_timeout(70)
        sizes=ev("""[...dialog.querySelectorAll('button,#seek,.sleeve')].filter(e=>e.offsetWidth&&
          (e.offsetWidth<48||e.offsetHeight<48)).map(e=>[e.outerHTML.slice(0,55),e.offsetWidth,e.offsetHeight])""")
        assert not sizes,(width,sizes)
        assert ev("dialog.scrollHeight<=innerHeight+2&&dialog.scrollWidth<=innerWidth+2"),width
    page.set_viewport_size(dict(width=390,height=812))
    for theme in ['light','dark','system']:
        for style in ['classic','spring','summer','autumn','winter','auto','cover','custom']:
            ev("""([theme,style])=>{en=theme==='light';Object.assign(opt,{theme,styleMode:['classic','cover','custom'].includes(style)?style:'seasonal',season:style,hue:52});Themes.apply();showPlayer()}""",[theme,style])
            page.wait_for_timeout(45)
            assert ev("!!$('#player .fine630')&&edges.length===2&&!!$('#saveSong button')")
            contrast=ev("""()=>{
              const probe=document.createElement('span');dialog.append(probe);
              function luminance(c){
                probe.style.color=c;
                const rgb=getComputedStyle(probe).color.match(/\\d+/g).slice(0,3).map(v=>v/255).map(v=>v<.04045?v/12.92:((v+.055)/1.055)**2.4);
                return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]+.05
              }
              const surface=luminance('var(--pBottom)');
              const ratios=['#songtitle','#trackBy','.passed','#source','.homeGrip','[data-v=shuffle]'].map(sel=>{
                const v=luminance(getComputedStyle($('#player '+sel)).color)/surface;
                return Math.max(v,1/v)
              });
              probe.remove();return ratios
            }""")
            assert min(contrast[:4])>=4.5 and min(contrast[4:])>=3,(theme,style,contrast)
    ev("""nova.calm=true;nova.contrast=true;document.documentElement.classList.add('nccontrast','nccalm');
          opt.hideCover=true;Themes.apply();showPlayer()""")
    assert not page.is_visible('#player .artBox')
    assert ev("get('skin')==='orbit'&&$('#seek').disabled===false")
    ev("window.posBefore=localStorage.getItem('dockPositions')")
    grip=page.locator('.homeGrip').bounding_box()
    page.mouse.move(grip['x']+45,grip['y']+30)
    page.mouse.down()
    page.mouse.move(grip['x']+45,grip['y']-490,steps=6)
    page.mouse.up()
    assert ev("tab===1&&!dialog.open&&now.playing&&actions.length===1&&posBefore===localStorage.getItem('dockPositions')")
    page.wait_for_timeout(100)
    ev("go(1);showPlayer();back()")
    assert ev("tab===1&&!dialog.open")
    ev("document.body.scrollTop=500")
    assert ev("Math.abs($('nav').getBoundingClientRect().bottom-innerHeight)<1&&$('nav').scrollWidth===$('nav').clientWidth")
    ev("""nova.calm=false;opt.hideCover=false;nova.contrast=false;go(1);showPlayer();
          document.documentElement.classList.remove('nccontrast','nccalm');
          document.documentElement.classList.add('hasWall');
          document.documentElement.style.fontSize='24px'""")
    assert ev("dialog.scrollWidth<=innerWidth+2&&$('#seek').offsetHeight>=48")
    page.wait_for_timeout(320)
    box=page.locator('.homeGrip').bounding_box()
    x,y=box['x']+45,box['y']+30
    page.mouse.move(x,y)
    page.mouse.down()
    page.mouse.move(x,y-18,steps=4)
    assert ev("dialog.open&&dialog.getBoundingClientRect().top < -12")
    page.mouse.up()
    page.wait_for_timeout(350)
    assert ev("dialog.open&&Math.abs(dialog.getBoundingClientRect().top)<1")
    page.locator('.homeGrip').click()
    page.wait_for_selector('dialog[open]',state='detached')
    assert ev('tab===1')
    ev("document.body.scrollTop=0;document.body.style.height='300px';main.style.minHeight='900px'")
    ev("main.dispatchEvent(new WheelEvent('wheel',{deltaY:-30,bubbles:true}))")
    assert ev("!!$('.listEdgeFeedback')")
    page.wait_for_timeout(550)
    assert ev("!$('.listEdgeFeedback')")
    ev("document.body.scrollTop=9999;main.dispatchEvent(new WheelEvent('wheel',{deltaY:30,bubbles:true}))")
    assert ev("!!$('.listEdgeFeedback')")
    assert ev("reads===0")
    ev("nova.contrast=false;document.documentElement.classList.remove('nccontrast');document.body.style.height='';go(0)")
    decks=set()
    for season in ['spring','summer','autumn','winter']:
        ev("s=>{Object.assign(opt,{styleMode:'seasonal',season:s,theme:'dark'});Themes.apply();draw()}",season)
        decks.add(tuple(ev("[getComputedStyle($('.deck13')).backgroundImage,getComputedStyle($('.deck13 small svg')).color]")))
    assert len({d[0] for d in decks})==len({d[1] for d in decks})==4
    assert not errors,errors
    print('Normal player, 24 palette combinations, six layouts, range, 40% gesture, guards and return to search passed')
    browser.close()
