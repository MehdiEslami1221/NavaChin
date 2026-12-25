"""Inject silent and tonal PCM into the WebView bridge, with no microphone."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME") or None)
    page = browser.new_page(viewport={"width":384,"height":790})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.add_init_script("""window.palettes=[];window.amp=0;
        window.Nava={network:()=>'online',api:()=>34,jobs:()=>'[]',shared:()=>'',stats:()=>'{}',
        playerPalette:(...rgb)=>palettes.push(rgb),
        audioFrame:()=>'48000:'+btoa(String.fromCharCode(...Array.from({length:1024},
            (_,i)=>128+Math.round(amp*Math.sin(i*Math.PI*2*141/48000)))))};
    """)
    page.goto((root/'app/src/main/assets/index.html').as_uri())
    page.wait_for_selector('body.rendered21',timeout=4000)
    ev=page.evaluate
    colors=ev("""()=>{
        for(const theme of ['dark','light'])for(const season of ['spring','summer','autumn','winter']){
            Object.assign(opt,{theme,styleMode:'seasonal',season,intensity:0});
            Themes.apply();Themes.apply()
        }
        return palettes.slice(-8)
    }""")
    assert len(set(map(tuple,colors)))==8,colors
    ev("""mount({title:'Song',artist:'Test',key:'test',duration:267000,ms:50000,playing:true,
        count:8,index:0,ready:true,pointA:-1,pointB:-1});car=false;reactAudio=true;showPlayer()""")
    page.wait_for_timeout(500)
    results=ev("""()=>coverModes().map(([fx])=>{
        save('skin',fx);skin();clearPulse();amp=0;animateWave();
        const sleeve=$('#player .sleeve'),silent=+sleeve.style.scale;
        amp=100;animateWave();
        return [fx,silent,+sleeve.style.scale,liveAudio]
    })""")
    assert len(results)==16
    for fx,low,high,live in results:
        assert live and low==1 and high>low,(fx,low,high,live)
    ev("amp=0;coverMenu()")
    page.wait_for_selector('#fxPreview .sleeve',timeout=3000)
    page.wait_for_timeout(950)
    assert ev("liveAudio && +$('#fxPreview .sleeve').style.scale<1.002")
    ev("amp=100;animateWave()")
    assert ev("+$('#fxPreview .sleeve').style.scale>1.003")
    assert not errors,errors
    print('16 covers, live preview and 8 notification palettes passed')
