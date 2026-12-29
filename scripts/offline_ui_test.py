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
 art="Array.from(document.querySelectorAll('.genre13'),x=>[getComputedStyle(x).backgroundImage,getComputedStyle(x.querySelector('span'),'::before').backgroundImage])"
 ev('go(0)')
 original=ev(art)
 assert len(original)==6
 for palette in ['muharram','ramadan','classic']:
  ev("opt.styleMode='"+palette+"';Themes.apply()")
  assert ev(art)==original
  if palette=='muharram':shot('home')
 ev('listMenu()')
 shot('lists')
 ev('dialog.close()')
 click('phoneMusic')
 # This fixture includes seven recordings. Exercise the default, then opt in
 # for the existing selection, tree and jump checks on all 45 tracks.
 assert ev("deviceFiltered.length===38&&!phoneCfg.records&&!phoneCfg.voice")
 click('devicePrefs')
 p.check('#recLocal')
 click('localApply')
 assert ev("phonePrefs().records&&deviceFiltered.length===45")
 assert ev("document.querySelector('.glassPhone header .brandTap svg use').getAttribute('stroke')==='url(#headerBrand)'")
 same_brand="""['',' svg'].every(s=>{
 const rect=q=>document.querySelector(q+s).getBoundingClientRect();
 const a=rect('#brandTap'),b=rect('.glassPhone header .brandTap');
 return ['left','top','width','height'].every(k=>Math.abs(a[k]-b[k])<.5)
 })"""
 assert ev(same_brand)
 p.locator('.glassPhone header .brandTap').click()
 assert ev("document.querySelector('.glassPhone header .mark603').getAnimations().some(a=>a.effect.getTiming().duration===520)")
 shot('songs')
 assert not p.locator('.localCheck').first.is_visible()
 p.locator('.localPlay').first.click(delay=1280)
 assert ev("selectPhone&&chosenPhone.size===1&&!calls.length")
 shot('selected')
 assert ev("getComputedStyle(document.querySelector('.localCheck.picked .deviceTick svg')).opacity==='1'")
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
 ev("phoneNavigate('songs')")
 ev("mount({...deviceFiltered[39],playing:true,local:true,ready:true,ms:1000,index:0});updateJump()")
 click('currentJump')
 p.wait_for_selector('.localLine.current16')
 assert ev("getComputedStyle(document.querySelector('.localLine.current16')).borderLeftWidth==='0px'")
 assert ev("getComputedStyle(document.querySelector('.endRow .localLine')).borderBottomWidth==='0px'")
 assert ev("document.querySelector('#phoneRows').scrollTop>0")
 ev("mount({...now,playing:false})")
 assert p.locator('.localLine.paused16').count()==1
 ev("mount({...deviceFiltered[38],playing:true,local:true,ready:true,index:0,ms:0})")
 shot('current')
 ev("phoneNavigate('songs');window.chosenKey=deviceFiltered[1].key;window.Nava.longPoint=()=>JSON.stringify([45000,900000]);car=false;opt.keepLong2=true;opt.minLong2=10;opt.autoLong2='ask';phonePlay(1,false)")
 assert p.is_visible('#resume2')
 shot('resume')
 click('later')
 ev("phoneMode='duplicate';filterPhone()")
 shot('duplicates')
 ev("phoneMode='all';phoneNavigate('folders');phoneCfg.tree=false;rows[1].volume='external_card';startPhone()")
 ev("phoneCfg.tree=false;phoneNavigate('folders')")
 assert ev("phoneGroups.filter(x=>x.ambiguous).length===2")
 ev("phoneNavigate('songs')")
 p.mouse.move(110,315)
 p.mouse.down()
 p.mouse.move(115,375)
 p.wait_for_timeout(1250)
 p.mouse.move(0,0)
 p.mouse.up()
 assert not ev("selectPhone")

 for w,h in [(320,550),(412,874)]:
  p.set_viewport_size({'width':w,'height':h})
  for lang in ['fa','en']:
   ev("en='"+lang+"'==='en';document.documentElement.dir=en?'ltr':'rtl';phoneNavigate('folders');phoneCfg.columns=2;filterPhone()")
   assert ev(same_brand), (w,h,lang)
   assert ev("dialog.scrollWidth<=innerWidth+2"), (w,lang,ev("""[innerWidth,dialog.scrollWidth,
    ...[...dialog.children].map(c=>[c.id||c.className,c.scrollWidth,c.clientWidth])]"""))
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
 ev("""()=>{
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  function lum(v){const node=document.createElement('span');node.style.color='var(--'+v+')';document.body.appendChild(node);ctx.fillStyle=getComputedStyle(node).color;node.remove();ctx.fillRect(0,0,1,1);const c=[...ctx.getImageData(0,0,1,1).data].slice(0,3).map(n=>n/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return c[0]*.2126+c[1]*.7152+c[2]*.0722+.05}
  for(const styleMode of ['classic','seasonal','cover','custom','ramadan','muharram']){
   for(const v of (styleMode==='seasonal'?['spring','summer','autumn','winter','auto']:styleMode==='custom'?[260,217,196,342,24,284]:[260])){
    Object.assign(opt,{styleMode,theme:'light',hue:typeof v==='number'?v:260,season:typeof v==='string'?v:'auto'});Themes.apply();
    for(const ink of ['ink','muted','purple','cyan'])for(const bg of ['card','bg']){
     const ratio=lum(bg)/lum(ink);if(ratio<4.5)throw new Error([styleMode,v,ink,bg,ratio].join('/'))
    }
   }
  }
 }""")
 assert not errors,errors
 ev("settings();document.querySelector('[data-a=themes]').click()")
 ev("save('skin','muharramKarbala')")
 for tab in ['wallTab','artTab']:
  ev("$('#"+tab+"').click()")
  if tab=='artTab':
   assert ev("coverModes().length===16&&document.querySelector('#fxPreview .artBox').dataset.fx==='plain'")
   shot('cover')
  ev("$('#themeBody').scrollTop=9999")
  shot(tab)
 ev("hidePane();dialog.close();now={title:'بی علی بی خدایی',artist:'محمد حسین حدادیان',duration:268000,position:66000,ready:true,playing:false,key:'file:0'}")
 for mode,skin,wall in [('ramadan','plain',7),('muharram','plain',6)]:
  ev("save('skin','"+skin+"');save('wall4','"+str(wall)+"');opt.styleMode='"+mode+"'")
  for light in ['dark','light']:
   ev("opt.theme='"+light+"';Themes.apply();showPlayer()")
   shot('player-'+mode+light)
 assert not errors,errors
