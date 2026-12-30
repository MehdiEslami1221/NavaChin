'use strict';
const Themes=(()=>{
 const root=document.documentElement;
 const light=matchMedia('(prefers-color-scheme:light)');
 const ritual=m=>m==='muharram'||m==='ramadan';
 const names={carbon:['گرافیت','Graphite'],muharram:['محرم','Muharram'],ramadan:['رمضان','Ramadan'],
  classic:['کلاسیک','Classic'],seasonal:['فصلی','Seasonal'],cover:['رنگ کاور','Art colour'],custom:['رنگ‌ها','Colours'],
  dark:['تیره','Dark'],light:['روشن','Light'],system:['مثل گوشی','System'],
  spring:['بهار','Spring'],summer:['تابستان','Summer'],autumn:['پاییز','Autumn'],winter:['زمستان','Winter'],
  auto:['خودکار با تقویم شمسی','Auto · Persian calendar']
 };
 const modes=['carbon','classic','seasonal','cover','custom','muharram','ramadan'],seasons=['spring','summer','autumn','winter'];
 const hues={spring:138,summer:49,autumn:28,winter:205};
 const title=id=>L(...(names[id]||names.dark));
 const clean=o=>({
  styleMode:modes.includes(o.styleMode)?o.styleMode:(o.styleMode==null?'carbon':'classic'),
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
  const scheme=[root.dataset.palette,root.dataset.theme,root.style.getPropertyValue('--tone'),nova.contrast].join('/');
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
  stopDemo?.();stopDemo=null;
  if(box.dataset.season&&draft.intensity&&!nova.calm&&!nova.contrast&&!reduced.matches)
   stopDemo=animateSeason(box.dataset.season,draft.intensity===2,box,bright(draft));
  box.querySelector('b').textContent=label(draft);
  box.querySelector('small').textContent=draft.styleMode==='cover'&&coverHue===null?
   L('بدون کاور رنگی، بنفش استفاده می‌شه.','Violet fallback without colourful artwork.'):
   L('پیش‌نمایش رنگ‌های برنامه','App colour preview')
 }
 function choices(key,ids){
  return ids.map(id=>'<button type="button" data-field="'+key+'" data-value="'+id+'" aria-pressed="'+(draft[key]===id)+'">'+
   (key==='styleMode'?'<i aria-hidden="true"></i>':id in hues?'<i style="--swatch:'+hues[id]+'"></i>':'')+
   title(id)+(id==='carbon'?'<small>'+L('پیش‌فرض','Default')+'</small>':'')+'</button>').join('')
 }
 function themeOptions(){
  const mode=draft.styleMode;
  let extra='';
  if(mode==='seasonal'||ritual(mode)){
   extra=(ritual(mode)?'':'<div class="seasonChoices">'+choices('season',['auto',...seasons])+'</div>')+
    '<h3>'+L('جلوه‌های پلیر عادی','Normal player effects')+'</h3><div class="toneRow">'+
    [L('خاموش','Off'),L('ملایم','Gentle'),L('زیاد','Strong')].map((t,i)=>'<button data-field="intensity" data-value="'+i+'" aria-pressed="'+(draft.intensity===i)+'">'+t+'</button>').join('')+
    '</div><p>'+(ritual(mode)?L('جلوه‌های آرام خانه و پلیر عادی','Gentle effects on Home and in the normal player'):L('با تکان گوشی برف روی دکمه‌ها می‌ریزه. ذخیرهٔ باتری شدت جلوه‌ها رو کم می‌کنه. برای دیدن انیمیشن، کاهش حرکت و کنتراست بالا باید خاموش باشن.','Shake to clear snow. Battery saver reduces effects. Turn off reduced motion and high contrast to see animations.'))+'</p>'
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
   applyButton.innerHTML=wall||art&&fromPlayer?L('انجام شد','Done'):art?L('بازگشت به تم برنامه','Back to app theme'):applyText;
   body.scrollTop=0;
   slideTab(origin,target);revealPanel(body)
  }
  $('#artTab').onclick=()=>switchTab(true);
  $('#wallTab').onclick=()=>switchTab(false,true);
  if(fromPlayer){weather();switchTab(true)}
  $('#appTab').onclick=()=>switchTab(false);
  body.onclick=e=>{
   const b=e.target.closest('[data-field]');
   if(b)selectTheme(b)
  };

  $('#themeApply').onclick=()=>{
   if($('#wallSize')||fromPlayer&&$('#fxPreview'))return hidePane();
   if(body.querySelector('#fxPreview'))return switchTab(false);
   Object.assign(opt,draft);save('options',opt);apply();
   if(!fromPlayer)owner.querySelector('small').textContent=label(opt);hidePane()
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
  if(opt.styleMode==='seasonal'&&opt.season==='auto'&&Date.now()>=nextDate){
   nextDate=Date.now()+60000;apply()
  }else weather()
 }
 function weather(){
  const on=ritual(opt.styleMode)&&opt.intensity&&!nova.contrast&&!car;
  root.dataset.ornament=on?String(opt.intensity):'';
  root.classList.toggle('ritualLive',!!on&&!nova.calm&&!reduced.matches&&!document.hidden&&!motionEco&&!pane.open&&!accessDialog.open&&!!now.playing&&(!dialog.open||dialog.classList.contains('screen')));
  const enabled=opt.styleMode==='seasonal'&&opt.intensity!==0&&!nova.calm&&!nova.contrast&&!reduced.matches&&
   !document.hidden&&dialog.open&&dialog.classList.contains('screen')&&!car&&!accessDialog.open&&!pane.open;
  root.classList.toggle('winterHome',root.dataset.palette==='winter'&&!!opt.intensity&&
   !nova.calm&&!nova.contrast&&!reduced.matches&&!motionEco&&!car&&!document.hidden);
  const key=enabled?[root.dataset.palette,root.dataset.theme,opt.intensity,motionEco].join('/'):'';

  if(key===active&&(!key||$('#seasonCanvas')))return;
  stop?.();stop=null;active=key;
  if(key)stop=animateSeason(root.dataset.palette,opt.intensity===2,dialog,bright(opt))
 }
 document.addEventListener('visibilitychange',()=>{nextDate=0;if(typeof opt!=='undefined')tick()});
 function accent(offset=0){
  if(root.dataset.palette==='carbon'||ritual(root.dataset.palette)||root.dataset.theme==='light')return getComputedStyle(root).getPropertyValue(offset?'--cyan':'--purple').trim();
  if(!root.dataset.palette)return '';
  if(root.dataset.palette==='spring')return offset?'#b4e8ac':'#69c88d';
  if(root.dataset.palette==='summer')return offset?'#afe49b':'#ffd85d';
  return 'hsl('+(Number(root.style.getPropertyValue('--tone'))+offset)+',88%,'+(root.dataset.theme==='light'?'34':'76')+'%)'
 }
 return {clean,label,open,apply,network,tick,weather,current,dominant,accent}
})();


// Full-player and settings preview share one renderer. Only the player uses motion sensors.
function animateSeason(kind,strong,host,light){
 const demo=host!==dialog, snow=kind==='winter', rain=kind==='autumn', sun=kind==='summer';
 const canvas=document.createElement('canvas');
 if(!demo)canvas.id='seasonCanvas';
 canvas.setAttribute('aria-hidden','true');host.append(canvas);
 if(snow&&!demo)host.classList.add('snow603');
 const ctx=canvas.getContext('2d'),rand=Math.random,tau=Math.PI*2;
 const eco=motionEco,amount=(demo?.28:1)*(strong?1.42:1)*(eco?.64:1);
 const hour=snow?new Date().getHours():12;
 const count=Math.ceil((snow?(hour>=19||hour<6?27:23):rain?49:sun?20:19)*amount);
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
  p.leaf=rain&&rand()<.026;
  if(p.leaf)p.v*=.095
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
 function leaf(p,t){
  ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.phase+Math.sin(t*.00068+p.phase)*1.3);
  const s=p.s*(rain?3.1:2.55);
  ctx.scale(s*(.68+.26*Math.cos(t*.001+p.phase)),s);ctx.beginPath();ctx.moveTo(0,1);
  ctx.bezierCurveTo(-.95,.25,-.45,-1,0,-.96);
  ctx.bezierCurveTo(.72,-.72,.69,.32,0,1);
  ctx.globalAlpha*=.78;ctx.fillStyle=rain?(p.phase<3?'#eb8b22':'#be5422'):(p.phase<2?'#e793a8':p.phase>4?'#a4db78':'#64a47b');
  ctx.fill();ctx.lineWidth=.09;ctx.strokeStyle=rain?'#903f16aa':'#27784888';ctx.stroke();
  ctx.beginPath();ctx.moveTo(0,1);ctx.lineTo(.08,-.63);ctx.strokeStyle='#fff9';ctx.stroke();ctx.restore()
 }
 function summer(t){
  const x=w*.83,y=h*.15;
  const g=ctx.createRadialGradient(x,y,0,x,y,w*.55);
  g.addColorStop(0,'#ffdb553d');g.addColorStop(1,'#ffdf5800');
  ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  for(let i=0;i<3;i++){
   ctx.beginPath();ctx.moveTo(0,h);
   for(let j=0;j<=w+6;j+=6)ctx.lineTo(j,h-12-i*7+Math.sin(j/43+t*.00048+i)*4);
   ctx.lineTo(w,h);ctx.fillStyle=['#7dc58040','#a4d97036','#ffcd522b'][i];ctx.fill()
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
  if(sun)summer(t);
  if(snow)winter(dt);
  const drift=snow?dt*(demo||now.playing?1:.62):dt;
  if(snow)for(const b of targets)if(b.cover){
   if(opt.hideCover){b.r=0;continue}
   const rect=b.el.getBoundingClientRect(),round=b.el.parentElement.dataset.fx!=='plain';
   b.x=rect.left+rect.width/2;b.y=rect.top;b.radius=round?rect.width/2:0;b.r=rect.width*(round?.355:.23)
  }
  for(const p of parts){
   const old=p.y;p.y+=p.v*drift;
   p.x+=snow?drift*(wind*(.62+p.layer*.26)+Math.sin(p.phase+clock*(.7+p.layer*.21))*(4+p.layer*2)):dt*(rain&&!p.leaf?-p.v*.095:Math.sin(p.phase+t*.00072)*(sun?4:12)+3*Math.sin(t*.00041));
   if(p.x<0)p.x=w;if(p.x>w)p.x=0;
   if(p.y>h+14||p.y< -15){reset(p,false);continue}
   ctx.globalAlpha=info&&p.y>info.top-4&&p.y<info.bottom+8?.18:p.y<54&&!demo?.42:1;
   if(p.leaf||(!snow&&!rain&&!sun)){leaf(p,t);continue}
   if(sun){
    ctx.fillStyle=p.phase<3?'#f5ba27ba':'#7fc76cc9';
    ball(p.x,p.y,p.s*(1+.4*Math.sin(p.phase+t/1750)));continue
   }
   const b=targets.find(b=>Math.abs(p.x-b.x)<b.r&&old<surface(b,p.x-b.x)&&p.y>=surface(b,p.x-b.x));
   if(b){
    if(snow)b.depth=Math.min(4.6,b.depth+.48*veil);else if(rand()<.18)scatter(p.x,b.y,1,false);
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
  if(rain)glass(dt);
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
 resize();if(rain)for(let i=0;i<(demo?2:strong?10:6);i++){const b={};newBead(b,true);beads.push(b)}
 for(let i=0;i<count;i++){const p={};reset(p,true);parts.push(p)}
 const observer=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;
 observer?.observe(canvas);
 window.addEventListener('resize',resize);
 if(snow&&!demo){
  window.scatterSnow=shake;host.addEventListener('pointerdown',touch);Nava.snowMotionEnabled?.(!eco)
 }
 frame=requestAnimationFrame(paint);
 return ()=>{
  cancelAnimationFrame(frame);canvas.remove();observer?.disconnect();window.removeEventListener('resize',resize);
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
