"""Synthetic bass, treble, silence, consent, live preview and power mode."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME') or None)
 p=b.new_page(viewport={'width':378,'height':790},has_touch=True,is_mobile=True)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.set_default_timeout(2800)
 p.add_init_script("""window.amp=0;window.Nava={network:()=>'online',api:()=>34,shared:()=>'',jobs:()=>'[]',stats:()=>'{}',local:()=>'[]',level:()=>amp,permissionState:()=>'on'}""")
 p.goto((Path(__file__).resolve().parents[1]/'app/src/main/assets/index.html').as_uri())
 ev=p.evaluate
 ev("tracks.set(\x27k75\x27,{key:\x27k75\x27,title:\x27test\x27,links:{auto:\x27https://example.org/song.mp3\x27}})")
 ev("""reactAudio=true;mount({title:'شب‌های روشن',artist:'داریوش',duration:272000,playing:true,key:'k75',local:false,index:0,count:4,ms:75000,ready:true,eqOk:true,bassOk:true,hz:[60,230,910,3600,14000],sound:{on:true,bands:[3,1,4,-3,5]},pointA:-1,pointB:-1,sleep:65000});car=false;showPlayer()""")
 p.wait_for_timeout(2300)
 ev("""()=>{
 window.tone=(freq,amp)=>'48000:'+btoa(String.fromCharCode(...Array.from({length:1024},(_,i)=>128+Math.round(amp*Math.sin(i*2*Math.PI*freq/48000)))));
 window.signal=tone(90,0);Nava.audioFrame=()=>signal;
 window.granted=false;Nava.permissionState=()=>granted?'on':'ask';Nava.managePermission=()=>{};
 reactAudio=false;coverMenu()
 }""")
 p.tap('#syncCover');p.tap('[data-a=allowAccess]')
 assert not ev('reactAudio')
 ev("granted=true;accessResult('mic')")
 p.tap('[data-v=spectrum][data-a=coverStyle]')
 p.wait_for_timeout(450)
 assert ev("liveAudio&&pane.open&&!accessDialog.open")
 ev('signal=tone(94,90)')
 p.wait_for_timeout(125)
 bass=ev("[pulseMeter.low,pulseMeter.kick,...pulseMeter.bands]")
 assert bass[1]>.2 and bass[2]>.5,bass
 if os.getenv('PREVIEW'):p.screenshot(path='fft492.png')
 ev('signal=tone(4500,90)')
 p.wait_for_timeout(740)
 high=ev("[pulseMeter.low,pulseMeter.kick,...pulseMeter.bands]")
 assert high[0]<bass[0] and high[2]<.1 and max(high[17:])>.5,(high,bass)
 p.tap('[data-fxp=eco]')
 assert ev("get('fxPrefs').eco")
 ev("signal=tone(0,0)")
 p.wait_for_timeout(900)
 assert ev('pulseMeter.power<.01')
 p.tap('[data-v=notes][data-a=coverStyle]')
 ev('signal=tone(93,100)')
 p.wait_for_timeout(260)
 assert ev("!!$('#fxPreview [data-fx=notes] .fine630')&&$('#fxPreview .sleeve').energy630>0"),errors
 ev("hidePane();mount({...now,playing:false})")
 assert not ev("pane.open||liveAudio")
 assert not errors,errors
 print('FFT, bass, treble, silence, notes, preview, permission, power saver and pause passed')
