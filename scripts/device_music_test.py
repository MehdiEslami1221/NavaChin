"""Simulate Android media pages, explicit grants, exit choices and tag rendering."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME') or None)
 p=b.new_page(viewport={'width':370,'height':795},is_mobile=True,has_touch=True)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.set_default_timeout(2600)
 p.add_init_script("""window.allow=false;window.exitCalls=[];window.files=[];
 window.dataRows=Array.from({length:10000},(_,i)=>({key:'file:'+i,title:'آهنگ '+i,artist:i<3?'محسن چاوشی':'داریوش',album:'آلبوم',duration:214000}));
 window.Nava={network:()=>'online',shared:()=>'',jobs:()=>'[]',local:()=>JSON.stringify(files),
 permissionState:()=>allow?'on':'ask',managePermission:k=>{allow=true;accessResult(k)},
 scanPhone:()=>{for(let i=0;i<10000;i+=200)phonePage(JSON.stringify([i===9800,dataRows.slice(i,i+200)]))},
 savePhone:keys=>{const set=new Set(JSON.parse(keys));files=dataRows.filter(d=>set.has(d.key));phoneSaved('ok')},
 exit:all=>exitCalls.push(all)}""")
 p.goto((Path(os.getenv('NAVA_ASSETS','app/src/main/assets')).resolve()/'index.html').as_uri())
 p.wait_for_selector('body.rendered21')
 ev=p.evaluate
 click=lambda a:p.locator('[data-a='+a+']').first.click()
 def shot(name):
  if os.getenv('PREVIEW'):
   p.wait_for_timeout(300)
   p.screenshot(path=name+'440.png')
 ev("go(4)")
 click('lists')
 assert not p.locator('dialog [data-a=phoneMusic],dialog [data-a=smartEntry]').count()
 ev('dialog.close();go(0)')
 click('phoneMusic')
 assert p.is_visible('#accessDialog') and not ev('allow')
 click('allowAccess')
 assert ev('deviceFiltered.length')==10000
 assert ev("!dialog.matches(':modal') && !!$('.phoneNav .active[data-a=openDeviceTab]')")
 click('startSelect');click('phoneAll')
 assert ev('chosenPhone.size')==10000
 shot('songs')
 click('exitSelect')
 p.fill('#phoneSearch','چاوشی')
 click('startSelect');click('phoneAll');click('phoneOne')
 assert ev('chosenPhone.size')==2
 click('phoneSave');p.fill('#listName','سفر');click('createList')
 assert ev('lists[0].keys.length')==2
 p.click('dialog [data-a=phoneMusic]')
 assert ev("dialog.matches(':modal') && !$('.phoneNav') && phoneTarget===0")
 click('startSelect');click('phoneAll');click('phoneSave')
 assert ev('lists[0].keys.length===10000&&files.length===10000')
 ev("mount({key:'file:3',playing:true,local:true,ready:true,title:'یاور همیشه مؤمن',artist:'داریوش',album:'منتخب',duration:287000,ms:100000,count:7,index:0,tags:{composer:'نام آهنگساز',year:'2001',sampleRate:'44100',bitrate:320000,size:11500000,mime:'audio/mpeg'}});car=false;showPlayer()")
 shot('player')
 click('infoTrack')
 assert 'داریوش' in p.inner_text('.trackFacts') and '۳۲۰' in p.inner_text('.trackFacts')
 shot('facts')
 ev('back()')
 p.wait_for_selector('#choicePane[open]',state='detached')
 for mode in [True,False]:
  ev('car='+str(mode).lower()+';showPlayer()')
  for width,height in [(320,550),(360,640),(378,790),(412,840),(640,320),(800,360),(844,390),(568,280),(480,480),(720,500)]:
   p.set_viewport_size({'width':width,'height':height})
   p.wait_for_timeout(40)
   assert ev("dialog.scrollHeight<=innerHeight+2&&dialog.scrollWidth<=innerWidth+2"),(mode,width,height)
 p.set_viewport_size({'width':370,'height':795})
 ev('dialog.close();go(0);back()')
 assert p.is_visible('[data-a=quit]')
 click('close')
 for val in ['background','quit']:
  ev("settings('look')");p.select_option('#exitMode',val)
  shot('prefs')
  ev('back();back()')
  ev('back()')
 assert ev('exitCalls')==[False,True]
 p.reload();p.wait_for_selector('body.rendered21');assert ev('opt.exitMode')=='quit'
 assert not errors,errors
 print('Device music, all / filtered / partial selection, merging, metadata, exit and player sizes passed')
 b.close()
