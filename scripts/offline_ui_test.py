import os
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['CHROME'],args=['--no-sandbox'])
 p=b.new_page(viewport={'width':390,'height':820},is_mobile=True,has_touch=True)
 errors=[]
 p.on('pageerror',lambda e: (errors.append(str(e)),print(e.stack[:420])))
 p.set_default_timeout(3400)
 p.add_init_script("""window.files=[];window.calls=[];window.rows=Array.from({length:45},(_,i)=>({key:'file:'+i,title:['بی علی بی خدایی','از خرابه دیگه بیزارم','بوی گندم','هوای گریه','باران','خیبر شکن','دریا'][i%7],artist:['محمد حسین حدادیان','حسین ستوده','داریوش','همایون شجریان','ناصر عبداللهی','محمود کریمی','سهراب پاکزاد'][i%7],folder:['Download/','Music/','مداحی/','Telegram/','Recordings/','Bluetooth/'][i%6],filename:'Track '+i+'.mp3',volume:'external_primary',added:i*100000,duration:245000,size:4000000}));
 window.Nava={network:()=>'online',shared:()=>'',jobs:()=>'[]',stats:()=>'{}',local:()=>JSON.stringify(files),permissionState:()=>'on',deviceFile:(...v)=>calls.push(v),music:(...v)=>calls.push(v),scanPhone:()=>phonePage(JSON.stringify([true,rows])),savePhone:keys=>{const set=new Set(JSON.parse(keys));files=rows.filter(d=>set.has(d.key));phoneSaved('ok')}}""")
 p.goto((Path(os.getenv('NAVA_ASSETS','app/src/main/assets')).resolve()/'index.html').as_uri())
 p.wait_for_selector('body.rendered21')
 ev=p.evaluate
 click=lambda a:p.locator('[data-a='+a+']').first.click()
 def shot(name):
  p.wait_for_timeout(500);p.screenshot(path='ui-'+name+'.png')
 click('phoneMusic')
 shot('songs')
 assert not p.locator('.localCheck').first.is_visible()
 p.locator('.localPlay').first.click(delay=1280)
 assert ev("selectPhone&&chosenPhone.size===1&&!calls.length")
 shot('selected')
 click('phoneNow')
 assert ev('!chosenPhone.size')
 click('phoneAll')
 assert ev('chosenPhone.size===45')
 ev('back()')
 assert ev('!selectPhone&&!chosenPhone.size')
 ev("phoneNavigate('folders')")
 shot('folders')
 assert ev('phoneGroups.length===6&&phoneCfg.columns===3')
 click('deviceOpen');shot('inside')
 click('phoneInfo');shot('details')
 p.locator('[data-a=fileOp][data-v^=rename]').click()
 shot('rename')
 click('later')
 assert not ev('calls.length')
 click('deviceSort');shot('sort');click('later')
 click('devicePrefs');shot('prefs')
 p.check('#treeLocal',force=True)
 click('localApply')
 assert ev("phoneCfg.tree&&phoneGroups.length===1")
 click('deviceOpen')
 assert ev('phoneGroups.length===6')
 ev("phoneNavigate('songs');smartEditor(-1)")
 shot('smart')
 click('later')
 ev("mount({...deviceFiltered[39],playing:true,local:true,ready:true,ms:1000,index:0});updateJump()")
 click('currentJump')
 p.wait_for_selector('.localLine.current16')
 assert ev("document.querySelector('#phoneRows').scrollTop>0")
 ev("mount({...now,playing:false})")
 assert p.locator('.localLine.paused16').count()==1
 ev("mount({...deviceFiltered[38],playing:true,local:true,ready:true,index:0,ms:0})")
 shot('current')
 for w,h in [(320,550),(412,874)]:
  p.set_viewport_size({'width':w,'height':h})
  for lang in ['fa','en']:
   ev("en='"+lang+"'==='en';document.documentElement.dir=en?'ltr':'rtl';phoneNavigate('folders');phoneCfg.columns=2;filterPhone()")
   assert ev("dialog.scrollWidth<=innerWidth+2")
 ev("en=false;document.documentElement.dir='rtl';dialog.close();settings()")
 click('themes')
 ev("document.querySelector('[data-value=ramadan]').click()")
 assert ev("opt.styleMode!=='ramadan'")
 shot('studio')
 ev("$('#themeApply').click()")
 for name in ['muharram','ramadan','classic','seasonal','cover','custom']:
  for light in ['light','dark']:
   ev("Object.assign(opt,{styleMode:'"+name+"',theme:'"+light+"'});Themes.apply()")
   if name in ['muharram','ramadan']:shot(name+light)
 assert not errors,errors
