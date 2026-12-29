"""Visual controls, language direction and projection between service snapshots."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

assets = Path(os.getenv("NAVA_ASSETS", "app/src/main/assets")).resolve()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME") or None)
    for english in (False, True):
        lang = "en" if english else "fa"
        page = browser.new_page(viewport={"width": 390, "height": 810}, is_mobile=True, has_touch=True)
        page.set_default_timeout(3200)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.add_init_script("""window.rows=['Music/','WhatsApp Voice Notes/','Recordings/','Voice Recorder/','Music/'].map((folder,i)=>({
          key:'file:'+i,title:'Track '+i,filename:i===4?'PTT-20260311-WA0123.opus':'Track '+i+'.mp3',
          volume:'external_primary',folder,duration:245000,size:4000000}));
          window.Nava={network:()=>'online',api:()=>34,jobs:()=>'[]',stats:()=>'{}',shared:()=>'',
            local:()=>'[]',music:()=>{},permissionState:()=>'on',scanPhone:()=>phonePage(JSON.stringify([true,rows]))}""")
        page.goto((assets/"index.html").as_uri())
        page.wait_for_selector("body.rendered21")
        ev = page.evaluate

        def wait_for_position(ms):
            # Poll from the host. The WebView policy disallows in-page eval.
            for _ in range(60):
                if ev("$('#seek').valueAsNumber") >= ms:
                    return
                page.wait_for_timeout(40)
            raise AssertionError((lang, ms, ev("$('#seek').valueAsNumber")))

        def shot(name):
            if os.getenv("PREVIEW"):
                page.wait_for_timeout(330)
                page.screenshot(path=f"motion-{lang}-{name}.png")

        def transition(action, selected):
            state = ev("""([action,selected])=>{
              document.querySelector(action).click();
              const el=document.querySelector(selected);
              return [el?.tabMotion?.effect.pseudoElement,el?.tabMotion?.playState]
            }""", [action, selected])
            assert state == ["::before", "running"], (lang, selected, state, errors)

        ev("v=>{en=v;draw();go(0)}", english)
        page.locator("[data-a=phoneMusic]").first.click()
        assert ev("deviceFiltered.length===1 && !phoneCfg.records && !phoneCfg.voice"), ev("deviceFiltered")
        for key in ("folders", "songs"):
            sel = "[data-a=deviceView][data-v="+key+"]"
            transition(sel, sel)
            page.wait_for_timeout(95)
        page.wait_for_timeout(300)
        ev("changeSelection()")
        assert ev("""()=>{
          const tick=$('.localCheck'),text=$('.localPlay');
          return tick.offsetWidth>0 && (tick.getBoundingClientRect().left<text.getBoundingClientRect().left)===en
        }""")
        shot("selection")
        ev("phoneSettings()")
        assert not page.is_checked("#voiceLocal") and not page.is_checked("#recLocal")
        page.check("#voiceLocal")
        page.check("#recLocal")
        page.wait_for_timeout(300)
        dx = ev("new DOMMatrixReadOnly(getComputedStyle($('#recLocal'),'::before').transform).m41")
        assert dx == (20 if english else -20), (lang, dx)
        page.click("[data-a=localApply]")
        assert ev("phonePrefs().records && phonePrefs().voice && deviceFiltered.length===5")
        ev("dialog.close();opt.theme='light';Themes.apply();settings()")
        missing = ev("[...document.querySelectorAll('.prefName')].filter(el=>!el.querySelector('small')?.textContent).map(el=>el.textContent)")
        assert not missing, (lang, missing)
        for width in (320, 360, 412):
            page.set_viewport_size({"width":width, "height":790})
            ev("$('#keepLong2').closest('label').scrollIntoView({block:'start',behavior:'instant'})")
            shot(width)
            assert ev("""()=>{
              const s=$('#autoLong2'),c=getComputedStyle(s),ctx=document.createElement('canvas').getContext('2d');
              ctx.font=c.fontSize+' '+c.fontFamily;
              return $('#prefScroll').scrollWidth<=$('#prefScroll').clientWidth &&
                ctx.measureText(s.selectedOptions[0].textContent).width<=s.clientWidth-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight)+2
            }"""), (lang, width)
        ev("$('[data-a=themes]').click()")
        transition("#wallTab","#wallTab")
        # Reverse an in-flight transition at a reproducible point, even when painting images takes a frame.
        ev("const m=$('#wallTab').tabMotion;m.pause();m.currentTime=110")
        transition("#appTab","#appTab")
        ev("hidePane();dialog.close()")
        assert ev("""()=>{
          const seen=new Set();
          for(const styleMode of ['classic','seasonal','cover','custom','ramadan','muharram']){
            for(const season of ['spring','summer','autumn','winter']){
              Object.assign(opt,{styleMode,season,theme:'light'});Themes.apply();
              const css=getComputedStyle(document.documentElement);
              seen.add(['bg','card','ink','muted','stroke','wash'].map(k=>css.getPropertyValue('--'+k)).join('/'))
            }
          }
          return seen.size===1
        }""")
        ev("""Object.assign(opt,{styleMode:'seasonal',season:'winter',intensity:1});
          car=false;mount({key:'file:0',title:'Clock',duration:223850,ready:true,playing:true,
            ms:92840,sampledAt:Date.now(),clockRate:1});showPlayer()""")
        wait_for_position(93000)
        assert ev("""$('.playerBody .passed').textContent===digits('1:33') &&
                    $('.playerBody .remaining').textContent===digits('−2:10') && !!$('#seasonCanvas')"""), errors
        ev("mount({...now,playing:false,ms:93100})")
        # Include the first foreground flurry in the sample when a preview is requested.
        if os.getenv("PREVIEW"):
            page.wait_for_timeout(3800)
        shot("light")
        assert ev("$('#seek').valueAsNumber===93100 && !clockTask")
        transition("[data-a=drive]",".chosenMode")
        assert ev("!$('#seasonCanvas') && !!$('#carPlayer')")
        ev("mount({...now,playing:true,ms:16670,sampledAt:Date.now(),clockRate:2})")
        wait_for_position(17000)
        ev("mount({...now,ms:17890,sampledAt:Date.now(),clockRate:0})")
        shot("car")
        assert ev("""[...document.querySelectorAll('#carPlayer .transport button:not(.primary)')].every(b=>{
           const css=getComputedStyle(b);
           return css.backgroundColor==='rgba(0, 0, 0, 0)' &&
             css.color===getComputedStyle(dialog).color
        })""")
        assert ev("!clockTask && $('#seek').valueAsNumber===17890")
        ev("seekTo(70000)")
        assert ev("$('#seek').valueAsNumber===70000")
        page.emulate_media(reduced_motion="reduce")
        ev("car=false;showPlayer()")
        assert ev("!$('.chosenMode').tabMotion && !$('#seasonCanvas')")
        assert not errors, errors
        page.close()
        print(lang, "layout, filters, motion and playback clocks passed")
    browser.close()
