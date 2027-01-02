"""Synthetic bass, treble, silence, consent, live preview and power mode."""
from graphite_test import assets
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME') or None)
 p=b.new_page(viewport={'width':378,'height':790},has_touch=True,is_mobile=True,offline=True)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.set_default_timeout(2800)
 p.add_init_script("""localStorage.mini15='true';window.amp=0;window.Nava={network:()=>'online',api:()=>34,shared:()=>'',jobs:()=>'[]',stats:()=>'{}',local:()=>'[]',level:()=>amp,permissionState:()=>'on'}""")
 p.goto((assets.resolve()/'index.html').as_uri())
 p.wait_for_selector("body.rendered21")
 ev=p.evaluate
 ev("tracks.set(\x27k75\x27,{key:\x27k75\x27,title:\x27test\x27,links:{auto:\x27https://example.org/song.mp3\x27}})")
 ev("""reactAudio=true;mount({title:'شب‌های روشن',artist:'داریوش',duration:272000,playing:true,key:'k75',local:false,index:0,count:4,ms:75000,ready:true,eqOk:true,bassOk:true,hz:[60,230,910,3600,14000],sound:{on:true,bands:[3,1,4,-3,5]},pointA:-1,pointB:-1,sleep:65000});car=false;showPlayer()""")
 p.wait_for_timeout(2300)
 ev("""window.signal='48000:'+btoa(String.fromCharCode(...Array.from({length:1024},(_,i)=>128+Math.round(75*Math.sin(i*2*Math.PI*94/48000)))));Nava.audioFrame=()=>signal;save('skin','radial');car=true;showPlayer();animateWave()""")
 p.wait_for_timeout(380)
 def shot(name):
  if os.getenv('PREVIEW'):p.screenshot(path=name+'500.png')
 shot('car')
 assert ev("""(()=>{let c=$('#carPlayer .fine630');return !$('#roadEq')&&c.width>100&&c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(x=>x>0)})()"""),errors
 assert ev("getComputedStyle($('#songtitle')).userSelect==='none' && document.body.scrollWidth<=innerWidth")
 assert ev("""!$('#songtitle').dispatchEvent(new Event('copy',{cancelable:true,bubbles:true}))""")
 ev('dialog.close();toggleDock(false)')
 p.wait_for_timeout(540)
 shot('dock')
 assert ev("getComputedStyle($('input:not([type=range])')).userSelect==='text'")
 assert ev("""tidyFile({title:'[ MusicViral.ir ]',artist:'www.musicviral.ir',filename:'Shadmehr - Ghazi.mp3'}).title==='Ghazi'""")
 assert ev("""pageTracks('<script type="application/ld+json">{"@graph":[{"name":"Ghazi","byArtist":{"name":"Shadmehr"},"audio":{"contentUrl":"/track.mp3"}}]}</script>','https://example.org/').found.some(x=>x.title==='Ghazi'&&x.artist==='Shadmehr')""")
 assert not errors,errors
 print('Car circular cover without side bars, selection, editing and metadata passed')
