"""Simulated Android bridge for queue management, widget intents and voice matching."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME') or None)
 p=b.new_page(viewport={'width':378,'height':801},is_mobile=True,has_touch=True)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.set_default_timeout(3400)
 p.add_init_script("""window.rows=Array.from({length:2723},(_,i)=>({id:String(i),key:'k'+i,state:['paused','waiting','done','failed','running'][i%5],
 title:['داریوش – یاور همیشه مؤمن','محسن چاوشی – رود سوخته','ایران','شب','ترانه'][i%5]+' '+i,size:3000000+i*1000,
 folder:i%2?'پاپ':'سنتی',speed:i%5===4?57000:0,bytes:1024000,quality:'320'}));
 window.events=[];window.requests=[];window.msg='';
 window.Nava={network:()=>'online',api:()=>34,shared:()=>msg,jobs:()=>JSON.stringify(rows),local:()=>JSON.stringify([{key:'file:3',title:'لالایی',artist:'داریوش'}]),
 manageQueue:(op,s)=>{const a=JSON.parse(s);events.push([op,a.ids.length,a.keep]);const ids=new Set(a.ids);
 if(op==='remove')rows=rows.filter(j=>!ids.has(j.id));else if(op==='front')rows.sort((a,b)=>ids.has(b.id)-ids.has(a.id));
 else for(const j of rows)if(ids.has(j.id))j.state=op==='pause'?'paused':'waiting';queueResult(a.ids.length+'')},
 widgetLists:(e,l)=>window.widgetList=l,pin:k=>window.pinKey=k,findSong:lang=>window.lang=lang,music:(k,s)=>window.payload=JSON.parse(s),
 request:(id,url,probe)=>{
   requests.push(url);
   let body='';
   if(probe)body='mp3|4200000';
   else if(url.includes('archive.org/advancedsearch.php'))body=JSON.stringify({response:{docs:[{identifier:'navachin-test-fixture'}]}});
   else if(url.endsWith('/metadata/navachin-test-fixture'))body=JSON.stringify({
     metadata:{creator:'خواننده',licenseurl:'https://creativecommons.org/publicdomain/zero/1.0/'},
     files:[{title:'مهتاب',name:'Track-fixture.mp3'}]});
   setTimeout(()=>answer(id,body,''),10)
 }}""")
 p.goto((Path(os.getenv('NAVA_ASSETS',Path(__file__).resolve().parents[1]/'app/src/main/assets')).resolve()/'index.html').as_uri())
 p.wait_for_selector('body.rendered21')
 ev=p.evaluate
 def shot(name):
  if os.getenv('PREVIEW'):
   p.wait_for_timeout(270)
   p.screenshot(path=name+'450.png')
 ev("go(3)")
 shot('summary')
 assert p.is_visible('#downloads654') and not ev('dialog.open')
 shot('manager')
 assert ev('managerRows.length===2723') and p.locator('.qItem').count()<40
 p.tap('[data-a=qStatus]')
 p.tap('#qFilters [data-v=waiting]')
 p.tap('[data-a=qSelect]')
 p.tap('.qPick')
 p.tap('.qOp.front')
 assert ev('events[0][0]')=='front'
 p.tap('[data-a=qStatus]')
 p.tap('#qFilters [data-v=paused]')
 p.tap('[data-a=qFind]')
 p.fill('#qSearch','پاپ')
 p.wait_for_timeout(200)
 p.tap('[data-a=qSelect]')
 p.tap('[data-a=qAll]')
 shot('selected')
 assert ev('managerPicked.size===272')
 p.tap('.qOp.remove')
 p.tap('[data-a=later]')
 assert ev('rows.length===2723')
 p.tap('.qOp.remove')
 p.tap('[data-a=allowAccess]')
 assert ev('rows.length===2451')
 p.fill('#qSearch','')
 p.wait_for_timeout(200)
 p.tap('[data-a=qStatus]')
 p.tap('#qFilters [data-v=all]')
 p.select_option('#qSort','name')
 for english in (True,False):
  ev("e=>{en=e;draw()}",english)
  for w,h in [(320,550),(640,320),(390,820)]:
   p.set_viewport_size({'width':w,'height':h})
   p.wait_for_timeout(60)
   assert ev("document.body.scrollWidth<=innerWidth+2&&$('#qRows').clientHeight>=85"),(w,h)
 ev("lists=[{name:'سفر',keys:['k2','file:3']}];publishWidgets()")
 p.tap('[data-a=qMore]')
 p.tap('#choicePane [data-a=wipe]')
 shot('confirm')
 p.tap('[data-a=allowAccess]')
 assert ev("!rows.length&&events.at(-1)[2].join()==='2'")
 ev("dialog.close();msg='#widget:play:سفر';receive()")
 # The first item was removed. Never play a different track silently.
 assert ev("!window.payload && dialog.open")
 ev("dialog.close();lists[0].keys=['file:3'];publishWidgets();receive()")
 assert ev("payload.songs[0].id==='file:3'")
 ev("msg='#widget:voice';receive()")
 assert p.is_visible('#accessDialog')
 p.tap('[data-a=allowAccess]')
 ev("voiceResult('لالایی')")
 assert ev("lang==='fa-IR'&&payload.songs[0].id==='file:3'&&!requests.length")
 ev("receive();voiceResult('مهتاب')")
 for _ in range(60):
  if ev('!!payload.songs[0].url'):break
  p.wait_for_timeout(70)
 assert ev("payload.songs[0].url==='https://archive.org/download/navachin-test-fixture/Track-fixture.mp3'"),(errors,ev("requests"),ev("payload"))
 ev("settings('widgets')")
 assert not p.locator('.preferences .widgetSample').count()
 p.tap('[data-a=pinWidget][data-v=deck]')
 # file:// has no Android image provider. The preview must fall back to
 # a message and still require explicit confirmation before pinning.
 p.wait_for_selector('#accessDialog[open] [data-a=allowAccess]')
 p.wait_for_selector('#accessDialog .widgetSample',state='detached')
 assert ev("""!window.pinKey && $('#accessDialog p').textContent.includes(
    L('پیش‌نمایش در دسترس نیست.', 'Preview unavailable.'))"""),errors
 p.tap('#accessDialog [data-a=allowAccess]')
 assert ev('pinKey')=='deck'
 assert not errors,errors
 print('Queue (2,723), filter, selection, cancellation, clearing, playlist, voice local/web and pinning passed')
 b.close()
