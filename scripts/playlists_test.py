import os
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'))
 p=b.new_page(viewport={'width':345,'height':732},is_mobile=True,has_touch=True)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.set_default_timeout(2000)
 p.add_init_script("""window.Nava={network:()=>'online',shared:()=>'',api:()=>34,
 jobs:()=>JSON.stringify([{key:'k1',id:'17',state:'done',title:'Song 1'}]),
 music:(op,arg)=>window.payload=JSON.parse(arg),screenDuringPlayback:v=>window.kept=v}""")
 p.goto((Path(__file__).resolve().parents[1]/'app/src/main/assets/index.html').as_uri())
 p.wait_for_selector('body.rendered21',timeout=6500)
 ev=p.evaluate
 click=lambda a:p.locator('[data-a='+a+']').first.click()
 ev("""()=>{for(let i=0;i<4;i++)tracks.set('k'+i,{key:'k'+i,title:'Song '+i,artist:'Artist',date:i,cat:1,links:{128:'https://example.org/'+i+'.mp3'},sizes:{128:1234}});
 libraryDirty=true;go(4)}""")
 p.click('.track[data-v=k3]',delay=1120)
 p.click('[data-a=toggle][data-v=k1]')
 click('addGroup')
 p.fill('#listName','سفر')
 click('createList')
 assert ev('lists[0].keys.join()')=='k3,k1'
 p.reload()
 p.wait_for_selector('body.rendered21',timeout=6500)
 ev('go(4)')
 click('lists')
 click('chooseList')
 assert 'دانلود شده' in p.inner_text('dialog') and 'دانلود نشده' in p.inner_text('dialog')
 click('playList')
 assert ev("payload.songs[0].url.endsWith('3.mp3')&&payload.songs[1].id==='17'")
 ev("opt.keepScreen=true;mount({...now,playing:true,ready:true,count:2,index:0,duration:150000,ms:60000})")
 assert ev('kept')
 for carmode in [False,True]:
  ev('car='+str(carmode).lower()+';showPlayer()')
  assert ev("Array.from(document.querySelectorAll('.readout,.playOrder')).every(x=>getComputedStyle(x).fontFamily.startsWith('IRANSansX'))")
  assert ev("document.querySelector('.screen').scrollHeight<=innerHeight+2")
 ev("mount({...now,playing:false})")
 assert not ev('kept')
 ev('openList(0)')
 p.click('.playlistPanel [data-a=rowMenu]')
 click('dropSong')
 assert ev("lists[0].keys.join()")=='k1'
 click('askDelete')
 click('deleteList')
 assert ev('!lists.length&&jobs.length===1')
 ev("dialog.close();go(4)")
 click('playGroup')
 assert ev("payload.songs.map(s=>s.key).join()")=='k3,k2,k1,k0'
 assert not errors,errors
 print('Playlists, download preference, order, display toggle and timers passed')
