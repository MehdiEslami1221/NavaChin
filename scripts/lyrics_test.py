"""Exercise lyrics lookup, wrong-version rejection, offline sync, and races."""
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
    ev("""()=>{
        window.seeks=[];window.urls=[];
        Nava.music=(op,val)=>seeks.push([op,val]);
        window.songFixture={title:'Silk Sky',artist:'Test Band',key:'test-1',album:'Hills',duration:180000,ms:35000,playing:false,count:8,index:0,ready:true,pointA:-1,pointB:-1};
        window.timedFixture=Array.from({length:6},(_,i)=>'[0'+(i>>1)+':'+(i%2?'30':'00')+'.00]The morning sky '+i+' opens above the little river and fields').join('\\n');
        window.candidateFixture={trackName:'Silk Sky',artistName:'Test Band',albumName:'Hills',duration:180,syncedLyrics:timedFixture,plainLyrics:timedFixture.replace(/\\[.*?\\]/g,'')};
        Nava.request=(id,url)=>{urls.push(url);setTimeout(()=>answer(id,JSON.stringify([candidateFixture]),''),80)};
        mount({...songFixture});car=false;showPlayer()
    }""")
    page.wait_for_timeout(450)
    assert ev("document.querySelector('header strong').textContent.trim()==='' && !!document.querySelector('header strong svg')")
    page.click('#player .lyrics8')
    assert ev("!!$('#lyArtist') && urls.length===0"),errors
    page.click('[data-v="go:"]')
    page.wait_for_selector('#lyLines.hasLines')
    assert ev("urls[0].includes('lrclib.net') && syncIndex===1 && lyricState.saved"),errors
    page.click('[data-v="late:"]')
    page.click('#lyLines [data-v="2"]')
    assert ev("seeks.some(x=>x[0]==='seek'&&x[1]==='60250')")
    ev("closeAccess();Nava.network=()=>'offline';openLines()")
    assert ev("lyricState.shift===250 && syncRows.length===6")
    page.click('[data-v="edit:"]')
    page.fill('#lyEdit','The river carries silver light\nThe mountains glow in early dawn\nQuiet birds fly across the valley\nWater falls along the rocks')
    page.click('[data-v="save:"]')
    assert ev("!syncRows.length && $('#lyLines').textContent.startsWith('The river')")
    ev("closeAccess();openLines()")
    assert ev("$('#lyLines').textContent.startsWith('The river')")
    ev("lyricAction('reset:');lyricAction('forget:')")
    assert ev("!!$('#lyArtist') && !lyricState.saved")
    ev("""()=>{Nava.network=()=>'online';Nava.request=(id,url)=>window.pendingFixture=id;lyricAction('go:');
      mount({...songFixture,key:'test-2',title:'Second'});syncClocks();
      answer(pendingFixture,JSON.stringify([candidateFixture]),'')}""")
    page.wait_for_timeout(200)
    assert ev("!lyricState?.raw && !syncRows.length"),errors
    ev("""()=>{closeAccess();Nava.timedText=()=>timedFixture;mount({...songFixture,key:'test-3',tags:{hasLyrics:true,timedId:'x'}});openLines()}""")
    assert ev("syncRows.length===6 && !lyricState.saved"),errors
    assert ev("""()=>{
      const q=lyricIdentity(),x=candidateFixture;
      for(const patch of [{artistName:'Other'},{duration:202},{trackName:'Silk Sky (Remix)'},{instrumental:true},
        {albumName:'Hills Live'},{duration:185},{albumName:''},{syncedLyrics:'[00:02]bad',plainLyrics:''}]){
         if(rankLyrics(q,[{...x,...patch}]).some(c=>c.auto))return false
      }
      const wrong={...x,syncedLyrics:x.syncedLyrics.replaceAll('morning sky','another road').replaceAll('opens above the little river and fields','under the city lights tonight')};
      return !rankLyrics(q,[x,wrong]).some(c=>c.auto)
    }""")
    assert not errors,errors
    print('Lyrics matching, sync, offset, cache, editing, stale replies and embedded fallback passed')
