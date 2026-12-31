'use strict';
// Local wall clock only. The Persian calendar selects the season independently.
function seasonalLight(kind,choice,hour=new Date().getHours()){
 if(kind==='spring'&&['blossom','meadow','sunset'].includes(choice))return choice;
 if(kind==='autumn'&&['golden','rainy','night'].includes(choice))return choice;
 if(kind!=='summer'&&kind!=='spring'&&kind!=='autumn')return '';
 if(kind==='summer'&&['sunny','sunset','night'].includes(choice))return choice;
 return hour<5||hour>=20?'night':hour<10?'morning':hour<16?'sunny':hour<18?'late':'sunset'
}
function sceneLight(kind,o){return seasonalLight(kind,kind==='spring'?o.springScene:kind==='autumn'?o.autumnScene:o.summerScene)}
const Themes=(()=>{
 const root=document.documentElement;
 const light=matchMedia('(prefers-color-scheme:light)');
 const ritual=m=>m==='muharram'||m==='ramadan';
 const names={carbon:['گرافیت','Graphite'],muharram:['محرم','Muharram'],ramadan:['رمضان','Ramadan'],
  classic:['کلاسیک','Classic'],seasonal:['فصلی','Seasonal'],cover:['رنگ کاور','Art colour'],custom:['رنگ‌ها','Colours'],
  dark:['تیره','Dark'],light:['روشن','Light'],system:['مثل گوشی','System'],
  spring:['بهار','Spring'],summer:['تابستان','Summer'],autumn:['پاییز','Autumn'],winter:['زمستان','Winter'],
  blossom:['باغ شکوفه‌ها','Blossom garden'],meadow:['دشت گل‌ها','Flower meadow'],springDusk:['غروب بهاری','Spring sunset'],
  golden:['پاییز طلایی','Golden autumn'],rainy:['پاییز بارانی','Rainy autumn'],fallNight:['شب پاییزی','Autumn night'],
  clock:['ساعت گوشی','Device clock'],sunny:['ساحل آفتابی','Sunny beach'],
  sunset:['غروب تابستانی','Sunset'],night:['شب ساحلی','Beach at night'],
  auto:['خودکار با تقویم شمسی','Auto · Persian calendar']
 };
 const modes=['carbon','classic','seasonal','cover','custom','muharram','ramadan'],seasons=['spring','summer','autumn','winter'];
 const hues={spring:202,summer:33,autumn:28,winter:205};
 const title=id=>L(...(names[id]||names.dark));
 const clean=o=>({
  ...window.Ramadan?.clean(o),
  styleMode:modes.includes(o.styleMode)?o.styleMode:(o.styleMode==null?'carbon':'classic'),
  springScene:['blossom','meadow','sunset'].includes(o.springScene)?o.springScene:'clock',
  autumnScene:['golden','rainy','night'].includes(o.autumnScene)?o.autumnScene:'clock',
  summerScene:['sunny','sunset','night'].includes(o.summerScene)?o.summerScene:'clock',
  season:seasons.includes(o.season)?o.season:'auto',
  hue:Number.isInteger(o.hue)&&o.hue>=0&&o.hue<=359?o.hue:260,
  intensity:[0,1,2].includes(o.intensity)?o.intensity:1
 });
 function current(date=new Date()){
  try{
   const month=+new Intl.DateTimeFormat('en-US-u-ca-persian',{month:'numeric'}).format(date);
   return seasons[Math.floor((month-1)/3)]||'spring'
  }catch{return seasons[Math.floor(((date.getMonth()+10)%12)/3)]}
 }
 const season=o=>o.season==='auto'?current():o.season;
 function label(o){
  const cfg=clean(o);
  return title(cfg.styleMode)+' · '+(cfg.styleMode==='seasonal'?
   (cfg.season==='auto'?L('خودکار، ','Auto, '):'')+title(season(cfg)):title(o.theme||'dark'))
 }
 // Weight saturated colours by coverage so a single bright pixel cannot dominate.
 function dominant(data){
  const bins=Array(24).fill(0);
  for(let i=0;i<data.length;i+=4){
   const r=data[i],g=data[i+1],b=data[i+2],hi=Math.max(r,g,b),d=hi-Math.min(r,g,b);
   if(d<26||data[i+3]<120)continue;
   const h=hi===r?(g-b)/d:hi===g?2+(b-r)/d:4+(r-g)/d;
   bins[Math.round((6+h)*4)%24]+=d
  }
  return Math.max(...bins)>0?bins.indexOf(Math.max(...bins))*15:null
 }
 let token='',coverHue=null,artReady=false;
 function sample(){
  const key=/^[a-f0-9-]{36}$/.test(now.cover||'')?now.cover:'';
  if(key===token)return;
  token=key;coverHue=null;artReady=false;
  preview();
  if(!key)return;
  const image=new Image();
  image.onload=()=>{
   if(token!==key)return;
   artReady=true;
   try{
    const c=document.createElement('canvas');c.width=c.height=24;
    const ctx=c.getContext('2d');ctx.drawImage(image,0,0,24,24);
    coverHue=dominant(ctx.getImageData(0,0,24,24).data)
   }catch{coverHue=null}
   apply();preview()
  };
  image.src='cover/'+key
 }
 const hue=o=>o.styleMode==='carbon'?209:o.styleMode==='muharram'?352:o.styleMode==='ramadan'?164:o.styleMode==='seasonal'?hues[season(o)]:o.styleMode==='cover'?(coverHue??260):o.hue;
 const bright=o=>o.theme==='system'?light.matches:o.theme==='light';
 let lastNotice='',lastScheme='';
 function syncNotice(){
  if(!window.Nava?.playerPalette)return;
  const scheme=[root.dataset.palette,root.dataset.rmScene,root.dataset.rmSky,root.dataset.daylight,root.dataset.theme,root.style.getPropertyValue('--tone'),nova.contrast].join('/');
  if(scheme===lastScheme)return;
  // Resolve the actual CSS tokens after season, contrast and cover overrides.
  const probe=document.createElement('span');
  probe.hidden=true;root.appendChild(probe);
  const rgb=['--card','--ink','--purple'].map(token=>{
   probe.style.color='var('+token+')';
   const parts=getComputedStyle(probe).color.match(/\d+/g);
   return (+parts[0]<<16)|(+parts[1]<<8)|+parts[2]
  });
  probe.remove();
  const key=rgb.join('/');
  if(lastNotice!==key){Nava.playerPalette(...rgb);lastNotice=key}
  lastScheme=scheme
 }
 function apply(){
  setWall();
  const cfg=clean(opt);
  if(cfg.styleMode==='cover'||draft?.styleMode==='cover')sample();
  root.dataset.theme=bright(opt)?'light':'dark';
  if(cfg.styleMode==='classic'||nova.contrast){
   delete root.dataset.palette;root.style.removeProperty('--tone')
  }else{
   root.dataset.palette=cfg.styleMode==='seasonal'?season(cfg):cfg.styleMode;
   root.style.setProperty('--tone',hue(cfg))
  }
  root.dataset.daylight=sceneLight(root.dataset.palette,cfg);
  window.Ramadan?.apply(opt);
  window.syncWindowColors?.();syncNotice();weather()
 }
 light.addEventListener?.('change',()=>{if(typeof opt!=='undefined'){apply();preview()}});
 let draft=null,stopDemo=null;
 function preview(){
  const box=document.getElementById('paletteDemo');
  if(!box||!draft)return;
  box.style.setProperty('--demo',draft.styleMode==='classic'?251:hue(draft));
  box.classList.toggle('day',bright(draft));
  const disc=box.querySelector('span');
  const useArt=draft.styleMode==='cover'&&artReady&&token;
  disc.style.backgroundImage=useArt?'url("cover/'+token+'")':'';
  disc.classList.toggle('hasArt',!!useArt);
  box.dataset.mode=draft.styleMode;
  box.dataset.occasion=ritual(draft.styleMode)?draft.styleMode:'';
  disc.innerHTML=icon(ritual(draft.styleMode)?draft.styleMode:'note');
  box.classList.toggle('softMotion',!!draft.intensity&&!nova.calm&&!nova.contrast&&!reduced.matches&&!motionEco&&!car&&!document.hidden);
  box.dataset.season=draft.styleMode==='seasonal'?season(draft):'';
  box.dataset.daylight=sceneLight(box.dataset.season,draft);
  stopDemo?.();stopDemo=null;
  if(box.dataset.season&&draft.intensity&&!nova.calm&&!nova.contrast&&!reduced.matches)
   stopDemo=animateSeason(box.dataset.season,draft.intensity===2,box,bright(draft),box.dataset.daylight);
  box.querySelector('b').textContent=label(draft);
  box.querySelector('small').textContent=draft.styleMode==='cover'&&coverHue===null?
   L('بدون کاور رنگی، بنفش استفاده می‌شه.','Violet fallback without colourful artwork.'):
   L('پیش‌نمایش رنگ‌های برنامه','App colour preview');
  window.Ramadan?.preview(box,draft)
 }
 function choices(key,ids){
  return ids.map(id=>'<button type="button" data-field="'+key+'" data-value="'+id+'" aria-pressed="'+(draft[key]===id)+'">'+
   (key==='styleMode'?'<i aria-hidden="true"></i>':id in hues?'<i style="--swatch:'+hues[id]+'"></i>':'')+
   title(key==='springScene'&&id==='sunset'?'springDusk':key==='autumnScene'&&id==='night'?'fallNight':id)+(id==='carbon'?'<small>'+L('پیش‌فرض','Default')+'</small>':'')+'</button>').join('')
 }
 function seasonDetails(){
  const k=season(draft);
  if(k==='spring')return '<h3>'+L('حال‌وهوای بهار','Spring mood')+'</h3><div class="toneRow shoreChoices">'+
   choices('springScene',['clock','blossom','meadow','sunset'])+'</div>';
  if(k==='autumn')return '<h3>'+L('حال‌وهوای پاییز','Autumn mood')+'</h3><div class="toneRow shoreChoices">'+
   choices('autumnScene',['clock','golden','rainy','night'])+'</div>';
  if(k==='summer')return '<h3>'+L('نور ساحل','Beach lighting')+'</h3><div class="toneRow shoreChoices">'+
   choices('summerScene',['clock','sunny','sunset','night'])+'</div>';
  return ''
 }
 function seasonHint(){
  const k=season(draft);
  if(k==='summer')return L('نور خودکار با ساعت گوشی تغییر می‌کند. در پلیر برای موج، صفحه را لمس کنید.','Automatic light follows your clock. Tap the player for ripples.');
  if(k==='spring')return L('با تکان گوشی گلبرگ‌ها را پراکنده کنید. اگر پروانه روی کاور نشست، با لمس کاور پرواز می‌کند.','Shake to scatter petals. Tap the cover when a butterfly lands to send it flying.');
  if(k==='autumn')return L('با تکان گوشی برگ‌ها را پراکنده کنید. در هوای بارانی روی فضای خالی پلیر بکشید تا بخار کنار برود.','Shake to scatter leaves. In rain, trace the mist on empty player space.');
  return L('با تکان گوشی برف روی دکمه‌ها می‌ریزد.','Shake to clear snow.')
 }
 function themeOptions(){
  const mode=draft.styleMode;
  let extra='';
  if(mode==='seasonal'||ritual(mode)){
   extra=(mode==='ramadan'?Ramadan.options(draft):ritual(mode)?'':'<div class="seasonChoices">'+choices('season',['auto',...seasons])+'</div><div id="shoreSettings">'+seasonDetails()+'</div>')+
    '<h3>'+(mode==='ramadan'?L('جلوه‌های خانه و پلیر','Home and player effects'):L('جلوه‌های پلیر عادی','Normal player effects'))+'</h3><div class="toneRow">'+
    [L('خاموش','Off'),L('ملایم','Gentle'),L('زیاد','Strong')].map((t,i)=>'<button data-field="intensity" data-value="'+i+'" aria-pressed="'+(draft.intensity===i)+'">'+t+'</button>').join('')+
    '</div><p>'+(ritual(mode)?L('جلوه‌های آرام خانه و پلیر عادی','Gentle effects on Home and in the normal player'):'<span id="seasonHint">'+seasonHint()+'</span>')+'</p>'
  }else if(mode==='custom'){
   const tones=[[260,'زنبقی','Iris'],[217,'آبی','Blue'],[196,'دریایی','Ocean'],[342,'رز','Rose'],[24,'سفالی','Clay'],[284,'یاسی','Lilac']];
   extra='<div class="toneRow swatches">'+tones.map(([h,fa,en])=>'<button data-field="hue" data-value="'+h+'" aria-pressed="'+(draft.hue===h)+'"><i style="--h:'+h+'"></i>'+L(fa,en)+'</button>').join('')+'</div>';
  }else extra='<p>'+(mode==='cover'?L('رنگ برنامه از تصویر آهنگ در حال پخش روی همین گوشی انتخاب می‌شه.','Colours follow the current artwork, processed on this device.'):mode==='carbon'?L('خاکستری زغالی با جزئیات آبی یخی','Charcoal surfaces with ice-blue accents'):L('رنگ‌های اصلی نواچین','Original NavaChin colours'))+'</p>';
  return extra
 }
 function render(){
  const content=$('#themeBody');
  content.innerHTML='<div class="toneRow modes" role="group" aria-label="'+L('نوع تم','Theme type')+'">'+choices('styleMode',modes)+'</div>'+
   '<div id="paletteDemo"><span>'+icon('note')+'</span><div><b></b><small></small></div>'+icon('play')+'</div>'+
   '<div id="themeOptions">'+themeOptions()+'</div><h3>'+L('حالت نمایش','Appearance')+'</h3><div class="toneRow">'+choices('theme',['system','dark','light'])+'</div>'+
   (nova.contrast?'<p>'+L('کنتراست بالا فعاله و به رنگ‌های تم اولویت داره.','High contrast overrides theme colours.')+'</p>':'');
  if(draft.styleMode==='cover')sample();
  preview()
 }
 // Keep the grid, scroll position and keyboard focus stable while the preview changes.
 function selectTheme(button){
  const {field,value}=button.dataset;
  if(button.getAttribute('aria-pressed')==='true')return;
  const previous=button.parentElement.querySelector('[aria-pressed=true]');
  const from=tabOrigin(previous),box=$('#paletteDemo'),extra=$('#themeOptions');
  const animate=canSlide()&&!nova.contrast;
  const background=animate?getComputedStyle(box).background:'';
  const height=extra.getBoundingClientRect().height;
  draft[field]=field==='intensity'||field==='hue'?+value:value;
  if(value==='custom'&&![260,217,196,342,24,284].includes(draft.hue))draft.hue=260;
  previous?.setAttribute('aria-pressed','false');
  button.setAttribute('aria-pressed','true');
  if(field==='season'){
   $('#shoreSettings').innerHTML=seasonDetails();
   $('#seasonHint').textContent=seasonHint()
  }
  if(field==='styleMode'){
   extra.resizeMotion?.cancel();
   extra.innerHTML=themeOptions();
   const target=extra.offsetHeight;
   if(animate&&height!==target){
    extra.resizeMotion=extra.animate([{height:height+'px',opacity:.36},{height:target+'px',opacity:1}],
     {duration:285,easing:tabEase})
   }
  }
  if(draft.styleMode==='cover')sample();
  preview();
  if(animate){
   slideTab(from,button,true);
   const fade=box.querySelector('.paletteFade')||document.createElement('i');
   fade.className='paletteFade';
   fade.setAttribute('aria-hidden','true');
   fade.style.background=background;
   fade.motion?.cancel();
   box.prepend(fade);
   fade.motion=fade.animate([{opacity:1},{opacity:0}],{duration:270,easing:tabEase});
   fade.motion.onfinish=()=>fade.remove();
   revealPanel(box.querySelector('div'))
  }
  button.focus({preventScroll:true})
 }
 function wallURL(key){
  if(/^[67]$/.test(key))return 'url("wall'+key+'.webp")';
  if(/^[0-5]$/.test(key))return 'url("wall'+key+'.jpg")';
  if(/^personal\/[0-9]+$/.test(key))return 'url("'+key+'")';
  return ''
 }
 function setWall(){
  const url=wallURL(get('wall4',''));
  root.classList.toggle('hasWall',!!url);
  root.style.setProperty('--wall4',url||'none')
 }
 function dimensions(){
  const hint=document.getElementById('wallSize');
  if(hint)hint.textContent=num(Math.round(innerWidth*devicePixelRatio))+' × '+num(Math.round(innerHeight*devicePixelRatio))
 }
 window.addEventListener('resize',dimensions);
 function walls(){
  const active=get('wall4',''),personal=get('myWall4','');
  const list=[['',L('پیش‌فرض','Default')],['0',L('دریاچه','Lake')],['1',L('سپیده‌دم','Dawn')],['2',L('جزیرهٔ ابر','Sky island')],
   ['3',L('بهار شکوفه‌ها','Spring blossoms')],['4',L('ساحل آفتابی','Summer coast')],['5',L('کلبهٔ پاییزی','Autumn cottage')],['6',L('صحرای کربلا','Karbala Plain')],['7',L('شب رمضان','Ramadan Night')]];
  if(/^personal\/[0-9]+$/.test(personal))list.push([personal,L('عکس من','My photo')]);
  $('#themeBody').innerHTML='<h3>'+L('پس‌زمینهٔ پلیر عادی','Normal player background')+'</h3>'+
   '<p>'+L('اندازهٔ پیشنهادی برای فضای پلیر (عرض × ارتفاع)','Suggested player size (width × height)')+'<br><b dir="ltr" id="wallSize"></b> '+L('پیکسل','px')+'</p>'+
   '<div class="wallList">'+list.map(([key,name])=>'<button data-wall="'+key+'" aria-pressed="'+(active===key)+'"><span></span>'+name+'</button>').join('')+'</div>'+
   '<div class="wallActions"><button id="pickWall">'+icon('plus')+L('انتخاب عکس از گوشی','Choose photo')+'</button>'+
   (/^personal\/[0-9]+$/.test(personal)?'<button id="clearWall">'+L('حذف کپی عکس از برنامه','Remove local copy')+'</button>':'')+
   '</div><p>'+L('با انتخاب تصویر، پس‌زمینه ذخیره می‌شه. تصویر از وسط برش می‌خوره. فقط یک کپی روی همین گوشی نگه می‌داریم.','Tap to save. Photos are centre cropped. Only one local copy is kept.')+'</p>';
  dimensions();
  for(const b of document.querySelectorAll('[data-wall]')){
   b.firstChild.style.backgroundImage=wallURL(b.dataset.wall);
   b.onclick=()=>{if(save('wall4',b.dataset.wall)){
    setWall();for(const el of b.parentNode.children)el.setAttribute('aria-pressed',String(b===el))
   }}
  }
  $('#pickWall').onclick=()=>Nava.pickWall();
  if($('#clearWall'))$('#clearWall').onclick=()=>{
   if(String(get('wall4','')).startsWith('personal/'))localStorage.removeItem('wall4')
   localStorage.removeItem('myWall4');Nava.removeWall();setWall();walls()
  }
 }
 window.wallResult=key=>{
  if(!/^[0-9]+$/.test(key)){toast(L('عکس باز نشد. عکس دیگری انتخاب کن.','Could not open photo. Try another image.'));return}
  if(save('myWall4','personal/'+key)&&save('wall4','personal/'+key))setWall();
  if($('#wallSize'))walls()
 };
 function open(owner,fromPlayer=false){
  draft={...clean(opt),theme:opt.theme||'dark'};
  window.Ramadan?.begin();
  let dirty=false;
  pane.classList.add('themeStudio');
  openPane(L('ظاهر برنامه','Theme'),'palette','<div class="studioTabs"><button aria-pressed="true" id="appTab">'+L('تم برنامه','App theme')+'</button><button aria-pressed="false" id="artTab">'+L('کاور پلیر','Player cover')+'</button><button id="wallTab" aria-pressed="false">'+L('پس‌زمینه','Backdrop')+'</button></div><div id="themeBody"></div><button id="themeApply" class="primary wide">'+icon('check')+L('اعمال در کل برنامه','Apply across app')+'</button>',owner);
  render();
  const body=$('#themeBody');
  const applyButton=$('#themeApply'),applyText=applyButton.innerHTML;
  function switchTab(art,wall=false){
   const old=$('.studioTabs [aria-pressed=true]');
   const target=$(wall?'#wallTab':art?'#artTab':'#appTab');
   if(target===old)return;
   const origin=tabOrigin(old);
   $('#wallTab').setAttribute('aria-pressed',String(wall));
   $('#appTab').setAttribute('aria-pressed',String(!art&&!wall));
   $('#artTab').setAttribute('aria-pressed',String(art));
   stopDemo?.();stopDemo=null;
   if(wall)walls();else if(art){
    body.innerHTML=coverControls();skin();
    let last=0,beat=0,frame;
    function demo(t){
     if(!body.querySelector('#fxPreview'))return;
     if(!nova.calm&&!reduced.matches)frame=requestAnimationFrame(demo);
     if(now.playing&&reactAudio&&liveAudio)return;
     if(last&&t-last<(fxPrefs.eco||motionEco?85:48))return;
     last=t;
     const hit=!beat||t-beat>1450;
     if(hit)beat=t;
     const power=(.16+.42*Math.exp(-(t-beat)/410))*(.5+fxPrefs.sensitivity/120);
     paintBeat({power,kick:0,beat:hit&&!nova.calm&&!reduced.matches,
      bands:quietBands.map((_,i)=>power*(.5+.45*Math.cos(i*.86+t*.003)))})
    }
    demo(performance.now());
    stopDemo=()=>cancelAnimationFrame(frame);
   }else render();
   applyButton.innerHTML=wall||art&&fromPlayer?(dirty?L('اعمال تم و پایان','Apply theme and finish'):L('انجام شد','Done')):art?L('بازگشت به تم برنامه','Back to app theme'):applyText;
   body.scrollTop=0;
   slideTab(origin,target);revealPanel(body)
  }
  $('#artTab').onclick=()=>switchTab(true);
  $('#wallTab').onclick=()=>switchTab(false,true);
  if(fromPlayer){weather();switchTab(true)}
  $('#appTab').onclick=()=>switchTab(false);
  body.onclick=e=>{
   const b=e.target.closest('[data-field]');
   if(b){if(b.getAttribute('aria-pressed')!=='true')dirty=true;selectTheme(b)}
   if(e.target.closest('#rmPermission'))Nava.managePermission?.('alerts')
  };
  body.onchange=e=>{
   if(e.target.closest('#rmOptions')){dirty=true;Ramadan.change(e,draft,preview)}
  };

  $('#themeApply').onclick=()=>{
   if(($('#wallSize')||fromPlayer&&$('#fxPreview'))&&!dirty)return hidePane();
   if(!fromPlayer&&body.querySelector('#fxPreview'))return switchTab(false);
   if(!save('options',{...opt,...draft}))return;
   Object.assign(opt,draft);window.Ramadan?.commit(opt);apply();
   const labelNode=!fromPlayer&&owner.querySelector('small');
   if(labelNode)labelNode.textContent=label(opt);
   hidePane()
  };
  pane.addEventListener('close',()=>{stopDemo?.();stopDemo=null;draft=null;if(fromPlayer){skin();weather()}},{once:true})
 }
 let warned=false;
 function network(state){
  if(state!=='VPN'||opt.vpnWarning===false){
   warned=false;
   if(accessDialog.querySelector('#vpnNotice'))closeAccess();
   return
  }
  if(warned||document.hidden||guardMode||(dialog.open&&(!dialog.classList.contains('screen')||car))||accessDialog.open||pane.open||!document.body.classList.contains('rendered21'))return;
  warned=true;
  explain('globe','<span id="vpnNotice">'+L('VPN روشنه','VPN is on')+'</span>',
   L('نواچین معمولاً بدون VPN بهتر کار می‌کنه، اما بعضی منابع ممکنه به VPN نیاز داشته باشن. اینکه VPN رو روشن نگه داری یا نه، به سایت‌ها و لینک‌هایی بستگی داره که وارد می‌کنی.','NavaChin usually works better without a VPN, but some sources may require one. Whether to keep it on depends on the sites and links you add.'),
   L('قطع در تنظیمات VPN','Disconnect in VPN settings'),()=>Nava.vpnSettings())
  accessDialog.querySelector('[data-a=later]').textContent=L('ادامه با VPN','Keep VPN on')
 }
 let stop=null,active='',nextDate=0;
 function tick(){
  if(opt.styleMode==='ramadan'&&window.Ramadan?.due())apply();
  else if(opt.styleMode==='seasonal'&&((!opt.season||opt.season==='auto')&&Date.now()>=nextDate||(root.dataset.daylight||'')!==sceneLight(root.dataset.palette,opt))){
   nextDate=Date.now()+60000;apply()
  }else weather()
 }
 function weather(){
  const driving=car&&dialog.open&&dialog.classList.contains('screen');
  const on=ritual(opt.styleMode)&&opt.intensity&&!nova.contrast&&
   (opt.styleMode==='ramadan'?!driving:!car);
  root.dataset.ornament=on?String(opt.intensity):'';
  root.classList.toggle('ritualLive',!!on&&!nova.calm&&!reduced.matches&&!document.hidden&&!motionEco&&!pane.open&&!accessDialog.open&&!!now.playing&&(!dialog.open||dialog.classList.contains('screen')));
  root.classList.toggle('rmHomeMotion',opt.styleMode==='ramadan'&&!!on&&!dialog.open&&!nova.calm&&
   !reduced.matches&&!document.hidden&&!motionEco&&!pane.open&&!accessDialog.open);
  const enabled=opt.styleMode==='seasonal'&&opt.intensity!==0&&!nova.calm&&!nova.contrast&&!reduced.matches&&
   !document.hidden&&dialog.open&&dialog.classList.contains('screen')&&!car&&!accessDialog.open&&!pane.open;
  root.classList.toggle('winterHome',root.dataset.palette==='winter'&&!!opt.intensity&&
   !nova.calm&&!nova.contrast&&!reduced.matches&&!motionEco&&!car&&!document.hidden);
  const key=enabled?[root.dataset.palette,root.dataset.theme,root.dataset.daylight,opt.intensity,motionEco].join('/'):'';

  if(key===active&&(!key||$('#seasonCanvas')))return;
  stop?.();stop=null;active=key;
  if(key)stop=animateSeason(root.dataset.palette,opt.intensity===2,dialog,bright(opt),root.dataset.daylight)
 }
 document.addEventListener('visibilitychange',()=>{nextDate=0;if(typeof opt!=='undefined'){if(document.hidden)weather();else tick()}});
 function accent(offset=0){
  if(root.dataset.palette==='carbon'||ritual(root.dataset.palette)||root.dataset.theme==='light')return getComputedStyle(root).getPropertyValue(offset?'--cyan':'--purple').trim();
  if(!root.dataset.palette)return '';
  if(root.dataset.daylight)return getComputedStyle(root).getPropertyValue(offset?'--cyan':'--purple').trim();
  return 'hsl('+(Number(root.style.getPropertyValue('--tone'))+offset)+',88%,'+(root.dataset.theme==='light'?'34':'76')+'%)'
 }
 return {clean,label,open,apply,network,tick,weather,current,dominant,accent}
})();


// Spring and summer share a bounded particle pool and the existing player canvas.
function warmSeason(ctx,host,beach,phase,light,demo,eco,strong){
 const night=phase==='night',dawn=phase==='morning',evening=phase==='sunset'||phase==='late';
 const random=Math.random,tau=Math.PI*2;
 // Resolve the current preview or player palette once per phase.
 const palette=getComputedStyle(demo?host:document.documentElement);
 const color=(key,fallback)=>palette.getPropertyValue(key).trim()||fallback;
 const tint=color('--sunlit',beach?'#ffa337':'#73ec86');
 const accent=color('--bloom',beach?'#c5f735':'#b4f878');
 const ink=color('--pine',beach?'#9b3900':'#106330');
 const second=color('--iris',beach?'#416208':'#326217');
 const particles=Array.from({length:Math.ceil((strong?22:14)*(demo?.52:eco?.45:1))},(_,i)=>({
  x:random(),y:random(),a:random()*tau,s:.45+random()*.68,leaf:beach?i===0&&!night:i%5===0
 }));
 let time=0,breeze=0,shine=2,key=demo?'':now.key,box,measure=0;
 // The garden is drawn in the existing non-interactive weather layer.
 const meadow=phase==='meadow'||phase==='sunny';
 const blooms=['#ff91b5','#fff8f2','#ffd65a','#c5a3ff','#ff8097'];
 const stems=beach||eco?[]:Array.from({length:demo?7:meadow?24:13},(_,i)=>({
  x:(i+.2+random()*.6)/(demo?7:meadow?24:13),size:2+random()*2.2,
  height:6+random()*(meadow?17:10),a:random()*tau,color:blooms[i%5]
 }));
 function flower(x,y,r,c){
  ctx.save();ctx.translate(x,y);ctx.fillStyle=c;
  for(let i=0;i<5;i++){
   ctx.rotate(tau/5);ctx.beginPath();ctx.ellipse(0,-r*.55,r*.38,r*.57,0,0,tau);ctx.fill()
  }
  ctx.fillStyle='#ffbb43';ctx.beginPath();ctx.arc(0,0,r*.26,0,tau);ctx.fill();ctx.restore()
 }
 function garden(w,h){
  if(eco)return;
  ctx.save();
  if(!night){
   for(let i=0;i<3;i++){
    const x=((.32*i+time*.009)%1.5-.24)*w;
    ctx.save();ctx.translate(x,h*(.12+i*.055));ctx.scale(1,.24);
    glow(0,0,w*.26,'#ffffff',light?.53:.13);
    glow(w*.11,-w*.046,w*.14,'#fff8f2',light?.4:.09);ctx.restore()
   }
   for(let i=0;i<9;i++){
    const u=time*.45+i*2.7;
    ctx.globalAlpha=.22+.19*Math.sin(u);ctx.fillStyle=light?'#cd8326':'#ffd65a';
    ctx.beginPath();ctx.arc(w*(.17+.54*(i/9)+.06*Math.sin(u)),h*(.1+.26*(.5+.5*Math.cos(u*.57))),1.1,0,tau);ctx.fill()
   }
  }
  ctx.save();ctx.translate(w,0);ctx.scale(-Math.min(1,w/380),demo?.55:1);
  ctx.rotate(.018*Math.sin(time)+.045*breeze);ctx.globalAlpha=meadow?.39:.75;
  ctx.lineCap='round';ctx.strokeStyle=light?'#865262':'#e3abc1';
  ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-2,3);ctx.quadraticCurveTo(53,42,110,15);ctx.stroke();
  for(let i=0;i<5;i++){
   const x=14+i*18,y=3+37*x/110-25*(x/110)**2;
   const tip=y+(i%2?-13:12);
   ctx.lineWidth=.9;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+10,y+1,x+15,tip);ctx.stroke();
   flower(x+15,tip,5+i%3,'#ff91b5');flower(x+8,tip+3,4,i%2?'#fff8f2':'#ffb8d2');
   flower(x+4,y,3,'#ffd3e4')
  }
  ctx.restore();
  ctx.globalAlpha=night?.34:.64;
  for(const s of stems){
   const x=s.x*w,y=h-s.height*(demo?.52:1),dx=Math.sin(s.a+time*.94)*2+breeze*6;
   ctx.strokeStyle=light?'#539450':'#83d475';ctx.lineWidth=1;
   ctx.beginPath();ctx.moveTo(x,h);ctx.quadraticCurveTo(x,y+3,x+dx,y);ctx.stroke();
   ctx.fillStyle=ctx.strokeStyle;ctx.beginPath();ctx.ellipse(x+dx+2,y+5,3,1,-.55,0,tau);ctx.fill();
   flower(x+dx,y,s.size*(demo?.7:1),s.color)
  }
  ctx.restore()
 }
 let flight=-2,blue=true,flatCover=false;
 function takeOff(){
  if(flight>=4&&flight<6.4)flight=6.4
 }
 function butterfly(dt,w,h){
  if(demo||eco||night)return;
  flight+=dt;
  if(flight<0)return;
  if(flight>10){flight=-10-random()*15;blue=!blue;return}
  const out=flight>=6.4,rest=flight>=4&&!out;
  const u=Math.min(1,out?(flight-6.4)/3.6:flight/4),t=u*u*(3-2*u);
  const perchX=box?.width?box.left+box.width*.62:w*.68;
  const perchY=box?.width?box.top+(flatCover?0:box.height*.015)-5:h*.23;
  const edge=out?t:1-t,arc=Math.sin(Math.PI*t);
  const x=perchX+((out?w+24:-24)-perchX)*edge+arc*12*Math.sin(time*3);
  const y=perchY+(h*.14-perchY)*edge+arc*(Math.sin(time*3.4)*12+(out?-39:28));
  ctx.save();ctx.translate(x,y);ctx.rotate(rest?.12:.35*Math.sin(time*3));
  ctx.globalAlpha=.86;
  for(const side of [-1,1]){
   ctx.save();ctx.scale(side*(.24+.76*Math.abs(Math.cos(flight*(rest?2:15)))),1);
   ctx.fillStyle=blue?'#56caff':'#ffd65a';ctx.strokeStyle=blue?'#274978':'#925022';ctx.lineWidth=.8;
   ctx.beginPath();ctx.moveTo(0,1);ctx.bezierCurveTo(1,-5,13,-12,10,-4);
   ctx.quadraticCurveTo(9,0,5,1);ctx.bezierCurveTo(11,5,4,10,0,2);ctx.fill();ctx.stroke();
   ctx.fillStyle='#fff8f2';ctx.beginPath();ctx.arc(7,-4,1.1,0,tau);ctx.fill();ctx.restore()
  }
  ctx.fillStyle='#493544';ctx.beginPath();ctx.ellipse(0,0,1,4,0,0,tau);ctx.fill();ctx.restore()
 }
 function petal(p,dt,w,h,old){
  if(p.rest>0){
   p.rest-=dt;
   if(p.rest<=0||p.landed&&!box?.width){p.y=-.02;p.x=random();p.rest=0;return}
   p.y=p.landed?(box.top+p.offset)/h:1-4/h;
   return
  }
  p.x+=dt*((.009+.022*Math.sin(time*.43)+.019*Math.cos(time+p.a))*p.s+breeze*.26);
  p.y+=dt*(p.s*.055-breeze*.11);
  if(breeze>0||demo||eco)return;
  if(box?.width&&!particles.some(q=>q.rest>0&&q.landed)){
   const dx=(p.x*w-box.left)/box.width-.5;
   if(Math.abs(dx)<.32){
    const dy=(flatCover?0:box.height*(.5-Math.sqrt(.25-dx*dx)))-2;
    if(old*h<box.top+dy&&p.y*h>=box.top+dy){
     p.rest=2+random()*2;p.landed=true;p.offset=dy
    }
   }
  }
  if(p.y*h>=h-4){p.rest=1+random()*2;p.landed=false}
 }
 const rings=[];
 function touch(e){
  if(!beach&&e.target.closest?.('.artBox'))takeOff();
  const button=e.target.closest?.('[data-v="toggle"]');
  const r=button?.getBoundingClientRect();
  if(rings.length===3)rings.shift();
  rings.push({x:r?r.left+r.width/2:e.clientX,y:r?r.top+r.height/2:e.clientY,age:0})
 }
 function shake(){
  breeze=1;
  if(!beach){takeOff();for(const p of particles)if(p.rest>0){p.rest=0;p.y-=.01}}
 }
 if(!demo&&!eco){
  host.addEventListener('pointerdown',touch,{passive:true});
  window.scatterSnow=shake;Nava.snowMotionEnabled?.(true)
 }
 function glow(x,y,r,color,strength){
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,color+'00');
  ctx.globalAlpha=strength;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
 }
 function lightAndWater(w,h){
  const x=w*(dawn?.19:evening?.79:night?.69:.46),y=h*(evening?.22:.09);
  glow(x,y,w*.55,tint,night?.095:.15);
  if(!night&&!eco){
   ctx.save();ctx.translate(x,y-h*.18);
   ctx.rotate((evening?.42:dawn?-.45:0)+.04*Math.sin(time*.22));
   const ray=ctx.createLinearGradient(0,0,0,h*.72);
   ray.addColorStop(0,tint+'25');ray.addColorStop(1,tint+'00');
   ctx.fillStyle=ray;ctx.globalAlpha=.7;
   for(let i=-1;i<=1;i++){
    ctx.beginPath();ctx.moveTo(i*7,0);ctx.lineTo(w*(i*.31-.08),h*.72);
    ctx.lineTo(w*(i*.31+.06),h*.72);ctx.fill()
   }
   ctx.restore()
  }
  if(!beach)return;
  // A fan of palm fronds in the upper corner.
  if(!eco&&!demo){
   ctx.save();ctx.translate(w,0);ctx.scale(-1,1);ctx.rotate(.035*Math.sin(time*.6));
   ctx.fillStyle=light?second:accent;ctx.globalAlpha=.068;
   for(let i=0;i<5;i++){
    ctx.rotate(.26);
    const length=w*(.27-i*.025);
    ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(length*.57,-10,length,9);
    ctx.quadraticCurveTo(length*.6,0,0,0);ctx.fill();
    for(let j=1;j<=6;j++){
     const a=j*length/8;
     ctx.beginPath();ctx.moveTo(a,0);ctx.quadraticCurveTo(a+5,9,a+14,16-j);
     ctx.lineTo(a+4,0);ctx.fill()
    }
   }
   ctx.restore()
  }
  ctx.lineCap='round';
  for(let i=0;i<(eco?12:32);i++){
   const k=i/(eco?12:32),v=time*.9+i*2.39;
   const cx=x+(w*.5-x)*k+w*(.035+.24*k)*Math.sin(v*.62);
   const cy=h*(.82+.17*k)+Math.sin(v)*2;
   const half=w*(.012+.075*k)*(.8+.34*Math.cos(v));
   ctx.globalAlpha=(.07+.13*Math.cos(v)**2)*(demo?.56:1);
   ctx.strokeStyle=light?(i%3?ink:second):i%3?tint:accent;
   ctx.lineWidth=.6+k;ctx.beginPath();ctx.moveTo(cx-half,cy);
   ctx.quadraticCurveTo(cx,cy+Math.sin(v)*3,cx+half,cy);ctx.stroke()
  }
 }
 function cover(dt){
  if(demo||eco)return;
  if(now.key!==key){key=now.key;shine=0;measure=0}
  shine+=dt;
  if(opt.hideCover||host.classList.contains('noCover603')){box=null;measure=0;return}
  if((measure-=dt)<=0){measure=.35;box=host.querySelector('#player .sleeve')?.getBoundingClientRect()}
  if(!box?.width)return;
  const {left,top,width,height}=box;
  if(night)glow(left+width*.5,top+height*.48,width*.78,accent,.12);
  ctx.save();ctx.translate(left,top);ctx.beginPath();
  const flat=host.querySelector('#player .artBox')?.dataset.fx==='plain';
  flatCover=flat;
  if(flat&&ctx.roundRect)ctx.roundRect(0,0,width,height,width*.12);
  else ctx.arc(width/2,height/2,Math.min(width,height)/2,0,tau);
  ctx.clip();
  ctx.strokeStyle=tint;ctx.lineWidth=3;
  ctx.globalAlpha=.19+.09*Math.sin(time*1.6);ctx.stroke();
  if(shine<1.3){
   const x=width*(shine*1.6-.42),g=ctx.createLinearGradient(x-40,0,x+40,height*.22);
   g.addColorStop(0,'#ffffff00');g.addColorStop(.5,'#ffffff26');g.addColorStop(1,'#ffffff00');
   ctx.globalAlpha=1;ctx.fillStyle=g;ctx.fillRect(0,0,width,height)
  }
  if(!beach&&dawn)for(let i=0;i<6;i++){
   const a=4.2+i*.19,x=width*(.5+.46*Math.cos(a)),y=flat?7+3*Math.sin(i*3):height*(.5+.46*Math.sin(a));
   ctx.globalAlpha=.44+.22*Math.sin(time+i);ctx.beginPath();ctx.arc(x,y,1+i%3,0,tau);
   ctx.strokeStyle='#e2ffff';ctx.lineWidth=.8;ctx.stroke();ctx.fillStyle='#fff';ctx.fillRect(x-1,y-1,1,1)
  }
  ctx.restore()
 }
 function paint(dt,w,h,info){
  if(!w||!h)return;
  ctx.save();
  const speed=demo||now.playing?1:.48;
  time+=dt*speed;breeze=Math.max(0,breeze-dt*.42);
  lightAndWater(w,h);cover(dt);
  if(!beach){garden(w,h);butterfly(dt*speed,w,h)}
  for(const p of particles){
   const a=time+p.a;
   if(!beach&&!night)petal(p,dt*speed,w,h,p.y);
   else{
   p.x+=dt*speed*((.012+.023*Math.sin(time*.43)+.018*Math.cos(a))*p.s+breeze*.19);
   p.y+=dt*speed*p.s*(night?.012*Math.sin(a*.53):beach&&!p.leaf?-.022:.052);
   }
   if(p.y>1.04||p.y<-.04){p.y=p.y>1?-.036:1.036;p.x=random()}
   if(p.x>1.04)p.x=-.04;if(p.x<-.04)p.x=1.04;
   const x=p.x*w,y=p.y*h,dim=info&&y>info.top-6&&y<info.bottom+6?.16:1;
   if(night||beach&&!p.leaf){
    const c=night?accent:tint;
    const alpha=dim*(.12+.66*(.5+.5*Math.sin(time*(.76+p.s)+p.a))**3);
    if(!eco)glow(x,y,p.s*8,c,alpha*.52);
    ctx.globalAlpha=alpha;ctx.fillStyle=light?(night?second:ink):c;ctx.beginPath();ctx.arc(x,y,1.35*p.s,0,tau);ctx.fill()
   }else{
    ctx.save();ctx.translate(x,y);ctx.rotate(p.rest>0?1.2:p.a+Math.sin(a*.9)*1.3+breeze*3);
    const r=p.s*(demo?3.7:p.leaf?7:5);
    ctx.scale(r*(p.rest>0?.78:.18+.8*Math.abs(Math.cos(a*.88))),r);
    if(!beach&&!p.leaf&&!(p.rest>0))ctx.rotate(.42*Math.sin(time*1.9+p.a));
    ctx.globalAlpha=dim*.73;ctx.fillStyle=p.leaf?(beach?(light?second:accent):light?'#50a45a':'#83d475'):p.a<3.8?(light?'#e46591':'#ff91b5'):'#fff8f2';
    ctx.beginPath();ctx.moveTo(0,1);ctx.bezierCurveTo(-1,.27,-.82,-1.3,0,p.leaf?-1:-.7);
    ctx.bezierCurveTo(.8,-1.2,1,.26,0,1);ctx.fill();
    if(!beach&&light){ctx.strokeStyle='#bf55784d';ctx.lineWidth=.12;ctx.stroke()}
    ctx.strokeStyle='#fff9';ctx.lineWidth=.09;ctx.beginPath();ctx.moveTo(0,.92);ctx.lineTo(.12,-.36);ctx.stroke();ctx.restore()
   }
  }
  for(let i=rings.length-1;i>=0;i--){
   const f=rings[i];f.age+=dt;
   if(f.age>=1){rings.splice(i,1);continue}
   ctx.globalAlpha=.44*(1-f.age)**2;ctx.strokeStyle=light?ink:accent;ctx.lineWidth=1.2;
   ctx.beginPath();ctx.ellipse(f.x,f.y,6+f.age*70,6+f.age*44,0,0,tau);ctx.stroke()
  }
  ctx.restore()
 }
 return {paint,stop(){
  if(!demo&&!eco){
   host.removeEventListener('pointerdown',touch);
   if(window.scatterSnow===shake){delete window.scatterSnow;Nava.snowMotionEnabled?.(false)}
  }
 }}
}

// Full-player and settings preview share one renderer. Only the player uses motion sensors.
function animateSeason(kind,strong,host,light,phase){
 const demo=host!==dialog, snow=kind==='winter', rain=kind==='autumn', sun=kind==='summer';
 const canvas=document.createElement('canvas');
 if(!demo)canvas.id='seasonCanvas';
 canvas.setAttribute('aria-hidden','true');host.append(canvas);
 if(snow&&!demo)host.classList.add('snow603');
 const ctx=canvas.getContext('2d'),rand=Math.random,tau=Math.PI*2;
 const eco=motionEco,amount=(demo?.28:1)*(strong?1.42:1)*(eco?.64:1);
 const warm=sun||kind==='spring'?warmSeason(ctx,host,sun,phase,light,demo,eco,strong):null;
 const hour=snow?new Date().getHours():12;
 const wet=rain&&!['sunny','golden'].includes(phase);
 const count=warm||rain&&!wet?0:Math.ceil((snow?(hour>=19||hour<6?27:23):phase==='night'?18:phase==='rainy'?48:29)*amount);
 const parts=[],drops=[];
 let w,h,info,targets=[],frame,last=0;
 function resize(){
  const ratio=eco?1:Math.min(devicePixelRatio,1.6);
  w=canvas.clientWidth;h=canvas.clientHeight;
  canvas.width=w*ratio;canvas.height=h*ratio;
  ctx.setTransform(ratio,0,0,ratio,0,0);
  info=host.querySelector('.trackInfo')?.getBoundingClientRect();
  targets=demo?[]:[...host.querySelectorAll('#player .transport button.primary,#player .sleeve')].map(el=>{
   const r=el.getBoundingClientRect(),large=el.matches('.sleeve,.primary');
   const cover=el.classList.contains('sleeve');
   const flat=cover&&el.parentElement.dataset.fx==='plain';
   return {el,x:r.left+r.width/2,y:r.top,r:cover&&opt.hideCover?0:r.width*(flat?.23:large?.355:.315),
    radius:flat?0:r.width/2,depth:1.2,seed:rand()*8,large,cover}
  }).filter(b=>b.r>0)
 }
 function surface(b,x){
  return b.y+(b.radius?b.radius-Math.sqrt(Math.max(0,b.radius*b.radius-x*x)):0)
 }
 function reset(p,start){
  const z=rand();
  p.x=rand()*w;p.y=start?rand()*h:sun?h+9:-12;
  p.v=(sun?-9:rain?155:snow?26:17)*(.6+z)*(demo?.65:1);
  p.s=(.8+z*1.65)*(demo?.78:1);p.phase=rand()*tau;
  if(snow){
   // Parallax: fine distant snow, mid-ground flakes and a soft near layer.
   p.layer=z<.5?0:z<.87?1:2;
   p.v=[17,31,49][p.layer]*(.82+rand()*.36)*(demo?.52:1);
   p.s=[.75,1.35,2.4][p.layer]*(.78+rand()*.44)*(demo?.78:1);
   p.glint=!eco&&rand()<.09;
  }
 }
 function ball(x,y,r){
  ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill()
 }
 function scatter(x,y,n,ice){
  for(let i=0;i<n&&drops.length<110;i++)
   drops.push({x,y,vx:rand()*130-65,vy:-rand()*85,age:ice?1:.36,ice})
 }
 function clear(b){
  if(!b.r||b.depth<.5)return;
  for(let i=-1;i<=1;i++)scatter(b.x+i*b.r*.58,surface(b,i*b.r*.58),3,true);
  b.depth=0
 }
 const shake=()=>targets.forEach(clear);
 const touch=e=>targets.forEach(b=>{if(b.el.contains(e.target))clear(b)});
 // Water clings briefly, then slides along a gently winding path.
 const beads=[];
 function newBead(b,initial){
  b.x=w*(.04+rand()*.92);b.y=h*(.04+rand()*(initial?.72:.32));
  b.r=(1.35+rand()*2.2)*(demo?.78:1);b.age=initial?rand()*3:-rand()*2;
  b.wait=.6+rand()*3;b.v=0;b.phase=rand()*tau;b.path=[];b.flow=0
 }
 function glass(dt){
  // Merge nearby drops by area and accelerate the larger drop.
  for(let i=0;i<beads.length;i++)for(let j=i+1;j<beads.length;j++){
   const a=beads[i],b=beads[j];
   if(a.age<0||b.age<0||Math.hypot(a.x-b.x,a.y-b.y)>a.r+b.r)continue;
   a.r=Math.min(6,Math.hypot(a.r,b.r));a.flow=.8;a.speed=a.r*48;a.wait=a.age+.95;
   newBead(b,false)
  }
  for(const b of beads){
   b.age+=dt;if(b.age<0)continue;
   b.flow-=dt;
   if(b.age>b.wait&&b.flow<=0){
    b.flow=.28+rand()*.84;b.wait=b.age+b.flow+.18+rand()*1.25;
    b.speed=(22+rand()*24)*b.r;b.drift=(rand()-.5)*.19
   }
   b.v+=((b.flow>0?b.speed:0)-b.v)*Math.min(1,dt*6);
   b.y+=b.v*dt;b.x+=b.v*dt*((b.drift||0)+.034*Math.sin(b.y*.18+b.phase));
   if(b.y>h+40||b.x<0||b.x>w){newBead(b,false);continue}
   const r=b.r*Math.min(1,.38+b.age*.58);
   ctx.save();ctx.globalAlpha=Math.min(1,b.age*2)*(info&&b.y>info.top&&b.y<info.bottom?.18:.72);
   b.path.push([b.x,b.y,b.age]);
   while(b.path[0][2]<b.age-.65)b.path.shift();
   ctx.lineCap='round';
   for(let i=1;i<b.path.length;i++){
    const [x,y,a]=b.path[i-1],fade=1-(b.age-a)/.65;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(b.path[i][0],b.path[i][1]);
    ctx.lineWidth=r*fade*.75;ctx.strokeStyle=light?'#42547727':'#dde9ff29';ctx.stroke()
   }
   ctx.translate(b.x,b.y);ctx.rotate(-(b.drift||0));
   const tail=r*(1+Math.min(2.4,b.v/53));
   ctx.beginPath();ctx.moveTo(0,-tail);
   ctx.bezierCurveTo(.47*r,-tail,r,-.58*r,r,0);
   ctx.bezierCurveTo(r,1.3*r,-r,1.3*r,-r,0);
   ctx.bezierCurveTo(-r,-.56*r,-.32*r,-tail,0,-tail);
   const g=ctx.createLinearGradient(-r*.3,-tail,r*.3,r);
   g.addColorStop(0,light?'#26395580':'#a3bdd85c');g.addColorStop(.52,'#86a0b723');g.addColorStop(.81,'#142d4785');g.addColorStop(1,'#e1f4ffb0');
   ctx.fillStyle=g;ctx.fill();ctx.lineWidth=.48;ctx.strokeStyle=light?'#344b605e':'#d7efff68';ctx.stroke();
   ctx.beginPath();ctx.arc(0,0,r*.73,.24,1.9);ctx.strokeStyle='#ffffffce';ctx.lineWidth=.64;ctx.stroke();
   ctx.fillStyle='#ffffffdb';ball(-r*.39,-r*.42,.19*r);ctx.restore()
  }
 }
 // Autumn has separate pools so leaves remain visible even between showers.
 const leaves=[],rings=[],wipes=[];
 let track=demo?'':now.key,windKick=0,finger=null;
 const shapes=rain?[
  new Path2D('M0 8L-8 6 -6 4 -11 -1 -6 -2 -5 -6 -2 -3 0 -12 3 -3 6 -6 6 -2 11 -1 6 4 8 6Z'),
  new Path2D('M0 8L-10 5 -7 2 -12 -5 -4 -3 0 -11 4 -3 12 -5 7 2 10 5Z'),
  new Path2D('M0 9Q-9 7 -4 4Q-11 0 -5 -1Q-9 -7 -3 -6Q0 -15 3 -6Q9 -7 5 -1Q11 0 4 4Q9 7 0 9')
 ]:null;
 function dropLeaf(p,start){
  p.x=rand()*w;p.y=start?rand()*h:-15;p.z=.48+rand()*.63;
  p.angle=rand()*tau;p.speed=(17+rand()*22)*p.z;p.rest=0;p.on=null;
  p.shape=shapes[Math.floor(rand()*3)];
  p.color=['#f6b02f','#d9691f','#bc3d29','#962b42'][Math.floor(rand()*4)]
 }
 function blow(){
  windKick=1;
  for(const p of leaves)if(p.on){p.on=null;p.y-=18;p.x+=32}
 }
 function ripple(x,y){
  if(rings.length<5)rings.push({x,y,age:0})
 }
 const blocked='button,a,input,select,textarea,[role=button],[role=slider],[data-a],.artBox,.trackInfo,.transport,.seek,.timeline,canvas';
 function trace(e){
  if(finger!==e.pointerId||e.target.closest(blocked))return;
  const prev=wipes[wipes.length-1];
  if(prev&&Math.hypot(prev.x-e.clientX,prev.y-e.clientY)<6)return;
  if(wipes.length>=54)wipes.shift();
  wipes.push({x:e.clientX,y:e.clientY,age:0})
 }
 function press(e){
  if(e.target.closest('[data-v="toggle"]')){scatter(e.clientX,e.clientY,6,false);return}
  if(!wet||e.target.closest(blocked)||e.isPrimary===false)return;
  finger=e.pointerId;trace(e)
 }
 function release(e){if(finger===e.pointerId)finger=null}
 const inputs={pointerdown:press,pointermove:trace,pointerup:release,pointercancel:release};
 function autumnEvents(on){
  if(!rain||demo||eco)return;
  for(const [type,fn] of Object.entries(inputs)){
   if(on)host.addEventListener(type,fn,{passive:true});
   else host.removeEventListener(type,fn)
  }
  if(on){window.scatterSnow=blow;Nava.snowMotionEnabled?.(true)}
  else if(window.scatterSnow===blow){delete window.scatterSnow;Nava.snowMotionEnabled?.(false)}
 }
 function atmosphere(dt){
  clock+=dt;windKick=Math.max(0,windKick-dt*.56);
  wind=7+12*Math.sin(clock*.49)+windKick*110;
  if(eco||!w||!h)return;
  ctx.save();
  if(wet){
   const x=w*(.46+.29*Math.sin(clock*.16));
   const mist=ctx.createRadialGradient(x,h*.78,0,x,h*.78,w*.9);
   mist.addColorStop(0,phase==='morning'?'#ffeed93a':'#eadbcb29');mist.addColorStop(1,'#eee4d800');
   ctx.fillStyle=mist;ctx.fillRect(0,0,w,h);
   ctx.fillStyle=light?'#80615d10':'#e9dfd315';ctx.fillRect(0,0,w,h);
   // Erase only the mist drawn so far. The DOM never loses its gestures.
   ctx.globalCompositeOperation='destination-out';
   for(let i=wipes.length-1;i>=0;i--){
    const f=wipes[i];f.age+=dt;
    if(f.age>3){wipes.splice(i,1);continue}
    ctx.globalAlpha=(1-f.age/3)**2;ctx.fillStyle='#000';ball(f.x,f.y,13+4*(1-f.age/3))
   }
   ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1
  }
  if(phase!=='night'){
   const beam=ctx.createLinearGradient(w,0,w*.5,h*.58);
   beam.addColorStop(0,wet?'#ffc67717':'#ffd36a33');beam.addColorStop(1,'#ffc47100');
   ctx.fillStyle=beam;
   for(let i=0;i<3;i++){
    const x=w*(.2+i*.23+.035*Math.sin(clock*.4));
    ctx.beginPath();ctx.moveTo(w*.9,0);ctx.lineTo(x,h*.7);ctx.lineTo(x+w*.11,h*.7);ctx.fill()
   }
  }
  ctx.strokeStyle=light?'#6c37271c':'#f8bc7419';ctx.lineCap='round';
  for(let i=0;i<6;i++){
   ctx.lineWidth=i?1:2.5;ctx.beginPath();ctx.moveTo(i*12,i*6);
   ctx.quadraticCurveTo(i*12+16,i*6+5,i?i*12+26:103,i?i*6+(i%2?25:-7):52);ctx.stroke()
  }
  for(const b of targets)if(b.cover&&b.r){
   const x=b.x,y=b.y+b.el.offsetHeight/2,r=b.el.offsetHeight*.8;
   if(!r)continue;
   const glow=ctx.createRadialGradient(x,y,0,x,y,r);
   glow.addColorStop(0,'#ffb43800');glow.addColorStop(.64,'#ffad3926');glow.addColorStop(1,'#ffab3100');
   ctx.fillStyle=glow;ctx.fillRect(x-r,y-r,r*2,r*2)
  }
  ctx.restore()
 }
 function foliage(dt){
  if(!demo&&track!==now.key){
   track=now.key;
   const cover=targets.find(b=>b.cover&&b.r);
   if(cover&&!eco)for(let i=0;i<Math.min(3,leaves.length);i++){
    const p=leaves[i];dropLeaf(p,false);p.x=cover.x-cover.r+rand()*cover.r*2;
    p.y=cover.y+8+i*12;p.speed=52+rand()*30
   }
  }
  for(const p of leaves){
   const a=p.angle+clock*1.6,old=p.y;
   if(p.on){
    if((p.rest-=dt)<=0||!p.on.r){dropLeaf(p,false);continue}
    p.x=p.on.x+p.offset;p.y=surface(p.on,p.offset)-3
   }else{
    p.x+=dt*(wind*p.z+19*Math.sin(a));p.y+=dt*(p.speed*(1+.19*Math.sin(a*2))-windKick*53);
    if(p.x>w+12)p.x=-10;if(p.x< -12)p.x=w+10;
    if(p.y>h-6&&windKick===0){p.on={x:p.x,y:h-4,r:1,radius:0};p.offset=0;p.rest=2+rand()*2}
    for(const b of targets)if(b.cover&&Math.abs(p.x-b.x)<b.r&&windKick===0){
     const y=surface(b,p.x-b.x);
     if(old<y&&p.y>=y&&!leaves.some(q=>q.on===b)){p.on=b;p.offset=p.x-b.x;p.rest=1.6+rand()*2}
    }
   }
   ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.on?1.2:p.angle+Math.sin(a)+windKick*3);
   const size=p.z*(demo?.6:1);
   ctx.scale(size*(p.on?.84:.2+.8*Math.abs(Math.cos(a*.74))),size);
   ctx.globalAlpha=(info&&p.y>info.top&&p.y<info.bottom?.15:.78)*(p.on?Math.min(1,p.rest*2):1);
   ctx.fillStyle=p.color;ctx.fill(p.shape);ctx.strokeStyle='#7d321b99';ctx.lineWidth=.55;ctx.stroke(p.shape);
   ctx.beginPath();ctx.moveTo(0,12);ctx.lineTo(0,-7);
   for(const side of [-1,1]){ctx.moveTo(0,4);ctx.lineTo(side*6,-1)}
   ctx.strokeStyle='#ffe1a3b0';ctx.stroke();ctx.restore()
  }
  for(let i=rings.length-1;i>=0;i--){
   const f=rings[i];f.age+=dt;
   if(f.age>.7){rings.splice(i,1);continue}
   ctx.save();ctx.globalAlpha=.55*(1-f.age/.7);ctx.strokeStyle=light?'#965433':'#ffe6b7';
   ctx.beginPath();ctx.ellipse(f.x,f.y,2+f.age*25,1+f.age*7,0,0,tau);ctx.stroke();ctx.restore()
  }
 }
 // Cache the frost as a small transparent tile. No full-screen blur filter.
 let mist,frostTile,wind=0,gust=0,gustTime=0,clock=0,falling=true,period=9+rand()*6,veil=1;
 if(snow&&!eco&&!demo){
  mist=document.createElement('canvas');
  mist.width=mist.height=96;
  const haze=mist.getContext('2d'),cloud=haze.createRadialGradient(48,48,0,48,48,48);
  cloud.addColorStop(0,light?'#ffffff4d':'#b4dfff16');cloud.addColorStop(1,'#b4dfff00');
  haze.fillStyle=cloud;haze.fillRect(0,0,96,96);
  frostTile=document.createElement('canvas');
  frostTile.width=frostTile.height=192;
  const g=frostTile.getContext('2d');
  g.scale(2,2);g.strokeStyle=light?'#37769a':'#d6f4ff';g.lineCap='round';
  function branch(x,y,angle,length,level){
   const dx=Math.cos(angle)*length,dy=Math.sin(angle)*length;
   g.beginPath();g.moveTo(x,y);g.lineTo(x+dx,y+dy);
   g.lineWidth=.38+level*.24;g.stroke();
   if(level)for(const t of [.38,.64,.82])for(const side of [-1,1])
    branch(x+dx*t,y+dy*t,angle+side*Math.PI/3,length*(1-t)*.62,level-1)
  }
  for(const angle of [.12,.42,.88,1.34])branch(0,0,angle,48+rand()*40,2)
 }
 function winter(dt){
  clock+=dt;
  if((gustTime-=dt)<=0){gustTime=3+rand()*5;gust=(rand()-.5)*27}
  wind+=(gust-wind)*dt*.64;
  if(!demo&&(period-=dt)<=0){
   falling=!falling;
   period=falling?9+rand()*9:4+rand()*4
  }
  veil=Math.max(0,Math.min(1,veil+(falling?.45:-.34)*dt));
  if(!frostTile)return;
  ctx.save();
  const size=Math.min(106,w*.26,h*.16);
  ctx.drawImage(mist,w*(-.27+.29*Math.sin(clock*.13)),h*.07,w*1.35,h*.54);
  ctx.globalAlpha=.12;
  ctx.drawImage(frostTile,0,0,size,size);
  ctx.translate(w,h);ctx.rotate(Math.PI);ctx.drawImage(frostTile,0,0,size*.9,size*.9);
  ctx.restore()
 }
 function paint(t){
  if(!canvas.isConnected)return;
  frame=requestAnimationFrame(paint);
  if(document.hidden||t-last<(eco?62:32))return;
  const dt=Math.min(.09,(t-last)/1000);last=t;
  ctx.clearRect(0,0,w,h);
  if(warm){warm.paint(dt,w,h,info);return}
  if(snow)winter(dt);
  const drift=dt*(demo||now.playing?1:snow?.62:.5);
  if(snow||rain)for(const b of targets)if(b.cover){
   if(opt.hideCover){b.r=0;continue}
   const rect=b.el.getBoundingClientRect(),round=b.el.parentElement.dataset.fx!=='plain';
   b.x=rect.left+rect.width/2;b.y=rect.top;b.radius=round?rect.width/2:0;b.r=rect.width*(round?.355:.23)
  }
  if(rain)atmosphere(drift);
  const shower=rain?.55+.4*Math.sin(clock*.53):1;
  for(const p of parts){
   const old=p.y;p.y+=p.v*drift*(rain?.72+.45*shower:1);
   p.x+=snow?drift*(wind*(.62+p.layer*.26)+Math.sin(p.phase+clock*(.7+p.layer*.21))*(4+p.layer*2)):drift*(wind*.47-p.v*.095);
   if(p.x<0)p.x=w;if(p.x>w)p.x=0;
   if(p.y>h+14||p.y< -15){reset(p,false);continue}
   ctx.globalAlpha=info&&p.y>info.top-4&&p.y<info.bottom+8?.18:p.y<54&&!demo?.42:1;
   if(rain)ctx.globalAlpha*=Math.min(1,shower*1.35);
   const b=targets.find(b=>Math.abs(p.x-b.x)<b.r&&old<surface(b,p.x-b.x)&&p.y>=surface(b,p.x-b.x));
   if(b){
    if(snow)b.depth=Math.min(4.6,b.depth+.48*veil);else if(rand()<.18){
     if(b.cover&&!eco)ripple(p.x,surface(b,p.x-b.x));
     else scatter(p.x,b.y,1,false)
    }
    reset(p,false);continue
   }
   if(snow){
    const fade=Math.min(1,(h-p.y)/56,(p.y+10)/34);
    if(fade<=0||veil<=0)continue;
    const glint=p.glint?.22*Math.max(0,Math.sin(clock*1.7+p.phase))**12:0;
    ctx.globalAlpha*=veil*fade*(.37+.14*p.layer+glint);
    if(p.layer===2){
     ctx.fillStyle=light?'#5787ad40':'#c2e6ff3d';ball(p.x,p.y,p.s*1.6)
    }
    ctx.fillStyle=light?'#5485aa':'#f1faff';ball(p.x,p.y,p.s*.88)
   }else{
    ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x+.095*(4+p.s*3),p.y-4-p.s*3);
    ctx.strokeStyle=light?'#435c7566':'#c6e7ff70';ctx.lineWidth=.44+p.s*.24;ctx.stroke()
   }
  }
  ctx.globalAlpha=1;
  if(wet)glass(drift);
  if(rain)foliage(drift);
  if(snow)for(const b of targets){
   if(!b.r)continue;
   b.depth=Math.max(0,Math.min(4.6,b.depth+dt*(veil*.32-.18)));
   if(b.depth<.3)continue;
   if(b.depth>4&&rand()<dt*.45){scatter(b.x,b.y,1,false);b.depth-=.7}
   const edge=x=>surface(b,x);
   ctx.beginPath();
   for(let i=-b.r;i<b.r;i+=1){
    const mound=b.depth*Math.sqrt(1-(i/b.r)**2)*(.95+.2*Math.cos(i*.25+b.seed)+.16*Math.sin(i*.08+b.seed));
    ctx.lineTo(b.x+i,edge(i)-mound)
   }
   for(let i=b.r;i>=-b.r;i-=1)ctx.lineTo(b.x+i,edge(i)+Math.min(b.depth,1.9)*Math.sqrt(1-(i/b.r)**2)+.38);
   ctx.closePath();
   const frost=ctx.createLinearGradient(0,b.y-b.depth,0,b.y+3);
   frost.addColorStop(0,'#fff');frost.addColorStop(.65,'#f3faff');frost.addColorStop(1,'#d6e9fa');
   ctx.fillStyle=frost;ctx.fill();
   ctx.lineWidth=.6;ctx.strokeStyle='#5284aa66';ctx.stroke()
  }
  for(let i=drops.length-1;i>=0;i--){
   const d=drops[i];d.vy+=480*dt;d.y+=d.vy*dt;d.x+=d.vx*dt;d.age-=dt;
   if(d.age<=0)drops.splice(i,1);
   else{ctx.fillStyle=light?'#5086ae':'#bfddff';ball(d.x,d.y,d.ice?2.1:1.55);
    if(d.ice){ctx.fillStyle='white';ball(d.x,d.y-.5,1.7)}}
  }
 }
 resize();
 if(rain){
  for(let i=0;i<Math.ceil((wet?6:11)*amount);i++){const p={};dropLeaf(p,true);leaves.push(p)}
  autumnEvents(true)
 }
 if(wet)for(let i=0;i<(demo?2:eco?3:strong?12:8);i++){const b={};newBead(b,true);beads.push(b)}
 for(let i=0;i<count;i++){const p={};reset(p,true);parts.push(p)}
 const observer=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;
 observer?.observe(canvas);
 window.addEventListener('resize',resize);
 if(snow&&!demo){
  window.scatterSnow=shake;host.addEventListener('pointerdown',touch);Nava.snowMotionEnabled?.(!eco)
 }
 frame=requestAnimationFrame(paint);
 return ()=>{
  autumnEvents(false);warm?.stop();cancelAnimationFrame(frame);canvas.remove();observer?.disconnect();window.removeEventListener('resize',resize);
  if(snow&&!demo){
   host.classList.remove('snow603');host.removeEventListener('pointerdown',touch);delete window.scatterSnow;Nava.snowMotionEnabled?.(false)
  }
 }
}

// Resolve the window edges independently of the notification palette.
(() => {
 if(!window.Nava?.systemBars)return;
 const screen=document.querySelector('dialog'),root=document.documentElement;
 const probe=document.createElement('span');
 probe.hidden=true;root.appendChild(probe);
 function rgb(value){
  probe.style.color=value;
  const [r,g,b]=getComputedStyle(probe).color.match(/\d+/g).map(Number);
  return (r<<16)|(g<<8)|b
 }
 function syncBars(){
  const studio=document.querySelector('#choicePane.themeStudio[open]');
  const player=!studio&&screen.matches('dialog.screen[open]');
  const style=getComputedStyle(player?screen:root);
  const color=name=>style.getPropertyValue('--'+name).trim();
  let top=color('bg'),bottom=color('card');
  if(player){
   top=color('pTop');bottom=screen.dataset.pulling==='exit'?getComputedStyle(root).getPropertyValue('--card'):color('pBottom')
  }
  if(studio)bottom=top;
  if(root.classList.contains('nccontrast'))top=bottom='#000';
  const colors=[rgb(top||color('bg')),rgb(bottom||color('bg'))];
  if(syncBars.last!==colors.join()){
   syncBars.last=colors.join();Nava.systemBars(...colors)
  }
 }
 window.syncWindowColors=syncBars;
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){syncBars.last=null;syncBars()}});
 window.addEventListener('pageshow',syncBars);
 const observer=new MutationObserver(syncBars);
 document.addEventListener('DOMContentLoaded',()=>{
  const sheet=document.getElementById('choicePane');
  if(sheet)observer.observe(sheet,{attributes:true,attributeFilter:['class','open']});
  syncBars()
 });
 observer.observe(screen,{attributes:true,attributeFilter:['class','open']});
 observer.observe(root,{attributes:true,attributeFilter:['class','data-theme','data-palette','style']});
 syncBars()
})();
