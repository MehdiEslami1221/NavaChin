'use strict';
const appVersionLabel=(()=>{
 try{
  const v=Nava.appVersionName();
  if(typeof v==='string' && /^[0-9]+(?:\.[0-9]+){2}(?:[-.][a-zA-Z0-9.-]+)?$/.test(v))return 'NavaChin '+v;
 }catch(e){}
 return 'NavaChin';
})();
const $=q=>document.querySelector(q), main=$('main'), dialog=$('dialog');

const paths={
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
 heat:'M14 13.6V5a3 3 0 0 0-6 0v8.6a5 5 0 1 0 6 0 M11 9v8m0 0a1 1 0 1 0 .01 0M18 5h2m-2 4h1',
 refresh:'M20 5v6h-6M4 19v-6h6M20 11a8 8 0 0 0-15-3M4 13a8 8 0 0 0 15 3',
 bluetooth:'M6 6l12 12-6 4V2l6 4L6 18',
 home:'M3 10 12 3 21 10V21H15V14H9V21H3Z',
 search:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0M16 16l6 6',
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
 down:'M12 3v12m-5-5 5 5 5-5M3 15v2a4 4 0 0 0 4 4h10a4 4 0 0 0 4-4v-2',
 note:'M9 17V5l12-3v12M9 17a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0M21 14a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 11v6M12 7v.2',
 resetMix:'M3 11a9 9 0 1 1 2.4 7M3 5v6h6',
 arrow:'M20 12H4m7-7-7 7 7 7',play:'M6 5.2Q6 2 9 3.8l11 6.7q2.4 1.5 0 3L9 20.2Q6 22 6 18.8Z',heart:'M12 21 3 12C-2 4 7 0 12 6 17 0 26 4 21 12Z',
 close:'M5 5l14 14M5 19 19 5',flash:'M7 8h10v13H7zM9 8V2h6v6M12 14v3'
};
const tabIcons=['home','search','globe','down','note'],icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>'&#'+x.charCodeAt(0)+';');
const get=(k,f=[])=>Store5.has(k)?Store5.read(k):JSON.parse(localStorage.getItem(k)||'null')??f;
Object.assign(paths,{
 settings:'M3 6h7m4 0h7M3 18h3m4 0h11M3 12h12m4 0h2M10 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0M15 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0M6 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
 pause:'M8 5v14m8-14v14',check:'M4 13l5 5L20 6',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
 list:'M8 5h13M8 12h13M8 19h13M3 5h.2M3 12h.2M3 19h.2',up:'M12 21V5M5 12l7-7 7 7',star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z'
});
let artistFilter='',lastRefresh=0;
let en=get('en',false),tab=0,mode='',album='',filter='',query='',site='',limit=40,sort='new',jobs=[],selected=new Set(),scope=null,result=null,timer;
let fav=new Set(get('fav')),historyList=get('history'),sources=get('sources');
let recentExpanded=false;
const tracks=new Map();
for(const t of get('tracks')){
 const key=t.key||norm(t.artist+' '+t.title);
 if(!t.links||!Object.values(t.links).some(x=>cleanURL(x)))continue;
 if(t.order)rememberAlbum(t);
 tracks.set(key,{...t,key,sizes:t.sizes||{},cat:typeof t.cat==='number'?t.cat:genre(t.cat),source:t.source||''})
}
const opt=get('options',{parallel:0,wifi:get('wifi',false),quality:get('quality','128'),numbered:get('numbered',false),folder:get('folder',''),depth:100,theme:'dark',styleMode:'carbon',group:'cat'});
if(![0,1,2,3,4,5].includes(opt.parallel))opt.parallel=3;
const L=(fa,eng)=>en?eng:fa;
const formats=['fa-IR','en-US'].map(lang=>new Intl.NumberFormat(lang,{maximumFractionDigits:1}));
const num=n=>formats[+en].format(+n);
const bytes=n=>n>0?(n>=1048576?num(n/1048576)+' MB':num(n/1024)+' KB'):'';
const categories=()=>en?['Other','Devotional','Mazandarani','Remix','Traditional','Pop','Kurdish','Turkish','Rap','Rock','Instrumental','Classical']:['سایر','مداحی','مازندرانی','ریمیکس','سنتی','پاپ','کردی','ترکی','رپ','راک','بی‌کلام','کلاسیک'];
const cat=t=>t.custom||categories()[t.cat]||categories()[0];
const best=t=>Object.keys(t.links).sort((a,b)=>(Math.abs(+a-opt.quality)||(+a===+opt.quality?0:999))-(Math.abs(+b-opt.quality)||(+b===+opt.quality?0:999)))[0];
const quality=(t,q=best(t))=>isFinite(+q)?num(q)+' kbps':(t.ext||'audio').toUpperCase();
function save(k,v){try{if(Store5.has(k))return Store5.saveBatch({[k]:v});localStorage.setItem(k,JSON.stringify(v));return true}catch{toast(L('حافظه کتابخانه پر شده','Library storage is full'))}}
let libraryDirty=false;
const changedSongs5=new Set();
function persist(){
 if(!libraryDirty)return;
 const rows=Store5.has('tracks')&&changedSongs5.size?[...changedSongs5].map(k=>tracks.get(k)).filter(Boolean):[...tracks.values()];
 if(save('tracks',rows)){libraryDirty=false;changedSongs5.clear()}
}
const btn=(a,t,c='',v='',label='')=>`<button type="button" class="${c}" data-a="${a}" data-v="${esc(v)}" ${label?'aria-label="'+esc(label)+'"':''}>${t}</button>`;
const trashActions=new Set(['dropRecent','dropQueue','dropSong','removeFile','dropStat','unfav','cancel','forget']);
const mini=(a,i,label,v='',c='')=>trashActions.has(a)?btn(a,icon('bins'),'mini trashKey',v,label):btn(a,icon(i),'mini '+c,v,label);
const field=(id,ph,v='')=>`<input id="${id}" aria-label="${esc(ph)}" placeholder="${esc(ph)}" dir="auto" autocomplete="off" value="${esc(v)}">`;
const title=(t,action='')=>`<div class="row heading"><h2>${t}</h2>${action}</div>`;
const empty=(i,t,desc='')=>`<section class="empty">${icon(i)}<b>${t}</b><p>${desc}</p></section>`;
const row=(a,i,t,desc='',v='')=>btn(a,`<span class="badge">${icon(i)}</span><span class="fill">${esc(t)}<small>${esc(desc)}</small></span>${icon('arrow')}`,'row card',v);
const notice=$('#toast');
notice.setAttribute('role','status');
notice.setAttribute('aria-live','polite');
notice.setAttribute('aria-atomic','true');
function launchFailed(){toast(L('برنامه‌ای برای باز کردنش پیدا نشد','No app can open this link'))}
function dismissNotice(){
 clearTimeout(timer);
 notice.hidden=true;
 if(notice.parentNode!==document.body)document.body.append(notice)
}
function toast(text,heading=''){
 dismissNotice();
 const host=pane.open?pane:accessDialog.open?accessDialog:dialog.open?dialog:document.body;
 host.append(notice);
 notice.className=heading?'keyGuide':'';
 notice.innerHTML='<svg class="mark603" viewBox="-90 -90 180 180" aria-hidden="true"><use href="#symbol603"/></svg><div>'+(heading?'<b>'+esc(heading)+'</b>':'')+'<span>'+esc(String(text))+'</span></div>';
 translateNumbers(notice);
 notice.style.removeProperty('bottom');
 notice.hidden=false;
 const duration=heading?5300:Math.min(7000,Math.max(2200,String(text).length*65));
 notice.style.setProperty('--life',duration+'ms');
 const controls=host===dialog&&dialog.querySelector('.transport');
 if(controls){
  const y=controls.getBoundingClientRect().top;
  notice.style.bottom=Math.max(8,Math.min(innerHeight-notice.offsetHeight-8,innerHeight-y+12))+'px'
 }
 timer=setTimeout(dismissNotice,duration)
}
function toolInfo(b){
 const [symbol,detail]={
  loop15:['repeat',L('ابتدا و انتهای بخشی رو که می‌خوای تکرار بشه مشخص کن.','Set two points to loop part of this song.')],
  timer:['clock',L('انتخاب کن موسیقی چند دقیقهٔ دیگه یا در پایان همین آهنگ قطع بشه.','Stop playback after a delay or at the end of the track.')],
  voice:['mic',L('روی میکروفون بزن و یک فرمان مثل «بعدی» یا «مکث» بگو. زبان فرمان رو از تنظیمات عوض کن.','Tap and say a command like “Next” or “Pause”. Change the voice language in Settings.')],
  extras:['list',L('صف پخش رو باز کن. برای پخش یک آهنگ روی اسمش بزن یا با سطل زباله از صف حذفش کن.','See upcoming tracks, jump to a song or play only this track.')],
  savePlaying:['down',L('این آهنگ رو به صف دانلود اضافه کن تا بعداً آفلاین گوش بدی.','Queue this track for download to listen offline.')],
  music:['close',L('پخش رو متوقف می‌کنه و پخش‌کننده رو می‌بنده. برای مکث، دکمهٔ وسط رو بزن.','Stops playback and closes the player. Use the center button to pause.')]
 }[b.dataset.a];
 toast(detail,b.getAttribute('aria-label'),symbol)
}
let toolPress=null,blockTool=null;
function cancelTool(){
 if(!toolPress)return;
 clearTimeout(toolPress.timeout);
 toolPress.b.classList.remove('waitingHelp');
 toolPress=null
}
dialog.addEventListener('pointerdown',e=>{
 const b=e.target.closest('.playerTools button');
 if(!b||e.button!==0||!e.isPrimary)return;
 blockTool=null;cancelTool();
 b.classList.add('waitingHelp');
 toolPress={b,x:e.clientX,y:e.clientY,id:e.pointerId,timeout:setTimeout(()=>{
  cancelTool();
  if(!b.isConnected||!dialog.open||accessDialog.open||document.hidden)return;
  blockTool=b;toolInfo(b)
 },1800)}
});
document.addEventListener('pointermove',e=>{
 const p=toolPress;
 if(p&&e.pointerId===p.id&&Math.hypot(e.clientX-p.x,e.clientY-p.y)>12){blockTool=p.b;cancelTool()}
});
for(const event of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(event,e=>{
 if(e.pointerId===toolPress?.id)cancelTool()
});
dialog.addEventListener('contextmenu',e=>{if(e.target.closest('.playerTools'))e.preventDefault()});
dialog.addEventListener('keydown',e=>{
 const b=e.target.closest('.playerTools button');
 if(b&&e.key==='F1'){e.preventDefault();toolInfo(b)}
});
document.addEventListener('click',e=>{
 if(blockTool&&blockTool.contains(e.target)&&e.detail){e.preventDefault();e.stopImmediatePropagation();blockTool=null;return}
 if(notice.classList.contains('keyGuide'))dismissNotice()
},true);
window.addEventListener('blur',cancelTool);
document.addEventListener('visibilitychange',cancelTool);
// Child tools reuse the same dialog. Keep the origin through nested tools.
// Player tools have their own return target. Preserve the underlying route once
// for the entire player session, including track, layout and tool switches.
let playerOrigin=null,playerRoute=null;
function keepPlayerRoute(){
 if(playerRoute||playerOrigin||dialog.open&&dialog.classList.contains('screen'))return;
 const view=dialog.open?dialog.cloneNode(false):null;
 // Keep the already decoded list image available while Android reads the tags.
 const row=view&&now.key?dialog.querySelector('.localLine[data-song16="'+CSS.escape(now.key)+'"] .phoneSleeve img'):null;
 const thumb=row?.naturalWidth&&row.complete?{key:now.key,src:row.currentSrc}:null;
 const scroll=[];
 for(const node of (view?dialog:main).querySelectorAll('*')){
  if(node.scrollTop||node.scrollLeft)scroll.push([node,node.scrollTop,node.scrollLeft])
 }
 playerRoute={view,scroll,thumb,focus:document.activeElement,top:dialog.scrollTop,
  pageY:scrollY,bodyY:document.body.scrollTop,mainY:main.scrollTop,modal:dialog.matches(':modal')};
 if(!view)return;
 view.removeAttribute('id');view.inert=true;view.style.animation='none';
 while(dialog.firstChild)view.append(dialog.firstChild);
 if(!playerRoute.modal)dialog.close()
}
function revealRoute(){
 const route=playerRoute,view=route?.view;
 if(!view||view.isConnected)return;
 view.style.pointerEvents='none';view.style.zIndex='20';
 view.style.position='fixed';view.style.inset='0';view.style.margin='auto';
 dialog.after(view);
 view.scrollTop=route.top;
 for(const [el,y,x] of route.scroll){el.scrollTop=y;el.scrollLeft=x}
}
function forgetRoute(){
 playerRoute?.view?.remove();playerRoute=null
}
function restoreRoute(){
 const route=playerRoute;
 if(!route)return false;
 const {view,focus,modal}=route;
 forgetRoute();playerOrigin=null;
 if(!view){
  dialog.close()
 }else{
  if(dialog.open&&dialog.matches(':modal')!==modal)dialog.close();
  // This page was already visible behind the player. Don't fade it in twice.
  dialog.className=view.className;
  dialog.setAttribute('data-resumed','');
  for(const name of ['aria-label','data-key','data-cover']){
   if(view.hasAttribute(name))dialog.setAttribute(name,view.getAttribute(name));
   else dialog.removeAttribute(name)
  }
  dialog.style.removeProperty('--art');
  dialog.replaceChildren(...view.childNodes);
  if(!dialog.open){if(modal)dialog.showModal();else dialog.show()}
  if($('#phoneRows'))phoneCount();
  if(tab===3&&$('#qRows'))paintManager();
  refreshRows16(dialog);updateJump();dialog.scrollTop=route.top
 }
 lockPage();
 if(focus?.isConnected&&!focus.matches('input,textarea'))focus.focus({preventScroll:true});
 window.scrollTo(0,route.pageY);document.body.scrollTop=route.bodyY;main.scrollTop=route.mainY;
 for(const [el,y,x] of route.scroll){el.scrollTop=y;el.scrollLeft=x}
 applyArt();syncClocks();
 return true
}
function rememberPlayer(){
 if(dialog.open&&dialog.classList.contains('screen')){
  playerOrigin={car,action:document.activeElement?.dataset.a};
 }
}
function returnToPlayer(){
 const origin=playerOrigin;
 playerOrigin=null;
 if(!origin||!now.title||guardMode)return false;
 car=origin.car;showPlayer();
 if(origin.action)dialog.querySelector('[data-a="'+CSS.escape(origin.action)+'"]')?.focus({preventScroll:true});
 return true
}
function closeTool(){
 if(prefBack())return;
 // Keep the modal open while replacing player tools to avoid a flash of home.
 if(!playerOrigin||!dialog.matches(':modal')||!returnToPlayer())dialog.close()
}
function pop(t,body){
 dialog.removeAttribute('data-resumed');
 rememberPlayer();
 dialog.removeAttribute("aria-label");
 dialog.dataset.cover='';dialog.style.removeProperty('--art');dialog.className=body.includes('id="shelfRows"')?'shelfDialog':'';
 dialog.innerHTML=`<div class="row"><h2>${t}</h2>${mini('close','close',L('بستن','Close'))}</div>${body}`;
 const page=dialog.classList.contains('shelfDialog');
 if(dialog.open&&dialog.matches(':modal')===page)dialog.close();
 if(!dialog.open){if(page)dialog.show();else dialog.showModal()}
 dialog.scrollTop=0;lockPage()
}
function network(){
 const n=Nava.network();
 Themes.network(n);
 qText($('#net'),n==='VPN'?'● VPN':n==='offline'?L('آفلاین','Offline'):L('● آنلاین','● Online'))
}
function reset(){resultFilters={source:"",quality:"",saved:""};artistFilter='';mode='';filter='';album='';selected.clear();limit=40}
function go(i,offerLink=true){if(guardMode)return;
 forgetRoute();
 playerOrigin=null;
 if(run&&i!==1)run.autoSong=false;
 const prev=tab;
 if(i!==prev&&(i===3||prev===3))resetDownloads();
 recentExpanded=false;
 tab=i;reset();document.body.scrollTop=0;window.scrollTo(0,0);draw();
 clipRequest=null;
 if(offerLink&&i===2&&prev!==2)suggestSite();
 if(nova.calm||prev===i||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const x=Math.sign(i-prev)*(en?1:-1)*10;
 main.animate([{opacity:.32,transform:'translateX('+x+'px)'},{opacity:1,transform:'none'}],{duration:245,easing:'cubic-bezier(.2,.8,.2,1)'});

}
function back(){
 if(liveRadar.sheet.open){liveRadar.dismiss();return true}
 if(pane.open&&!(accessDialog.open&&$('#syncCover'))){dismissPane();return true}
 if($('#results')&&selected.size&&!dialog.open&&!pane.open&&!accessDialog.open){selected.clear();results();return true}
 if(tab===3&&!dialog.open&&!pane.open&&!accessDialog.open){
  if(selectingDownloads){selectDownloads();return true}
  if(queueSearch){toggleSearch();return true}
 }
 if(dialog.open&&!accessDialog.open&&dialog.querySelector('#phoneRows')){if(selectPhone){exitSelect();return true}if(phoneFolder){phoneUp();return true}}if(guardMode){guardHint();return true}if($("#guardPick")){releaseGuard();return true}if(accessDialog.open)closeAccess();else if(dialog.open&&$('.homeGrip'))dismissPlayer();else if(dialog.open)closeTool();else if(tab)go(0);else exitPrompt();return true}
let jobsRevision=0,progressOnly=false;
function syncJobs(){
 progressOnly=false;
 if(!Nava.changes){
  const next=Nava.jobs();
  if(next===JSON.stringify(jobs))return false;
  jobs=JSON.parse(next);queueDirty=true;return true
 }
 const raw=Nava.changes(jobsRevision);
 if(!raw)return false;
 const [stamp,full,changed]=JSON.parse(raw);
 jobsRevision=stamp;
 if(full){
  if(jobsRevision&&jobs.length&&changed.some(j=>j.state==='done')){
   const active=new Set(jobs.filter(j=>j.state!=='done').map(j=>j.id));
   for(const j of changed)if(j.state==='done'&&active.has(j.id))Knowledge5.downloaded(j)
  }
  jobs=changed
 }else{
  progressOnly=changed.every(row=>{
   const j=jobs[row.position];
   return j&&j.id===row.id&&j.state===row.state&&j.size===row.size&&j.error===row.error&&j.downloadHost===row.downloadHost
  });
  for(const row of changed){
   const old=jobs[row.position];
   if(row.state==='done'&&old.state!=='done'&&row.id===old.id)Knowledge5.downloaded({...old,...row});
   Object.assign(old,row)
  }
 }
 if(full||!progressOnly)queueDirty=true;
 return full||changed.length>0
}
function currentJobs(){syncJobs();return jobs}
$('#brandTap').onclick=animateBrand;
// The native launch view and the local page cover the same viewport. Read the
// actual SVG after layout so RTL, tablet gutters and short screens all line up.
window.launchBrand=hide=>{
 const mark=$('#brandTap .mark603');
 if(!mark)return null;
 const restore=()=>{mark.style.removeProperty('visibility')};
 clearTimeout(launchBrand.restoreTimer);
 if(!hide){restore();return null}
 if(tab!==0||document.hidden||document.querySelector('dialog[open]')||
    !document.body.classList.contains('rendered21'))return null;
 const r=mark.getBoundingClientRect();
 if(!r.width||!r.height||r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight||
    getComputedStyle(mark).visibility!=='visible')return null;
 mark.style.visibility='hidden';
 launchBrand.restoreTimer=setTimeout(restore,2000);
 return [r.left/innerWidth,r.top/innerHeight,r.right/innerWidth,r.bottom/innerHeight]
};
function animateBrand(event){
 if(nova.calm||motionEco||reduced.matches)return;
 const mark=event.currentTarget.querySelector('.mark603');
 mark.getAnimations().forEach(a=>a.cancel());
 mark.animate([{transform:'scale(1)'},{transform:'scale(.91)',offset:.22},
  {transform:'scale(1.05)',filter:'brightness(1.28)',offset:.57},{transform:'scale(1)'}],
  {duration:520,easing:'ease-in-out'})
};
function draw(){novaAppearance();refreshPower6();
 const html=document.documentElement;
 html.style.setProperty("--nav-x",String((en?1:-1)*100*tab)+"%");
 html.lang=en?'en':'fa';html.dir=en?'ltr':'rtl';Themes.apply();
 const launchKey=html.lang;
 if(draw.launchKey!==launchKey){
  draw.launchKey=launchKey;
  Nava.launchPreferences?.(en)
 }
 $('#info').innerHTML=icon('settings');$('#info').ariaLabel=L('تنظیمات','Settings');network();
 const nav=$('nav');
 if(nav.lang!==html.lang||!nav.children.length){
  nav.lang=html.lang;
  nav.innerHTML=(en?['Home','Search','Sites','Queue','Library']:['خانه','جستجو','منابع','دانلودها','کتابخانه'])
   .map((n,i)=>btn('go',icon(tabIcons[i])+n,'',i)).join('')
 }
 for(const button of nav.children){
  const active=+button.dataset.v===tab;
  button.classList.toggle('active',active);
  if(active)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current')
 }
 syncJobs();
 document.body.classList.toggle('downloadsOpen',tab===3);
 main.innerHTML=[home,search,sites,downloads,library][tab]();
 if(tab===3)bindDownloads();
 syncRecentRows();
 updateLive();results()
}
let webListening=false;
function askMusic(){
 if(webListening)return;
 explainOnce('musicSpeech',()=>{
  webListening=true;
  try{beginVoice(en?'en-US':'fa-IR',true)}catch{voiceResult('#missing')}
 })
}
function heardMusic(raw){
 webListening=false;
 if(tab!==1&&tab!==0)return;
 if(raw==='#missing')return toast(L('سرویس گفتار در دسترس نیست. اسم آهنگ رو تایپ کن.','Speech unavailable. Type the music name.'));
 if(!raw)return;
 const intent=spokenMusic(Knowledge5.corrected(raw));
 if(!intent)return toast(L('اسم آهنگ یا خواننده رو بگو، مثلاً «نقاب از سیاوش قمیشی».','Say the title or artist, for example “Neghab by Siavash Ghomayshi”.'));
 if(run)stopSearch();
 query=intent.text;begin(true,false,intent)
}
function heardLabel(){
 const i=(run||result)?.intent;if(!i||i.text!==query)return '';
 const kind=i.kind==='album'?L('آلبوم','Album'):i.kind==='song'?L('آهنگ','Song'):L('جست‌وجو','Search');
 return '<div class="heard">'+icon('mic')+'<span>'+[i.title&&kind+' · <bdi>'+esc(i.title)+'</bdi>',i.artist&&L('خواننده','Artist')+' · <bdi>'+esc(i.artist)+'</bdi>'].filter(Boolean).join('　')+'</span></div>'
}
function searchBar(){
 return '<div class="bar musicAsk">'+mini('askMusic','mic',L('جست‌وجوی صوتی آهنگ یا آلبوم','Search music by voice'),'','askMic')+field('q',L('خواننده، آهنگ یا آلبوم','Artist, song or album'),query)+mini('search','arrow',L('جستجو','Search'),'','primary')+'</div>'
}
// Reuse the job objects updated in place by syncJobs during progress changes.
let sourceJobs,sourceIndex;
function searchSite(t,j){
 const hostname=sourceHost(t,j);
 return hostname?'<small class="searchSite" data-url><bdi dir="ltr">'+esc(hostname)+'</bdi></small>':''
}
function sourceHost(t,j){
 if(opt.showSources!==true)return "";
 if(!t?.key||String(t.key).startsWith('file:'))return '';
 if(!j){
  if(sourceJobs!==jobs){
   sourceJobs=jobs;
   sourceIndex=new Map(jobs.map(job=>[job.key,job]))
  }
  j=sourceIndex.get(t.key)
 }
 const track=tracks.get(t.key)||t;
 const links=track.links||{};
 const q=j?.quality&&links[j.quality]?j.quality:best({links});
 for(const value of [j?.downloadHost&&"https://"+j.downloadHost,track.origins?.[q],track.source,links[q],t.url]){
  if(!value)continue;
  try{
   const url=new URL(value);
   if(/^https?:$/.test(url.protocol)&&url.hostname)
    return url.hostname.replace(/^www[.]/,'')
  }catch{}
 }
 return ''
}
// Keep cover geometry stable when Android returns a thumbnail or a missing image.
function recordCover(t,kind='listCover'){
 const key=t?.key||'',phone=kind==='phoneSleeve',pick=kind==='pickCover';
 let angle=0;
 for(const c of String(key))angle=(angle*31+c.charCodeAt(0))%360;
 const id=t?.id||(String(key).startsWith('file:')?key:'');
 const src=phone?(Nava.deviceFile?'phone-art/'+encodeURIComponent(key)+'?m='+(+t.modified||0):''):
  key&&key===now.key&&/^[a-f0-9-]{36}$/.test(now.cover||'')?'cover/'+now.cover:
  id?'pick-art/'+encodeURIComponent(id):'';
 return '<span class="recordCover '+kind+'" style="--tilt:'+angle+'deg" aria-hidden="true">'+
  '<span class="pickVinyl"><svg viewBox="-83 -47 166 94"><use href="#brandPath" stroke="url(#logo603)"/></svg></span>'+
  (src?'<img '+(pick?'':'loading="lazy" ')+'decoding="async" alt="" src="'+src+'">':'')+
  (pick?'<span class="pickControl">'+icon('play')+'<span class="pickBars"><i></i><i></i><i></i><i></i><i></i></span></span>':'')+'</span>'
}
// Home and local search share these cards. Download jobs may store a
// numbered "artist - title" filename even when individual tags are available.
function pickLabels(t){
 const track=tracks.get(t.key);
 let artist=firstLabel(t.artist,track?.artist);
 let title=firstLabel(track?.title,t.title);
 const parts=title.split(/\s+[-–—]\s+/);
 if(parts.length>2&&/^\d{3,}$/.test(parts[0]))parts.shift();
 if(parts.length>1){
  if(artist){
   if(norm(parts[0])===norm(artist))parts.shift();
   else if(norm(parts.at(-1))===norm(artist))parts.pop()
  }else if(t.id&&!String(t.id).startsWith('file:')&&!/^\d+$/.test(parts[0])){
   artist=firstLabel(parts.shift())
  }
  title=parts.join(' – ')
 }
 return {title:title||L('بدون عنوان','Untitled'),artist}
}
function row13(t){
 const {title,artist}=pickLabels(t);
 const art=recordCover(t,'pickCover')+badge9(t,tab===1);
 const copy='<span class="pickCopy"><b><bdi>'+esc(title)+'</bdi></b><small><bdi>'+esc(artist)+'</bdi></small></span>';
 return '<div class="pickCard" data-v="'+esc(t.key)+'">'+btn('pick9',art+copy,'pick9 musicRow17',t.key)+rowArrow(title)+'</div>'
}
function resumeCandidate(){
 if(!resumePoint||nova.privateMode||now.title)return null;
 const item=resolveKeys([resumePoint.key])[0];
 return item&&(item.id||Nava.network()!=='offline')?item:null
}
function horizon(){
 const live=!!now.title,previous=resumeCandidate();
 const label=previous?L('آخرین آهنگ','Last track')+' · '+clock(resumePoint.ms):live?(now.playing?L('در حال پخش','Now playing'):L('مکث','Paused')):L('پخش سریع','Quick play');
 const art=get('design15','auto')==='auto'&&/^[a-f0-9-]{36}$/.test(now.cover||'')?'<img class="sleeve13" alt="" src="cover/'+now.cover+'">':'<div aria-hidden="true" class="tape13"><i></i><div class="paper13"><em>NAVA MIX</em><div><b></b><span></span><b></b></div></div></div>';
 const design=get('design15','auto');
 return '<section '+(live?'data-a="fullPlayer" ':'')+'class="deck13 '+(now.playing&&!nova.calm?'moving15':'')+'">'+btn(live?'fullPlayer':'theme15',design==='record'?'<i class="record15"></i>':design==='bars'?'<i class="bars15">'+Array.from({length:11},(_,n)=>'<em style="animation-delay:-'+n*.19+'s"></em>').join('')+'</i>':art,'theme15','',live?L('پخش‌کننده','Player'):L('تغییر طرح پخش','Player design'))+'<small>'+icon('wave')+label+'</small>'+
 btn(live?'fullPlayer':'shelf','<bdi>'+esc(previous?playingName(previous):live?playingName(now):L('موسیقی من','My music'))+'</bdi>','title13')+
 '<div class="row">'+(live?btn('music',icon(now.playing?'pause':'play'),'action13 '+(now.playing?'pause22':'play22'),'toggle',now.playing?L('مکث','Pause'):L('ادامهٔ پخش','Resume playback'))+mini('studio','wave',L('تنظیم صدا','Sound settings'),'','studio13'):
 previous?btn('continue600',icon('play')+L('ادامهٔ پخش','Resume'),'action13')+mini('shelf','list',L('انتخاب آهنگ','Choose music'),'','studio13'):
 btn('mixPlay',icon('play')+(jobs.some(j=>j.state==='done')?L('پخش تصادفی','Shuffle'):L('انتخاب آهنگ','Choose music')),'action13'))+'</div></section>'
}
function home(){
 const rows=songList(true).slice(0,4);
 const shortcuts=[['phoneMusic','phoneNote',L('موسیقی گوشی','Phone music'),''],['lists','list',L('پلی‌لیست','Playlists'),''],['topShelf','star',L('پُرپخش‌ها','Top plays'),''],['go','chain',L('از لینک','By URL'),'2']];
 const genres=[['پاپ ایرانی','Persian pop','پاپ جدید'],['بی‌کلام','Instrumental','موسیقی بی کلام'],['محلی','Folk','آهنگ محلی'],['سنتی','Classical','موسیقی سنتی'],['ریمیکس','Remix','ریمیکس'],['مداحی','Maddahi','مداحی']];
 return '<div class="house13">'+searchBar()+'<div id="homeMix">'+horizon()+'</div><div class="tools13">'+shortcuts.map(([a,k,n,v])=>btn(a,icon(k)+'<span>'+n+'</span>','',v)).join('')+'</div>'+
 (rows.length?'<div class="row"><h2 class="fill" id="picksHeading">'+L('منتخب من','My music picks')+'</h2>'+btn('shelf',L('مشاهده همه','See all'),'text')+'</div><div class="picks9" role="group" aria-labelledby="picksHeading">'+rows.map(row13).join('')+'</div>':'')+
 '<h2>'+L('کدوم سبک رو دوست داری؟','Explore by genre')+'</h2><div class="covers13">'+genres.map(([fa,eng,term],i)=>btn('discover11','<span aria-hidden="true"></span><b>'+L(fa,eng)+'</b>','genre13 g'+i,L(term,eng))).join('')+'</div>'+
 recent()+
 '<footer>'+btn('about','mage.code  ·  '+appVersionLabel,'text')+'</footer></div>'
}
// Backups from build 638 may still reference retired artwork.
function coverSkin(value){
 return ['muharramKarbala','ramadanCrescent'].includes(value)?'plain':value
}
function coverModes(){
 return [['radial',L('مدار ضربان','Orbit beats')],['comets',L('دنباله‌دار','Comets')],['tides',L('موج ابریشمی','Silk waves')],['stars',L('ستاره‌باران','Starlight')],
 ['aurora',L('شفق','Aurora')],['notes',L('بارش نت','Notes')],['orbit',L('مدار','Orbit')],
 ['halo',L('هاله','Halo')],['vinyl',L('صفحه','Vinyl')],['pulse',L('موج','Pulse')],
 ['solar',L('غروب','Sunset')],['spectrum',L('طیف','Spectrum')],['prism',L('منشور','Prism')],['eclipse',L('کسوف','Eclipse')],['petals',L('گلبرگ','Petals')],['plain',L('ساده','Still')]]
}
const pulseMeter=new PulseMeter();
const fxPrefs={response:65,sensitivity:60,glow:65,motion:55,auto:true,eco:false,...get('fxPrefs',{})};
let artHue='',colorKey='',liveAudio=false,coverRequest=false;
function artColor(key=dialog.dataset.cover||''){
 if(colorKey===key)return;
 colorKey=key;artHue='';
 if(!key)return;
 const image=new Image();
 image.onload=()=>{
  if(key!==colorKey)return;
  try{
   const c=document.createElement('canvas');c.width=c.height=12;
   const ctx=c.getContext('2d');ctx.drawImage(image,0,0,12,12);
   const pixels=ctx.getImageData(0,0,12,12).data;
   let score=0;
   for(let i=0;i<pixels.length;i+=4){
    const rgb=[pixels[i],pixels[i+1],pixels[i+2]],max=Math.max(...rgb),min=Math.min(...rgb);
    if(max-min>score+1){
     score=max-min;
     artHue=score<28?'':'rgb('+rgb.map(v=>Math.round(95+160*(v-min)/score)).join(',')+')'
    }
   }
  }catch{artHue=''}
  refreshCover630()
 };
 image.src='cover/'+key
}
function coverMenu(){
 if(guardMode||opt.hideCover||!dialog.open||!$('.playerBody .artBox')||accessDialog.open)return;
 save('coverLearn15',true);
 if(!pane.open)Themes.open($('.playerBody .artBox .sleeve'),true)
}
// Static miniatures for the picker only. Coordinates are centered on the record.
function coverMiniature(mode){
 const a='var(--purple)',b='var(--cyan)',c='var(--petal)',ink='var(--bg)';
 const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
 const turn=(deg,body)=>`<g transform="rotate(${deg})">${body}</g>`;
 const dot=(x,y,r,color)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
 const line=(d,color,width=2)=>`<path d="${d}" stroke="${color}" stroke-width="${width}"/>`;
 const ring=(r,color,width=2)=>`<circle r="${r}" stroke="${color}" stroke-width="${width}"/>`;
 const glint=(x,y,s,color)=>`<path transform="translate(${x} ${y}) scale(${s})" fill="${color}" d="M0-9Q1-1 8 0Q1 1 0 9Q-1 1-8 0Q-1-1 0-9"/>`;
 const record=dot(0,0,14,'var(--disc)')+dot(0,0,5,a)+dot(0,0,1.8,ink);
 const rays=(n,r,h,color)=>repeat(n,i=>turn(i*360/n,line('M0 -'+r+'v-'+h(i),color(i),2.6)));
 let art=record;
 switch(mode){
  case 'radial':
   art+=ring(16,a)+rays(28,20,i=>3+i%4, i=>i%3?a:b)+dot(19,-17,4,b)+dot(-19,17,4,a);break;
  case 'comets':
   art+=repeat(3,i=>turn(i*120,`<path fill="${[a,b,c][i]}" d="M-23-6Q-15-30 6-26L5-20Q-11-25-23-6"/>`+dot(6,-23,4.6,[a,b,c][i])+dot(6,-23,2,ink)));break;
  case 'tides':
  case 'aurora': {
   const silk=mode==='tides';
   art+=repeat(silk?3:6,i=>turn(i*(silk?26:14),`<path opacity="${silk?.95:.48}" stroke="${i%2?a:b}" stroke-width="${silk?2.3:4}" d="M0-26C13-26 13-16 21-9S29 12 16 15S6 28-8 25S-14 15-23 7S-25-10-15-14S-11-26 0-26Z"/>`));
   if(!silk)art+=glint(14,-17,1.2,b);
   break
  }
  case 'stars':
   art+=glint(14,-15,1.6,a)+glint(-18,10,1.1,b)+glint(-14,-16,.8,c)+glint(10,19,.9,a)+dot(-3,24,2,c)+dot(22,4,2,b)+dot(-24,-4,2,a);break;
  case 'notes':
   art+=repeat(3,i=>turn(i*120,`<g transform="translate(0 -21) rotate(${-i*120-12})">${line('M-3 5V-6L7-8V3',[a,b,c][i],3)+dot(-6,5,4,[a,b,c][i])+dot(4,3,4,[a,b,c][i])}</g>`))+dot(-20,-12,2,b)+dot(19,-9,2,c);break;
  case 'orbit':
   art+=ring(17,b)+ring(25,a,1.6)+dot(18,-17,5,b)+dot(-17,18,4,c);break;
  case 'halo':
   art+='<g opacity=".18">'+ring(21,a,13)+'</g>'+ring(21,a,4)+line('M-21 0A21 21 0 0 1 0-21',b,4);break;
  case 'vinyl':
   art=dot(0,0,26,'#242338')+ring(25,'#9095be')+ring(19,'#66688e')+ring(14,'#55587a')+dot(0,0,10,c)+dot(0,0,3,'#242338')+line('M-20-9L-13-6M13 6L20 9','#ccd4ff',3);break;
  case 'pulse':
   art+=rays(32,16,i=>[4,7,12,8,6,3,6,9][i%8],i=>i%8<4?a:b);break;
  case 'solar':
   art=dot(0,0,17,'var(--sun)')+line('M-16 5H16M-12 11H12',ink,2.5)+rays(20,21,i=>i%2?3:7,i=>i%2?c:'var(--sun)');break;
  case 'spectrum':
   art=repeat(11,i=>{const h=[5,10,16,8,13,24,18,9,14,7,4][i];return line('M'+(i*5-25)+' -'+h+'v'+2*h,`hsl(${183+i*15},78%,var(--tone))`,3.6)});break;
  case 'prism':
   art+=repeat(3,i=>turn(i*20,line('M0-28L24-14V14L0 28L-24 14V-14Z',[a,b,c][i],2.2)));break;
  case 'eclipse':
   art=dot(0,0,23,b)+dot(-4,3,22,'#202339')+ring(23,a,1.4)+glint(16,-17,1.5,a);break;
  case 'petals':
   art+=repeat(9,i=>turn(i*40,`<path fill="${[c,a,b][i%3]}" d="M0-16Q-10-29 0-27Q10-29 0-16"/>`));break;
  case 'plain':
   art='<rect x="-22" y="-22" width="44" height="44" rx="9" fill="var(--disc)"/>'+ring(14,a)+dot(0,0,4,b);break
 }
 return `<span class="swatch" aria-hidden="true"><svg viewBox="-32 -32 64 64" fill="none" stroke-linecap="round" stroke-linejoin="round" focusable="false">${art}</svg></span>`
}
function coverControls(){
 const slider=(key,label)=>'<label class="fxRange"><span>'+label+'</span><input type="range" dir="ltr" min="0" max="100" step="1" aria-label="'+label+'" data-fxp="'+key+'" value="'+fxPrefs[key]+'" style="--level:'+fxPrefs[key]+'%"><output>'+num(fxPrefs[key])+'</output></label>';
 const flag=(key,label)=>'<label class="fxFlag">'+label+'<input type="checkbox" role="switch" data-fxp="'+key+'" '+(fxPrefs[key]?'checked':'')+'></label>';
 return `
 <small class="tip15">${L("تغییرات کاور بلافاصله ذخیره می‌شن و تم برنامه رو عوض نمی‌کنن.","Cover changes save instantly without changing the app theme.")}</small><div id="fxPreview" aria-hidden="true"><div class="artBox"><div class="sleeve"><div class="disc"></div></div></div></div>
 <button type="button" data-a="syncCover" id="syncCover">${icon('wave')}<span></span></button>
 <div class="coverChoices">${coverModes().map(([v,t])=>btn('coverStyle',coverMiniature(v)+t,'',v)).join('')}</div>
 <div class="fxPanel">${slider('response',L('واکنش کاور به صدا','Cover response'))}${slider('sensitivity',L('حساسیت ضرب','Sensitivity'))}${slider('glow',L('شدت نور','Glow'))}${slider('motion',L('تپش کاور','Pulsation'))}
 ${flag('auto',L('رنگ از تصویر آهنگ','Match artwork'))}${flag('eco',L('حالت کم‌مصرف','Battery saver'))}</div>`
}
function syncState(){
 const b=$('#syncCover');if(!b)return;
 const text=nova.calm||reduced.matches?L('کاهش حرکت فعاله','Reduced motion is on'):
 !reactAudio?L('پیش‌نمایش نمونه · فعال‌سازی هماهنگی با آهنگ','Demo · Enable music sync'):
 !now.playing?L('هماهنگی فعاله · پخش متوقفه','Sync on · Paused'):
 liveAudio?L('هماهنگ با آهنگ · خاموش کردن','Synced · Turn off'):L('سیگنال در دسترس نیست · خاموش کردن','No signal · Turn off');
 if(b.lastElementChild.textContent!==text)b.lastElementChild.textContent=text;
 b.disabled=nova.calm||reduced.matches;b.setAttribute('aria-pressed',String(reactAudio))
}
function syncCover(){
 if(!reactAudio&&permission('mic')!=='on'){
  closeAccess();
  explain('wave',L('هماهنگی با آهنگ','Music sync'),L('اندروید برای تحلیل صدای همین پلیر مجوز میکروفون می‌خواد. نواچین صدای محیط رو ضبط نمی‌کنه.','Android requires microphone permission to analyze this player’s output. Ambient sound is not recorded.'),L('ادامه','Continue'),()=>{
   coverRequest=true;
   if(permission('mic')==='settings')window.addEventListener('focus',()=>setTimeout(()=>{if(coverRequest){refreshAccess();coverRequest=false;coverMenu()}},300),{once:true});
   Nava.managePermission('mic')
  });return
 }
 reactAudio=!reactAudio;save('reactAudio',reactAudio);
 if($('#reactAudio'))$('#reactAudio').checked=reactAudio;
 clearPulse();syncState()
}
document.addEventListener('input',e=>{
 const field=e.target,key=field.dataset.fxp;if(!key)return;
 fxPrefs[key]=field.type==='checkbox'?field.checked:+field.value;
 if(field.type==='range'){
  field.style.setProperty('--level',field.value+'%');
  field.nextElementSibling.textContent=num(field.value)
 }
 save('fxPrefs',fxPrefs);
 refreshCover630()
});
let coverHold;
function cancelCover(){
 if(!coverHold)return;
 clearTimeout(coverHold.timer);coverHold.box.classList.remove('holding');coverHold=null
}
dialog.addEventListener('pointerdown',e=>{
 const box=e.target.closest('.playerBody .artBox .sleeve');
 cancelCover();
 if(!box||guardMode||opt.hideCover||pane.open||!e.isPrimary||e.button!==0)return;
 box.setPointerCapture?.(e.pointerId);
 box.classList.add('holding');
 coverHold={box,id:e.pointerId,x:e.clientX,y:e.clientY,timer:setTimeout(()=>{
  cancelCover();
  if(box.isConnected&&!document.hidden)coverMenu()
 },3000)}
});
dialog.addEventListener('pointermove',e=>{
 const h=coverHold;
 if(h&&e.pointerId===h.id&&Math.hypot(e.clientX-h.x,e.clientY-h.y)>12)cancelCover()
});
for(const event of ['pointerup','pointercancel','lostpointercapture','close'])dialog.addEventListener(event,cancelCover,true);
dialog.addEventListener('contextmenu',e=>{if(e.target.closest('.playerBody .artBox'))e.preventDefault()});
dialog.addEventListener('keydown',e=>{
 if(e.target.closest('.playerBody .artBox .sleeve')&&['Enter',' '].includes(e.key)){e.preventDefault();coverMenu()}
});
// The cover radius is 100 design units. Keep motion independent of microphone access.
function coverResolution(canvas){
 const eco=motionEco||fxPrefs.eco;
 return Math.min(eco?660:1440,Math.ceil(canvas.clientWidth*(devicePixelRatio||1)*(eco?1:1.28)))
}
function drawCover630(canvas,fx,t,level,bands){
 const ctx=canvas.getContext('2d'),tau=2*Math.PI;
 const size=coverResolution(canvas);
 if(!size)return;
 if(canvas.width!==size)canvas.width=canvas.height=size;
 ctx.setTransform(size/320,0,0,size/320,size/2,size/2);
 ctx.clearRect(-160,-160,320,320);
 const css=getComputedStyle(canvas),light=document.documentElement.dataset.theme==='light';
 const ink=css.getPropertyValue('--purple').trim(),sky=css.getPropertyValue('--cyan').trim();
 const a=(fxPrefs.auto&&!['muharram','ramadan'].includes(opt.styleMode)&&document.documentElement.dataset.theme!=='light'&&artHue)||Themes.accent()||ink,b=Themes.accent(20)||sky;
 const c=light?'#81518b':'#ffbee1',white=light?'#382a63':'#fff7ee';
 const palette=[a,b,c,white],sin=Math.sin,cos=Math.cos;
 const gradient=ctx.createLinearGradient(-94,-92,90,104);
 gradient.addColorStop(0,b);gradient.addColorStop(.5,a);gradient.addColorStop(1,c);
 const motion=fxPrefs.motion/100,power=level*motion;
 // Use different parts of the spectrum around the rim, joining the seam smoothly.
 const sound=q=>motion*sampleBand(bands,.5-.5*cos(q));
 ctx.lineCap='round';ctx.lineJoin='round';
 function line(color,w,opacity){
  ctx.strokeStyle=color;ctx.lineWidth=w;ctx.globalAlpha=opacity;ctx.stroke()
 }
 function arc(r,start,len,color,w,alpha){
  ctx.beginPath();ctx.arc(0,0,r,start,start+len);line(color,w,alpha)
 }
 function point(x,y,r,color,alpha=1){
  ctx.globalAlpha=alpha;ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill()
 }
 function glint(x,y,r,color,alpha){
  ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,y);ctx.fillStyle=color;
  ctx.beginPath();ctx.moveTo(0,-r);
  for(let k=0;k<4;k++){ctx.quadraticCurveTo(0,0,r,0);ctx.rotate(tau/4)}
  ctx.fill();ctx.restore()
 }
 function note(variant){
  ctx.beginPath();ctx.ellipse(-3,5,3.6,2.35,-.42,0,tau);ctx.fill();
  ctx.beginPath();ctx.moveTo(0,4);ctx.lineTo(0,-8);
  if(variant===1)ctx.bezierCurveTo(0,-5,7,-5,4,1);
  if(variant>=2){
   ctx.lineTo(8,-10);ctx.lineTo(8,2);ctx.moveTo(0,-6);ctx.lineTo(8,-8);
   if(variant===3){ctx.moveTo(0,-3);ctx.lineTo(8,-5)}
  }
  ctx.stroke();
  if(variant>=2){ctx.beginPath();ctx.ellipse(5,3,3.6,2.35,-.42,0,tau);ctx.fill()}
 }
 if(fx==='notes'||fx==='petals'){
  const notes=fx==='notes',n=notes?12:23;
  for(let i=0;i<n;i++){
   const u=(i*.618+t*(.14+.017*(i%4)))%1;
   const angle=i*2.4+.15*sin(t*.82+i)+u*.17;
   const r=104+u*32+power*5+sound(angle)*8,s=(.64+.21*sin(i*7)+power*.22+sound(angle)*.34)*(notes?1:.85);
   ctx.save();ctx.translate(cos(angle)*r,sin(angle)*r-4*u);ctx.rotate(notes?.35*sin(i+t):angle+t*.56);
   ctx.scale(s,notes?s:s*(.72+.26*sin(i+t*1.6)));
   ctx.globalAlpha=Math.pow(sin(Math.PI*u),.68);
   ctx.fillStyle=ctx.strokeStyle=palette[i%4];ctx.lineWidth=1.65;
   if(notes)note(i%4);
   else{
    ctx.beginPath();ctx.moveTo(0,7);ctx.bezierCurveTo(-7,0,-5,-10,0,-6);ctx.bezierCurveTo(5,-10,7,0,0,7);ctx.fill();
    ctx.beginPath();ctx.moveTo(0,6);ctx.quadraticCurveTo(1,0,0,-4);line(white,.55,ctx.globalAlpha*.75)
   }
   ctx.restore()
  }
 }else if(fx==='radial'){
  const first=(fxPrefs.auto&&!['muharram','ramadan'].includes(opt.styleMode)&&document.documentElement.dataset.theme!=='light'&&artHue)||css.getPropertyValue('--pA').trim()||a;
  const last=css.getPropertyValue('--pB').trim()||b;
  const rim=ctx.createLinearGradient(-90,-68,88,65);
  rim.addColorStop(0,first);rim.addColorStop(1,last);
  arc(102,0,tau,rim,.85,.82);
  arc(140,0,tau,rim,.7,.11);
  arc(129,0,tau,rim,.65,.24);
  for(let i=0;i<116;i++){
   const q=i*tau/116-Math.PI/2;
   const breathing=motion*(1.8*sin(5*q-t*1.6)+1.2*cos(11*q+t)+sin(18*q-t*2));
   const r=Math.min(125,115+breathing+sound(q)*9+power*2);
   ctx.beginPath();ctx.moveTo(106*cos(q),106*sin(q));ctx.lineTo(r*cos(q),r*sin(q));
   line(rim,1.55,.84+.15*power)
  }
  for(let i=0;i<2;i++){
   const q=t*.16*motion-1.06+i*3;
   const color=i?last:first;
   arc(123,q+.04,1.01,color,.78,.37);
   arc(129,q-1.66,1.66,color,1,.95);
   const x=129*cos(q),y=129*sin(q);
   point(x,y,5+power*2,color,fxPrefs.glow*.003);
   point(x,y,1.85,color)
  }
 }else if(fx==='orbit'){
  const rim=ctx.createLinearGradient(-84,-100,84,108);
  const first=(fxPrefs.auto&&!['muharram','ramadan'].includes(opt.styleMode)&&document.documentElement.dataset.theme!=='light'&&artHue)||css.getPropertyValue('--pA').trim()||a;
  const last=css.getPropertyValue('--pB').trim()||b;
  rim.addColorStop(0,first);rim.addColorStop(1,last);
  arc(102,0,tau,rim,.8,.68);
  arc(140,0,tau,rim,.7,.13);
  arc(129,0,tau,rim,.55,.24);
  for(let i=0;i<116;i++){
   const q=i*tau/116,r=112+sound(q)*13+power*2;
   ctx.beginPath();ctx.moveTo(106*cos(q),106*sin(q));ctx.lineTo(r*cos(q),r*sin(q));
   line(rim,1.55,.76+.22*power)
  }
  for(let i=0;i<2;i++){
   const q=t*.18*motion-.99+i*Math.PI;
   const color=i?last:first;
   arc(129,q-1.68,1.68,color,1,.92);
   const x=129*cos(q),y=129*sin(q);
   point(x,y,5+power*2,color,fxPrefs.glow*.0025);
   point(x,y,1.85,color)
  }
 }else if(fx==='comets'){
  // Sweep a tapered ribbon backwards from each moving head.
  const glow=fxPrefs.glow/100;
  for(let k=0;k<3;k++){
   const head=t*(.54+.047*k)+k*tau/3-.72;
   const beat=sound(head),r=108+k*10+2*power+3*beat;
   const span=1.65-k*.18+beat*.24,color=k===1?b:a;
   ctx.save();ctx.rotate(head);
   const tail=ctx.createLinearGradient(r*cos(span),-r*sin(span),r,0);
   tail.addColorStop(0,'transparent');tail.addColorStop(.58,color);tail.addColorStop(1,white);
   for(const wide of [true,false]){
    if(wide&&!glow)continue;
    ctx.beginPath();
    for(const side of [1,-1])for(let n=0;n<=40;n++){
     const u=side===1?n/40:1-n/40,q=(u-1)*span;
     const radius=r+side*u*u*(wide?3.7:1.04)*(1+beat*.4);
     ctx.lineTo(cos(q)*radius,sin(q)*radius)
    }
    ctx.closePath();ctx.fillStyle=tail;ctx.globalAlpha=wide?.22*glow:.96;ctx.fill()
   }
   for(let n=1;n<=8;n++){
    const u=(t*.55+n*.618+k*.21)%1,q=-span*u;
    const d=r+sin(n*8+k)*u*9;
    point(cos(q)*d,sin(q)*d,1.05-u*.64,color,(1-u)*.74)
   }
   const flare=ctx.createRadialGradient(r,0,0,r,0,11);
   flare.addColorStop(0,color);flare.addColorStop(1,'transparent');
   point(r,0,11,flare,.8*glow);
   point(r,0,2.7+beat,color);point(r,0,1.65+power,white);
   ctx.restore()
  }
 }else if(fx==='stars'){
  for(let i=0;i<38;i++){
   const q=t*.09+i*2.4,r=107+22*(.5+.5*cos(i*3.7+t*.35)),v=Math.min(1,.46+.34*sin(i*7+t*1.7)+sound(q)*.7);
   const x=r*cos(q),y=r*sin(q);
   if(i%3)point(x,y,.48+v,palette[i%4],v);
   else glint(x,y,2+v*4+power*2,palette[i%4],.4+.6*v)
  }
 }else if(fx==='tides'||fx==='aurora'||fx==='prism'){
  const silk=fx==='tides',prism=fx==='prism',n=prism?3:silk?4:13;
  for(let k=0;k<n;k++){
   ctx.beginPath();
   const steps=prism?9:144;
   for(let i=0;i<=steps;i++){
    const q=tau*i/steps,theta=prism?q+(k%2?-1:1)*t*.13+k*.27:q;
    const band=sound(theta+k*.08);
    const r=prism?111+4*k+power*5+band*9:113+power*5+band*8+(silk?6:7)*sin(q*3+t*.82+k*.32)+4*cos(q*5-t*.69+k*.21)+k*.6;
    ctx.lineTo(cos(theta)*r,sin(theta)*r)
   }
   ctx.closePath();line(prism?palette[k]:silk?gradient:k<6?a:b,prism?.86:silk?.75:1.4,prism?.78:silk?.7:.12+.16*sin(k*.34))
  }
 }else{
  const eclipse=fx==='eclipse',solar=fx==='solar';
  const q=t*(solar?.19:.32),r=104+power*5;
  arc(r,0,tau,gradient,.72,.6);
  if(solar){
   for(let i=0;i<72;i++){
    const theta=q+i*tau/72,h=3+4*(1+cos(i*2.88+t))+6*power+sound(theta)*10;
    ctx.beginPath();ctx.moveTo(cos(theta)*108,sin(theta)*108);ctx.lineTo(cos(theta)*(108+h),sin(theta)*(108+h));
    line(light?'#ac592e':'#ffcd86',.85,.78)
   }
  }else if(eclipse){
   // A shadowed limb, a moving crescent and one bright point on the rim.
   const glow=fxPrefs.glow/100,phase=q-1.08,peak=sound(phase);
   ctx.save();ctx.rotate(phase);
   const corona=ctx.createRadialGradient(0,0,100,0,0,134);
   corona.addColorStop(0,a);corona.addColorStop(.34,b);corona.addColorStop(1,'transparent');
   arc(117,0,tau,corona,34,.24*glow);
   for(let i=0;i<96;i++){
    const angle=i*tau/96,weight=Math.pow((1+cos(angle))/2,3);
    const len=5+(8+6*sin(7*angle-t)+4*sin(11*angle+t))*weight+peak*5;
    ctx.beginPath();ctx.moveTo(102*cos(angle),102*sin(angle));
    ctx.lineTo((102+len)*cos(angle),(102+len)*sin(angle));
    line(i%2?a:b,.8,glow*(.07+.22*weight))
   }
   const rim=ctx.createLinearGradient(-104,0,106,0);
   rim.addColorStop(0,'transparent');rim.addColorStop(.52,a);rim.addColorStop(.94,b);rim.addColorStop(1,white);
   const shift=4.5+1.3*sin(t*.65)+2*power;
   ctx.beginPath();ctx.arc(shift,0,102+shift,0,tau);ctx.arc(0,0,102,0,tau,true);
   ctx.fillStyle=rim;ctx.globalAlpha=.92;ctx.fill('evenodd');
   const x=102+2*shift,halo=ctx.createRadialGradient(x,0,0,x,0,24);
   halo.addColorStop(0,white);halo.addColorStop(.25,b);halo.addColorStop(1,'transparent');
   point(x,0,24,halo,glow*.84);
   glint(x,0,10+peak*5+sin(t*1.6),white,.96);point(x,0,2.5,white);
   ctx.restore()
  }else{
   for(let k=0;k<3;k++){
    const start=q+k*tau/3;
    arc(r+4,start,1.62,gradient,1,.9);
    point(cos(start)*(r+4),sin(start)*(r+4),1.55,white)
   }
   for(let i=0;i<60;i++){
    const theta=tau*i/60-q*.25,v=.55+.4*sin(theta*5+t*1.3);
    const radius=r+8+sound(theta)*9;
    point(cos(theta)*radius,sin(theta)*radius,.45+v*.56+power*.6,gradient,v)
   }
  }
 }
 ctx.globalAlpha=1
}
let pendingCover630=0;
function refreshCover630(){
 if(pendingCover630)return;
 let last=0,phase=0;
 function paint(ms){
  pendingCover630=0;
  const preview=$('#fxPreview .fine630');
  const canvas=preview||(!pane.open&&dialog.open&&!opt.hideCover&&$('.playerBody .fine630'));
  if(!canvas||document.hidden||dialog.hasAttribute('data-pulling')||!canvas.clientWidth)return;
  const active=(preview||now.playing)&&!nova.calm&&!reduced.matches;
  if(active)pendingCover630=requestAnimationFrame(paint);
  if(last&&active&&ms-last<(motionEco||fxPrefs.eco?65:16))return;
  if(last&&active)phase+=Math.min(.1,(ms-last)*.001)*(1+(canvas.parentElement.energy630||0)*fxPrefs.motion*.017);
  last=ms;
  const sleeve=canvas.parentElement;
  drawCover630(canvas,sleeve.parentElement.dataset.fx,phase,active?(sleeve.energy630||0):0,active&&sleeve.bands630||quietBands)
 }
 pendingCover630=requestAnimationFrame(paint)
}
document.addEventListener('visibilitychange',refreshCover630);

function skin(){
 const box=$('.playerBody .artBox');if(!box&&!$('#fxPreview'))return;
 const fx=coverSkin(get('skin','plain'));
 for(const b of document.querySelectorAll('[data-a=coverStyle]')){
  b.classList.toggle('active',fx===b.dataset.v);b.setAttribute('aria-pressed',String(fx===b.dataset.v))
 }
 for(const target of [box,$('#fxPreview .artBox')]){
  if(!target)continue;

  const sleeve=target.querySelector('.sleeve');
  if(target!==box){
   target.parentElement.classList.toggle('spinning',!!now.playing);
   const key=/^[a-f0-9-]{36}$/.test(now.cover||'')?now.cover:'';
   artColor(key);
   target.parentElement.classList.toggle('withArt',!!key);
   target.style.setProperty('--art',key?'url("cover/'+key+'")':'')
  }
  if(target.dataset.fx===fx)continue;
  target.dataset.fx=fx;
  sleeve.querySelector('.fine630,.fftRing')?.remove();
  sleeve.style.removeProperty('scale');sleeve.style.removeProperty('box-shadow');sleeve.energy630=0;sleeve.bands630=null;
  const fine=!['pulse','spectrum','plain','vinyl'].includes(fx);
  target.classList.toggle('fineStyle630',fine);
  if(['pulse','spectrum'].includes(fx))sleeve.insertAdjacentHTML('beforeend','<canvas class="fftRing" aria-hidden="true"></canvas>');
  else if(fine)sleeve.insertAdjacentHTML('beforeend','<canvas class="fine630" aria-hidden="true"></canvas>');
  if(target===box&&!opt.hideCover){
   sleeve.tabIndex=0;sleeve.setAttribute('role','button');
   sleeve.setAttribute('aria-label',L('برای تغییر جلوه، کاور رو سه ثانیه نگه دار','Hold cover for 3 seconds to change effects'))
  }
 }
 refreshCover630();if(!now.playing)clearPulse();syncState()
}
function clearPulse(){
 pulseMeter.reset();liveAudio=false;
 for(const el of document.querySelectorAll('.artBox .sleeve,.roadArt .sleeve')){
  el.style.removeProperty('scale');el.style.removeProperty('box-shadow');
  el.energy630=0;el.bands630=null;
  const c=el.querySelector('.fftRing');if(c)c.width=c.width
 }
 syncState()
}
function sampleBand(b,t){
 const index=t*(b.length-1),lo=Math.floor(index);
 return b[lo]+(b[Math.min(lo+1,b.length-1)]-b[lo])*(index-lo)
}
// Soft saturation preserves dynamics near peaks. Never amplify the shared waveform.
const coverBands=new Float32Array(24);
function coverFrame(frame){
 const boost=Math.max(0,Math.min(100,Number(fxPrefs.response)||0))*.027;
 if(!boost||!frame.power&&!frame.kick)return frame;
 const shape=x=>x*(1+boost)/(1+x*boost);
 for(let i=0;i<coverBands.length;i++)coverBands[i]=shape(frame.bands[i]||0);
 return {...frame,power:shape(frame.power),kick:shape(frame.kick),bands:coverBands}
}
function paintBeat(frame){
 const moving=!nova.calm&&!reduced.matches;
 if(moving)frame=coverFrame(frame);
 const box=$('#fxPreview .artBox')||$('.playerBody .artBox');
 if(!box||(opt.hideCover&&box.closest('.playerBody')))return;
 const fx=box.dataset.fx,el=box.querySelector('.sleeve');
 const bass=frame.bands[1]*.4+frame.bands[3]*.35+frame.bands[5]*.25;
 const target=moving?Math.min(1,frame.power*.55+bass*.24+frame.kick*.65):0;
 const old=el.energy630||0;
 const energy=moving&&frame.power+frame.kick>.0001?old+(target-old)*(target>old?.54:.24):0;
 el.bands630=moving?frame.bands:null;

 const color=(fxPrefs.auto&&!['muharram','ramadan'].includes(opt.styleMode)&&document.documentElement.dataset.theme!=='light'&&artHue)||Themes.accent()||(fx==='solar'?'#ff9577':fx==='pulse'?'#829de3':'#b59aff');
 const glow=fxPrefs.glow/100*(document.documentElement.dataset.theme==='light'?.45:.76);
 el.style.setProperty('--accent',color);
 el.energy630=energy;
 const fine=box.classList.contains('fineStyle630')||fx==='plain'||fx==='vinyl';
 el.style.scale=String(1+fxPrefs.motion*(fx==='plain'?.00024:fine?.00042:.00062)*energy);
 el.style.boxShadow=glow&&energy?'0 0 '+(glow*(fine?5+energy*17:9+energy*45))+'px '+(glow*energy*(fine?2:10))+'px '+color:'none';
 const c=el.querySelector('.fftRing');
 if(c){
  const size=coverResolution(c);if(!size)return;
  if(c.width!==size)c.width=c.height=size;
  const ctx=c.getContext('2d');ctx.setTransform(size/540,0,0,size/540,size/2,size/2);
  ctx.clearRect(-270,-270,540,540);
  const grad=ctx.createLinearGradient(-230,0,230,0);
  grad.addColorStop(0,color);grad.addColorStop(.55,Themes.accent(19)||'#97aee8');grad.addColorStop(1,Themes.accent(-17)||'#ff93cb');
  ctx.strokeStyle=grad;ctx.lineWidth=fx==='pulse'?5:7;ctx.lineCap='round';
  ctx.beginPath();
  for(let i=0;i<96;i++){
   const angle=i*Math.PI/48,x=Math.sin(angle),y=-Math.cos(angle);
   const t=Math.abs(i/48-1);
   const band=sampleBand(frame.bands,fx==='pulse'?Math.abs(2*t-1):t);
   const wave=fx==='pulse'?band*.73+frame.kick*.26:band;
   const r=206+wave*(22+frame.power*29);
   ctx.moveTo(205*x,205*y);ctx.lineTo(r*x,r*y)
  }
  ctx.stroke()
 }

}
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelCover();clearPulse()}});
function loopReadout(){
 const label=$('#loopReadout');if(!label)return;
 const pos=$('#seek16');
 if(pos&&!pos.matches(':active')){pos.max=now.duration;pos.value=now.ms}
 const toggle=$('#repeat15 [data-a=music]');
 if(toggle&&toggle.dataset.state!==String(now.playing)){
  toggle.dataset.state=String(now.playing);
  toggle.innerHTML=now.playing?icon('pause')+L('مکث','Pause'):icon('play')+L('پخش','Play')
 }
 const mark=t=>t>=0?clock(t):'–';
 label.textContent=digits('A  '+mark(now.pointA)+'    •    '+clock(now.ms)+'    •    B  '+mark(now.pointB));
}
function studio(){
 if(!now.title)return;
 const hz=now.eqOk?now.hz||[]:[];
 const profileKey="studioPreset:"+hz.join("-");
 const base={vol:100,pan:0,speed:100,pitch:0,bass:0,on:false,bands:hz.map(()=>0)};
 const mix={...base,...now.sound};
 mix.bands=hz.map((_,i)=>mix.bands?.[i]||0);
 const range=(key,title,val,min,max,step=1)=>'<label><span>'+title+'</span><input type="range" dir="ltr" data-mix="'+key+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'"><output dir="ltr"></output></label>';
 const curves=[[0,0,0,0,0],[6,4,0,-1,0],[-3,-1,4,3,0],[4,2,-2,2,4],[1,3,4,1,2],[-5,-2,1,0,-4],[2,1,-1,3,2]];
 const miniCurve=i=>'<svg class="presetCurve" viewBox="0 0 42 17" aria-hidden="true"><polyline points="'+curves[i].map((v,j)=>(1+j*10)+','+(9-v*1.25)).join(' ')+'"/></svg>';
 const presets=[L('صاف','Flat'),L('بیس','Bass'),L('وکال','Vocal'),L('راک','Rock'),L('پاپ','Pop'),L('شب','Night'),L('آکوستیک','Acoustic')];
 pop(L('صدا و جلوه‌ها','Sound & effects'),'<div id="studio">'+
 '<div class="row">'+btn('fullPlayer',icon('play')+L('پخش‌کننده','Player'),'primary fill')+btn('resetSound',icon('resetMix')+L('بازنشانی','Reset'),'text')+'</div>'+
 '<section class="eqBank"><div class="row">'+icon('wave')+'<h3 class="fill">'+L('اکولایزر','Equalizer')+'</h3>'+(hz.length?btn('eqOn','','',''):'')+'</div>'+
 (hz.length?'<div class="choices genres">'+presets.map((t,i)=>btn('preset',miniCurve(i)+t,'',i)).join('')+'</div></section><div class="eqGraph"><svg viewBox="0 0 300 60" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="lineMix"><stop stop-color="#ffbf75"/><stop offset=".5" stop-color="#ff77aa"/><stop offset="1" stop-color="#a383ff"/></linearGradient></defs><polyline stroke="url(#lineMix)" stroke-width="3"/></svg></div><div class="bands" dir="ltr">'+hz.map((f,i)=>range(i,f>=1000?+(f/1000).toFixed(1)+'k':f+' Hz',mix.bands[i],-10,10)).join('')+'</div>':'<p>'+L('اکولایزر برای این خروجی در دسترس نیست.','Equalizer unavailable on this output.')+'</p></section>')+
 '<div class="mixLevels">'+range('vol',L('بلندی صدا','Volume'),mix.vol,0,100)+range('pan',L('چپ / راست','Balance'),mix.pan,-100,100)+range('speed',L('سرعت','Speed'),mix.speed,75,150,5)+range('pitch',L('زیر و بمی','Pitch'),mix.pitch,-6,6)+(now.bassOk?range('bass',L('تقویت بیس','Bass boost'),mix.bass,0,100,5):'<small>'+L('تقویت بیس روی این خروجی فعال نیست.','Bass boost unavailable on this output.')+'</small>')+'</div><small id="mixNote"></small>'+
 '<div class="row soundSave">'+btn('keepSound',L('ذخیرهٔ تنظیم من','Save my mix'),'fill')+btn('useSound',L('اعمال تنظیم من','Load my mix'),'fill')+'</div><small role="status" id="soundStatus"></small>'+
 '</div>');
 dialog.classList.add('studioPanel');const root=$('#studio');loopReadout();
 function paintMix(){
  root.querySelector('.eqGraph polyline')?.setAttribute('points',mix.bands.map((v,i)=>((i+.5)*300/hz.length)+','+(30-v*2.6)).join(' '));
  root.classList.toggle('enabled',mix.on);
  const toggle=root.querySelector('[data-a=eqOn]');
  if(toggle){toggle.setAttribute('aria-pressed',String(mix.on));toggle.textContent=mix.on?L('روشن','On'):L('خاموش','Off');toggle.classList.toggle('active',mix.on)}
  root.querySelectorAll('input').forEach(el=>{
   const k=el.dataset.mix,v=k in base?mix[k]:mix.bands[k];el.value=v;
   el.nextElementSibling.textContent=digits(k==='pan'?(v===0?L('وسط','Center'):(v<0?'L ':'R ')+Math.abs(v)):k==='speed'?v/100+'×':k==='pitch'?(v>0?'+':'')+v+L(' نیم‌پرده',' st'):k==='vol'||k==='bass'?v+'%':(v>0?'+':'')+v+' dB')
  })
 }
 function send(){paintMix();Nava.music('sound',JSON.stringify(mix))}
 root.oninput=e=>{
  const k=e.target.dataset.mix;if(!k)return;
  if(k in base)mix[k]=+e.target.value;else{mix.bands[k]=+e.target.value;mix.on=true;root.querySelectorAll('[data-a=preset]').forEach(x=>x.classList.remove('active'))}
  paintMix()
 };
 root.onchange=send;
 root.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const {a,v}=b.dataset;
  const status=root.querySelector('#soundStatus');
  status.textContent='';
  if(a==='keepSound'){
   if(save(profileKey,mix))status.textContent=L('تنظیمت روی همین گوشی ذخیره شد.','Saved on this device.');
   return
  }
  if(a==='useSound'){
   const stored=get(profileKey,null);
   if(!stored){status.textContent=L('برای این خروجی هنوز تنظیمی ذخیره نکردی.','No saved mix for this output.');return}
   Object.assign(mix,stored);
   if(!now.bassOk)mix.bass=0;
   root.querySelectorAll('[data-a=preset]').forEach(x=>x.classList.remove('active'));
   status.textContent=L('تنظیم ذخیره‌شده اعمال شد.','Saved mix applied.');
   send();return
  }
  if(a==='preset'||a==='resetSound')root.querySelectorAll('[data-a=preset]').forEach(x=>x.classList.toggle('active',x===b));
  if(a==='eqOn')mix.on=!mix.on;
  else if(a==='resetSound')Object.assign(mix,{...base,bands:hz.map(()=>0)});
  else if(a==='preset'){
   mix.on=true;
   const curve=curves[+v];
   mix.bands=hz.map(f=>curve[f<130?0:f<500?1:f<2000?2:f<7000?3:4])
  }else return;
  send()
 };
 paintMix()
}
function recent(){
 if(!historyList.length)return '';
 const rows=historyList.map((t,i)=>'<span>'+btn('history',icon('clock')+'<bdi dir="auto">'+esc(t)+'</bdi>','recentItem',i)+btn('dropRecent',icon('close'),'mini',i,L('حذف جستجو','Remove search')+' '+t)+'</span>').join('');
 return title(L('جست‌وجوهای اخیر','Recent searches'),multiButton('recent'))+
  '<div class="recentGroup" id="recentRows">'+rows+'</div>'+moreRecent('recentRows')
}
function moreRecent(id){
 return '<button type="button" class="moreRecent" data-a="moreRecent" aria-controls="'+id+'" hidden></button>'
}
function syncRecentRows(){
 const toggle=main.querySelector('.moreRecent');
 if(!toggle)return;
 const list=document.getElementById(toggle.getAttribute('aria-controls'));
 // Filtering uses hidden. Collapsing only changes presentation, never indexes
 // or the complete list offered by the separate selection dialog.
 const rows=[...list.children].filter(row=>!row.hidden);
 const count=tab===0?3:4;
 toggle.hidden=rows.length<=count;
 if(toggle.hidden)recentExpanded=false;
 rows.forEach((row,i)=>row.toggleAttribute('data-folded',!recentExpanded&&i>=count));
 toggle.setAttribute('aria-expanded',String(recentExpanded));
 toggle.innerHTML=(recentExpanded?L('نمایش کمتر','Show less'):L('نمایش همه','Show all')+' ('+num(rows.length)+')')+icon('chevron')
}
function erase(action,label){return btn(action,icon('bins')+label,'text eraseLine')}
function confirmList(label,fn){
 explain('bins',label,L('فایل آهنگ‌ها روی گوشی می‌مونه.','Audio files stay on your device.'),L('حذف','Remove'),fn)

}
function removeRecent(button){
 const term=historyList[+button.dataset.v];
 if(!term||!button.isConnected)return;
 explain('bins',L('از جست‌وجوهای اخیر حذف بشه؟','Remove this search?'),'<bdi>'+esc(term)+'</bdi>',L('حذف','Remove'),()=>{
  const next=historyList.filter(t=>t!==term);
  if(save('history',next)){historyList=next;draw();toast(L('از جست‌وجوهای اخیر حذف شد','Search removed'))}
 })
}
let press,heldRecent=false;
// Lifting a long press can otherwise activate a dialog button beneath the finger.
document.addEventListener('touchend',e=>{
 if(heldRecent&&e.cancelable)e.preventDefault();
 heldRecent=false
},{capture:true,passive:false});
document.addEventListener('touchcancel',()=>{heldRecent=false},true);
function releaseRecent(e){
 if(!press||(e?.pointerId!=null&&press.id!==e.pointerId))return;
 clearTimeout(press.timer);press.button.classList.remove('holding');press=null
}
document.addEventListener('pointerdown',e=>{
 heldRecent=false;releaseRecent();
 const button=e.target.closest('.recentItem');
 if(!button||!e.isPrimary||e.button!==0)return;
 button.classList.add('holding');
 button.setPointerCapture(e.pointerId);
 press={button,x:e.clientX,y:e.clientY,id:e.pointerId,timer:setTimeout(()=>{
  heldRecent=e.pointerType==="touch";releaseRecent();removeRecent(button)
 },1400)}
});
document.addEventListener('pointermove',e=>{
 if(press&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>12)releaseRecent(e)
});
for(const event of ['pointerup','pointercancel','lostpointercapture','visibilitychange'])document.addEventListener(event,releaseRecent);
window.addEventListener('blur',releaseRecent);
document.addEventListener('contextmenu',e=>{if(e.target.closest('.recentItem'))e.preventDefault()});
document.addEventListener('keydown',e=>{
 if(e.key==='Delete'&&e.target.matches('.recentItem')){e.preventDefault();removeRecent(e.target)}
});
function search(){
 return `<div class="row findHead"><h1 class="fill">${L('جستجوی موسیقی','Find music')}</h1>${mini('sourceMenu8','settings',L('فیلتر و منابع جست‌وجو','Filter and search sources'))}</div>${searchBar()}${heardLabel()}
 <div id="results"></div>${!scope&&!run?recent()||empty('search',L('آهنگت رو پیدا کن','Start with an artist'),L('اسم آهنگ، خواننده، آلبوم یا بخشی از متن آهنگ رو بنویس یا بگو.','Type or say a song, artist, album or a line of lyrics.')):''}`
}
Object.assign(paths,{
 paste:'M9 5H6a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3M9 3h6v4H9zM8 12h8M8 16h6',
 chain:'M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7L12 5M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7L12 19',
 bookmark:'M6 3h12v18l-6-4-6 4z'
});
let pasteTicket=0,clipRequest=null;
function suggestSite(){
 if(tab!==2||!get('suggestSite',false)||run||dialog.open||accessDialog.open||!$('#site')||document.activeElement===$('#site'))return;
 requestSiteClip(false)
}
function requestSiteClip(manual){
 const input=$('#site');
 if(!input||tab!==2)return;
 if(!Nava.siteClipboard){
  if(manual)toast(L('روی کادر نگه دار و «جای‌گذاری» رو بزن.','Press and hold the field to paste.'));
  return
 }
 clipRequest={ticket:++pasteTicket,input,initial:input.value,manual};
 Nava.siteClipboard(pasteTicket,manual)
}
function siteClipResult(ticket,raw){
 const req=clipRequest;
 if(!req||req.ticket!==ticket)return;
 clipRequest=null;
 const {input,manual,initial}=req;
 if(tab!==2||document.hidden||dialog.open||accessDialog.open||input!==$('#site')||input.value!==initial)return;
 if(!manual&&(run||document.activeElement===input||!get('suggestSite',false)))return;
 const url=typeof raw==='string'&&!/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069\\]/.test(raw)?cleanURL(raw):'';
 if(!url||!new URL(url).hostname.includes('.')){
  if(manual)siteWarning(/^http:\/\//i.test(raw)?L('برای بررسی، لینک HTTPS رو کپی کن.','Copy an HTTPS link to scan.'):L('لینک قابل استفاده‌ای پیدا نشد. لینک رو کپی کن یا روی کادر نگه دار.','No usable link found. Copy a link or press and hold the field.'));
  return
 }
 function paste(){
  if(tab!==2||input!==$('#site')||input.value!==initial)return;
  input.value=raw;
  input.dispatchEvent(new Event('input',{bubbles:true}));
  input.scrollLeft=0;
  input.closest('.sourceField').animate?.([{opacity:.55},{opacity:1}],{duration:190})
 }
 if(manual){paste();return}
 if(url===cleanURL(initial))return;
 const host=esc(new URL(url).hostname);
 const message=initial.trim()?L('لینک کپی‌شده جای آدرس فعلی قرار بگیره؟','Replace the current address with the copied link?'):L('این لینک رو توی کادر آدرس بذارم؟','Paste this link into the address field?');
 explain('paste',L('لینک کپی‌شده','Copied link'),message+'<bdi class="clipHost" dir="ltr" data-url>'+host+'</bdi>',L('جای‌گذاری','Paste'),paste)
}
function siteWarning(message){
 const box=$('#siteWarning'),input=$('#site');
 if(!box||!input)return toast(message);
 input.setAttribute('aria-invalid','true');box.textContent=message;box.hidden=false;input.focus()
}
function siteRow(raw,index){
 let u;
 try{u=new URL(raw)}catch{return ''}
 const host=esc(u.hostname),path=esc(u.pathname==='/'?'':decode(u.pathname).replace(/[\u202a-\u202e\u2066-\u2069]/g,''));
 const heading='<span class="sourceIcon">'+icon(audio.test(raw)?'note':'globe')+'</span><span class="sourceName"><bdi data-url dir="ltr">'+host+'</bdi>'+
 (path?'<small data-url dir="ltr">'+path+'</small>':'<small>'+L('صفحهٔ اصلی','Homepage')+'</small>')+'</span>';
 return '<div class="savedSource">'+btn('source',heading,'openSource',index,L('بررسی دوبارهٔ ','Scan again ')+u.hostname)+mini('forget','bins',L('حذف ','Remove ')+u.hostname,index,'text')+'</div>'
}
function sites(){
 const hint=L('آدرس سایت یا لینک مستقیم','Website or direct link');
 return '<div class="sourceHub"><h1>'+L('تمام دنیا رو بگرد','Explore the web')+'</h1>'+
 '<div class="exploreHelp"><p>'+L('اگه اسم آهنگ یا خواننده رو می‌دونی، روی «جست‌وجو با نام» بزن تا نواچین هم‌زمان چند سایت رو بگرده. اگه لینک آهنگ یا آلبوم رو داری، پایین همین صفحه واردش کن.','Search by artist or title across music sites, or paste a song or album link here to find playable tracks.')+'</p>'+btn('go',icon('search')+L('جست‌وجو با نام','Search by name'),'text',1)+'</div>'+
 '<section class="sourcePanel"><div class="row"><span class="sourceIcon">'+icon('chain')+'</span><div class="fill"><label for="site">'+L('دریافت از لینک','Import from a link')+'</label><small>'+L('صفحهٔ آهنگ، آلبوم یا فایل مستقیم','Song page, album or direct file')+'</small></div></div>'+
 '<div class="sourceField"><input id="site" type="url" inputmode="url" enterkeyhint="go" dir="ltr" spellcheck="false" autocapitalize="none" autocomplete="off" aria-label="'+hint+'" aria-describedby="siteWarning" placeholder="'+hint+'" value="'+esc(site)+'">'+
 mini('clearLink','close',L('پاک کردن آدرس','Clear address'),'','text')+
 mini('pasteLink','paste',L('جای‌گذاری لینک','Paste link'),'','pasteKey')+'</div>'+
 '<small role="alert" id="siteWarning" hidden></small>'+
 btn('scan',icon('search')+L('بررسی لینک','Scan link'),'primary wide')+
 '<details class="sourceGuide"><summary>'+icon('info')+L('چه لینک‌هایی قابل بررسی هستن؟','Which links work?')+icon('chevron')+'</summary><p>'+
 L('آدرس سایت رو مثل <bdi dir="ltr">https://example.com</bdi> بنویس. لینک مستقیم فایل صوتی هم پذیرفته می‌شه. برای ذخیرهٔ صدای <bdi dir="ltr">AAC</bdi> از لینک مستقیم <bdi data-url dir="ltr">MP4</bdi>، کل ویدیو دانلود می‌شه.',
 'Enter a site such as https://example.com or a direct audio link. Saving AAC audio from a direct MP4 link downloads the entire video.')+'</p></details></section></div>'+
 '<div id="results"></div><section class="savedPanel">'+title(L('منابع ذخیره‌شده','Saved sources')+' <span class="sourceCount">'+num(sources.length)+'</span>',sources.length?multiButton('sites'):'')+
 (sources.length?(sources.length>4?'<div class="bar">'+icon('search')+field('sourceFilter',L('جست‌وجو در منابع','Search sources'))+'</div>':'')+
 '<div id="savedRows">'+sources.map(siteRow).join('')+'</div>'+moreRecent('savedRows')+'<p hidden id="noSources">'+L('منبعی با این نام پیدا نشد.','No matching sources.')+'</p>':
 '<div class="noSources"><span class="sourceIcon">'+icon('bookmark')+'</span><div><b>'+L('هنوز لینکی ذخیره نشده','No links saved yet')+'</b><small>'+L('سایت‌هایی که بررسی می‌کنی اینجا می‌مونن.','Sites you scan will appear here for quick access.')+'</small></div></div>')+'</section>'
}
function library(){return `<h1>${L('کتابخانه','Library')}</h1>${listsButton()}<div class="bar">${icon('search')}${field('filter',L('بین آهنگ‌ها بگرد','Filter your music'),filter)}</div><div id="results"></div>`}
// Only mount a viewport plus overscan. Retain the overlapping rows during scroll.
function windowRows(box,rows,height,render,focus=0,bands=0,offsets=null,keyFor=null){
 const y=i=>offsets?offsets[i]:bands&&i>bands?bands*height+(i-bands)*74:i*height;
 const at=p=>{if(offsets){let lo=0,hi=rows.length;while(lo<hi){const mid=(lo+hi+1)>>1;if(offsets[mid]<=p)lo=mid;else hi=mid-1}return lo}return bands&&p>bands*height?bands+(p-bands*height)/74:p/height};
 box.jumpIndex=()=>box.closest('.queuePanel')?now.index:rows.findIndex(x=>x&&(x.key||x)===now.key);
 box.jumpTo=i=>{box.scrollTop=Math.max(0,y(i)-box.clientHeight/3)};
 queueMicrotask(updateJump);
 box.onscroll=null;
 // Downloads can change state or order between two scroll events. Reuse
 // unaffected cells even when a running item moves to the completed group.
 function reconcile(parent,first,last){
  syncItems(parent,rows.slice(first,last),keyFor,(item,n,old)=>{
   const i=first+n;
   if(parent!==box&&start>=0&&old&&+old.dataset.row===i)return old;
   const html=render(item,i);
   let cell=old;
   if(!old||old.lastMarkup!==html){
    cell=itemNode(html);cell.lastMarkup=html
   }
   if(parent!==box){
    cell.classList.toggle('endRow',i===rows.length-1);
    cell.style.top=y(i)+'px';cell.style.height=(y(i+1)-y(i))+'px';cell.dataset.row=i;
    cell.classList.add('windowRow')
   }
   return cell
  })
 }
 if(rows.length<=36){
  if(keyFor)reconcile(box,0,rows.length);
  else box.innerHTML=rows.map(render).join('');
  if(!keyFor)box.scrollTop=focus?Math.max(0,box.children[focus]?.offsetTop-box.offsetTop-70):0;
  return
 }
 const space=keyFor&&box.querySelector('.rowSpace')||document.createElement('div');
 space.className='rowSpace';
 space.style.height=y(rows.length)+'px';
 if(space.parentNode!==box)box.replaceChildren(space);
 box.scrollTop=Math.max(0,(focus-2)*height);
 let start=-1,end=-1,frame=0;
 function fill(){
  frame=0;
  if(space.parentNode!==box||!box.isConnected||box.onscroll!==scroll)return;
  const first=Math.max(0,Math.floor(at(box.scrollTop))-6);
  const last=Math.min(rows.length,Math.ceil(at(box.scrollTop+Math.max(500,box.clientHeight)))+6);
  if(first===start&&last===end)return;
  if(keyFor){reconcile(space,first,last);start=first;end=last;return}
  for(const node of [...space.children]){
   const i=+node.dataset.row;
   if(i<first||i>=last)node.remove()
  }
  let front='',back='';
  for(let i=first;i<last;i++){
   if(i>=start&&i<end)continue;
   const html=`<div class="windowRow${i===rows.length-1?' endRow':''}" data-row="${i}" style="top:${y(i)}px;height:${y(i+1)-y(i)}px">${render(rows[i],i)}</div>`;
   if(i<start)front+=html;else back+=html
  }
  if(front)space.insertAdjacentHTML('afterbegin',front);
  if(back)space.insertAdjacentHTML('beforeend',back);
  start=first;end=last
 }
 const scroll=()=>{if(!frame)frame=requestAnimationFrame(fill)};
 box.onscroll=scroll;
 fill()
}
let albumNames=[],shelfSource=[],shelfScores={},pendingFilter;
function delayed(input,action){
 clearTimeout(pendingFilter);
 if(tracks.size<200&&shelfSource.length<200)return action();
 pendingFilter=setTimeout(()=>{if(input.isConnected)action()},120)
}
const searchKeys=new WeakMap();
function searchTest(term){
 const words=norm(digits(term,true)).split(' ').filter(Boolean);
 if(!words.length)return ()=>true;
 return t=>{
  let entry=searchKeys.get(t);
  if(!entry||entry.title!==t.title||entry.artist!==t.artist||entry.album!==t.album){
   entry={title:t.title,artist:t.artist,album:t.album,text:norm(digits([t.title,t.artist,t.album].join(' '),true))};
   searchKeys.set(t,entry)
  }
  return words.every(w=>entry.text.includes(w))
 }
}
function albumPicker(){
 pop(L('آلبوم‌ها','Albums'),`<div class="bar">${icon('search')}${field('findAlbum',L('نام آلبوم','Album name'))}</div><div id="albumRows"></div>`);
 paintAlbums('')
}
function paintAlbums(term){
 const rows=['',...albumNames.filter(a=>!term||matches(digits(term,true),digits(a,true)))];
 windowRows($('#albumRows'),rows,60,a=>btn('chooseAlbum',esc(a||L('همهٔ آلبوم‌ها','All albums')),'albumItem '+(album===a?'active':''),a))
}
function pager(total){
 if(total<=40)return '';
 return `<div class="row pages">${limit>40?btn('page',L('قبلی','Previous'),'fill',-1):''}<small dir="ltr">${num(limit/40)} / ${num(Math.ceil(total/40))}</small>${limit<total?btn('page',L('بعدی','Next'),'fill',1):''}</div>`
}

function visible(){
 const list=rankedResults(),order=$('#results')?.readingOrder;
 if(!order)return list;
 const byKey=new Map(list.map(t=>[t.key,t])),kept=[];
 for(const k of order)if(byKey.has(k)){kept.push(byKey.get(k));byKey.delete(k)}
 return kept.concat([...byKey.values()])
}
function rankedResults(){
 const test=searchTest(filter);
 let a=tab===4?[...tracks.values()]:[...(scope||[])].map(k=>tracks.get(k)).filter(Boolean);
 a=a.filter(t=>(!artistFilter||artistFilter===t.artist)&&(!mode||(mode==='★'?fav.has(t.key):cat(t)===mode))&&(!album||album===t.album)&&test(t));
 a=extraResults(a);
 const search=tab===1&&(run||result);
 if(search&&search.strong&&!search.showRelated&&!search.kind)a=a.filter(t=>search.ranks.get(t.key)>=80);
 if(search?.kind)a=a.filter(t=>classOf(t,search.kind,search));
 const orderedAlbum=a.length&&a[0].album&&a.every(t=>t.order!=null&&titleId(t.album)===titleId(a[0].album)&&artistId(t.artist)===artistId(a[0].artist));
 if(search?.info5){
  const time=search.info5.mode;
  if(search.kind==='latest'||sort==='new'&&['newest','old'].includes(time))return Knowledge5.rank(a,search,time);
  if(time==='popular'&&sort==='new')return Knowledge5.popular(a,search)
 }
 if(search?.genre14!==undefined&&sort==='new'){
  const dates=new Map(a.map(t=>[t.key,newest4(t)]));
  return a.sort((x,y)=>dates.get(y.key)-dates.get(x.key)||
   (search.ranks.get(y.key)||0)-(search.ranks.get(x.key)||0)||x.key.localeCompare(y.key))
 }
 if(search&&sort==='new'&&!orderedAlbum){
  const scores=new Map(a.map(t=>[t.key,(search.ranks.get(t.key)||0)+12*featuresScore(search,t)]));
  return a.sort((x,y)=>(search.latest&&(year6(y)-year6(x)||y.date-x.date))||scores.get(y.key)-scores.get(x.key)||y.date-x.date||x.key.localeCompare(y.key))
 }
 return a.sort((a,b)=>sort==='name'?a.title.localeCompare(b.title):sort==='size'?(a.sizes[best(a)]||0)-(b.sizes[best(b)]||0):orderedAlbum?a.order-b.order:(search?search.ranks.get(b.key)-search.ranks.get(a.key):0)||b.date-a.date)
}
function updateLive(){liveRadar.update()}

// The status strip has a stable tree, including while its counters change.
// One motion controller for every bottom sheet. Only the header captures drags,
// so native scrolling, selection and the controls below it keep their gestures.
const easeOut='cubic-bezier(.2,.82,.22,1)';
const sheetQuiet=()=>nova.calm||nova.contrast||economy6||motionEco||reduced.matches||document.hidden;
function sheetMotion(sheet,panel,head,scrim,closeNow,onLeave){
 const quiet=sheetQuiet;
 let drag=null,travel=null,shade=null,leaving=false;
 // The dialog stays modal until the panel reaches the bottom. Its dimmer
 // uses the same displacement so reversing a slide never flashes the page.
 const slide=y=>'translate3d(0,'+(100*y)+'%,0)';
 const clamp=y=>Math.max(0,Math.min(1,y));
 function offset(){
  const box=panel.getBoundingClientRect();
  return clamp((box.bottom-sheet.getBoundingClientRect().bottom)/Math.max(1,box.height))
 }
 function cancelTravel(){
  travel?.cancel();shade?.cancel();travel=shade=null;
  panel.style.removeProperty('transform');scrim.style.removeProperty('opacity')
 }
 function movePanel(from,to,duration,easing){
  cancelTravel();
  if(quiet()||Math.abs(from-to)<.002){if(to)closeNow();return}
  const timing={duration,easing,fill:'both'};
  const motion=panel.animate([{transform:slide(from)},{transform:slide(to)}],timing);
  travel=motion;
  shade=scrim.animate([{opacity:1-from},{opacity:1-to}],timing);
  motion.onfinish=()=>{
   if(motion!==travel)return;
   if(to)closeNow();else cancelTravel()
  }
 }
 function dismiss(speed=0){
  if(!sheet.open||leaving)return;
  const from=offset();
  leaving=true;drag=null;sheet.classList.remove('pulling');sheet.classList.add('leaving');
  onLeave?.();
  const duration=Math.max(110,285*Math.sqrt(1-from)/(1+.22*speed));
  movePanel(from,1,duration,speed>0?'cubic-bezier(.2,.48,.42,1)':'cubic-bezier(.35,.02,.4,1)')
 }
 scrim.onclick=()=>dismiss();
 panel.addEventListener('click',e=>{
  if(leaving){e.preventDefault();e.stopImmediatePropagation()}
 },true);
 head.onpointerdown=e=>{
  if(leaving||drag||!e.isPrimary||e.button!==0||e.target.closest('button'))return;
  const start=offset();
  cancelTravel();
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,start,height:panel.getBoundingClientRect().height,
   peak:0,samples:[[e.timeStamp,e.clientY]]};
  head.setPointerCapture(e.pointerId);
  if(start)pull(start)
 };
 function pull(fraction){
  panel.style.transform=slide(fraction);scrim.style.opacity=String(1-fraction)
 }
 function sampleDrag(e){
  const samples=drag.samples;
  samples.push([e.timeStamp,e.clientY]);
  while(samples.length>1&&e.timeStamp-samples[0][0]>105)samples.shift();
  return Math.max(0,(e.clientY-samples[0][1])/Math.max(16,e.timeStamp-samples[0][0]))
 }
 head.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return;
  sampleDrag(e);
  const dy=e.clientY-drag.y;
  if(!drag.vertical){
   if(Math.abs(dy)<Math.max(4,Math.abs(e.clientX-drag.x)))return;
   drag.vertical=true;sheet.classList.add('pulling')
  }
  drag.peak=Math.max(drag.peak,dy);
  if(!quiet())pull(clamp(drag.start+dy/drag.height))
 };
 head.onpointerup=head.onpointercancel=head.onlostpointercapture=e=>{
  if(drag?.id!==e.pointerId)return;
  const speed=sampleDrag(e),dy=e.clientY-drag.y;
  const downward=drag.vertical&&dy>Math.abs(e.clientX-drag.x)&&drag.peak-dy<20;
  const far=dy>=Math.min(108,drag.height*.24),flick=dy>=36&&speed>.7;
  drag=null;sheet.classList.remove('pulling');
  if(e.type==='pointerup'&&downward&&(far||flick))dismiss(speed);
  else movePanel(offset(),0,305,easeOut)
 };
 function reset(){
  cancelTravel();drag=null;leaving=false;sheet.classList.remove('pulling','leaving')
 }
 return {
  open:()=>movePanel(1,0,365,easeOut),dismiss,reset,
  get moving(){return !!(drag||travel)},get leaving(){return leaving},
  visibility(){if(document.hidden){if(leaving)closeNow();else reset()}}
 }
}
// The modal never owns a search. It subscribes only while it is visible.
const liveRadar=(()=>{
 const card=$('#live'),open=$('#liveOpen'),stop=card.querySelector('[data-a=stop]'),more=card.querySelector('[data-a=continue]');
 const sheet=$('#radarSheet'),body=sheet.querySelector('.radarBody'),head=sheet.querySelector('.radarHead');
 const panel=sheet.querySelector('.radarPanel'),scrim=sheet.querySelector('.radarScrim'),dial=sheet.querySelector('.radarDial');
 const deeper=$('#radarMore'),heading=$('#radarTitle'),background=$('#radarBackground'),cancel=sheet.querySelector('[data-a=radarStop]');
 const map=sheet.querySelector('.radarMap'),points=$('#radarPoints'),detail=$('#radarDetail'),list=$('#radarList');
 const pageSize=36,views=new Map(),effects=new WeakMap();
 let session=null,selectedId='',page=0,paintTimer=0,lastTotal=null;
 const surface=sheetMotion(sheet,panel,head,scrim,closeNow,()=>{
  clearTimeout(paintTimer);paintTimer=0;if(session)session.notify=null
 });
 const dismiss=surface.dismiss;
 const text=(el,value)=>{if(el.textContent===value)return false;el.textContent=value;return true};
 const put=(id,value)=>text($('#'+id),value);
 const attr=(el,key,value)=>{if(el.getAttribute(key)!==value)el.setAttribute(key,value)};
 const hide=(el,hidden)=>{if(el.hidden!==!!hidden)el.hidden=!!hidden};
 const quiet=sheetQuiet;
 const tracksLabel=n=>num(n)+L(' آهنگ',n===1?' track':' tracks');
 const title=()=>L('رادار جستجوی زنده','Live search radar');
 const stopLabel=()=>L('توقف','Stop');
 const stateLabel=state=>({
  queued:L('در صف','Queued'),active:L('در حال بررسی','Scanning'),found:L('دارای نتیجه','Matches'),
  empty:L('بدون نتیجه','No matches'),failed:L('بی‌پاسخ','No response'),paused:L('متوقف شد','Stopped')
 })[state];
 // Combine bursts without querying layout or restarting a pulse per hit.
 function effect(el,frames,duration,easing=easeOut){
  if(quiet()||surface.leaving||effects.get(el)?.playState==='running')return;
  effects.set(el,el.animate(frames,{duration,easing}))
 }
 function reveal(el,dy=5,duration=210){
  effect(el,[{opacity:.55,transform:'translateY('+dy+'px)'},{opacity:1,transform:'none'}],duration)
 }
 // Only animate actual changes, never invent intermediate counts or
 // restart an effect on an unchanged refresh.
 function counter(el,value){
  if(text(el,value)&&!surface.moving)reveal(el,3,240)
 }
 function clearView(){
  clearTimeout(paintTimer);paintTimer=0;
  if(session)session.notify=null;
  session=null;views.clear();points.replaceChildren();list.replaceChildren();
  for(const id of ['radarHost','radarTime','radarMatches','radarAnnouncement'])put(id,'');
  detail.removeAttribute('aria-label');
  hide(list,true);dial.removeAttribute('inert');attr(detail,'aria-expanded','false');
  page=0;selectedId='';lastTotal=null
 }
 function closeNow(){
  if(!sheet.open)return;
  surface.reset();
  sheet.getAnimations({subtree:true}).forEach(a=>a.cancel());
  sheet.close();attr(open,'aria-expanded','false');clearView();lockPage();
  if(!card.hidden)open.focus({preventScroll:true})
 }
 function update(){
  const r=run||result;
  // A standalone V5 check can have a request owner without a search UI.
  hide(card,!r?.radar||(!run&&tab!==r.tab));
  if(!r?.radar){closeNow();return}
  if(sheet.open&&session!==r.radar)closeNow();
  if(card.hidden&&!sheet.open)return;
  const busy=!!run&&!r.offline13,local=r.local13?.length||0;
  const label=r.offline13?(Nava.network()==='offline'?L('آفلاین · ذخیره‌شده','Offline · saved'):L('نتایج ذخیره‌شده','Saved results')):
   busy?L('در حال جستجو','Searching'):r.cancelled5?L('جستجو متوقف شد','Stopped'):L('پایان جستجو','Search complete');
  const pages=r.radar.pages,summary=busy?num(pages)+L(' صفحه بررسی‌شده',pages===1?' page checked':' pages checked'):
   local?num(local)+L(' روی گوشی',' on device'):'';
  const total=tracksLabel(r.hits.size);
  card.classList.toggle('scanning',busy);
  card.classList.toggle('still',quiet());
  put('liveTitle',label);put('livePages',summary);put('liveTotal',total);
  hide($('#livePages'),!summary);put('liveStop',stopLabel());
  attr(open,'aria-label',[title(),label,total,summary].filter(Boolean).join(' · '));
  if(!busy&&document.activeElement===stop)open.focus({preventScroll:true});
  hide(stop,!busy);hide(more,!!run||r.offline13||!(r.todo.length||r.probes.length));
  text(more,L('جستجوی عمیق‌تر','Search deeper'));
  const video=$('#liveVideo'),warning=$('#liveWarning');
  hide(video,!r.video||r.errors);
  if(!video.hidden)text(video,L('پخش صوتی ویدیو · ذخیره به صورت M4A به دریافت کل ویدیو نیاز داره.','Audio playback · Saving M4A transfers the entire video.'));
  hide(warning,run||!r.errors||r.hits.size);
  if(!warning.hidden)text(warning,r.restrictedHost&&Nava.network()==='online'?
   L('دسترسی به '+r.restrictedHost+' محدوده. ممکنه فقط برای این منبع به VPN نیاز باشه.', 'Access to '+r.restrictedHost+' is restricted. This source may require a VPN.'):
   L('بعضی منابع پاسخ ندادن. اتصال رو بررسی کن.','Some sources were unreachable. Check your connection.'));
  if(sheet.open&&quiet()){
   if(surface.leaving){closeNow();return}
   if(surface.moving)surface.reset();
   if(!sheet.classList.contains('still'))panel.getAnimations({subtree:true}).forEach(a=>a.cancel())
  }
  if(sheet.open&&!surface.leaving)paint(r,busy,local)
 }
 function schedule(){
  if(paintTimer||!sheet.open||surface.leaving||document.hidden)return;
  const observed=session;
  paintTimer=setTimeout(()=>{
   paintTimer=0;
   if(sheet.open&&observed===run?.radar&&session===observed)update()
  },100)
 }
 function show(){
  const r=run||result;
  if(!r?.radar||sheet.open)return;
  session=r.radar;
  if(run)session.notify=schedule;
  sheet.showModal();lockPage();attr(open,'aria-expanded','true');
  surface.open();
  body.scrollTop=0;update();heading.focus({preventScroll:true});
  if(!quiet())dial.animate([{opacity:.52,transform:'scale(.965)'},{opacity:1,transform:'scale(1)'}],
   {delay:80,duration:350,easing:easeOut,fill:'backwards'})
 }
 function toggleList(expanded){
  if(surface.leaving)return;
  // Keep the map's layout so the sheet and its controls stay put.
  dial.toggleAttribute('inert',expanded);hide(list,!expanded);attr(detail,'aria-expanded',String(expanded));
  update();
  if(expanded){
   const selected=views.get(selectedId)?.item;
   if(selected){
    selected.focus({preventScroll:true});
    list.scrollTop=selected.offsetTop-(list.clientHeight-selected.offsetHeight)/2
   }
   body.scrollTop=0
  }
  reveal(expanded?list:dial,expanded?8:-6,255)
 }
 function choose(id){
  const source=session?.sources.get(id);
  if(!source||surface.leaving)return;
  selectedId=id;page=Math.floor(source.slot/pageSize);
  if(!list.hidden){
   toggleList(false);
   detail.focus({preventScroll:true})
  }else update();
  put('radarAnnouncement',detail.getAttribute('aria-label'))
 }
 // Thirteen and 36 are coprime. Consecutive domains spread around the
 // dial while retaining exactly the same bearing across retries and rings.
 function makeView(s){
  const dot=document.createElementNS('http://www.w3.org/2000/svg','g');
  dot.setAttribute('role','button');dot.setAttribute('tabindex','0');dot.setAttribute('data-url','');
  dot.style.setProperty('--lag',-(s.slot%7)*.27+'s');
  dot.innerHTML='<circle class="radarHalo" r="11"/><circle class="radarPulse" r="6.4"/><circle class="radarSelection" r="8.5"/>'+
   '<circle class="radarDot" r="5.2"/><path class="radarGlyph"/>';
  dot.onclick=()=>choose(s.id);
  dot.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(s.id)}};
  const item=document.createElement('button');
  item.type='button';item.innerHTML='<i></i><bdi dir="ltr" data-url></bdi><span></span>';
  item.children[1].textContent=s.host;
  item.onclick=()=>choose(s.id);
  const angle=(s.slot*13%pageSize)*2*Math.PI/pageSize-.44;
  const view={dot,item,angle,hits:s.keys.size,state:''};
  views.set(s.id,view);points.append(dot);list.append(item);return view
 }
 function paintPoint(s,state,shown){
  const v=views.get(s.id)||makeView(s),{dot,item,angle}=v;
  const chosen=selectedId===s.id;
  if(v.state!==state){
   v.state=state;
   dot.dataset.state=item.dataset.state=state;
   const radius=state==='active'?68:state==='queued'||state==='paused'?94:43;
   v.x=110+radius*Math.cos(angle);v.y=110+radius*Math.sin(angle);
   dot.style.transform='translate('+v.x+'px,'+v.y+'px)';
   attr(dot.lastElementChild,'d',({found:'M-2.2 0l1.5 1.6L2.3-1.6',empty:'M-2 0h4',failed:'M0-2v2M0 2v.1',paused:'M-1.4-2v4M1.4-2v4'})[state]||'')
  }
  dot.classList.toggle('offPage',!shown);
  const label=stateLabel(state)+(s.keys.size?' · '+num(s.keys.size):'');
  attr(dot,'aria-pressed',String(chosen));attr(item,'aria-pressed',String(chosen));
  attr(dot,'aria-label',s.host+' · '+label);text(item.lastElementChild,label);
  if(s.keys.size>v.hits&&shown&&list.hidden){
   effect(dot.firstElementChild,[
    {opacity:.95,transform:'scale(.45)'},{opacity:0,transform:'scale(1.7)'}
   ],850,'ease-out')
  }
  v.hits=s.keys.size
 }
 function paint(r,busy,local){
  const all=[...session.sources.values()];
  for(const [id,v] of views)if(!session.sources.has(id)){v.dot.remove();v.item.remove();views.delete(id)}
  if(!session.sources.has(selectedId)){
   selectedId=(all.find(s=>s.active)||all.find(s=>s.keys.size)||all[0])?.id||'';
   page=Math.floor((session.sources.get(selectedId)?.slot||0)/pageSize)
  }
  const counts={queued:0,active:0,found:0,failed:0,empty:0,paused:0};
  for(const s of all){
   const state=session.state(s);counts[state]++;
   paintPoint(s,state,Math.floor(s.slot/pageSize)===page)
  }
  const done=counts.found+counts.empty+counts.failed;
  if(lastTotal!==null&&r.hits.size>lastTotal&&list.hidden&&!surface.moving){
   effect(map.querySelector('.radarEcho'),[{opacity:.7,transform:'scale(1)'},{opacity:0,transform:'scale(1.46)'}],735,'ease-out')
  }
  const completed=lastTotal!==null&&sheet.classList.contains('scanning')&&!busy;
  lastTotal=r.hits.size;
  sheet.classList.toggle('scanning',busy);
  sheet.classList.toggle('still',quiet());
  sheet.classList.toggle('dense',done>15);
  put('radarTitle',title());put('radarHint',!list.hidden?L('یک منبع را از فهرست انتخاب کن','Choose a source from the list'):
   all.length?L('برای دیدن جزئیات، یک نقطه را لمس کن','Tap a point for source details'):
   L('منبع آنلاین بررسی نشده','No online sources checked'));
  put('radarState',busy?L('زنده','Live'):r.cancelled5?stateLabel('paused'):r.offline13?L('ذخیره‌شده','Saved'):L('پایان','Done'));
  counter($('#radarTracks'),tracksLabel(r.hits.size));put('radarFound',r.offline13?L('ذخیره‌شده','Saved'):L('پیدا شده','Found'));
  counter($('#radarChecked'),num(done)+L(' منبع',done===1?' source':' sources'));put('radarDone',L('بررسی‌شده','Checked'));
  put('radarQueued',stateLabel('queued'));put('radarActive',num(counts.active)+' '+stateLabel('active'));
  put('radarComplete',L('بررسی‌شده','Checked'));
  for(const el of sheet.querySelectorAll('.radarCounts > div')){
   const state=el.dataset.state;
   counter(el.firstElementChild,num(counts[state]));text(el.lastElementChild,stateLabel(state))
  }
  const pages=1+Math.floor((all.at(-1)?.slot||0)/pageSize);
  hide($('#radarPaging'),pages<=1);
  if(pages>1){
   put('radarPrev',L('قبلی','Previous'));put('radarNext',L('بعدی','Next'));
   put('radarPage',num(page+1)+L(' از ',' of ')+num(pages));
   for(const [id,disabled] of [['radarPrev',!page],['radarNext',page===pages-1]]){
    const button=$('#'+id);if(button.disabled!==disabled)button.disabled=disabled
   }
  }
  const s=session.sources.get(selectedId),unknown=L('نامشخص','Unknown');
  hide(detail,!s);
  if(s){
   const state=session.state(s);
   const ms=s.ms===null?unknown:num(s.ms)+' ms';
   const count=(s.keys.size||state==='empty')?num(s.keys.size)+L(' نتیجه',s.keys.size===1?' match':' matches'):unknown;
   const timeLabel=L('زمان پاسخ','Response');
   if(detail.dataset.state!==state)detail.dataset.state=state;
   const changed=put('radarHost',s.host);
   const statusChanged=put('radarStatus',stateLabel(state));
   put('radarTimeLabel',timeLabel);
   if(changed){
    put('radarTime',ms);put('radarMatches',count);
    if(!surface.moving)for(const el of detail.querySelectorAll('.radarName,.radarTiming,#radarMatches'))reveal(el)
   }else{
    counter($('#radarTime'),ms);counter($('#radarMatches'),count);
    if(statusChanged)reveal($('#radarStatus'),3)
   }
   attr(detail,'aria-label',[s.host,stateLabel(state),timeLabel+' '+ms,L('نتایج','Results')+' '+count,
    list.hidden?L('نمایش فهرست منابع','Show all sources'):L('بستن فهرست منابع','Hide sources')].join(' · '))
  }
  const notes=[];
  if(local)notes.push(num(local)+L(' آهنگ روی گوشی، جدا از این نتایج',' on-device tracks counted separately'));
  if(counts.paused)notes.push(num(counts.paused)+L(' بررسی متوقف شد',' checks stopped'));
  put('radarNote',notes.join(' · '));hide($('#radarNote'),!notes.length);
  const moveFocus=!busy&&[cancel,background].includes(document.activeElement);
  text(cancel,stopLabel());hide(cancel,!busy);
  if(!busy)put('radarAnnouncement',$('#radarState').textContent+' · '+tracksLabel(r.hits.size));
  text(background,L('ادامه در پس‌زمینه','Continue in background'));hide(background,!busy);
  text(deeper.querySelector('span'),more.textContent);hide(deeper,more.hidden);
  hide(deeper.parentElement,!busy&&more.hidden);
  if(moveFocus)(more.hidden?heading:deeper).focus({preventScroll:true});
  if(completed){reveal($('#radarState'));reveal(sheet.querySelector('.radarActions'))}
 }
 function flip(delta){
  const next=[...session.sources.values()].find(s=>Math.floor(s.slot/pageSize)===page+delta);
  if(next)choose(next.id)
 }
 $('#radarPrev').onclick=()=>flip(-1);$('#radarNext').onclick=()=>flip(1);
 detail.onclick=()=>toggleList(list.hidden);
 // A near miss on the small markers selects the closest real point only.
 map.addEventListener('click',e=>{
  if(e.target.closest('[role=button]'))return;
  let best=22,id;
  for(const [key,v] of views){
   if(v.dot.classList.contains('offPage'))continue;
   // A source might be in transit between two rings at tap time.
   const box=v.dot.getBoundingClientRect();
   const d=Math.hypot(e.clientX-box.x-box.width/2,e.clientY-box.y-box.height/2);
   if(d<best){best=d;id=key}
  }
  if(id)choose(id)
 });
 open.onclick=show;background.onclick=()=>dismiss();
 sheet.oncancel=e=>{e.preventDefault();dismiss()};
 document.addEventListener('visibilitychange',()=>{
  surface.visibility()
  if(sheet.open||!card.hidden)update()
 });
 return {update,dismiss,sheet}
})();

let resultCount=0;
// Store stable keys only. Re-resolve download IDs and stream links at playback.
const phoneButton=(target='')=>btn('phoneMusic',icon('note')+L('آهنگ‌های گوشی','Phone music'),'wide phoneButton',target);
let deviceRows=[],deviceFiltered=[],chosenPhone=new Set(),phoneTarget=-1,awaitAudio=false;
function phoneAccess(fromSettings=false){
 const state=permission('audio');
 if(!fromSettings&&state==='on'){startPhone();return}
 explain('note',L('موسیقی‌های گوشی','Music on this phone'),
 L('برای دیدن و انتخاب همهٔ آهنگ‌ها، نواچین فهرست صوتی اندروید رو روی همین گوشی می‌خونه. چیزی آپلود نمی‌شه. بدون این مجوز هم از «از گوشی» در پلیر می‌تونی فایل انتخاب کنی.','Browse Android’s music index on this device. Nothing is uploaded. You can still use Add files in Player without granting library access.'),
 state==='ask'?L('درخواست دسترسی','Request access'):L('تنظیمات اندروید','Android settings'),()=>{
  awaitAudio=!fromSettings;Nava.managePermission('audio')
 })
}
function clearPhone(){
 phoneAction=null;
 selectPhone=false;awaitAudio=false;deviceRows=[];deviceFiltered=[];phoneGroups=[];phoneStage=[];phoneFolder="";chosenPhone.clear();Nava.endScan?.()
}
dialog.addEventListener('close',()=>{if(!playerRoute?.view&&(!dialog.open||!$('#phoneRows')))clearPhone()});
function editable(e){return !!e.target.closest?.('input,textarea,[contenteditable=true]')}
for(const type of ['selectstart','copy','contextmenu','dragstart'])document.addEventListener(type,e=>{
 if(!editable(e))e.preventDefault()
},true);
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&(['+','=','-','0'].includes(e.key)||(!editable(e)&&e.key.toLowerCase()==='a')))e.preventDefault()});
document.addEventListener('wheel',e=>{if(e.ctrlKey)e.preventDefault()},{passive:false});
function cleanLabel(value){
 return clean15(value).replace(/^(?:download|دانلود آهنگ)\s+/i,'').replace(/[~\[\]_]+/g,' ')
  .replace(/\s+/g,' ').replace(/^[\s@|–-]+|[\s@|–-]+$/g,'').trim()
}
function firstLabel(...fields){
 for(const field of fields){
  const value=cleanLabel(field);
  if(value&&!/^(?:<unknown>|unknown(?: artist| album)?|ناشناس|خواننده ناشناس|آلبوم ناشناس|null)$/i.test(value))return value
 }
 return ''
}
function tidyFile(t){
 const file=cleanLabel(t.filename),parts=file.split(/\s+[-–]\s+/);
 const artist=firstLabel(t.artist)||(parts.length===2&&!/^\d+$/.test(parts[0])?parts[0]:'');
 return {...t,title:cleanLabel(t.title)||parts.at(-1)||file||L('بدون عنوان','Untitled'),artist,album:cleanLabel(t.album)}
}
function playingName(s){
 const raw=firstLabel(s.tags?.trackTitle,tracks.get(s.key)?.title,s.title,s.filename)||L('بدون عنوان','Untitled');
 const parts=raw.replace(/\s+[-–—]\s+(128|192|256|320)(?:kbps)?$/i,'').split(/\s+[-–—]\s+/);
 const by=firstLabel(s.tags?.artist,s.artist,tracks.get(s.key)?.artist);
 if(parts.length===2&&by&&(' '+norm(parts[0])+' ').includes(' '+norm(by)+' '))return parts[1];
 return parts.join(' – ')
}
let selectPhone=false,phoneIntent='',phoneAction=null,phoneMode='all',phoneScores={};
Object.assign(paths,{phoneNote:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2 M12 14V8l3-1 M12 14a1.6 1.6 0 1 1-3.2 0 1.6 1.6 0 1 1 3.2 0M11 19h2',muharram:'M5 22V3q4-2 8 0t7 0v10q-3 2-7 0t-8 0',ramadan:'M19 17A9 9 0 0 1 8 4a9 9 0 1 0 11 13Z',morePhone:'M12 5h.1M12 12h.1M12 19h.1',folderPhone:'M3 5q0-1 1-1h5l3 3h8q1 0 1 1v10q0 2-2 2H5q-2 0-2-2ZM3 10h18',sortPhone:'M6 4v16l-3-3m3 3 3-3M12 6h9m-9 5h6m-6 5h3'});
function inTree(){return phoneCfg.tree&&phoneCfg.view==='folders'&&phoneCfg.group==='folder'}
function phoneUp(){phoneNavigate('folders',inTree()?phoneFolder.replace(/[^/]+\/$/,''):'')}
function similarKey(s){
 const title=norm(s.title||s.filename);
 return title+'|'+norm(s.artist||'')+'|'+Math.round(s.duration/10000)
}
function changeSelection(i){
 selectPhone=true;
 if(i!=null){
  const k=deviceFiltered[i]?.key;if(!k)return;
  if(chosenPhone.has(k))chosenPhone.delete(k);else chosenPhone.add(k)
 }
 for(const el of dialog.querySelectorAll('.localCheck')){
  const checked=chosenPhone.has(deviceFiltered[+el.dataset.v]?.key);
  el.classList.toggle('picked',checked);
  el.setAttribute('aria-pressed',String(checked))
 }
 if(phoneMode==='chosen')filterPhone();else phoneCount()
}
function exitSelect(){
 selectPhone=false;chosenPhone.clear();
 if(phoneMode==='chosen'){phoneMode='all';phoneTools();filterPhone()}else phoneCount()
}
function updateJump(){
 const r=$('[data-a=jumpResult]');
 if(r)r.hidden=!now.title||!$('#results')?.resultKeys?.has(now.key);
 if(!dialog.open)return;
 const box=dialog.querySelector('.shelfList');
 let b=dialog.querySelector('[data-a=currentJump]');
 if(!b&&box&&box.jumpIndex&&dialog.querySelector('h2')){
  dialog.querySelector('h2').insertAdjacentHTML('beforeend',mini('currentJump','wave',L('آهنگ در حال پخش','Now playing')));
  b=dialog.querySelector('[data-a=currentJump]')
 }
 if(b)b.hidden=!now.title||!box||box.jumpIndex?.()<0||!box.jumpIndex||box.scrollHeight<=box.clientHeight
}
function currentJump(){
 const box=dialog.querySelector('.shelfList'),i=box?.jumpIndex?.();
 if(i>=0)box.jumpTo(i)
}

Object.assign(paths,{edit:'M3 21l1-5L17 3l4 4L8 20ZM14 6l4 4',share:'M8 11l9-5M8 13l9 5M8 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0'});
function phonePrefs(){
 let v={};try{v=JSON.parse(get('offlineFolders',[])[0]||'{}')}catch{}
 return {tree:false,group:'folder',sort:'title',reverse:false,columns:3,pinned:[],hidden:[],seconds:0,kb:0,voice:false,records:false,sub:false,...v,view:"songs",version:2}
}
let phoneCfg,phoneFolder='',phoneGroups=[],phoneRecent={},phoneStage=[],phoneBusy=false;
function phoneCommit(){save('offlineFolders',[JSON.stringify(phoneCfg)])}
function phonePath(t){const folder=String(t.folder||'').replace(/^\/+|\/+$/g,'');return (t.volume||'external_primary')+'/'+(folder?folder+'/':'')}
function phoneLabel(path){
 const [volume,...folders]=path.split('/');
 return [volume==='external_primary'?L('حافظه داخلی','Internal storage'):'SD '+volume,...folders.filter(Boolean)].join(' / ')
}
function phoneClean(t){
 const s=tidyFile(t);
 s.path=phonePath(s);
 s.fingerprint=norm(s.filename||s.title)+'|'+s.size+'|'+s.duration;
 s.words=musicText([s.title,s.artist,s.album,s.filename,s.folder].join(' '));
 return s
}
function startPhone(force=false){
 clearPhone();phoneStage=[];phoneAction=null;phoneMode='all';phoneScores=historyStats();phoneBusy=true;
 phoneCfg=phonePrefs();phoneFolder='';if(phoneIntent==='similar')phoneMode='duplicate';phoneRecent=JSON.parse(Nava.deviceRecent?.()||'{}');
 pop(L('آهنگ‌های گوشی','Phone music'),`
 <div class="bar phoneBar">${icon('search')}${field('phoneSearch',L('جستجو در گوشی','Search on device'))}${mini('phoneRefresh','refresh',L('اسکن مجدد','Rescan'))}</div>
 <div id="selectionBar" class="row" hidden>${mini('exitSelect','close',L('انصراف','Cancel'))}<b class="fill"></b>${btn('phoneAll',L('انتخاب همه','Select all'),'text')}</div>
 <div class="phoneSwitch" role="group" aria-label="${L('نمای موسیقی گوشی','Device music view')}">${btn('deviceView',icon('list')+L('همه آهنگ‌ها','All tracks'),'','songs')}${btn('deviceView',icon('folderPhone')+L('پوشه‌ها','Folders'),'','folders')}</div>
 <div id="phoneTools"></div>
 <div class="row phoneHeader"><small id="phoneCount" class="fill" aria-live="polite"></small>${mini('currentJump','wave',L('آهنگ در حال پخش','Now playing'))}${btn('startSelect',L('انتخاب','Select'),'text')}${mini('deviceSort','sortPhone',L('مرتب‌سازی و دسته‌بندی','Sort and group'))}${mini('devicePrefs','settings',L('تنظیمات آهنگ‌های گوشی','Device music settings'))}</div>
 <div id="phoneRows" class="shelfList"></div>
 <div id="phoneFoot">${btn('phonePlay',icon('play')+L('پخش همه','Play all'),'primary')}${mini('phoneMix','shuffle',L('تصادفی','Shuffle'))}${btn('phoneSave','','accent')}</div>`);
 dialog.className='devicePage glassPhone';
 const top=document.createElement('header'), brand=$('#brandTap').parentElement.cloneNode(true);
 brand.querySelector('defs').remove(); // Reuse the original gradient and path by ID.
 const tap=brand.querySelector('button');
 tap.removeAttribute('id');
 tap.onclick=animateBrand;
 const row=dialog.firstElementChild;
 top.append(row.querySelector('[data-a=close]'),brand);
 row.replaceWith(top);
 dialog.setAttribute('aria-label',L('موسیقی گوشی','Phone music'));
 $('#phoneSearch').oninput=()=>filterPhone();
 $('#phoneCount').textContent=L('در حال پیدا کردن آهنگ‌ها…','Finding music…');
 $('[data-a=phoneAll]').hidden=$('#phoneFoot').hidden=true;
 for(const b of dialog.querySelectorAll('button:not([data-a=close]),input'))b.disabled=true;
 phoneTools();
 if(force&&Nava.refreshPhone)Nava.refreshPhone();else Nava.scanPhone()
}
function phonePage(raw){
 if(!dialog.open||!$('#phoneRows'))return;
 if(raw==='error'){
  phoneBusy=false;phoneStage=[];$('#phoneCount').textContent=L('دسترسی به آهنگ‌ها ممکن نیست.','Cannot read the music index.');
  $('[data-a=phoneRefresh]').disabled=false;return
 }
 const [last,rows]=JSON.parse(raw);
 for(const t of rows)phoneStage.push(phoneClean(t));
 if(!last)return;
 deviceRows=phoneStage;phoneStage=[];phoneBusy=false;
 reconcilePhone();
 for(const b of dialog.querySelectorAll('button,input'))b.disabled=false;
 $('#phoneFoot').hidden=false;
 phoneIntent='';
 phoneTools();filterPhone()
}
// Move only the indicator. Use its visible position when a second press interrupts a slide.
const tabEase='cubic-bezier(.22,.78,.26,1)';
function canSlide(){return !nova.calm&&!reduced.matches&&!motionEco}
function tabOrigin(button){
 if(!button||!canSlide())return null;
 const r=button.getBoundingClientRect();
 const transform=getComputedStyle(button,'::before').transform;
 const matrix=transform==='none'?null:new DOMMatrixReadOnly(transform);
 button.tabMotion?.cancel();
 return {x:r.left+r.width/2+(matrix?.m41||0),w:r.width*(matrix?.m11||1),
  y:r.top+r.height/2+(matrix?.m42||0),h:r.height*(matrix?.m22||1)}
}
function slideTab(from,to,grid=false){
 if(!from||!to||!canSlide()||!window.KeyframeEffect||!('pseudoElement' in KeyframeEffect.prototype))return;
 to.tabMotion?.cancel();
 const r=to.getBoundingClientRect(),dx=from.x-r.left-r.width/2;
 const dy=grid?from.y-r.top-r.height/2:0;
 if(!r.width||!r.height||Math.abs(dx)+Math.abs(dy)<1)return;
 to.tabMotion=to.animate([
  {transform:'translate('+dx+'px,'+dy+'px) scale('+from.w/r.width+','+(grid?from.h/r.height:1)+')'},
  {transform:'translate(0,0) scale(1)'}
 ],{pseudoElement:'::before',duration:285,easing:tabEase})
}
function revealPanel(panel){
 if(!panel||!canSlide())return;
 panel.reveal?.cancel();
 panel.reveal=panel.animate([{opacity:.64,transform:'translateY(5px)'},{opacity:1,transform:'none'}],
  {duration:210,easing:tabEase})
}
function filterStrip(action,items,current,label,classes=''){
 const buttons=items.map(([value,name,symbol])=>{
  const active=current===value;
  return `<button type="button" class="${active?'active':''}" data-a="${action}" data-v="${esc(value)}" aria-pressed="${active}">${symbol?icon(symbol):''}<bdi>${esc(name)}</bdi></button>`
 }).join('');
 return `<div class="chips filterStrip ${classes}" role="group" aria-label="${esc(label)}">${buttons}</div>`
}
function scrollFilter(target){
 target.scrollIntoView({inline:'nearest',block:'nearest',behavior:canSlide()?'smooth':'auto'})
}
function switchFilter(button,repaint,panel){
 const strip=button.parentElement,current=strip.querySelector('[aria-pressed=true]');
 if(current===button){scrollFilter(button);return}
 const from=tabOrigin(current),action=button.dataset.a;
 for(const b of strip.children){
  b.classList.toggle('active',b===button);
  b.setAttribute('aria-pressed',String(b===button))
 }
 // Search results rebuild their rows, while the shelf and device keep the strip.
 repaint();
 const target=button.isConnected?button:document.querySelector('#results .filterStrip [data-a="'+action+'"][aria-pressed=true]');
 if(!target)return;
 slideTab(from,target);
 revealPanel($(panel));
 scrollFilter(target)
}
function phoneTools(){
 const folders=phoneCfg.view==='folders';
 const from=dialog.querySelector('.phoneSwitch [aria-pressed=true]');
 const dest=dialog.querySelector('[data-a=deviceView][data-v='+phoneCfg.view+']');
 if(from!==dest){
  const origin=tabOrigin(from);
  for(const key of dialog.querySelectorAll('[data-a=deviceView]'))key.setAttribute('aria-pressed',String(key===dest));
  slideTab(origin,dest);
  if(from)revealPanel($('#phoneRows'))
 }
 const filters=[['all',L('همه','All')],['liked',L('محبوب‌ها','Favorites')],['long',L('بالای یک دقیقه','Over 1 min')],['chosen',L('انتخاب‌ها','Selected')],['duplicate',L('مشابه‌ها','Possible duplicates')]];
 const crumb=phoneFolder?btn('deviceBack',icon('arrow')+'<bdi>'+esc(phoneCfg.group==='folder'?phoneLabel(phoneFolder):phoneFolder)+'</bdi>','deviceBack'):'';
 const groupBtn=$('[data-a=deviceView][data-v=folders]');
 groupBtn.innerHTML=icon('folderPhone')+({folder:L('پوشه‌ها','Folders'),artist:L('خوانندگان','Artists'),album:L('آلبوم‌ها','Albums')})[phoneCfg.group];
 $('#phoneTools').innerHTML=crumb+(!folders||phoneFolder?filterStrip('phoneMode',filters,phoneMode,L('فیلتر آهنگ‌های گوشی','Filter device music'),'phoneChips'):'');
 $('#phoneTools').hidden=folders&&!phoneFolder
}
function phoneGroup(t){
 return phoneCfg.group==='folder'?t.path:t[phoneCfg.group]||L('نامشخص','Unknown')
}
function phoneAllowed(t){
 const c=phoneCfg;
 if(c.hidden.some(x=>t.path.startsWith(x))||t.duration<c.seconds*1000||t.size<c.kb*1024)return false;
 if(!c.voice&&(/voice[ _-]?(?:notes?|messages?|clips?)|تلگرام صوتی|پیام‌های صوتی|(?:whatsapp|telegram) (?:audio|voice)/i.test(t.folder)||/^PTT-\d{8}-WA\d+\./i.test(t.filename)))return false;
 if(!c.records&&/(?:^|\/)(?:(?:voice|sound|call|audio|phone)[ _-]?)?(?:recordings?|recorders?|records|recorder calls)(?=\/|$)|ضبط صدا|ضبط مکالم/i.test(t.folder))return false;
 return t.music!==false||!/\/(?:notifications|ringtones|alarms)\//i.test(t.path)
}
document.addEventListener('error',e=>{if(e.target.matches?.('.recordCover img'))e.target.hidden=true},true);
function folderTile(g,i){
 const n=g.rows.length,count=num(n)+L(' آهنگ',n===1?' track':' tracks');
 const pin=g.pin?'<span class="phonePin">'+icon('star')+'</span>':'';
 const path=g.ambiguous?'<small dir="auto">'+esc(phoneLabel(g.path))+'</small>':'';
 const art='<span class="folderArt"><svg viewBox="55 155 914 734" aria-hidden="true"><use href="#folderShape"/></svg>'+pin+'</span>';
 const meta='<span class="folderMeta"><small>'+count+'</small>'+icon('morePhone')+'</span>';
 return '<article class="phoneTile">'+
  btn('deviceOpen',art+'<bdi>'+esc(g.name)+'</bdi>'+path,'tileMain',i)+
  btn('deviceFolderMenu',meta,'tileMore',i,L('گزینه‌های پوشه','Folder options')+' '+g.name+' · '+count)+'</article>'
}
function phoneLine(s,i){
 const similar=phoneMode==='duplicate';
 const same=similar&&deviceFiltered[i-1]&&similarKey(deviceFiltered[i-1])===similarKey(s);
 const meta=similar?phoneLabel(s.path)+' / '+s.filename+' · '+bytes(s.size)+(s.duration?' · '+Math.round(s.size*8/s.duration)+' kbps':''):s.artist||s.album||L('نامشخص','Unknown');
 return (similar&&!same?'<div class="similarTitle">'+L('شباهت احتمالی','Possible match')+' · '+esc(s.title)+'</div>':'')+ '<div class="localLine" data-song16="'+esc(s.key)+'">'+btn('phoneNow',recordCover(s,'phoneSleeve')+'<span class="fill"><bdi>'+esc(s.title)+'</bdi><small dir="auto">'+esc(meta)+'</small></span><small dir="ltr">'+clock(s.duration)+'</small>','localPlay',i)+btn('phoneOne','<span class="deviceTick">'+icon('check')+'</span>','deviceSong localCheck '+(chosenPhone.has(s.key)?'picked':''),i,L('انتخاب','Select')+' '+s.title).replace('<button','<button aria-pressed="'+chosenPhone.has(s.key)+'"')+rowArrow(s.title,i,'phoneInfo')+'</div>'
}
function filterPhone(){
 if(phoneBusy||!$('#phoneRows'))return;
 const term=musicText($('#phoneSearch').value).split(' ').filter(Boolean);
 const c=phoneCfg,tree=inTree(),grid=c.view==='folders'&&(!phoneFolder||tree);
 const collate=new Intl.Collator(en?'en':'fa',{numeric:true,sensitivity:'base'}).compare;
 const dup=new Map();
 if(phoneMode==='duplicate')for(const s of deviceRows)if(phoneAllowed(s))dup.set(similarKey(s),(dup.get(similarKey(s))||0)+1);
 deviceFiltered=deviceRows.filter(s=>phoneAllowed(s)&&(!phoneFolder||phoneGroup(s)===phoneFolder||(tree||c.sub)&&c.group==='folder'&&s.path.startsWith(phoneFolder))
 &&term.every(w=>s.words.includes(w))&&(phoneMode==='all'||phoneMode==='liked'&&fav.has(s.key)||phoneMode==='chosen'&&chosenPhone.has(s.key)||phoneMode==='long'&&s.duration>=60000||phoneMode==='duplicate'&&dup.get(similarKey(s))>1));
 const k=c.sort,metric=s=>k==='plays'?phoneScores[s.key]:k==='recent'?phoneRecent[s.key]:s[k];
 const sign=c.reverse?-1:1;
 deviceFiltered.sort((a,b)=>sign*((['artist','title','album'].includes(k)?collate(a[k]||'',b[k]||''):(metric(b)||0)-(metric(a)||0))||collate(a.title,b.title)));
 const box=$('#phoneRows');box.classList.toggle('folderMode',grid);
 if(phoneMode==='duplicate')deviceFiltered.sort((a,b)=>collate(similarKey(a),similarKey(b)));
 phoneGroups=[];
 const allRows=deviceFiltered;
 let lines=[],height=0;
 if(grid){
  const groups=new Map(),names=new Map();
  for(const s of deviceFiltered){
   let path=phoneGroup(s);
   if(tree){
    if(path===phoneFolder)continue;
    path=phoneFolder+path.slice(phoneFolder.length).split('/')[0]+'/';
   }
   if(!groups.has(path)){
    const name=c.group==='folder'?path.split('/').filter(Boolean).slice(1).pop()||phoneLabel(path):path;
    names.set(name,(names.get(name)||0)+1);
    groups.set(path,{name,path,rows:[],pin:c.group==='folder'&&c.pinned.includes(path),size:0,duration:0,added:0,modified:0,plays:0,recent:0})
   }
   const g=groups.get(path);g.rows.push(s);g.size+=s.size||0;g.duration+=s.duration||0;g.added=Math.max(g.added,s.added||0);g.modified=Math.max(g.modified,s.modified||0);g.plays+=phoneScores[s.key]||0;g.recent=Math.max(g.recent,phoneRecent[s.key]||0)
  }
  phoneGroups=[...groups.values()].sort((a,b)=>Number(b.pin)-Number(a.pin)||sign*((['title','artist','album'].includes(k)?0:b[k]-a[k])||collate(a.name,b.name)));
  const cols=c.columns;
  phoneGroups.forEach((g,i)=>{g.ambiguous=names.get(g.name)>1;if(i%cols===0)lines.push([]);lines.at(-1).push([g,i])});
  // Share one band height with the virtual scroller, including mixed tree rows.
  const pathSpace=phoneGroups.some(g=>g.ambiguous)?15:0;
  const artHeight=Math.max(42,Math.min(62,Math.floor((box.clientHeight||378)/3)-64-pathSpace));
  box.style.setProperty('--folder-height',artHeight+'px');
  height=artHeight+64+pathSpace;
  if(tree)deviceFiltered=c.sub&&phoneFolder?allRows:allRows.filter(s=>s.path===phoneFolder);
 }
 const rows=lines.concat(deviceFiltered.length&&(!grid||tree)?deviceFiltered:[]);
 if(phoneMode==='duplicate'&&rows.length&&!grid){
  const packed=[];
  for(let i=0;i<rows.length;){
   const start=i,key=similarKey(rows[i]);
   while(i<rows.length&&similarKey(rows[i])===key)i++;
   packed.push({start,end:i,key})
  }
  const spans=[],offsets=[0];
  for(const g of packed)for(let i=g.start;i<g.end;i++){spans.push(i===g.start?104:74);offsets.push(offsets.at(-1)+spans.at(-1))}
  windowRows(box,rows,74,phoneLine,0,0,offsets);phoneCount();return
 }
 const draw=(row,i)=>Array.isArray(row)?'<div class="folderBand" style="--cols:'+c.columns+';height:'+height+'px">'+row.map(([g,j])=>folderTile(g,j)).join('')+'</div>':phoneLine(row,i-lines.length);
 windowRows(box,rows,grid&&lines.length?height:74,draw,0,lines.length);
 if(grid&&(!tree||!phoneFolder))box.jumpIndex=()=>-1;
 if(tree&&!phoneFolder)deviceFiltered=allRows;
 if(!deviceFiltered.length&&!phoneGroups.length)box.innerHTML=empty('note',L('آهنگی پیدا نشد','No matching music'))+btn('devicePrefs',L('بررسی فیلترها و پوشه‌ها','Review filters and folders'),'wide');
 phoneCount()
}
function phoneNavigate(view,path=''){
 selectPhone=false;chosenPhone.clear();phoneCfg.view=view;phoneFolder=path;phoneMode='all';$('#phoneSearch').value='';
 if(!path)phoneCommit();phoneTools();filterPhone()
}
function folderMenu(i){
 const g=phoneGroups[i];if(!g)return;
 const folder=phoneCfg.group==='folder';
 detailsPanel(esc(g.name),'<div class="localFacts"><bdi>'+esc(folder?phoneLabel(g.path):g.name)+'</bdi><small>'+num(g.rows.length)+L(' آهنگ',' tracks')+' · '+bytes(g.size)+' · '+clock(g.duration)+'</small></div>'+
 [['play',L('پخش پوشه','Play group')],['mix',L('پخش تصادفی','Shuffle')],['list',L('افزودن به پلی‌لیست','Add to playlist')],...(folder?[['pin',g.pin?L('برداشتن سنجاق','Unpin'):L('سنجاق کردن','Pin')],['hide',L('مخفی کردن پوشه و زیرپوشه‌ها','Hide folder and children')]]:[])].map(([a,t])=>btn('folderOp',icon(({play:'play',mix:'shuffle',list:'plus',pin:'star',hide:'close'})[a])+t,'action2',a+':'+i)).join(''))
}
function phoneSettings(sortOnly=false){
 if(!$('#phoneRows'))phoneCfg=phonePrefs();
 const c=phoneCfg;
 const togg=(id,name,on)=>'<label class="phoneOption">'+name+'<input type="checkbox" role="switch" id="'+id+'" '+(on?'checked':'')+'></label>';
 const pick=(id,label,pairs,v)=>'<label class="phoneOption">'+label+select(id,pairs,v)+'</label>';
 const fields=sortOnly?
 pick('groupLocal',L('دسته‌بندی','Group by'),[['folder',L('پوشه','Folder')],['artist',L('خواننده','Artist')],['album',L('آلبوم','Album')]],c.group)+
 pick('orderLocal',L('مرتب‌سازی','Sort by'),[['title',L('نام','Title')],['artist',L('خواننده','Artist')],['album',L('آلبوم','Album')],['added',L('تازه‌ها','Newest')],['modified',L('آخرین تغییر','Modified')],['duration',L('مدت زمان','Duration')],['size',L('حجم','Size')],['plays',L('بیشترین پخش','Most played')],['recent',L('آخرین پخش','Recently played')]],c.sort)+togg('reverseLocal',L('ترتیب معکوس','Reverse order'),c.reverse):
 togg('treeLocal',L('نمای درختی پوشه‌ها','Folder tree'),c.tree)+pick('colLocal',L('تعداد ستون','Columns'),[[2,num(2)],[3,num(3)]],c.columns)+
 pick('minLocal',L('حداقل زمان','Min duration'),[0,15,30,60,120].map(n=>[n,n?num(n)+L(' ثانیه',' sec'):L('همه','All')]),c.seconds)+
 pick('sizeLocal',L('حداقل حجم','Min size'),[0,100,500,1024,2048].map(n=>[n,n?num(n)+' KB':L('همه','All')]),c.kb)+
 togg('subLocal',L('نمایش زیرپوشه‌ها داخل پوشه','Include subfolders'),c.sub)+togg('voiceLocal',L('پیام‌های صوتی','Voice messages'),c.voice)+togg('recLocal',L('صدای ضبط‌شده','Recordings'),c.records)+
 (c.hidden.length?'<h3>'+L('پوشه‌های مخفی','Hidden folders')+'</h3>'+c.hidden.map((p,i)=>btn('unhideLocal',esc(phoneLabel(p))+' · '+L('نمایش','Show'),'wide',i)).join(''):'');
 detailsPanel(sortOnly?L('مرتب‌سازی و دسته‌بندی','Sort and group'):L('مدیریت آهنگ‌های گوشی','Device music settings'),fields+btn('localApply',L('اعمال','Apply'),'wide primary',sortOnly?'sort':'settings'))
}
function phoneDetails(i,owner){
 const s=deviceFiltered[i];
 if(s)details(s,owner,i)
}
function filePrompt(s,op){
 const del=op==='delete',rename=op==='rename',name=s.filename||s.title,ext=name.match(/\.[^.]+$/)?.[0]||'';
 const title=rename?L('تغییر نام فایل','Rename file'):del?L('حذف فایل از گوشی؟','Delete from device?'):L('زنگ گوشی تغییر کند؟','Change phone ringtone?');
 const body='<bdi>'+esc(name)+'</bdi><br>'+(rename?'<div dir="ltr" class="row">'+field('rename2',title,name.slice(0,name.length-ext.length))+'<bdi>'+esc(ext)+'</bdi></div>'+esc(phoneLabel(s.path)):del?L('این فایل از حافظه گوشی پاک می‌شود.','This permanently deletes the file from storage.'):L('این آهنگ به‌عنوان زنگ گوشی تنظیم می‌شود.','Use this track as the default phone ringtone.'));
 explain(rename?'edit':del?'bins':'bell',title,body,rename?L('ذخیره','Save'):del?L('حذف فایل','Delete file'):L('تنظیم زنگ گوشی','Set ringtone'),()=>{
  if(rename){
   const value=renameValue.trim(),next=value+ext;
   if(!value||/^[.]|[\\/:*?"<>|\x00-\x1f]/.test(value)||value.length>160||deviceRows.some(x=>x.path===s.path&&x.filename?.toLowerCase()===next.toLowerCase()))return toast(L('نام نامعتبر یا تکراری است','Invalid or duplicate name'));
   Nava.renameDevice(s.key,value);return
  }
  Nava.deviceFile(s.key,op,en)
 });
 let renameValue=$('#rename2')?.value;
 if(rename)$('#rename2').oninput=e=>renameValue=e.target.value;
 accessDialog.querySelector('[data-a=later]').textContent=L('انصراف','Cancel')
}
function deviceResult(s){
 if(s==='rescan'&&$('#phoneRows'))startPhone(true);
 else toast(s==='error'?L('عملیات انجام نشد. دسترسی فایل را بررسی کن.','Could not update file. Check access.'):L('انجام شد','Done'))
}
function phoneLyrics(raw){
 if(nova.privateMode)return toast(L('ذخیره در حالت خصوصی خاموش است','Private mode is on'));
 const t=JSON.parse(raw);
 if(!deviceRows.some(s=>s.key===t.key))return;
 const rows=get('deviceLrc',[]).filter(x=>x.key!==t.key);
 rows.unshift(t);while(JSON.stringify(rows).length>600000)rows.pop();
 if(save('deviceLrc',rows))toast(L('متن برای این آهنگ ذخیره شد','Lyrics saved'))
}
function phoneBatch(rows,op){
 if(!rows.length)return;
 if(op==='mix')for(let i=rows.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[rows[i],rows[j]]=[rows[j],rows[i]]}
 phoneAction={rows,index:0,op};
 saveDevice(rows.map(s=>s.key))
}
function reconcilePhone(){
 const restored=get('offlineRestore',[]);
 if(!restored.length)return;
 const map=new Map(),alias=new Map(),pending=[],matched=[];
 for(const s of deviceRows)map.set(s.fingerprint,map.has(s.fingerprint)?null:s);
 for(const raw of restored){
  const [key,id,plays,last,point,liked,memberNames]=JSON.parse(raw),s=map.get(id);
  if(!s){pending.push(raw);continue}
  alias.set(key,s.key);matched.push([s.key,plays,last,point]);
  if(liked)fav.add(s.key);
  if(memberNames)for(const l of lists)if(memberNames.includes(l.name)&&!l.keys.includes(s.key))l.keys.push(s.key);
  phoneScores[s.key]=Math.max(plays,phoneScores[s.key]||0);phoneRecent[s.key]=Math.max(last,phoneRecent[s.key]||0)
 }
 if(!alias.size)return;
 const swap=k=>alias.get(k)||k;
 if(restored.every(r=>JSON.parse(r).length<=4))fav=new Set([...fav].map(swap));
 if(!restored.some(r=>JSON.parse(r).length>4))lists.forEach(l=>l.keys=[...new Set(l.keys.map(swap))]);
 const cues=readNova('cues',{});
 for(const [a,b] of alias)if(a!==b&&Object.prototype.hasOwnProperty.call(cues,a)){cues[b]??=cues[a];delete cues[a]}
 save('fav',[...fav]);save('playlists',lists);save('nova6.cues',cues);
 for(let i=0;i<matched.length;i+=100)Nava.remapDevice?.(JSON.stringify(matched.slice(i,i+100)));
 save('offlineRestore',pending)
}
function phonePlay(index,mix){
 let rows=chosenPhone.size&&index===null?deviceRows.filter(t=>chosenPhone.has(t.key)):deviceFiltered.slice();
 if(!rows.length)return;
 if(mix)for(let i=rows.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[rows[i],rows[j]]=[rows[j],rows[i]]}
 phoneAction={rows,index:index??0};
 saveDevice(rows.map(s=>s.key))
}
function saveDevice(keys){
 for(const b of dialog.querySelectorAll('button:not([data-a=close]),input,select'))b.disabled=true;
 Nava.savePhone(JSON.stringify(keys))
}
function phoneCount(){
 const count=chosenPhone.size,all=$('[data-a=phoneAll]'),add=$('[data-a=phoneSave]');
 const grid=phoneCfg.view==='folders'&&!phoneFolder;
 if(selectPhone&&!dialog.classList.contains('selecting')&&!nova.calm){
  dialog.classList.add('enterChecks');
  setTimeout(()=>dialog.classList.remove('enterChecks'),200)
 }
 dialog.classList.toggle('selecting',selectPhone);
 $('#selectionBar').hidden=!selectPhone;$('.phoneBar').hidden=selectPhone;
 $('#selectionBar b').textContent=num(count)+L(' انتخاب',' selected');
 $('[data-a=startSelect]').hidden=grid||selectPhone||!deviceFiltered.length;
 updateJump();
 $('#phoneCount').textContent=(grid?num(phoneGroups.length)+({folder:L(' پوشه',' folders'),artist:L(' خواننده',' artists'),album:L(' آلبوم',' albums')})[phoneCfg.group]+' · ':'')+num(deviceFiltered.length)+L(' آهنگ',' tracks');
 all.hidden=!selectPhone||!deviceFiltered.length;
 all.textContent=deviceFiltered.every(t=>chosenPhone.has(t.key))?L('لغو انتخاب','Deselect all'):L('انتخاب همه','Select all');
 add.hidden=false;add.disabled=!count;
 add.innerHTML=icon('plus')+L('پلی‌لیست','Playlist')+(count?' · '+num(count):'');
 const play=$('[data-a=phonePlay]');
 play.innerHTML=icon('play')+(selectPhone?L('پخش انتخاب‌ها','Play selected'):L('پخش همه','Play all'));
 play.disabled=$('[data-a=phoneMix]').disabled=selectPhone?!count:!deviceFiltered.length;
 for(const b of document.querySelectorAll('.deviceSong'))b.setAttribute('aria-pressed',String(b.classList.contains('picked')))
}
function phoneSaved(result){
 if(!dialog.open||!$('#phoneRows'))return;
 if(result!=='ok'){phoneAction=null;for(const b of dialog.querySelectorAll('button,input,select'))b.disabled=false;phoneCount();explain('info',L('ذخیره نشد','Unable to save'),L('دسترسی آهنگ‌ها رو بررسی کن.','Check music permissions.'),L('برگشت','Back'),()=>{});return}
 if(phoneAction){
  const {rows,index,op}=phoneAction;phoneAction=null;
  if(op==='list'){
   const keys=rows.map(s=>s.key);clearPhone();
   if(phoneTarget<0)listMenu(keys);else{pendingKeys=keys;chooseList(phoneTarget)}return
  }
  const songs=rows.map(({title,key,artist,album,id,url})=>({id:id||(url?undefined:key),url,key,title,artist,album}));
  if(op==='next'||op==='queue'){
   Nava.music('append',JSON.stringify({...songs[0],...Knowledge5.playbackSource(tracks.get(songs[0].key),songs[0]),insertNext:op==='next'}));
   for(const b of dialog.querySelectorAll('button,input,select'))b.disabled=false;phoneCount();
   toast(op==='next'?L('آهنگ بعدی تعیین شد','Playing next'):L('به صف اضافه شد','Queued'));return
  }
  for(const b of dialog.querySelectorAll('button,input,select'))b.disabled=false;phoneCount();launchList(songs,index,false,true);return
 }
 const keys=deviceRows.filter(t=>chosenPhone.has(t.key)).map(t=>t.key);
 clearPhone();
 if(phoneTarget<0)listMenu(keys);
 else {pendingKeys=keys;chooseList(phoneTarget)}
}
function trackDetails(owner){
 if(now.key)details(now,owner,null,true)
}
let lists=get('playlists'), pendingKeys=[], activeList=-1;
let savedKeys17=new Set(lists.flatMap(list=>list.keys));
const listsButton=()=>btn('lists',icon('list')+L('پلی‌لیست‌های من','My playlists'),'wide');
paths.saved17='M3 5h14M3 11h10M3 17h6M13 17l3 3 6-7';
const addSong=k=>mini('addSong',savedKeys17.has(k)?'saved17':'plus',savedKeys17.has(k)?L('در پلی‌لیست ذخیره شده، مدیریت پلی‌لیست‌ها','Saved in a playlist, manage playlists'):L('افزودن به پلی‌لیست','Add to playlist'),k,savedKeys17.has(k)?'ghost saved17':'ghost');
function refreshSaved17(){
 savedKeys17=new Set(lists.flatMap(list=>list.keys));
 document.querySelectorAll('button.mini[data-a=addSong]').forEach(button=>{
  if(button.classList.contains('saved17')!==savedKeys17.has(button.dataset.v))button.outerHTML=addSong(button.dataset.v)
 })
}
const selection=()=>visible().filter(t=>!selected.size||selected.has(t.key)).map(t=>t.key);
function removeFromResults(one){
 const r=run||result;
 if(!r||r.tab!==tab||tab===4)return;
 const keys=one?[one]:[...selected].filter(k=>r.hits.has(k));
 const whole=!one&&!selected.size;
 if(!whole&&!keys.length)return;
 const label=whole?L('کل فهرست پاک بشه؟','Clear all results?'):
  keys.length===1?L('این آهنگ از نتایج حذف بشه؟','Remove this result?'):num(keys.length)+L(' آهنگ از نتایج حذف بشه؟',' tracks to remove?');
 const info=whole?L('همهٔ صفحه‌ها و نتایج خارج از فیلتر هم پاک می‌شن.','Includes every page and results hidden by filters.')+
 (r===run?L(' بررسی فعلی هم متوقف می‌شه.',' This also stops the scan.'):''):
 keys.length===1?'<bdi>'+esc(tracks.get(keys[0])?.title)+'</bdi>':'';
 explain('bins',label,info+'<br>'+L('فایل‌ها، کتابخانه، صف دانلود و پلی‌لیست‌ها تغییری نمی‌کنن.','Your files, library, downloads and playlists stay intact.'),L('حذف از فهرست','Remove results'),()=>{
  if(r!==(run||result)||tab!==r.tab)return;
  if(one&&dialog.open)dialog.close();
  if(whole){
   if(run===r){r.autoSong=false;run=null;persist()}
   result=null;scope=null;reset();updateLive();results();return
  }
  for(const key of keys){
   r.hiddenKeys.add(key);r.hits.delete(key);selected.delete(key);
   for(const s of r.radar.sources.values())s.keys.delete(key)
  }
  r.strong=[...r.hits].some(k=>r.ranks.get(k)>=80);
  if(!visible().length)reset();
  updateLive();results()
 })
}
function groupActions(){
 const picked=selected.size>0;
 return '<div class="groupActions">'+
 btn('playGroup',icon('play')+(picked?L('پخش انتخاب‌ها','Play selected'):L('پخش همه','Play all')),'primary')+
 btn('batch',icon('down')+(picked?L('دانلود انتخاب‌ها','Download selected'):L('دانلود همه','Download all')),'accent')+
 btn('addGroup',icon('plus')+L('به پلی‌لیست','To playlist')+' · '+num(selected.size||resultCount),'text')+(tab===4?'':btn('removeHits',icon('bins')+(picked?L('حذف انتخاب‌ها','Remove selected'):L('حذف همه','Clear all')),'removeHits'))+'</div>'
}
function listMenu(keys=[]){
 pendingKeys=keys;
 const heading=keys.length?L('افزودن به پلی‌لیست','Add to playlist'):L('پلی‌لیست‌های من','My playlists');
 const content=(keys.length?field('findList2',L('جستجو در پلی‌لیست‌ها','Search playlists')):(lists.length?multiButton('lists'):''))+'<div class="row create17">'+field('listName',L('نام پلی‌لیست جدید','New playlist name'))+
 btn('createList',L('ساخت','Create'),'primary')+'</div><small id="listError"></small>'+
 '<section class="listChoices17">'+lists.map((list,i)=>{
  const present=keys.length>0&&keys.every(k=>list.keys.includes(k));
  return btn('chooseList','<span class="badge">'+icon('list')+'</span><span class="fill"><bdi>'+esc(list.name)+'</bdi><small>'+num(list.keys.length)+L(' آهنگ',' tracks')+(present?L(' · اضافه شده',' · Added'):'')+'</small></span>'+icon(present?'check':keys.length?'plus':'arrow'),'row choice17'+(present?' saved17':''),i)
 }).join('')+'</section>';
 if(keys.length&&dialog.open&&dialog.classList.contains('screen')){
  accessDialog.classList.add('full15');
  accessDialog.innerHTML='<div class="row"><h2 id="accessHeading">'+heading+'</h2>'+mini('later','close',L('بستن','Close'))+'</div><section id="playerList16">'+content+'</section>';
  accessDialog.showModal();accessDialog.scrollTop=0;lockPage()
 }else{pop(heading,content);dialog.classList.add('full15')}
 if($('#findList2'))$('#findList2').oninput=e=>{for(const b of document.querySelectorAll('.listChoices17 button'))b.hidden=!norm(b.textContent).includes(norm(e.target.value))};
 $('#listName').maxLength=64;
 $('#listName').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();chooseList(-1)}}
}
function commitLists(next){
 if(!save('playlists',next))return false;
 lists=next;refreshSaved17();publishWidgets();return true
}
function chooseList(i){
 const next=lists.slice();
 if(i<0){
  const name=$('#listName').value.trim();
  if(!name||lists.some(p=>p.name.toLowerCase()===name.toLowerCase())){
   $('#listError').textContent=L('یه نام جدید وارد کن','Enter a unique name');return
  }
  i=next.push({name,keys:[]})-1
 }
 if(pendingKeys.length){
  next[i]={...next[i],keys:[...new Set([...next[i].keys,...pendingKeys])]};
  persist()
 }
 if(!commitLists(next))return;
 if($('#playerList16')){closeAccess();toast(L('به پلی‌لیست اضافه شد','Added to playlist'));return}
 openList(i)
}
function resolveKeys(keys){
 const lookup=new Map(songList().map(s=>[s.key,s]));
 return keys.map(k=>lookup.get(k))
}
function playKeys(keys,start=0){
 const offline=Nava.network()==='offline';
 const songs=resolveKeys(keys).filter(s=>s&&(!offline||s.id));
 const index=songs.findIndex(s=>s.key===keys[start]);
 if(!songs.length||index<0){
  pop(L('پخش ممکن نیست','Unavailable'),'<p>'+L('اتصال اینترنت یا فایل آهنگ رو بررسی کن.','Check your connection or audio file.')+'</p>');return
 }
 launchList(songs,Math.max(0,index),false,true)
}
function openList(i,focus=0){
 activeList=i;pendingKeys=[];
 const {keys,name}=lists[i],songs=resolveKeys(keys);
 pop(esc(name),'<div class="row">'+mini('lists','list',L('پلی‌لیست‌ها','Playlists'))+
 (keys.length?btn('playList',icon('play')+L('پخش همه','Play all'),'primary fill',0):'')+
 mini('askDelete','bins',L('حذف لیست','Delete list'),'','trashKey')+'</div>'+
 (keys.length?multiButton('playlist'):'')+phoneButton(i)+(keys.length?'<div class="shelfList"></div>':'<p>'+L('از جستجو یا کتابخانه با دکمهٔ + آهنگ اضافه کن.','Use + in Search or Library to add tracks.')+'</p>'));
 dialog.classList.add('full15','playlistPanel');
 if(keys.length)windowRows(dialog.querySelector('.shelfList'),keys,82,(key,n)=>{
  const s=songs[n];
  return '<div class="row song" data-song16="'+esc(key)+'">'+recordCover(s||{key})+btn('playList' ,'<b dir="auto">'+badge9(s)+esc(clean15(s?.title||key))+'</b><small>'+
   (!s?L('در دسترس نیست','Unavailable'):s.id?String(s.id).startsWith('file:')?L('روی گوشی','On device'):L('دانلود شده','Downloaded'):L('دانلود نشده · آنلاین','Online · Not downloaded'))+'</small>'+searchSite(s),'fill track',n)+
   rowArrow(s?.title||key,n)+'</div>'
 },Math.min(focus,keys.length-1))
}
function confirmDelete(){
 pop(esc(lists[activeList].name),'<p>'+L('پلی‌لیست حذف بشه؟ فایل آهنگ‌ها روی گوشی می‌مونه.','Delete this playlist? Audio files will stay on your device.')+'</p><div class="row">'+
 btn('deleteList',icon('bins')+L('حذف','Delete'),'removeNow fill')+btn('chooseList',L('انصراف','Cancel'),'fill',activeList)+'</div>')
}
function removeEntry(n){
 const next=lists.slice(),p=next[activeList];
 if(n<0)next.splice(activeList,1);
 else next[activeList]={...p,keys:p.keys.filter((_,idx)=>idx!==n)};
 if(commitLists(next))n<0?listMenu():openList(activeList,n)
}

function resultSlot(t,j){
 return selected.size?`<button type="button" class="mini markTrack" role="checkbox" aria-checked="${selected.has(t.key)}" aria-label="${esc(L('انتخاب ','Select ')+t.title)}" data-a="toggle" data-v="${esc(t.key)}"><span class="deviceTick">${icon('check')}</span></button>`:btn('rowDetails',recordCover({key:t.key,id:j?.state==='done'?j.id:''}),'rowDetails',t.key,L('اطلاعات آهنگ ','Track details ')+t.title)
}
// Preserve node identity (artwork, focus, selection and pending presses) across
// live result batches. Never compare serialized DOM after digit localization.
function updatePart(box,html){
 if(box.lastMarkup===html)return false;
 box.lastMarkup=html;box.innerHTML=html;return true
}
function syncItems(box,items,keyFor,render){
 const existing=new Map();
 for(const row of [...box.children]){
  if(row.itemKey===undefined||existing.has(row.itemKey))row.remove();
  else existing.set(row.itemKey,row)
 }
 const nodes=items.map((item,i)=>{
  const key=keyFor(item,i),old=existing.get(key);
  existing.delete(key);
  const row=render(item,i,old);
  row.itemKey=key;
  if(old&&old!==row)old.replaceWith(row);
  return row
 });
 for(const row of existing.values())row.remove();
 let next=box.firstElementChild;
 for(const row of nodes){
  if(row!==next)box.insertBefore(row,next);
  next=row.nextElementSibling
 }
}
function itemNode(html){
 const temp=document.createElement('template');
 temp.innerHTML=html;return temp.content.firstElementChild
}
function setResultSelection(row,t,j){
 const checked=selected.has(t.key),slot=row.firstElementChild;
 row.classList.toggle('chosen',checked);
 if(!!selected.size!==slot.classList.contains('markTrack'))slot.outerHTML=resultSlot(t,j);
 else if(selected.size&&slot.getAttribute('aria-checked')!==String(checked))slot.setAttribute('aria-checked',checked)
}
function toggleResult(key){
 const before=!!selected.size;
 if(selected.has(key))selected.delete(key);else selected.add(key);
 const changed=before!==!!selected.size;
 const actions=$('#results .groupActions');
 if(!actions||mode==='★'||(tab===1&&scope?.size<=1)){results();return}
 const jobsByKey=changed?new Map(jobs.map(j=>[j.key,j])):null;
 for(const row of document.querySelectorAll('#results .songs .song')){
  const k=row.dataset.song16;
  if(changed||k===key)setResultSelection(row,tracks.get(k),jobsByKey?.get(k))
 }
 updatePart(actions.parentElement,groupActions())
}
// Defer background ranking during a touch or inertial scroll. Explicit sorting
// and filtering remain immediate. A pending refresh belongs to one view only.
let resultTouch=null,scrollUntil=0,paintResultsTimer=0;
document.addEventListener('pointerdown',e=>{
 if(e.isPrimary&&e.target.closest('#results'))resultTouch=e.pointerId
},true);
for(const type of ['pointerup','pointercancel'])document.addEventListener(type,e=>{
 if(e.pointerId===resultTouch)resultTouch=null
},true);
window.addEventListener('blur',()=>{resultTouch=null});
document.addEventListener('scroll',e=>{
 if(e.target===document||e.target.closest?.('#results'))scrollUntil=performance.now()+140
},{capture:true,passive:true});
function results(background=false){
 clearTimeout(paintResultsTimer);
 const box=$('#results');if(!box)return;
 if(background&&(resultTouch!==null||performance.now()<scrollUntil)){
  paintResultsTimer=setTimeout(()=>{if(box.isConnected)results(true)},150);return
 }
 if(tab!==4&&(!scope||(run||result)?.tab!==tab)){$('#results').innerHTML='';return}
 if(tab!==4&&!run&&!scope.size&&(result?.hiddenKeys?.size)&&!result.todo.length&&!result.probes.length){$('#results').innerHTML='';return}
 const oldSongs=box.querySelector('.songs');
 const reading=background&&oldSongs&&(selected.size||oldSongs.getBoundingClientRect().top<80);
 box.readingOrder=reading?box.resultKeys:null;
 const all=tab===4?[...tracks.values()]:[...scope].map(k=>tracks.get(k)).filter(Boolean);
 const search=tab===1&&(run||result);
 const related=search&&all.some(t=>search.ranks.get(t.key)<80);
 const compact=search&&all.length<=1;
 const list=visible(),cats=[...new Set(all.map(cat))],albums=[...new Set(all.map(t=>t.album).filter(Boolean))];
 const artists=[...new Set(all.map(t=>t.artist).filter(Boolean))];
 albumNames=albums;resultCount=list.length;
 limit=Math.min(limit,40*Math.max(1,Math.ceil(list.length/40)));
 const queued=new Map(jobs.map(j=>[j.key,j]));
 const fold14=search&&all.length>1;
 const open14=fold14&&($('#filters14')?.open||mode||album||artistFilter||search.kind);
 box.resultKeys=new Set(list.map(t=>t.key));
 if(!oldSongs)box.innerHTML='<div class="resultIntro"></div><div class="resultFilters"></div><div class="resultHeading"></div><div class="resultActions"></div><div class="songs"></div><div class="resultPager"></div>';
 const [intro,filters,heading,actions,songs,pages]=box.children;
 const left=intro.querySelector('.picks9')?.scrollLeft;
 if(updatePart(intro,options13(search))&&left&&intro.querySelector('.picks9'))intro.querySelector('.picks9').scrollLeft=left;
 const filterHTML=`${fold14?'<details id="filters14" '+(open14?'open':'')+'><summary>'+icon('settings')+'<span>'+L('سبک، خواننده و آلبوم','Genre, artist and album')+'</span></summary>':''}${facets(search,all)}${compact&&!mode?'':filterStrip('mode',[['',L('همه','All')],['★',L('محبوب‌ها','Favorites'),'heart'],...cats.map(c=>[c,c])],mode,L('سبک','Genre'),'genreStrip')}
 ${related&&search.strong&&!search.kind?btn('related',search.showRelated?L('فقط تطابق دقیق','Exact matches only'):L('نمایش نتایج نزدیک هم','Include related results'),'wide'):''}
 ${related&&!search.strong&&!run?'<p>'+L('تطابق دقیق پیدا نشد. این‌ها نتیجه‌های نزدیک هستن.','No exact match. Showing related results.')+'</p>':''}
 ${mode==='★'&&tab===4&&fav.size?btn('clearFav',icon('bins')+(selected.size?L('حذف انتخاب‌ها','Remove selected'):L('حذف همهٔ محبوب‌ها','Clear all favorites')),'bulkKey'):''}
 ${search&&artists.length<2&&!artistFilter?'':artistButton(artists)}
 ${albums.length>80?btn('albums',icon('list')+esc(album||L('همهٔ آلبوم‌ها','All albums'))+' · '+num(albums.length),'wide'):albums.length&&(!search||albums.length>1||album)?select('album',[[ '',L('همهٔ آلبوم‌ها','All albums')],...albums.map(a=>[a,a])],album):''}
 ${fold14?'</details>':''}`;
 if(filters.lastMarkup!==filterHTML){
  const offsets=Array.from(filters.querySelectorAll('.filterStrip'),el=>[el.firstElementChild.dataset.a,el.scrollLeft]);
  updatePart(filters,filterHTML);
  for(const [action,x] of offsets){
   const b=filters.querySelector('[data-a="'+action+'"]');
   if(b)b.parentElement.scrollLeft=x
  }
 }
 updatePart(heading,`<div class="row heading"><b class="fill"></b>${mini('jumpResult','wave',L('آهنگ در حال پخش','Now playing'))}<button id="filter6"  aria-label="${L('فیلتر آهنگ‌ها','Filter tracks')}" aria-pressed="${Object.values(resultFilters).some(Boolean)}">${icon('settings')}</button>${btn('sort',sort==='new'?(tab===1?L('مرتبط‌ترین','Best match'):L('جدیدترین ↓','Newest ↓')):sort==='name'?L('نام','Name'):L('حجم','Size'),'text')}${btn('pick',L('انتخاب','Select'),'text')}</div>`);
 qText(heading.querySelector('b'),num(list.length)+' '+L('آهنگ','tracks'));
 updatePart(actions,`${list.length?(compact&&!selected.size?'':groupActions()):empty('note',run?L('دارم لینک‌ها رو بررسی می‌کنم…','Checking audio links…'):search?.local13?.length?L('نتیجهٔ آنلاین بیشتری نیست','No additional online matches'):search?.dead?L('لینک‌های پیدا‌شده قابل پخش نبودن','Audio links could not be verified'):search?.errors&&search.errors>=search.pages?L('منابع پاسخ ندادن','Sources unavailable'):L('آهنگی پیدا نشد','No matching tracks'),run||search?.local13?.length?'':L('اسم کوتاه‌تر یا یه آدرس دیگه رو امتحان کن.','Try another spelling or site.'))}`);
 syncItems(songs,list.slice(limit-40,limit),t=>t.key,(t,i,row)=>{
  const q=best(t),j=queued.get(t.key);
  const stamp=JSON.stringify([t.title,t.artist,t.album,cat(t),q,t.ext,t.sizes[q],j?.id,j?.state,
   search&&search.ranks.get(t.key)<80,searchSite(t,j),en]);
  if(!row||row.stamp!==stamp){
   row=itemNode(`<div data-song16="${esc(t.key)}" data-job15="${j?.state||''}" class="row song musicRow17 ${selected.has(t.key)?'chosen':''}">
 ${resultSlot(t,j)}
 <button class="fill track" data-a="details" data-v="${esc(t.key)}"><b class="rowName">${badge9(t,!!search)}<bdi>${esc(clean15(t.title))}</bdi></b><small class="rowArtist"><bdi>${esc(firstLabel(t.artist,t.album)||cat(t))}</bdi></small>${searchSite(t,j)}<small class="rowStatus"><span class="availability">${search&&search.ranks.get(t.key)<80?L('مشابه · ','Related · '):''}${download15(j)}</span><bdi dir="ltr">${[quality(t),bytes(t.sizes[q])].filter(Boolean).join(' · ')}</bdi></small></button>
 ${rowArrow(t.title)}</div>`);
   row.stamp=stamp
  }else setResultSelection(row,t,j);
  return row
 });
 updatePart(pages,pager(list.length));
 queueMicrotask(updateJump)
}

function select(id,pairs,val){
 return `<select id="${id}">${pairs.map(([v,t])=>`<option value="${esc(v)}" ${String(v)===String(val)?'selected':''}>${esc(t)}</option>`).join('')}</select>`
}
Object.assign(paths,{
 palette:'M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 1-3.7 2 2 0 0 1 1-3.7h3A3 3 0 0 0 21 10c0-4-4-7-9-7ZM7 11h.2M10 7h.2M15 7h.2M17 10h.2',
 wave:'M3 10v4m4-8v12m5-15v18m5-15v12m4-8v4',
 bell:'M5 10a7 7 0 1 1 14 0v4l2 3H3l2-3ZM10 20q2 2 4 0',
 folder:'M3 5h7l2 3h9v12H3ZM3 10h18',
 wifi:'M2 8q10-9 20 0M5 12q7-6 14 0M9 16q3-3 6 0M12 20h.01',
 stack:'M3 7l9-4 9 4-9 4ZM3 12l9 4 9-4M3 17l9 4 9-4',
 paper:'M3 11l18-8-5 18-5-7-8-3ZM11 14L21 3',
 bins:'M4 6h16M9 6V3h6v3m-9 0 1 15h10l1-15m-8 4v7m4-7v7',
 quality:'M3 6h18v12H3ZM7 10v4m4-4v4m-4-2h4m4-2v4q4 0 4-2t-4-2'
});
const accessDialog=document.createElement('dialog');
accessDialog.id='accessDialog';accessDialog.setAttribute('aria-labelledby','accessHeading');
document.body.append(accessDialog);
let acceptAction=null,pendingWave=false;
function closeAccess(){
 if($('#playerList16')){accessDialog.classList.remove('full15');pendingKeys=[]}
 if($('#lyLines')){stopWords9();if(!lyricJob?.automatic)cancelLyricJob();lyricState=null;syncRows=[];syncToken='';syncIndex=-2}
 if(accessDialog.hasAttribute('data-speaking'))return cancelVoice();
 acceptAction=null;accessDialog.close();accessDialog.replaceChildren();lockPage()
}
accessDialog.addEventListener('cancel',e=>{e.preventDefault();closeAccess()});
function explain(symbol,heading,text,label,action){
 if(accessDialog.open)return;
 acceptAction=action;
 accessDialog.innerHTML=`${symbol?'<div data-symbol="'+symbol+'" class="explainIcon">'+icon(symbol)+'</div>':''}
 <h2 id="accessHeading">${heading}</h2><p>${text}</p>
 ${btn('allowAccess',(symbol==='bins'?icon('bins'):'')+label,symbol==='bins'?'removeNow wide':'primary wide')}
 ${btn('later',L('فعلاً نه','Not now'),'text wide')}`;
 accessDialog.showModal();lockPage()
}
const permission=key=>Nava.permissionState?.(key)||'ask';
function refreshAccess(){
 if(awaitAudio&&permission('audio')==='on')startPhone();
 const oldNotice=$('#prefsNotice');if(oldNotice)oldNotice.textContent='';
 const mic=permission('mic');
 if(coverRequest&&mic==='on'){
  coverRequest=false;reactAudio=true;save('reactAudio',true);
  if($('#reactAudio'))$('#reactAudio').checked=true;
  syncState();coverMenu()
 }
 if(mic!=='on'&&reactAudio&&Nava.permissionState){
  reactAudio=false;save('reactAudio',false);Nava.stopMeter?.()
 }
 const toggle=$('#reactAudio');
 if(toggle&&mic!=='on')toggle.checked=false;
 if(pendingWave&&mic==='on'){
  if(toggle&&dialog.open&&dialog.classList.contains('preferences')){
   toggle.checked=true;savePreference(toggle)
  }
  pendingWave=false
 }
 for(const key of ['mic','alerts','audio']){
  const status=$('#state-'+key);
  if(!status)continue;
  const enabled=permission(key)==='on';
  status.classList.toggle('enabled',enabled);
  status.textContent=enabled?L('مجاز','Allowed'):L('غیرفعال','Off')
 }
}
function accessResult(key){
 if(key==='mic'&&voiceSession?.waiting){
  const session=voiceSession;session.waiting=false;
  if(permission('mic')==='on')setTimeout(()=>{if(voiceSession===session)captureVoice(false)},220);
  else speechState('9')
 }
 if(key==='mic'&&coverRequest&&permission(key)!=='on'){coverRequest=false;coverMenu()}
 if(key==='audio'&&permission(key)!=='on')awaitAudio=false;
 refreshAccess();
 const note=$('#prefsNotice');
 if(note)note.textContent=permission(key)==='on'?L('دسترسی فعال شد.','Permission granted.'):
  L('مجوز داده نشد. از بخش دسترسی‌ها می‌تونی دوباره اقدام کنی.','Permission declined. Try again under Permissions.');
 pendingWave=false
}
function askAccess(key,wave=false){
 const mic=key==='mic',state=permission(key);
 const text=mic?L('میکروفون برای جست‌وجو و فرمان صوتی با درخواست تو و هماهنگی موج با صدای پلیر استفاده می‌شه. سرویس گفتار گوشی ممکنه صدا رو آنلاین پردازش کنه.','Microphone access enables speech on request and waveform sync. Your speech service may process voice online.'):
 L('با اعلان‌ها می‌تونی پیشرفت دانلود رو ببینی و صف رو کنترل کنی. اگه اجازه ندی، پخش و دانلود داخل برنامه همچنان کار می‌کنن.','See download progress and control the queue in notifications. Playback and downloads still work inside the app if you decline.');
 const hint=state==='settings'?L(' برای فعال‌سازی، دسترسی رو در تنظیمات اندروید روشن کن.',' Enable access in Android settings.'):state==='on'?L(' این مجوز فعاله. برای تغییرش تنظیمات اندروید رو باز کن.',' Access is allowed. Manage it in Android settings.'):'';
 explain(mic?'mic':'bell',mic?L('دسترسی میکروفون','Microphone access'):L('اعلان‌های نواچین','NavaChin notifications'),text+hint,
  state==='ask'?L('ادامه و درخواست مجوز','Continue to permission'):L('تنظیمات اندروید','Android settings'),()=>{
   pendingWave=wave;Nava.managePermission?.(key)
  })
}
function offerAlerts(){
 if(!Nava.permissionState||get('alertsOffered',false)||permission('alerts')==='on'||accessDialog.open||document.hidden)return;
 save('alertsOffered',true);askAccess('alerts')
}
function explainOnce(key,action){
 if(get('intro-'+key,false)){action();return}
 const file=key==='files';
 explain(file?'folder':'mic',file?L('انتخاب از گوشی','Select music'):L('تشخیص گفتار','Speech recognition'),
 file?L('در پنجره اندروید، آهنگ‌های دلخواهت رو انتخاب کن. نواچین فقط دسترسی به همون فایل‌ها رو برای پخش‌های بعدی نگه می‌داره. حذف از فهرست، فایل اصلی رو پاک نمی‌کنه.','Select tracks in Android’s picker. Only selected files stay accessible for playback. Removing them from the list leaves your originals intact.'):
 key==='musicSpeech'?L('مثلاً بگو «آهنگ نقاب از سیاوش قمیشی». سرویس گفتار گوشی ممکنه صدا رو برای تشخیص به سرور خودش بفرسته. عبارت تشخیص‌داده‌شده به‌صورت خودکار در منابع آنلاین جست‌وجو و در جست‌وجوهای اخیر ذخیره می‌شه.','Try “Neghab by Siavash Ghomayshi”. Your speech service may send audio to its provider. Music terms are searched online automatically and saved in recent searches.'):
 L('برای هر جست‌وجو یا فرمان، سرویس گفتار گوشی باز می‌شه. ممکنه برای تشخیص، صدا رو به سرور خودش بفرسته. اگه نخواستی، از تایپ یا دکمه‌های پخش استفاده کن.','Your phone’s speech service handles one search or command at a time and may send audio to its provider. You can type or use playback buttons instead.'),
 file?L('انتخاب آهنگ','Choose tracks'):L('شروع صحبت','Start speaking'),()=>{save('intro-'+key,true);action()})
}
function pref(iconName,label,control,hint=''){
 return `<label class="pref"><span class="prefIcon">${icon(iconName)}</span><span class="prefName">${label}${hint?'<small>'+hint+'</small>':''}</span>${control}</label>`
}
const setting=(id,i,label,options,value)=>pref(i,label,select(id,options,value));
const check=(id,i,label,value,hint='')=>pref(i,label,`<input type="checkbox" id="${id}" role="switch" aria-label="${esc(label)}" ${value?'checked':''}>`,hint);
const section=(label,content,tone='')=>`<section class="prefGroup ${tone}"><h3>${label}</h3><div class="prefBox">${content}</div></section>`;
function prefLink(action,i,label,key='',sub=''){
 const status=action==='permission'?'<span class="accessState" id="state-'+key+'"></span>':'';
 return btn(action,`<span class="prefIcon">${icon(i)}</span><span class="prefName">${label}${sub?'<small dir="auto">'+sub+'</small>':''}</span>${status}${icon('arrow')}`,'pref',key)
}
function previewWidget(button){
 const key=button.dataset.v;
 if(accessDialog.open||!['voice','deck','lists'].includes(key))return;
 const name=button.querySelector('.prefName').firstChild.textContent;
 const hint=button.querySelector('small').textContent;
 explain('',esc(name),'<img class="widgetSample" alt="'+esc(L('پیش‌نمایش ','Preview of ')+name)+'">'+esc(hint),
  L('افزودن به صفحهٔ اصلی','Add to home screen'),()=>Nava.pin(key));
 const image=accessDialog.querySelector('.widgetSample');
 image.onerror=()=>{image.replaceWith(L('پیش‌نمایش در دسترس نیست. ','Preview unavailable. '))};
 image.src='widget-preview/'+key+'.png';
 accessDialog.scrollTop=0
}
function updateHeatNotice(){
 const panel=$('#heatNotice');
 if(!panel)return;
 if(!heatActive&&heatLimitEnabled){
  if(!panel.hidden){panel.hidden=true;panel.replaceChildren()}
  return
 }
 if(panel.hidden){
  panel.innerHTML=section(L('مدیریت گرما','Heat management'),
   check('heatLimit','heat',L('کاهش مصرف هنگام گرما','Reduce activity when warm'),heatLimitEnabled)+
   '<p id="heatHint"></p>','gold');
  const toggle=$('#heatLimit');
  toggle.setAttribute('aria-describedby','heatHint');
  toggle.onchange=()=>{
   heatLimitEnabled=toggle.checked;
   if(window.Nava?.setHeatLimitEnabled)Nava.setHeatLimitEnabled(heatLimitEnabled);
   else save('nova6.heatLimit',heatLimitEnabled);
   refreshPower6()
  };
  panel.hidden=false
 }
 $('#heatLimit').checked=heatLimitEnabled;
 const hint=heatLimitEnabled?
  L('دمای گوشی بالا رفته. نواچین موقتاً جلوه‌ها و تعداد درخواست‌های جست‌وجو رو کم می‌کنه.',
    'Your phone is warm. NavaChin temporarily reduces effects and search requests.'):
  L('محدودیت گرمای نواچین خاموشه و تا وقتی دوباره روشنش نکنی، خاموش می‌مونه.',
    'NavaChin’s heat limits stay off until you turn them on.');
 const extra=otherLimits&2?L('حالت ذخیرهٔ باتری گوشی همچنان فعاله.','Battery saver is still on.'):
  otherLimits&4?L('محدودیت دستگاه‌های کم‌حافظه همچنان فعاله.','Low-memory limits still apply.'):
  nova.calm||reduced.matches?L('تنظیم کاهش حرکت همچنان فعاله.','Reduced motion is still on.'):'';
 const note=$('#heatHint'),text=extra?hint+' '+extra:hint;
 if(note.textContent!==text)note.textContent=text
}
function downloadSummary680(){
 const network=opt.wifi?L('فقط وای‌فای','Wi-Fi only'):L('همه شبکه‌ها','All networks');
 return en?opt.quality+' kbps · '+network:network+' · '+num(opt.quality)+' کیلوبیت‌برثانیه'
}
let prefNav=null;
function settings(initial='home'){
 rememberPlayer();
 pendingWave=false;
 const menu={
  look:['palette',L('ظاهر و شخصی‌سازی','Appearance'),Themes.label(opt)+' · '+(en?'English':'فارسی')],
  player:['play',L('پخش‌کننده','Player'),L('مینی‌پلیر، کاور و ادامه پخش','Mini player, artwork & resume')],
  search:['globe',L('جست‌وجو','Search'),L('منابع، فرمان صوتی و یادگیری','Sources, voice & learning')],
  downloads:['down',L('دانلود و ذخیره‌سازی','Downloads & storage'),downloadSummary680()],
  widgets:['list',L('ویجت‌ها','Widgets'),L('ابزارک‌های صفحه اصلی گوشی','Home screen widgets')],
  privacy:['lock',L('حریم خصوصی و دسترسی‌ها','Privacy & permissions'),L('حالت خصوصی، سابقه و مجوزها','Private mode, history & permissions')],
  backup:['folder',L('پشتیبان‌گیری','Backup'),L('ذخیره و بازیابی اطلاعات','Export & restore data')],
  help:['info',L('درباره و پشتیبانی','About & support'),L('درباره نواچین و گزارش مشکل','About NavaChin & feedback')]
 };
 const pages={
 look:section(L('نمایش و رفتار برنامه','Display & behavior'),
 prefLink('themes','palette',L('ظاهر برنامه','Theme'),'',Themes.label(opt))+
  check('calm','wave',L('کاهش حرکت و جلوه‌ها','Reduce motion and effects'),nova.calm)+check('contrast','palette',L('کنتراست بالا','High contrast'),nova.contrast)+setting('lang','globe',L('زبان برنامه','App language'),[[0,'فارسی'],[1,'English']],+en)+
  setting('exitMode','arrow',L('هنگام خروج','When leaving'),[['ask',L('هر بار بپرس','Always ask')],['background',L('پس‌زمینه','Background')],['quit',L('خروج کامل','Exit app')]],opt.exitMode||'ask')),
 player:section(L('پلیر','Player'),
 check('mini15','play',L('مینی‌پلیر','Mini player'),get('mini15',false),L('خاموشش کنی، موسیقی ادامه داره ولی نوار شناور دیده نمی‌شه.','Hide the floating player without stopping playback.'))+
  check('autoLyrics651','note',L('جست‌وجوی خودکار متن آهنگ','Automatic lyrics lookup'),get('autoLyrics651',false)===true,
   L('وقتی متن روی گوشی نیست، نام آهنگ و خواننده به منابع متن و در صورت نیاز آلبوم و مدت به LRCLIB فرستاده می‌شه. در حالت خصوصی متوقفه.','If lyrics are missing, send the title and artist to lyrics sources, plus album and duration to LRCLIB when needed. Paused in private mode.'))+
  check('hideCover','note',L('مخفی کردن کاور پلیر','Hide player artwork'),!!opt.hideCover,L('کاور و جلوه‌های دورش پنهان می‌شن. پس‌زمینه و کنترل‌ها باقی می‌مونن.','Keep the background and controls, hide the cover and its effects.'))+
  check('keep','clock',L('روشن ماندن صفحه هنگام قفل پلیر','Keep screen awake while player is locked'),nova.keep)+check('keepScreen','clock',L('روشن ماندن صفحه هنگام پخش','Keep screen on during playback'),!!opt.keepScreen,L('فقط وقتی نواچین روی صفحه است','Only while NavaChin is visible'))+
 check('reactAudio','wave',L('هماهنگی جلوه‌ها با موسیقی','Audio-reactive effects'),reactAudio,L('واکنش کاور و مینی‌پلیر به صدا','Animate the cover and mini player'))+
 prefLink('prefPage','clock',L('ادامه پخش فایل‌های طولانی','Resume long audio'),'long')),
 long:section(L('فایل‌های گوشی','Local files'),
 check('keepLong2','clock',L('ادامه شنیدن فایل‌های طولانی','Resume long files'),opt.keepLong2!==false)+
  '<div id="longOptions2" '+(opt.keepLong2===false?'hidden':'')+'>'+setting('minLong2','clock',L('حداقل مدت فایل','Minimum length'),[5,10,15,30].map(m=>[m,num(m)+L(' دقیقه',' min')]),opt.minLong2||10)+
  setting('autoLong2','play',L('رفتار ادامه پخش','Resume mode'),[['ask',L('با تأیید','Ask me')],['auto',L('خودکار','Auto')]],opt.autoLong2||'ask')+
 prefLink('clearLong2','bins',L('پاک‌کردن موقعیت‌های ذخیره‌شده','Clear listening positions'))+'</div>'),
 search:section(L('جست‌وجو و اتصال','Search & connection'),
  check('showSources','globe',L('نمایش منبع آهنگ‌ها','Show track sources'),opt.showSources===true,L('نام سایت زیر آهنگ‌ها نمایش داده می‌شود. این گزینه روی جست‌وجو اثری ندارد.','Show the website below each track without changing search.'))+
  check('vpnWarning','globe',L('هشدار اتصال VPN','VPN alert'),opt.vpnWarning!==false,L('هر بار که VPN وصل می‌شه، یک بار هشدار بده.','Warn once per VPN connection.'))+prefLink('prefPage','mic',L('فرمان صوتی','Voice commands'),'voice')+
 prefLink('prefPage','stack',L('تنظیمات پیشرفته جست‌وجو','Advanced search settings'),'advanced')),
 voice:section(L('فرمان صوتی','Voice commands'),
  setting('voiceLang','mic',L('زبان فرمان صوتی','Voice commands'),[['en-US','English'],['fa-IR','فارسی']],voiceLang)+
  prefLink('guide','info',L('راهنمای فرمان صوتی','Voice guide'))),
 advanced:section(L('بررسی یک سایت','Site scan'),
 setting('depth','stack',L('حداکثر صفحات هر سایت','Pages per site scan'),[30,100,300,1000].map(i=>[i,num(i)]),opt.depth))+Knowledge5.settings(),
 downloads:section(L('دریافت آهنگ','Downloads'),
  setting('quality','quality',L('کیفیت ترجیحی','Preferred quality'),[128,256,320].map(q=>[q,q+' kbps']),opt.quality)+
  setting('parallel','down',L('دانلود هم‌زمان','Parallel downloads'),downloadModes(),opt.parallel)+
 check('wifi','wifi',L('دانلود فقط با وای‌فای','Wi-Fi downloads only'),opt.wifi,L('جست‌وجو با اینترنت موبایل هم امکان‌پذیره.','For new downloads. Search uses any connection.')))+
 section(L('ذخیره‌سازی','Storage'),
 setting('group','folder',L('پوشه‌بندی','Group by'),[['cat',L('سبک','Genre')],['artist',L('خواننده','Artist')],['album',L('آلبوم','Album')]],opt.group)+
 '<div class="folderField">'+field('folder',L('نام پوشهٔ دلخواه به‌جای دسته‌بندی','Optional folder override'),opt.folder)+'</div>'+prefLink('prefPage','flash',L('پیشرفته · فلش','Advanced · USB'),'usb')),
 usb:section(L('فلش','USB drive'),
 check('numbered','flash',L('شماره‌گذاری برای فلش','Number files for USB'),opt.numbered)),
 widgets:section(L('ویجت‌های صفحه اصلی','Home screen widgets'),
  prefLink('pinWidget','mic',L('جست‌وجوی صوتی','Voice search'),'voice',L('۳×۱ · اول کتابخانه، بعد جست‌وجوی وب','3×1 · Library first, then web'))+
  prefLink('pinWidget','play',L('پخش‌کنندهٔ موسیقی','Music player'),'deck',L('۴×۲ · روی نوار زمان بزن تا آهنگ جلو یا عقب بره. برای تایمر ارتفاع ویجت رو بیشتر کن.','4×2 · Tap the time bar to seek. Resize taller for the timer.'))+
  prefLink('pinWidget','list',L('پلی‌لیست‌ها','Playlists'),'lists',L('۴×۱ · ورق بزن و پخش کن','4×1 · Browse and play'))+
  check('widgetConsent','globe',L('جست‌وجوی خودکار وب','Automatic web search'),get('widgetVoiceConsent',false),L('اگر آهنگ روی گوشی پیدا نشد، ویجت صوتی عبارت جست‌وجو را به سایت‌ها می‌فرستد.','If no local track matches, the voice widget sends the query to websites.')),'aqua'),
 access:section(L('دسترسی‌ها','Permissions'),
  prefLink('permission','note',L('آهنگ‌های گوشی','Device music'),'audio')+
  prefLink('permission','bell',L('اعلان‌ها','Notifications'),'alerts')+prefLink('permission','mic',L('میکروفون','Microphone'),'mic')+
  '<small role="status" id="prefsNotice"></small>','gold'),
 privacy:section(L('فعالیت و داده‌ها','Activity & data'),
 check('privateMode','info',L('حالت خصوصی','Private mode'),nova.privateMode,L('ثبت سابقه جست‌وجو و پخش و جست‌وجوی خودکار متن آهنگ متوقف می‌شود.','Pauses search and play history and automatic lyrics lookup.'))+check('suggestLinks','paste',L('پیشنهاد جای‌گذاری لینک','Suggest copied links'),get('suggestSite',false),L('هنگام ورود به منابع، لینک فعلی کلیپ‌بورد بررسی می‌شه. دکمهٔ جای‌گذاری همیشه در دسترسه.','Check the current clipboard link when opening Sites. Manual paste is always available.'))+prefLink('privacy','info',L('حریم خصوصی و حقوق سازنده','Privacy & credits'))+
 prefLink('prefPage','mic',L('دسترسی‌ها','Permissions'),'access')+
 prefLink('prefPage','globe',L('مشارکت در بهبود جست‌وجو','Search contributions'),'advanced')+
 prefLink('prefPage','clock',L('مدیریت سابقه و آمار','History & statistics'),'history')),
 history:section(L('پاک‌سازی','Clear data'),
 prefLink('clearStats','bins',L('پاک‌کردن آمار شنیدن','Clear play counts'))+prefLink('clearHistory','clock',L('پاک‌کردن سابقهٔ جست‌وجو','Clear search history'))),
 backup:section(L('پشتیبان','Backup'),prefLink('exportPrefs','down',L('پشتیبان‌گیری انتخابی','Choose what to back up'))+prefLink('restorePrefs','folder',L('بازیابی انتخابی از فایل','Choose what to restore'))),
 help:section(L('نظر و پشتیبانی','Feedback & support'),prefLink('rateBazaar','star',rateText(),'',L('تجربه‌ات از نواچین رو بنویس','Share your experience with NavaChin'))+prefLink('support','paper',L('گزارش مشکل در تلگرام','Report via Telegram'),'','@Mr_MehdiEslami')+prefLink('about','info',L('درباره نواچین','About NavaChin'),'','mage.code'))
 };
 const names={home:L('تنظیمات','Settings'),find:L('جست‌وجوی تنظیمات','Find settings')};
 const home=Object.entries(menu).map(([id,[symbol,title,hint]])=>{
  names[id]=title;return prefLink('prefPage',symbol,title,id,esc(hint))
 }).join('');
 const panel=(id,html)=>'<div data-pref-panel="'+id+'" hidden>'+html+'</div>';
 prefNav={names,stack:[],id:'home',index:[]};
 dialog.className='preferences';dialog.dataset.cover='';dialog.style.removeProperty('--art');
 dialog.innerHTML='<div class="prefTop">'+mini('close','arrow',L('بازگشت','Back'))+
 '<h1 tabindex="-1"></h1>'+mini('prefFind','search',names.find)+'</div>'+
 '<div id="prefScroll"><div class="prefInner">'+
 panel('home','<div class="prefGroup"><div class="prefBox">'+home+'</div></div><div class="prefBrand"><img src="logo.png" alt=""><bdi dir="ltr">'+appVersionLabel+'</bdi></div>')+
 panel('find','<input type="search" dir="auto" id="prefQuery" autocomplete="off" placeholder="'+names.find+'" aria-label="'+names.find+'"><div id="prefMatches" aria-live="polite"></div>')+
 Object.entries(pages).map(([id,html])=>panel(id,(id==='look'?'<div id="heatNotice" aria-live="polite" hidden></div>':'')+html)).join('')+'</div></div>';
 for(const b of dialog.querySelectorAll('[data-a="prefPage"]'))if(!names[b.dataset.v])names[b.dataset.v]=b.querySelector('.prefName').firstChild.textContent;
 // Ignore unknown routes (including DOM events) instead of hiding every panel.
 if(typeof initial!=='string'||!Object.prototype.hasOwnProperty.call(pages,initial))initial='home';
 // The modal must already contain a visible title and list at showModal().
 if(initial!=='home')prefNav.stack.push(['home',0]);
 showPref(initial,0,true);
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;lockPage();
 dialog.querySelector('.prefTop h1').focus({preventScroll:true});
 $('#prefQuery').oninput=renderPrefMatches;
 if(initial!=='home')refreshPrefPage(initial);
 const folder=$('#folder');
 folder.insertAdjacentHTML('beforebegin','<label for="folder">'+L('نام پوشه دلخواه (جایگزین پوشه‌بندی)','Custom folder (overrides grouping)')+'</label>');
 folder.insertAdjacentHTML('afterend','<small role="alert" id="folderError"></small>');
 folder.oninput=()=>$('#folderError').textContent=validFolder(folder.value.trim())?'':L('نام پوشه معتبر نیست','Invalid folder name');
}
function indexPrefRows(){
 if(prefNav.index.length)return;
 for(const p of dialog.querySelectorAll('[data-pref-panel]')){
  const id=p.dataset.prefPanel;
  if(id==='home'||id==='find')continue;
  for(const row of p.querySelectorAll('.pref,.folderField')){
   const label=row.querySelector('.prefName,label')?.firstChild?.textContent;
   if(!label||row.closest('#heatNotice'))continue;
   const key=row.querySelector('input,select')?.id;
   const aliases={wifi:'اینترنت وای فای wifi',hideCover:'جلد کاور cover',mini15:'مینی پلیر mini',privateMode:'سابقه history',depth:'عمق سایت',reactAudio:'افکت',autoLyrics651:'lyrics',parallel:'همزمان',lang:'فارسی english'};
   prefNav.index.push({id,row,label,terms:norm(label+' '+prefNav.names[id]+' '+(aliases[key]||''))})
  }
 }
}
function refreshPrefPage(id){
 if(id==='player'||id==='access')refreshAccess();
 if(id==='look')refreshPower6();
 if(id==='advanced')Knowledge5.update()
}
function clearPrefHit(){
 clearTimeout(prefNav.hitTimer);
 dialog.querySelector('.prefHit')?.classList.remove('prefHit')
}
function showPref(id,top=0,opening=false){
 clearPrefHit();
 prefNav.id=id;
 for(const p of dialog.querySelectorAll('[data-pref-panel]'))p.hidden=p.dataset.prefPanel!==id;
 const h=dialog.querySelector('.prefTop h1');
 h.textContent=prefNav.names[id];
 if(!opening)h.focus({preventScroll:true});
 dialog.querySelector('[data-a="prefFind"]').hidden=id==='find';
 $('#prefScroll').scrollTop=top;
 if(id!=='home'){
  if(!opening)refreshPrefPage(id);
  return
 }
 const home=dialog.querySelector('[data-pref-panel="home"]');
 home.querySelector('[data-v="look"] small').textContent=Themes.label(opt)+' · '+(en?'English':'فارسی');
 home.querySelector('[data-v="downloads"] small').textContent=downloadSummary680();
 home.querySelector('[data-v="privacy"] small').textContent=nova.privateMode?L('حالت خصوصی روشن است','Private mode is on'):L('حالت خصوصی، سابقه و مجوزها','Private mode, history & permissions');
}
function openPref(id){
 prefNav.stack.push([prefNav.id,$('#prefScroll').scrollTop]);
 showPref(id)
}
function prefBack(){
 if(!dialog.open||!dialog.classList.contains('preferences')||!prefNav)return false;
 if(document.activeElement?.id==='folder')document.activeElement.blur();
 if(!prefNav.stack.length){prefNav=null;return false}
 showPref(...prefNav.stack.pop());return true
}
function findPref(){
 openPref('find');$('#prefQuery').value='';renderPrefMatches();$('#prefQuery').focus()
}
function renderPrefMatches(){
 const q=norm($('#prefQuery').value).replace(/[\s‌]/g,'');
 const box=$('#prefMatches');box.replaceChildren();
 if(!q)return;
 indexPrefRows();
 const matches=new Set();
 for(const {id,label,row,terms} of prefNav.index){
  if(!terms.replace(/[\s‌]/g,'').includes(q)||matches.has(label))continue;
  matches.add(label);
  const b=document.createElement('button');b.type='button';b.className='pref';
  b.innerHTML='<span class="prefName">'+esc(label)+'<small>'+esc(prefNav.names[id])+'</small></span>'+icon('arrow');
  b.onclick=()=>{
   if(row.dataset.a==='prefPage')return openPref(row.dataset.v);
   openPref(id);
   const target=row.closest('#longOptions2[hidden]')?$('#keepLong2').closest('.pref'):row;
   target.scrollIntoView({block:'center'});
   target.classList.add('prefHit');
   prefNav.hitTimer=setTimeout(()=>target.classList.remove('prefHit'),1700)
  };
  box.append(b)
 }
 if(!box.childElementCount)box.textContent=L('گزینه‌ای پیدا نشد','No matching settings')
}
function savePreference(field){
 const key=field.id,checked=field.checked,value=field.value.trim();
 if(checked&&['autoLyrics651','widgetConsent','suggestLinks'].includes(key)&&!field.dataset.consent){
  field.checked=false;
  return explain('globe',field.getAttribute('aria-label'),field.closest('.pref').querySelector('small').textContent,L('فعال کن','Enable'),()=>{
   field.checked=true;field.dataset.consent='yes';savePreference(field);delete field.dataset.consent
  })
 }
 if(['contribute5','structure5','live5'].includes(key)){
  const apply=()=>key==='contribute5'?Knowledge5.consent(checked):Knowledge5.optSignal(key.slice(0,-1),checked);
  if(!checked)return apply();
  field.checked=false;
  return explain('globe',field.getAttribute('aria-label'),field.closest('.pref').querySelector('small').textContent,L('موافقم','Allow'),apply)
 }
 if(['calm','contrast','privateMode','keep'].includes(key)){
  if(!save('nova6.options',{...nova,[key]:checked})){field.checked=nova[key];return}
  nova[key]=checked;novaAppearance();
  if(key==='keep')syncScreen();
  if(key==='privateMode'){
   if(checked){if(run)run.observations=null;cache6.clear();resumePoint=null}
   Nava.privateHistory?.(checked);Knowledge5.update();queueLyricLookup(true)
  }
  return
 }
 if(key==='reactAudio'&&checked&&permission('mic')!=='on'){
  field.checked=false;return askAccess('mic',true)
 }
 const direct={autoLyrics651:'autoLyrics651',mini15:'mini15',suggestLinks:'suggestSite',widgetConsent:'widgetVoiceConsent',reactAudio:'reactAudio'};
 if(direct[key]){
  if(!save(direct[key],checked)){field.checked=!checked;return}
  if(key==='mini15'){
   $('#dock').hidden=!now.title||!checked;document.body.classList.toggle('hasPlayer',!$('#dock').hidden)
  }
  if(key==='autoLyrics651')queueLyricLookup(true);
  if(key==='reactAudio'){reactAudio=checked;syncState()}
  if(key==='widgetConsent')publishWidgets();
  return
 }
 if(key==='lang'||key==='voiceLang'){
  if(key==='lang'){
   if(!save('en',!!+value))return;
   en=!!+value;draw();settings('look');translateNumbers(document.body)
  }else if(save('voiceLang',value))voiceLang=value;
  publishWidgets();return
 }
 if(key==='folder'&&!validFolder(value)){
  field.value=opt.folder||'';
  $('#folderError').textContent=L('نام نامعتبر بود. پوشه قبلی حفظ شد.','Invalid name. Kept the previous folder.');
  toast($('#folderError').textContent);return
 }
 const flags=['keepLong2','wifi','numbered','keepScreen','vpnWarning','hideCover','showSources'];
 const numbers=['minLong2','depth','parallel'];
 if(![...flags,...numbers,'quality','group','folder','exitMode','autoLong2'].includes(key))return;
 const next=flags.includes(key)?checked:numbers.includes(key)?+value:value;
 if(!save('options',{...opt,[key]:next})){settings(prefNav.id);return}
 opt[key]=next;
 if(key==='folder'){field.value=value;$('#folderError').textContent=''}
 if(key.endsWith('Long2'))syncLong2();
 if(key==='parallel')Nava.downloadMode?.(next);
 if(key==='keepScreen')syncScreen();
 if(['showSources','hideCover','quality'].includes(key))draw()
}
document.addEventListener('change',event=>{
 if(dialog.open&&dialog.classList.contains('preferences')&&event.target.closest('#prefScroll'))savePreference(event.target)
});
function about(){
 if(!dialog.open||!dialog.classList.contains('preferences'))return aboutBody(pop);
 aboutBody((t,body)=>{
  acceptAction=null;
  accessDialog.innerHTML=`<h2 id="accessHeading">${t}</h2>${body}${btn('later',L('بازگشت','Back'),'wide')}`;
  accessDialog.showModal();accessDialog.scrollTop=0
 })
}
function rateText(){return L('امتیاز و نظر در بازار','Rate on Cafe Bazaar')}
function bazaarUnavailable(url){
 detailsPanel(rateText(),'<p>'+L('بازار یا مرورگر روی گوشی باز نشد. برای ثبت نظر، نواچین رو در بازار جست‌وجو کن.','Could not open Bazaar or a browser. Search for NavaChin in Cafe Bazaar to leave a review.')+'</p><p dir="ltr" class="marketURL">'+esc(url)+'</p>')
}
function aboutBody(show){
 show(appVersionLabel,`<div class="marketIntro"><svg class="mark603" viewBox="-90 -90 180 180" aria-hidden="true"><use href="#symbol603"/></svg><b>${L('نواچین','NavaChin')}</b><small>${L('مهدی اسلامی','Mehdi Eslami')} · mage.code</small>
 <p>${L('کدوم بخش نواچین برات مفید بود؟ کجا به مشکل خوردی؟ نظرت کمک می‌کنه نسخهٔ بعدی رو بهتر بسازم.','What worked well and what could be better? Your feedback helps me improve NavaChin.')}</p></div>
 ${btn('rateBazaar',icon('star')+rateText(),'marketRate wide')}
 ${btn('share',icon('paper')+L('معرفی نواچین به دوستان','Share NavaChin'),'wide')}
 ${btn('privacy',icon('info')+L('حریم خصوصی و حقوق سازنده','Privacy & credits'),'wide')}
 ${btn('support',L('گزارش مشکل در تلگرام','Report via Telegram'),'wide')}
 <div class="marketContact">${btn('link','@mage.code','text',0)}${btn('link','mehdieslami.ir','text',1)}</div>
 <small>${L('فقط آهنگ‌هایی رو پخش یا دانلود کن که اجازهٔ استفاده ازشون رو داری.','Only play or download music you have permission to use.')}</small>`)
}
const jobError=j=>({no_audio:L('فایل صدای AAC قابل ذخیره نداره','No supported AAC track'),space:L('فضای خالی برای ذخیره کافی نیست','Insufficient storage'),storage:L('ذخیره در پوشه موسیقی انجام نشد','Could not save to Music'),format:L('فایل صوتی معتبر نیست','Invalid audio'),network:L('اتصال به منبع برقرار نشد','Connection failed'),incomplete:L('فایل ناقص دریافت شد','Incomplete transfer'),unknown_size:L('حجم فایل بدون مشخصات از ۴ گیگ بیشتر شد','Unknown-size stream exceeded 4 GiB')})[j.error]||j.error;
// Downloads share one scrollable list. The network service owns scheduling and byte counters.
let managerFilter='all',managerRows=[],managerPicked=new Set(),pendingBatch=null;
let selectingDownloads=false,queueDirty=true,queueOrder='status',queueTerm='',queueSearch=false;
const stateNames=()=>({all:L('همه','All'),running:L('فعال','Active'),waiting:L('در صف','Queued'),paused:L('متوقف','Paused'),failed:L('ناموفق','Failed'),done:L('ذخیره‌شده','Saved')});
const downloadModes=()=>[[0,L('هوشمند','Smart')],...[1,2,3,4,5].map(i=>[i,num(i)])];
const downloadRate=n=>(bytes(n)||num(0)+' KB')+'/s';
const downloadPercent=j=>j.size>0?Math.max(0,Math.min(100,(+j.bytes||0)*100/j.size)):null;
const pctLabel=p=>num(Math.floor(p))+(en?'%':'٪');
Object.assign(paths,{
 qMore:'M5 12h.2M12 12h.2M19 12h.2',
 qChoose:'M3 6l1.5 1.5L8 4M3 13l1.5 1.5L8 11M3 20l1.5 1.5L8 18M12 6h9M12 13h9M12 20h9',
 qResume:'M12 3v15m-6-6 6 6 6-6M5 21h14',
 qFirst:'M12 21V8m-6 6 6-6 6 6M5 3h14',
 qSpeed:'M12 3v17m-7-7 7 7 7-7',
 qChevron:'M6 9l6 6 6-6'
});
function resetDownloads(){
 managerPicked.clear();managerRows=[];managerFilter='all';queueTerm='';queueSearch=selectingDownloads=false;queueOrder='status'
}
function downloads(){
 const old=get('queue').filter(t=>t.id&&!t.err);
 const states=old.length?JSON.parse(Nava.statuses()):{};
 const previous=old.filter(t=>states[t.id]?.[0]===8);
 return `<section id="downloads654" aria-label="${L('دانلودها','Downloads')}">
 <div class="qOverview">
 <div class="qTop"><h1>${L('دانلودها','Downloads')}</h1>
 ${mini('qFind','search',L('جست‌وجو و مرتب‌سازی','Search and sort'))}
 ${mini('qSelect','qChoose',L('انتخاب چند آهنگ','Select tracks'))}
 ${mini('qMore','qMore',L('گزینه‌های دانلود','Download options'))}</div>
 <div id="qHero">
 <div class="qSummary"><div><div class="qComplete" hidden>${icon('check')}${L('دانلود کامل شد','Downloads complete')}</div><div class="qSpeed">${icon('qSpeed')}<bdi dir="ltr"><b id="qRate"></b> <span id="qUnit"></span></bdi></div><small id="qSaved"></small></div>
 <div id="qMain"></div></div>
 <button type="button" class="qWave" data-a="qStats" aria-haspopup="dialog" aria-label="${L('نمایش نمودار و جزئیات سرعت دانلود','Show speed graph and details')}">
 <span id="qBars" role="progressbar" aria-label="${L('حجم دریافت‌شده','Bytes downloaded')}" aria-valuemin="0" aria-valuemax="100"><i></i></span>
 <span class="qVolume"><span><b id="qPercent"></b> <bdi dir="ltr" id="qSize"></bdi></span><span id="qTime">${icon('clock')}${icon('wave')}<span></span></span></span></button>
 </div>
 <div class="qLine" id="qTools" hidden><div class="bar">${icon('search')}${field('qSearch',L('آهنگ، خواننده یا پوشه','Track, artist or folder'),queueTerm)}</div>
 ${select('qSort',[['status',L('فعال‌ها اول','Active first')],['queue',L('ترتیب صف','Queue order')],['name',L('نام آهنگ','Title')],['big',L('حجم بیشتر','Largest')],['small',L('حجم کمتر','Smallest')],['left',L('نزدیک به پایان','Progress')]],queueOrder)}</div>
 <div class="qLine" id="qSelectLine" hidden>${btn('qAll','','text')}<small id="qTotal"></small>${btn('qNone',L('لغو','Cancel'),'text')}</div>
 </div>
 <div class="qContents">
 <div id="qFilters" role="group" aria-label="${L('وضعیت دانلود','Download status')}">${Object.entries(stateNames()).map(([k,t])=>btn('qFilter',t+' <span></span>','',k)).join('')}</div>
 <div id="qRows"></div>
 <footer id="qFoot" hidden></footer>
 <label id="qMode">${icon('settings')}${L('دانلود هم‌زمان','Parallel downloads')}<span class="fill"></span>${select('queueMode',downloadModes(),opt.parallel)}${icon('qChevron')}</label>
 </div></section>
 ${previous.length?title(L('دانلودهای نسخه قبل','Previous version'))+previous.map(t=>btn('old',esc(t.title)+' ▶','wide',t.id)).join(''):''}`
}
function bindDownloads(){
 $('#qSort').onchange=e=>{queueOrder=e.target.value;paintManager(true)};
 $('#qSearch').oninput=e=>{queueTerm=e.target.value;managerReset()};
 $('#queueMode').onchange=e=>{
  const mode=+e.target.value;
  if(!save('options',{...opt,parallel:mode})){e.target.value=opt.parallel;return}
  opt.parallel=mode;Nava.downloadMode?.(mode);
  toast(mode?L('سقف دانلود هم‌زمان','Parallel limit')+' · '+num(mode):L('تعداد دانلودها با سرعت و خطای اتصال تنظیم می‌شه.','Concurrency adapts to speed and connection errors.'))
 };
 paintManager()
}
function queueTools(){
 $('#qTools').hidden=!queueSearch;$('#qSelectLine').hidden=!selectingDownloads;
 $('#qHero').hidden=selectingDownloads||queueSearch;
 $('#qMode').hidden=selectingDownloads;
 $('[data-a=qSelect]').setAttribute('aria-pressed',selectingDownloads);
 $('[data-a=qFind]').setAttribute('aria-expanded',queueSearch);
 $('#downloads654').classList.toggle('choosing',selectingDownloads);
}
function managerReset(){managerPicked.clear();paintManager(true)}
function switchDownloadFilter(button){
 const current=$('#qFilters [aria-pressed=true]');
 if(current!==button){
  const from=tabOrigin(current);
  managerFilter=button.dataset.v;
  managerReset();
  // Measure both ends before scrolling the strip, including in RTL.
  slideTab(from,button);
  revealPanel($('#qRows'))
 }
 scrollFilter(button)
}
function toggleSearch(){
 queueSearch=!queueSearch;
 if(!queueSearch){queueTerm='';$('#qSearch').value='';managerReset()}
 else{queueTools();$('#qSearch').focus()}
}
function selectDownloads(id){
 if(!id){selectingDownloads=!selectingDownloads;managerPicked.clear()}
 else{
  selectingDownloads=true;
  if(managerPicked.has(id))managerPicked.delete(id);else managerPicked.add(id)
 }
 queueTools();
 for(const button of document.querySelectorAll('#qRows .qPick')){
  const selected=managerPicked.has(button.dataset.v);
  button.closest('.qItem').classList.toggle('marked',selected);
  if(selectingDownloads)button.setAttribute('aria-pressed',selected);else button.removeAttribute('aria-pressed')
 }
 managerFooter()
}
function downloadMenu(owner){
 const states=new Set(jobs.map(j=>j.state));
 const choice=(a,i,t)=>btn(a,icon(i)+t,'wide');
 openPane(L('گزینه‌های دانلود','Download options'),'down',
  choice('similarFiles','folderPhone',L('مشابه‌ها در گوشی','Similar files on device'))+
  choice('profile','settings',L('تنظیمات دانلود','Download settings'))+
  (states.has('paused')?choice('resumeAll','qResume',L('ادامهٔ همهٔ متوقف‌ها','Resume paused')):'')+
  (states.has('failed')?choice('retry','refresh',L('تلاش دوباره برای ناموفق‌ها','Retry failed')):'')+
  (states.has('done')?choice('clear','bins',L('پاک‌کردن سابقهٔ موفق‌ها','Clear completed history')):'')+
  (jobs.length?choice('wipe','bins',L('پاک‌کردن کل فهرست','Clear entire list')):'')+
  '<p class="qHint">'+L('برای انتخاب چند مورد، انگشتت رو روی یک آهنگ نگه دار.','Hold a track to select several items.')+'</p>',owner);
 pane.classList.add('qOptions')
}
function itemDetails(id,owner){
 const j=jobs.find(j=>j.id===id);if(!j)return;
 const info=[tracks.get(j.key)?.artist,stateNames()[j.state],j.folder,+j.quality>0?num(j.quality)+' kbps':'',j.state==='failed'?jobError(j):''].filter(Boolean).join(' · ');
 openPane(clean15(j.title),'note','<p>'+esc(info)+'</p>'+searchSite(j,j)+
  '<bdi dir="ltr">'+esc(managerProgress(j))+'</bdi>'+
  (j.state==='waiting'?btn('first',icon('qFirst')+L('انتقال به اول صف','Move to front'),'wide',id)+btn('pause',icon('pause')+L('توقف','Pause'),'wide',id):'')+
  (j.state==='done'?btn('play',icon('play')+L('پخش آهنگ','Play track'),'wide',id):'')+
  (j.state==='running'?btn('pause',icon('pause')+L('توقف','Pause'),'wide',id):'')+
  (j.state==='paused'?btn('resume',icon('play')+L('ادامه','Resume'),'wide',id):'')+
  (j.state==='failed'?btn('retry',icon('refresh')+L('تلاش دوباره','Retry'),'wide',id):'')+
  (j.state==='done'||Object.keys(tracks.get(j.key)?.links||{}).length?btn('rowDetails',icon('info')+L('جزئیات آهنگ','Track details'),'wide',j.key):'')+
  (j.state==='done'?btn('addSong',icon('plus')+L('افزودن به پلی‌لیست','Add to playlist'),'wide',j.key):'')+
  btn('cancel',icon('bins')+(j.state==='done'?L('حذف سابقه','Remove record'):L('لغو دانلود','Cancel download')),'wide',id),owner);
 pane.classList.add('qOptions');
 pane.menuTrack={...tracks.get(j.key),key:j.key,id:j.state==='done'?j.id:'',title:tracks.get(j.key)?.title||j.title}
}
function managerProgress(j){
 const pct=downloadPercent(j);
 return j.state==='done'?bytes(j.size):[bytes(j.bytes)||'0 KB',bytes(j.size)].filter(Boolean).join(' / ')+(pct!=null?' · '+pctLabel(pct):'')+(j.speed?' · '+downloadRate(j.speed):'')
}
function managerRow(j){
 const state=j.state,marked=managerPicked.has(j.id),pct=downloadPercent(j),live=state==='running'||state==='paused';
 const action={waiting:'first',running:'pause',paused:'resume',failed:'retry',done:'play'}[state];
 const hint={pause:L('توقف','Pause'),resume:L('ادامه','Resume'),retry:L('تلاش دوباره','Retry'),play:L('پخش','Play'),first:L('اول صف','Move to front')};
 const symbol={pause:'pause',resume:'qResume',retry:'refresh',play:'play',first:'qFirst'}[action];
 const title=clean15(j.title),track=tracks.get(j.key),artist=firstLabel(track?.artist);
 const label=artist&&title.startsWith(artist+' - ')?title.slice(artist.length+3):title;
 const note=state==='failed'?jobError(j):artist||j.folder;
 const meta=[note?'<bdi>'+esc(note)+'</bdi>':'',+j.quality>0?'<bdi dir="ltr">'+num(j.quality)+' kbps</bdi>':''].filter(Boolean).join(' · ');
 const side=live&&pct!=null?pctLabel(pct):stateNames()[state];
 const info=state==='running'&&j.speed?downloadRate(j.speed):bytes(live?j.bytes||j.size:j.size);
 return `<div data-song16="${esc(j.key)}" data-id="${esc(j.id)}" class="qItem ${state}${marked?' marked':''}">
 <button type="button" class="qPick" data-a="qItem" data-v="${esc(j.id)}" ${selectingDownloads?'aria-pressed="'+marked+'"':''}>
 <span class="deviceTick">${icon('check')}</span>${recordCover({key:j.key,id:state==='done'?j.id:''})}<span class="fill"><bdi>${badge9(j)}${esc(label)}</bdi><small>${meta}</small>${searchSite(j,j)}</span>
 <span class="qNumbers"><b class="qPct">${side}</b><bdi class="qMeta" dir="ltr">${esc(info)}</bdi></span></button>

 ${live?btn(action,'<span class="qRing" style="--pct:'+ (pct||0)+'%"><span>'+icon(symbol)+'</span></span>','qControl',j.id,hint[action]+' '+title):mini(action,symbol,hint[action]+' '+title,j.id,'accent')}${rowArrow(title)}
 </div>`
}
function paintManager(reset=false){
 const box=$('#qRows');if(!box)return;
 queueDirty=false;queueTools();
 const test=searchTest(queueTerm.trim()),sort=queueOrder;
 const counts={all:0,running:0,waiting:0,paused:0,failed:0,done:0};
 managerRows=[];
 for(const j of jobs){
  if(queueTerm&&!test({title:j.title,artist:j.folder,album:tracks.get(j.key)?.artist}))continue;
  counts.all++;counts[j.state]++;
  if(managerFilter!=='all'&&j.state!==managerFilter)continue;
  managerRows.push(j)
 }
 for(const b of document.querySelectorAll('#qFilters button')){
  const state=b.dataset.v,active=state===managerFilter;
  b.hidden=state==='failed'&&!counts.failed&&!active;
  b.setAttribute('aria-pressed',active);
  b.querySelector('span').textContent=state==='all'?'':num(counts[state])
 }
 if(sort==='status'&&managerFilter==='all'){
  const rank={running:0,waiting:1,paused:2,failed:3,done:4};
  managerRows.sort((a,b)=>rank[a.state]-rank[b.state])
 }
 if(sort==='name'){const cmp=new Intl.Collator(en?'en':'fa',{numeric:true}).compare;managerRows.sort((a,b)=>cmp(a.title,b.title))}
 if(sort==='big')managerRows.sort((a,b)=>b.size-a.size);
 if(sort==='small')managerRows.sort((a,b)=>(a.size>0?a.size:Infinity)-(b.size>0?b.size:Infinity));
 if(sort==='left')managerRows.sort((a,b)=>(downloadPercent(b)??-1)-(downloadPercent(a)??-1));
 const y=reset?0:box.scrollTop;
 managerPicked=new Set(managerRows.filter(j=>managerPicked.has(j.id)).map(j=>j.id));
 windowRows(box,managerRows,80,managerRow,Math.floor(y/80)+2,0,null,j=>j.id);box.scrollTop=y;
 if(!managerRows.length)box.innerHTML=empty('down',jobs.length?L('موردی پیدا نشد','No matches'):L('صف خالیه','Nothing queued'),jobs.length?'':L('از جست‌وجو آهنگ انتخاب کن.','Choose a song from Search.'));
 managerFooter();updateDownloadSummary()
}
function managerFooter(){
 const picked=managerPicked.size?managerRows.filter(j=>managerPicked.has(j.id)):[],n=picked.length,ops=new Set(picked.map(j=>j.state));
 const total=(n?picked:managerRows).reduce((sum,j)=>sum+Math.max(0,j.size),0);
 const all=$('[data-a=qAll]');
 all.textContent=n&&n===managerRows.length?L('لغو انتخاب','Deselect all'):L('انتخاب همه','Select all');
 all.disabled=!managerRows.length;
 const foot=$('#qFoot');foot.hidden=!selectingDownloads||!n;
 $('#qTotal').textContent=(n?num(n)+L(' انتخاب شده',' selected'):num(managerRows.length)+L(' مورد',' items'))+(total?' · '+bytes(total):'');
 if(foot.hidden){foot.replaceChildren();return}
 const button=(op,i,t)=>btn('qBatch',icon(i)+t,'qOp '+op,op);
 foot.innerHTML=`<div class="qOps">
 ${ops.has('running')||ops.has('waiting')?button('pause','pause',L('توقف','Pause')):''}
 ${ops.has('paused')?button('resume','qResume',L('ادامه','Resume')):''}
 ${ops.has('failed')?button('retry','refresh',L('تلاش دوباره','Retry')):''}
 ${ops.has('waiting')?button('front','qFirst',L('اول صف','Move up')):''}
 ${button('remove','bins',L('حذف','Remove'))}</div>`;
 if(pendingBatch)for(const b of foot.querySelectorAll('button'))b.disabled=true
}
function qText(node,t){if(node&&node.textContent!==t)node.textContent=t}
function eta654(seconds){
 const t=Math.max(1,Math.ceil(seconds));
 if(t<60)return L('حدود ','~')+num(t)+L(' ثانیه',' s');
 if(t<3600)return L('حدود ','~')+num(Math.ceil(t/60))+L(' دقیقه',' min');
 return L('حدود ','~')+num(t/3600)+L(' ساعت',' h')
}
function downloadSnapshot(){
 let size=0,got=0,remaining=0,known=true,leftKnown=true,running=0,waiting=0,paused=0,failed=0,saved=0,rate=0;
 for(const j of jobs){
  if(j.size>0)size+=j.size;else known=false;
  got+=j.state==='done'&&j.size>0?j.size:Math.max(0,+j.bytes||0);
  if(j.state==='running'||j.state==='waiting'){
   if(j.state==='running'){running++;rate+=j.speed||0}else waiting++;
   if(j.size>0)remaining+=Math.max(0,j.size-j.bytes);else leftKnown=false
  }else if(j.state==='paused')paused++;else if(j.state==='failed')failed++;else saved++
 }
 let stats={};
 try{if(Nava.downloadStats)stats=JSON.parse(Nava.downloadStats(opt.showSources===true))}catch{}
 if(Number.isFinite(stats.speed))rate=stats.speed;
 if(!running)rate=0;
 const pct=known&&size?Math.min(100,100*got/size):null;
 const eta=running&&leftKnown&&remaining&&rate>0?eta654(remaining/rate):
 running?(leftKnown&&remaining===0?L('در حال ذخیره','Saving'):L('در حال دریافت','Downloading')):
 waiting?L('در انتظار','Waiting'):paused?L('متوقف','Paused'):failed?L('نیاز به بررسی','Check failed items'):saved?L('تکمیل شد','Completed'):'';
 return {size,got,known,remaining,leftKnown,running,waiting,paused,failed,saved,rate,pct,eta,stats}
}
function updateDownloadSummary(){
 if(!$('#qHero'))return;
 const d=downloadSnapshot(),parts=downloadRate(d.rate).split(' ');
 const done=jobs.length>0&&d.saved===jobs.length;
 $('#qHero').classList.toggle('qEmpty',!jobs.length);
 $('#qHero .qSpeed').hidden=done;
 $('#qHero .qComplete').hidden=!done;
 qText($('#qRate'),parts[0]);qText($('#qUnit'),parts[1]);
 qText($('#qSaved'),num(d.saved)+L(' از ',' of ')+num(jobs.length)+L(' آهنگ ذخیره شد',' tracks saved'));
 let action=d.running||d.waiting?'pauseAll':d.paused?'resumeAll':d.failed?'retry':'';
 const mainButton=$('#qMain');
 if(mainButton.dataset.action!==action){
  mainButton.dataset.action=action;
  mainButton.innerHTML=action==='pauseAll'?btn(action,icon('pause')+L('توقف همه','Pause all'),'qPrimary'):
   action==='resumeAll'?btn(action,icon('qResume')+L('ادامه همه','Resume all'),'qPrimary'):
   action?btn(action,icon('refresh')+L('تلاش مجدد','Retry failed'),'qPrimary'):''
 }
 const bars=$('#qBars'),p=d.pct;
 // Keep one compositor layer across status ticks. Unknown sizes have no percentage.
 const fill=p==null?'':p.toFixed(2);
 if(bars.dataset.fill!==fill){
  bars.dataset.fill=fill;
  if(p==null)bars.removeAttribute('aria-valuenow');
  else bars.setAttribute('aria-valuenow',Math.floor(p));
  bars.style.setProperty('--sent',(fill||0)+'%')
 }
 bars.classList.toggle('scanning',p==null&&d.running>0);
 bars.classList.toggle('finished',done);
 qText($('#qPercent'),p==null?'':pctLabel(p));
 qText($('#qSize'),(bytes(d.got)||num(0)+' KB')+(d.known&&d.size?' / '+bytes(d.size):''));
 qText($('#qTime span'),done?L('جزئیات سرعت','Speed details'):d.eta);
 $('#qTime').classList.toggle('complete',done);
 if($('#qGraph'))paintDownloadStats(d)
}
function downloadStats(owner){
 const stat=(key,title)=>'<div><small>'+title+'</small><bdi id="qStat'+key+'" dir="ltr"></bdi></div>';
 openPane(L('جزئیات دانلود','Download details'),'wave',
  `<section class="qReport"><div class="qStatLine"><span>${L('سرعت فعلی','Current speed')}</span><bdi dir="ltr" id="qStatRate"></bdi></div>
  <svg id="qGraph" viewBox="0 0 320 88" preserveAspectRatio="none" role="img" aria-label="${L('نمودار سرعت دانلود در نمونه‌های اخیر','Recent download speed samples')}">
  <defs><linearGradient id="qFade" x1="0" x2="0" y1="0" y2="1"><stop stop-color="currentColor" stop-opacity=".38"/><stop offset="1" stop-color="currentColor" stop-opacity=".02"/></linearGradient></defs>
  <path d="M0 22H320M0 44H320M0 66H320M0 87H320" opacity=".19" stroke-width="1"/>
  <path id="qArea" stroke="none" fill="url(#qFade)"/><polyline id="qCurve" stroke-width="2.4" vector-effect="non-scaling-stroke"/>
  <circle id="qLatest" r="3" cx="316" cy="85" fill="currentColor"/></svg>
  <div class="qGraphTime"><small>${L('نمونه‌های اخیر','Recent samples')}</small><small>${L('اکنون','Now')}</small></div>
  <div class="qFacts">${stat('Avg',L('میانگین سرعت','Average speed'))}${stat('Peak',L('بیشترین سرعت','Peak speed'))}
  ${stat('Left',L('حجم باقی‌ماندهٔ صف','Queue remaining'))}${stat('Time',L('زمان تقریبی صف','Queue ETA'))}
  ${stat('Open',L('اتصال‌های باز','Open connections'))}${stat('Limit',L('سقف هم‌زمانی','Parallel limit'))}</div>
  <small class="qScope">${L('حجم و زمان باقی‌مانده فقط برای فایل‌های فعال و در صف است.','Remaining size and time cover active and queued files only.')}</small>
  <h3>${L('سرعت منابع','Speed by source')}</h3><div id="qHosts"></div></section>`,owner);
 pane.classList.add('qStatsPane');
 paintDownloadStats(downloadSnapshot())
}
function paintDownloadStats(d){
 const s=d.stats,points=(s.points||[]).slice(-40),peak=Math.max(1,...points);
 const line=points.map((n,i)=>[316-(points.length-1-i)*8,85-n*81/peak]);
 const last=line[line.length-1]||[316,85];
 $('#qCurve').setAttribute('points',line.map(a=>a.join(',')).join(' '));
 $('#qArea').setAttribute('d',line.length?'M'+line[0][0]+',87 L'+line.map(a=>a.join(',')).join(' L')+' L316,87Z':'');
 $('#qLatest').setAttribute('cy',last[1]);
 const fields={Rate:downloadRate(d.rate),Avg:downloadRate(s.average||0),Peak:downloadRate(s.peak||0),
  Left:d.leftKnown?bytes(d.remaining)||num(0)+' KB':L('نامشخص','Unknown'),Time:d.running||d.waiting?d.eta:'—',
  Open:num(s.open??0),Limit:s.limit?num(s.limit):opt.parallel?num(opt.parallel):L('هوشمند','Smart')};
 for(const [key,val] of Object.entries(fields))qText($('#qStat'+key),val);
 const hosts=$('#qHosts');
 const html=opt.showSources!==true?'<small>'+L('نمایش منبع آهنگ‌ها در تنظیمات خاموشه.','Track sources are hidden in settings.')+'</small>':
  (s.sources||[]).map(h=>'<div class="qStatLine"><bdi data-url dir="ltr">'+esc(h.host)+'</bdi><bdi dir="ltr">'+downloadRate(h.speed)+'</bdi></div>').join('')||
  '<small>'+L('در حال حاضر اتصالی باز نیست.','No active connections.')+'</small>';
 if(hosts._last!==html){hosts._last=html;hosts.innerHTML=html}
}
function refreshDownloads(){
 if(!$('#qRows'))return;
 const changed=syncJobs();
 if(!changed&&!queueDirty&&!$('#qGraph')&&!jobs.some(j=>j.state==='running'))return;
 const reordered=changed&&queueOrder==='left'&&managerRows.some((j,i)=>i>0&&
  (downloadPercent(j)??-1)>(downloadPercent(managerRows[i-1])??-1));
 if(queueDirty||changed&&!progressOnly||reordered){paintManager();return}
 if(changed){
  const active=new Map();
  for(const j of jobs)if(j.state==='running')active.set(j.id,j);
  for(const row of document.querySelectorAll('#qRows .running')){
   const j=active.get(row.dataset.id);if(!j)continue;
   const pct=downloadPercent(j);
   row.querySelector('.qRing')?.style.setProperty('--pct',(pct||0)+'%');
   qText(row.querySelector('.qPct'),pct==null?stateNames().running:pctLabel(pct));
   qText(row.querySelector('.qMeta'),j.speed?downloadRate(j.speed):bytes(j.bytes||j.size))
  }
 }
 updateDownloadSummary()
}
function batchQueue(op,rows){
 if(pendingBatch||!rows.length)return;
 const ids=rows.map(j=>j.id);
 const keep=[];
 const submit=()=>{
  if(pendingBatch)return;
  pendingBatch={op,ids};
  if($('#qFoot'))managerFooter();
  try{Nava.manageQueue(op,JSON.stringify({ids,keep}))}catch{queueResult('-1')}
 };
 if(op!=='remove'){submit();return}
 const playlistKeys=new Set(lists.flatMap(l=>l.keys));
 for(const j of rows)if(playlistKeys.has(j.key))keep.push(j.id);
 const done=rows.filter(j=>j.state==='done').length;
 const count=rows.length-done;
 const text=[count?num(count)+L(' دانلود ناتمام لغو و فایل‌های موقتش پاک می‌شه.',' unfinished transfers will be canceled and their partial files removed.'):'',
 done?num(done)+L(' فایل کامل روی گوشی می‌مونه و فقط سابقه‌ش حذف می‌شه.',' saved files stay on your phone. Only their records are removed.'):'',
 L('فایل‌هایی که در مرحلهٔ ذخیره نهایی هستن، تا پایان ذخیره در فهرست می‌مونن.','Items being saved are kept. You can remove them after saving.')].filter(Boolean).join(' ');
 explain('bins',L('حذف از فهرست','Remove from list')+' · '+num(ids.length),text,L('تأیید حذف','Confirm removal'),submit)
}
function queueResult(raw){
 const n=Number(raw);pendingBatch=null;
 syncJobs();managerPicked.clear();selectingDownloads=false;
 if(tab===3)paintManager();
 toast(n<0?L('تغییر ثبت نشد. دوباره امتحان کن.','Update failed. Try again.'):num(n)+L(' مورد تغییر کرد',' items updated'))
}
function begin(isSearch,more=false,intent=null,skipExisting6=false,voiceQuery=null){
 ++resolveTicket;
 const ticket5=resolveTicket;
 if(isSearch&&!more&&Knowledge5.defer(()=>{if(resolveTicket===ticket5)begin(true,false,intent,skipExisting6,voiceQuery)}))return;
 let raw=(isSearch?query:site).trim().slice(0,isSearch?480:2048),direct=null;
 if(!more){
  let link;
  try{link=new URL(raw.includes('://')?raw:'https://'+raw)}catch{}
  if(link&&linkedService(link)){
   if(link.origin===rjBase)direct=rjArtist(link.href);
   const term=publicQuery(link);
   if(!term)return resolveTitle(link);
   isSearch=true;raw=query=term;intent=null
  }
  if(isSearch&&/^https:\/\//i.test(raw)){site=raw;isSearch=false}
 }
 const sourcePlan=more?result.plan:readPlan();
 if(!more)Knowledge5.select(sourcePlan);
 const info5=more?result.info5:isSearch?Knowledge5.analyze(raw,intent,sourcePlan.public5):null;
 const priority4=more?result.priority:isSearch?Knowledge5.order(sourcePlan,info5):[];
 const q=isSearch?raw:'';
 let seeds=[],todo=[],plan=null;
 if(more){todo=result.todo.slice();seeds=[...result.seeds]}
 else if(isSearch){
  if(!musicText(q))return toast(L('یه اسم وارد کن','Enter a name'));
  if(!nova.privateMode){historyList=[q,...historyList.filter(s=>s!==q)].slice(0,12);save('history',historyList)}
  intent=info5.intent;
  const term=intent?.text||info5.q;
  plan=languagePlan(term,intent,info5);
  const rawFallback=!plan.focused&&!info5.download&&norm(q)!==norm(term);
  if(rawFallback)plan.variants.unshift(q);
  const hosts=priority4.filter(h=>sourceOn(sourcePlan,h));
  seeds=hosts.filter(h=>!(h in directories)).map(h=>'https://'+h);
  // An album index can omit the artist or use a different stage name.
  // Search by the album title, then verify both fields in intentRank.
  const primary=intent?.kind==='album'&&intent.title?intent.title:
   intent?.artist&&intent.title?[intent.artist,intent.title].join(' '):term;
  // For a known URL layout use the likely song page in the host's own
  // priority slot. Keep site search available even if that page is absent.
  const paths=plan.pages.filter(u=>seeds.includes(new URL(u).origin)&&!sourcePlan.extractors[new URL(u).hostname]?.search);
  const first=new Map();
  for(const path of paths)if(!first.has(new URL(path).hostname))first.set(new URL(path).hostname,path);
  const search=h=>'https://'+h+(h in directories?'/':'/?s='+enc(primary));
  const jobs=hosts.map(h=>first.get(h)||search(h));
  plan.directPages=new Set(paths);
  todo=[...new Set([...jobs.slice(0,4),...hosts.slice(0,4).filter(h=>first.has(h)).map(search),
   ...jobs.slice(4),...paths,...hosts.filter(h=>first.has(h)).map(search),
   ...(rawFallback?seeds.slice(0,3).map(s=>s+'/?s='+enc(q)):[])])]
 }else{
  if(!site)return siteWarning(L('اول آدرس سایت یا فایل رو وارد کن.','Enter a site or file address first.'));
  const url=/[\u202a-\u202e\u2066-\u2069]/.test(site)?'':cleanURL(site.includes('://')?site:'https://'+site);
  if(!url||!new URL(url).hostname.includes('.'))return siteWarning(L('آدرس معتبر وارد کن. لینک باید با HTTPS باز بشه.','Enter a valid address that supports HTTPS.'));
  site=url;todo=[url];
  if(!nova.privateMode&&!/\.mp4$/i.test(new URL(url).pathname)){sources=[url,...sources.filter(s=>s!==url)].slice(0,30);save('sources',sources)}
 }
 if(run)stopSearch();
 const r={query:more?result.query:q,tab:isSearch?1:2,todo,continuing:more,seeds:new Set(seeds),pages:0,errors:0,dead:0,fresh:0,urls:new Set(),depth:nova.depth,max:isSearch?searchBudget(nova.depth):opt.depth,probes:more?result.probes.slice():[],visited:more?result.visited:new Set(),queued:new Set(todo),hits:more?result.hits:new Set()};
 if(more){
  r.albumSizes=result.albumSizes;r.listens=result.listens;r.providers=result.providers;
  r.verified5=result.verified5;r.confirmed5=result.confirmed5;
  r.routeWords677=result.routeWords677;r.vaezTerm=result.vaezTerm;r.routeStats677=result.routeStats677
 }
 r.directPages=more?result.directPages:plan?.directPages;
 r.details5=more?result.details5:new Set();
 r.plan=sourcePlan;r.info5=info5;r.consent5=Knowledge5.epoch();r.todo=r.todo.filter(u=>allowedSearch(r,u));
 r.meta=more?result.meta:new Map();r.hints=new Set();r.expanded=0;r.direct=direct;r.collection=new Set();
 r.hiddenKeys=more?result.hiddenKeys:new Set();
 r.ranks=more?result.ranks:new Map();
 r.intent=more?result.intent:intent;
 const genreIndex=info5?.category??-1;
 if(genreIndex>=0)r.intent=null;
 r.term=more?result.term:plan?.subject||r.intent?.text||info5?.q||r.query;
 r.english=more?result.english:plan?.english;
 r.downloadTerm=more?result.downloadTerm:plan?.download;
 r.priority=priority4;
 r.observations=isSearch&&!nova.privateMode?new Map():null;
 r.latest=r.intent?.kind==='artist'&&/جدید|تازه|latest/i.test(r.query);
 r.proofs=more?result.proofs:new Map();r.identities=more?result.identities:new Map();
 r.words=musicWords(r.term);r.variants=more?result.variants:plan?.variants||searchVariants(r.query);
 r.alternates=more?result.alternates:new Set();
 r.strong=more&&result.strong;r.exact=more&&result.exact;
 if(isSearch){
  r.local13=more?result.local13:[];
  if(!more){
   if(plan.focused)focusSearch(r);
   else plan13(r,plan.finglish);
   sort='new';
   r.todo=[...new Set(r.todo.map(u=>Knowledge5.searchUrl(r.plan,u)))];
   plan677(r);spreadRequests(r);
   r.queued=new Set(r.todo);
   if(!economy6)r.max=Math.max(r.max,Math.min(42,r.priority.length+8))
  }else{r.forms13=result.forms13;r.feeds14=result.feeds14;r.genre14=result.genre14;r.genreChildren=result.genreChildren;r.genreDates=result.genreDates}
  if(Nava.network()==='offline'||!priority4.length){r.todo=[];r.probes=[];r.offline13=true;Knowledge5.cached(r)}
  else if(voiceQuery===q&&genreIndex<0&&(!r.intent||r.intent.kind==='song'))r.autoSong=true
 }
 r.radar=new SearchActivity(r,more?result.radar:null);
 run=r;
 if(q&&r.genre14===undefined&&!r.offline13&&!more&&!skipExisting6&&!sourcePlan.off.length&&!sourcePlan.removed.length){
  const eligible=t=>t?.source?.startsWith('https://')&&seeds.includes('https://'+safeHost(t.source));
  const indexed=typeof Store5==='undefined'?[]:Store5.lookup(r.intent).map(k=>tracks.get(k)).filter(eligible);
  // Online discovery still runs even for a cached exact match.
  for(const t of indexed.length?indexed:tracks.values())if(eligible(t))candidate(r,t);
  r.probes.sort((a,b)=>b.rank-a.rank)
 }
 scope=r.hits;result=null;discover(r);go(r.tab)
}
function finish(r,stopped=false){
 if(stopped?run||result||!r.cancelled5:run!==r)return;
 const chosen=r.autoSong&&!stopped?widgetChoice(r):null;
 r.radar.seal(r);
 if(r.query)Knowledge5.learn(r);
 learn4(r);
 $('#novaStatus').textContent=(stopped?L('جستجو متوقف شد · ','Stopped · '):'')+
  num(r.hits.size)+L(' آهنگ پیدا شد',' tracks found')+
  (r.local13?.length?' · '+num(r.local13.length)+L(' روی گوشی',' on device'):'');
 
 result=r;run=null;persist();updateLive();
 if(r.autoSong&&!chosen)toast(L('آهنگ را از بین نتیجه‌ها انتخاب کن.','Choose a track from the results.'));
 if(chosen){
  r.autoSong=false;
  launchList([{key:chosen.key,title:[chosen.artist,chosen.title].filter(Boolean).join(' – '),url:chosen.links[best(chosen)]}],0,false,true)
 }
 if(tab===r.tab||tab===4)results(true)
}
function submit(list,chosen=''){
 const items=list.map((t,i)=>{
  const q=chosen||best(t);
  return {key:t.key,title:(opt.numbered?String(i+1).padStart(3,'0')+' - ':'')+[t.artist,t.title].filter(Boolean).join(' - '),url:t.links[q],mirrors:t.mirrors?.[q]||[],quality:q,size:t.sizes[q]||-1,folder:opt.folder||t[opt.group==='cat'?'custom':opt.group]||cat(t),wifi:opt.wifi}
 });
 const payload=JSON.stringify({items,parallel:opt.parallel,en});
 selected.clear();dialog.close();
 if(Nava.addBatch&&items.length>40){
  toast(L('دارم صف دانلود رو آماده می‌کنم…','Preparing downloads…'));
  Nava.addBatch(payload);return
 }
 batchResult(Nava.add(payload))
}
function batchResult(count){
 const n=Number(count);
 syncJobs();
 if(tab===3)paintManager();else results();
 if(n>0)offerAlerts();
 toast(n<0?L('صف ثبت نشد','Could not save queue'):n?num(n)+L(' آهنگ رفت توی صف',' added to queue'):L('قبلاً توی صف ثبت شده','Already queued'))
}
function review(list){
 const keys=new Set(currentJobs().map(j=>j.key));
 const fresh=list.filter(t=>!keys.has(t.key));
 if(!fresh.length)return toast(L('همه قبلاً ثبت شدن','Already queued'));
 const size=fresh.reduce((s,t)=>s+Math.max(0,t.sizes[best(t)]||0),0);
 pop(L('دانلود گروهی','Batch download'),`<h1>${num(fresh.length)} ${L('آهنگ','tracks')}</h1><p>${L('حجم شناخته‌شده','Known size')} · ${bytes(size)||'—'}</p><p>${num(opt.quality)} kbps · ${opt.wifi?L('فقط وای‌فای','Wi-Fi only'):L('اینترنت گوشی یا وای‌فای','Mobile data or Wi-Fi')}</p>
 <p>${L('موارد تکراری کنار گذاشته شدن. فقط آهنگ‌هایی رو بگیر که اجازه دانلودشون رو داری.','Duplicates skipped. Only download music you have permission to save.')}</p><button class="primary wide" id="startBatch">${L('شروع دانلود','Start download')}</button>`);
 $('#startBatch').onclick=()=>submit(fresh)
}
function rowArrow(title,index='',action='rowMenu'){
 return btn(action,'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
  'rowArrow',index,L('گزینه‌های آهنگ ','Track options ')+title).replace('<button','<button aria-haspopup="dialog"')
}
function trackMenu(owner){
 const row=owner.closest('[data-song16],.pickCard'),pick=row.matches('.pickCard'),key=pick?row.dataset.v:row.dataset.song16;
 if(row.matches('.qItem'))return itemDetails(row.dataset.id,owner);
 const t=tracks.get(key),index=Number(owner.dataset.v),queue=row.matches('.playEntry');
 const playlist=!!row.closest('.playlistPanel'),library=!!row.closest('#shelfRows');
 const job=jobs.find(j=>j.key===key);
 const local=pick?resolveKeys([key])[0]:library?shelf[index]:playlist?resolveKeys([key])[0]:queue?JSON.parse(Nava.queueInfo?.()||'[]')[index]:null;
 const id=local?.id||(job?.state==='done'?job.id:'');
 const name=clean15(t?.title||local?.title||row.querySelector('.qTitle bdi,.track b,.pickCopy b')?.textContent||key);
 const artist=clean15(t?.artist||local?.artist||'');
 const option=(a,symbol,label,v=key)=>btn(a,icon(symbol)+label,'wide',v);
 const play=L('پخش آهنگ','Play track');
 let actions=pick?option('pick9','play',play):queue?option('jump','play',play,index):library?option('playShelf','play',play,index):
  playlist?(local?option('playList','play',play,index):''):id?option('play','play',play,id):option('listen','play',play);
 if(key&&(t||local)){
  actions+=option('addSong','plus',L('افزودن به پلی‌لیست','Add to playlist'));
  if(now.title&&!queue)actions+=option(id?'appendLocal16':'append6','list',L('افزودن به صف پخش','Add to queue'));
 }
 if(t&&Object.keys(t.links||{}).length&&!id){
  actions+=job?option('go','down',L('نمایش در دانلودها','Show in downloads'),3):option('one','down',L('دانلود آهنگ','Download track'));
 }
 if(key)actions+=option('rowDetails','info',L('جزئیات آهنگ','Track details'));
 if((!pick&&!playlist&&!queue&&!library&&mode==='★')||(library&&shelfMode==='fav'))actions+=option('unfav','heart',L('حذف از محبوب‌ها','Remove favorite'));
 if(playlist)actions+=option('dropSong','bins',L('حذف از پلی‌لیست','Remove from playlist'),index);
 if(queue&&index!==now.index)actions+=option('dropQueue','bins',L('حذف از صف','Remove from queue'),index);
 if(library&&shelfMode==='hits')actions+=option('dropStat','bins',L('حذف آمار پخش','Remove play count'));
 else if(library&&shelfMode!=='fav'&&String(id).startsWith('file:'))actions+=option('removeFile','bins',L('حذف از فهرست','Remove from list'),id);
 openPane(name,'note','<div class="rowSummary">'+recordCover({key,id})+'<span><bdi>'+esc(artist||name)+'</bdi></span></div>'+actions,owner);
 pane.classList.add('qOptions','trackOptions');
 pane.menuTrack={...local,key,id,title:name,artist}
}

// Device, search, collection and player details use the same presentation.
// Keep the action controls intact when optional metadata arrives asynchronously.
function details(t,owner,phoneIndex=null,playing=false){
 if(!t?.key)return;
 const key=t.key,phone=phoneIndex!==null,track=tracks.get(key);
 const job=currentJobs().find(j=>j.key===key&&j.state==='done');
 const id=t.id||job?.id||(key.startsWith('file:')?key:'');
 const online=!!track&&Object.keys(track.links||{}).length>0;
 const source=playing?now.local:!!id;
 const local=source?(job?L('دانلود نواچین','NavaChin download'):L('روی گوشی','On device')):L('آنلاین','Online');
 const action=(a,ic,label,v=key,cls='')=>btn(a,icon(ic)+label,cls,v);
 const file=(op,ic,label,cls='')=>action('fileOp',ic,label,op+':'+phoneIndex,cls);
 const favorite=fav.has(key);
 const favoriteLabel=favorite?L('حذف از محبوب‌ها','Unfavorite'):L('افزودن به محبوب‌ها','Favorite');
 const like=btn('like',icon('heart'),'factSmall'+(favorite?' liked':''),key,favoriteLabel)
  .replace('<button','<button aria-pressed="'+favorite+'"');
 const add=btn(phone?'fileOp':'addSong',icon('plus'),'factSmall',phone?'list:'+phoneIndex:key,L('افزودن به پلی‌لیست','Add to playlist'));
 const playLabel=L('پخش آهنگ','Play track');
 const play=phone?file('play','play',playLabel,'primary'):job?action('play','play',playLabel,job.id,'primary'):
  id?action('pick9','play',playLabel,key,'primary'):online?action('listen','play',playLabel,key,'primary'):'';
 const controls=playing||!play?'':'<div class="factActions">'+play+like+add+'</div>';
 let extra='';
 if(!playing&&now.title&&play){
  const enqueue=L('افزودن به صف','Add to queue');
  extra+='<div class="factButtons">'+(phone?file('next','next',L('پخش بعدی','Play next'))+file('queue','list',enqueue):
   action(id?'appendLocal16':'append6','list',enqueue))+'</div>'
 }
 if(!playing&&online&&!phone){
  extra+='<h3>'+L('کیفیت دانلود','Download quality')+'</h3><div class="factGroup factQualities">'+
   Object.keys(track.links).map(q=>btn('quality',icon('down')+'<bdi dir="ltr">'+esc(quality(track,q))+'</bdi>'+
    '<small dir="ltr">'+esc(bytes(track.sizes?.[q]))+'</small>','factOp',q)).join('')+'</div>';
  extra+='<h3>'+L('جست‌وجوی بیشتر','Explore')+'</h3><div class="factButtons">'+
   (track.artist?action('artist6','artist',L('آثار خواننده','Artist tracks')):'')+
   (track.album?action('album6','list',L('جست‌وجوی آلبوم','Search album')):'')+
   action('versions6','stack',L('نسخه‌های دیگر','Other versions'))+
   action('retry6','refresh',L('منبع جایگزین','Find another source'))+'</div>'+
   action('only','play',L('فقط همین آهنگ رو پخش کن','Play only this track'),key,'factOp')+
   '<h3>'+L('دسته‌بندی','Category')+'</h3><div class="factCategory">'+field('category',L('دسته دلخواه','Custom category'),cat(track))+
   btn('category',icon('check')+L('ذخیره','Save'),'',key)+'</div>'+
   (tab!==4&&scope?.has(key)?action('removeHits','bins',L('حذف از نتایج','Remove from results'),key,'factOp danger2'):'')
 }
 if(phone&&Nava.deviceFile){
  extra+='<h3>'+L('مدیریت فایل','Manage file')+'</h3><div class="factGroup">'+
   file('share','paper',L('اشتراک‌گذاری','Share'),'factOp')+
   file('lyrics','note',L('متن از فایل LRC','Attach LRC'),'factOp')+
   file('ring','bell',L('زنگ گوشی','Ringtone'),'factOp')+
   file('rename','edit',L('تغییر نام','Rename'),'factOp')+
   file('delete','bins',L('حذف از گوشی','Delete file'),'factOp danger2')+'</div>'
 }
 const body='<section class="trackFacts"><div class="factHero"><div id="factCover"></div><div class="factTitle"><small>'+
  icon(source?'phoneNote':'globe')+local+'</small><bdi id="factName"></bdi><bdi id="factArtist"></bdi></div></div>'+
  '<div class="factStats" id="factStats"></div>'+controls+'<div id="factData"></div>'+extra+'</section>';
 openPane(L('جزئیات آهنگ','Track details'),'info',body,owner,'trackSheet');
 pane.dataset.key=key;
 // The player is already reading this stream's ID3 data. Reuse its session.
 const followPlayback=playing||(!id&&online&&key===now.key&&!!now.title);
 activeDetail={key,t,track,job,id,playing,phone,followPlayback,request:++tagRequest};
 updateTrackFacts();
 if(!followPlayback&&(id||online))Nava.resultTags?.(tagRequest,String(id),id?'':track.links[best(track)])
}
function updateTrackFacts(tags={}){
 if(!activeDetail||!pane.open)return;
 const {key,t,track,job,id,playing,phone}=activeDetail;
 const live=now.key===key?now:{};
 const m={...live.tags,...tags},links=track?.links||{},q=job?.quality||best({links});
 const name=firstLabel(m.trackTitle,track?.title,t.title,live.title,t.filename)||L('بدون عنوان','Untitled');
 const artist=firstLabel(m.artist,t.artist,track?.artist,live.artist);
 const album=firstLabel(m.album,t.album,track?.album,live.album);
 const size=+m.size||+t.size||+job?.size||+track?.sizes?.[q];
 const duration=+m.duration||+live.duration||+t.duration||+track?.seconds*1000;
 const mime=m.mime||t.mime||'';
 const ext=(t.filename||links[q]||'').split(/[?#]/)[0].match(/[.]([a-z0-9]{2,5})$/i)?.[1];
 const format=(mime==='audio/mpeg'?'mp3':mime.replace(/^audio\//,'')||ext||track?.ext||'').toUpperCase();
 const rate=+m.bitrate>0?Math.round(m.bitrate/1000):+q>0?+q:0;
 const bitrate=rate?rate+' kbps':duration>0&&size>0?'≈ '+Math.round(size*8/duration)+' kbps':'';
 const cover=tags.cover||live.cover;
 const art=/^[a-f0-9-]{36}$/.test(cover||'')?'<img alt="" src="cover/'+cover+'">':recordCover({key,id,modified:t.modified},phone?'phoneSleeve':'detailRecord');
 updatePart($('#factCover'),art);
 qText($('#factName'),name);qText($('#factArtist'),artist);
 const stats=[[L('مدت','Duration'),duration>0?clock(duration):''],[L('حجم','Size'),bytes(size)],
  [L('کیفیت','Bitrate'),bitrate],[L('فرمت','Format'),format]].filter(([,v])=>v);
 updatePart($('#factStats'),stats.map(([label,val])=>'<div><small>'+label+'</small><bdi dir="ltr">'+esc(val)+'</bdi></div>').join(''));
 const sections=[];
 const add=(name,rows)=>{
  const body=rows.filter(([,v])=>v!=null&&v!==''&&v!==false&&v!=='<unknown>').map(([label,v,raw])=>
   '<div><dt>'+label+'</dt><dd'+(raw?' data-url':'')+'><bdi>'+esc(v)+'</bdi></dd></div>').join('');
  if(body)sections.push('<h3>'+name+'</h3><dl>'+body+'</dl>')
 };
 const date=ms=>+ms>0&&Number.isFinite(new Date(+ms).getTime())?new Date(+ms).toLocaleDateString(en?'en-GB':'fa-IR'):'';
 const version=track&&edition(track.title);
 add(L('مشخصات اثر','Track credits'),[
  [L('آلبوم','Album'),album],[L('هنرمند آلبوم','Album artist'),clean15(m.albumArtist)],[L('آهنگساز','Composer'),m.composer],
  [L('ترانه‌سرا','Lyricist'),m.writer],[L('نویسنده','Author'),m.author],[L('ناشر','Publisher'),m.publisher],[L('حقوق اثر','Copyright'),m.copyright],
  [L('سبک','Genre'),m.genre||t.genre||(track?.cat?cat(track):'')],[L('نسخه','Version'),version&&version!=='standard'?versionNames()[version]:''],
  [L('سال','Year'),m.year||track?.year||m.date],[L('تاریخ ثبت منبع','Source date'),date(track?.date)],
  [L('شمارهٔ قطعه','Track number'),m.track],[L('دیسک','Disc'),m.disc],[L('تعداد قطعه‌ها','Track count'),m.numTracks],
  [L('چند هنرمند','Compilation'),m.compilation==='1'?L('بله','Yes'):'']]);
 const hostname=sourceHost(track||t,job);
 const folder=t.path?phoneLabel(t.path):t.folder?phoneLabel(phonePath(t)):job?.folder;
 add(L('فایل و پخش','Audio & playback'),[
  [L('نام فایل','File name'),t.filename,true],[L('پوشه','Folder'),folder,true],[L('افزوده‌شده','Added'),date(t.added*1000)],
  [L('آخرین تغییر','Modified'),date(t.modified*1000)],[L('نوع فایل','MIME type'),mime,true],
  [L('نرخ نمونه‌برداری','Sample rate'),+m.sampleRate>0?m.sampleRate+' Hz':''],[L('عمق بیت','Bit depth'),+m.bits>0?m.bits+' bit':''],
  [L('منبع','Website'),hostname,true],[L('تعداد پخش','Plays'),num(historyStats()[key]||0)],
  [L('پلی‌لیست‌ها','Playlists'),lists.filter(x=>x.keys.includes(key)).map(x=>x.name).join(en?', ':'، ')]]);
 updatePart($('#factData'),sections.join(''))
}

$('#info').onclick=()=>settings();
document.addEventListener('input',e=>{
 const x=e.target;
 if(x.id==='filter'){filter=x.value;limit=40;selected.clear();delayed(x,results)}
 if(x.id==='q'){query=x.value;$('.heard')?.remove()}
 if(x.id==='site'){
  clipRequest=null;site=x.value.trim();x.removeAttribute('aria-invalid');$('#siteWarning').hidden=true
 }
 if(x.id==='sourceFilter'){
  const key=norm(x.value);
  let count=0;
  for(const row of document.querySelectorAll('#savedRows .savedSource')){
   row.hidden=!norm(row.querySelector('.sourceName').textContent).includes(key);
   if(!row.hidden)count++
  }
  $('#noSources').hidden=count>0;
  recentExpanded=false;syncRecentRows()
 }
 if(x.id==='findArtist')delayed(x,()=>paintArtists(x.value));
 if(x.id==='findAlbum')delayed(x,()=>paintAlbums(x.value));
 if(x.id==='shelfSearch')delayed(x,showShelf)
 if(x.id==='album'){limit=40;album=x.value;selected.clear();results()}
});
document.addEventListener('keydown',e=>{if(!e.isComposing&&e.key==='Enter'&&['q','site'].includes(e.target.id)){e.target.blur();begin(e.target.id==='q')}});
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-a]');if(!el)return;
 const {a,v}=el.dataset,i=+v,t=tracks.get(v);
 const inSheet=el.closest('#choicePane');
 if(a==='replayChoice'){playCurrent(v==='restart');return}
 if(tappedCurrent(a,v,el)){offerReplay(inSheet?paneOwner:el);return}
 if(inSheet&&a==='rowDetails'){details(pane.menuTrack||t,paneOwner);return}
 const sheetKey=activeDetail?.key;
 if(inSheet&&(pane.classList.contains('qOptions')||activeDetail&&a!=='like')){
  if(a==='category'&&sheetKey){
   const record=tracks.get(sheetKey);if(!record)return;
   libraryDirty=true;changedSongs5.add(sheetKey);record.custom=$('#category').value.trim();persist();mode='';
   hidePane();results();return
  }
  hidePane()
 }
 switch(a){
 case 'discover11':query=v;begin(true);break;
 case 'multi':bulkEdit(v);break;
 case 'infoTrack':trackDetails(el);break;
 case 'phoneMusic':phoneIntent='';phoneTarget=v===''?-1:i;phoneAccess();break;
 case 'phoneRefresh':startPhone(true);break;
 case 'jumpResult':{
  const idx=visible().findIndex(s=>s.key===now.key);if(idx>=0){limit=Math.max(limit,idx+1);results();[...document.querySelectorAll('#results [data-song16]')].find(x=>x.dataset.song16===now.key)?.scrollIntoView({block:'center'})}break}
 case 'deviceView':phoneNavigate(v);break;
 case 'deviceBack':phoneUp();break;
 case 'deviceOpen':phoneNavigate('folders',phoneGroups[i].path);break;
 case 'deviceFolderMenu':folderMenu(i);break;
 case 'deviceSort':phoneSettings(true);break;
 case 'devicePrefs':phoneSettings();break;
 case 'unhideLocal':phoneCfg.hidden.splice(i,1);phoneCommit();phoneSettings();if($('#phoneRows'))filterPhone();break;
 case 'localApply':{
  if(v==='sort'){
   const group=$('#groupLocal').value;
   if(group!==phoneCfg.group){phoneFolder='';phoneCfg.view='folders';phoneMode='all'}
   Object.assign(phoneCfg,{group,sort:$('#orderLocal').value,reverse:$('#reverseLocal').checked})
  }else {if(phoneCfg.tree!==$('#treeLocal').checked)phoneFolder='';Object.assign(phoneCfg,{tree:$('#treeLocal').checked,columns:+$('#colLocal').value,seconds:+$('#minLocal').value,kb:+$('#sizeLocal').value,sub:$('#subLocal').checked,voice:$('#voiceLocal').checked,records:$('#recLocal').checked})}
  phoneCommit();closeAccess();
  if($('#phoneRows')){selectPhone=false;chosenPhone.clear();phoneTools();filterPhone()}
  break
 }
 case 'folderOp':{
  const [op,n]=v.split(':'),g=phoneGroups[n];closeAccess();
  if(op==='pin'||op==='hide'){
   if(op==='pin')phoneCfg.pinned=g.pin?phoneCfg.pinned.filter(p=>p!==g.path):[...phoneCfg.pinned,g.path];
   else{phoneCfg.hidden.push(g.path);chosenPhone.clear()}
   phoneCommit();filterPhone()
  }else phoneBatch(phoneCfg.group==='folder'&&phoneCfg.sub&&!inTree()?deviceFiltered.filter(s=>s.path.startsWith(g.path)):g.rows.slice(),op);
  break
 }
 case 'fileOp':{
  const [op]=v.split(':'),n=deviceFiltered.findIndex(item=>item.key===sheetKey),s=deviceFiltered[n];if(!s)break;
  if(op==='play')phonePlay(+n,false);
  else if(['list','queue','next'].includes(op))phoneBatch([s],op);
  else if(['ring','delete','rename'].includes(op))filePrompt(s,op);else Nava.deviceFile?.(s.key,op,en);
  break
 }

 case 'phoneMode':switchFilter(el,()=>{
  if(v!=='chosen'){chosenPhone.clear();selectPhone=false}
  phoneMode=v;filterPhone()
 },'#phoneRows');break;
 case 'phonePlay':phonePlay(null,false);break;
 case 'phoneNow':if(selectPhone)changeSelection(i);else phonePlay(i,false);break;
 case 'phoneMix':phonePlay(null,true);break;
 case 'phoneInfo':phoneDetails(i,el);break;
 case 'phoneLike':{
  const k=deviceFiltered[i].key;fav.has(k)?fav.delete(k):fav.add(k);save('fav',[...fav]);closeAccess();filterPhone();break
 }
  case 'clearLong2':explain('bins',L('پاک‌کردن موقعیت‌ها؟','Clear positions?'),L('فایل‌ها و پلی‌لیست‌ها حفظ می‌شوند.','Files and playlists stay intact.'),L('پاک‌کردن','Clear'),()=>{Nava.clearLong?.('');resumePoint=null;toast(L('پاک شد','Cleared'))});break;
 case 'phoneOne':changeSelection(i);break;
 case 'startSelect':changeSelection();break;
 case 'exitSelect':exitSelect();break;
 case 'currentJump':currentJump();break;
 case 'similarFiles':phoneIntent='similar';phoneTarget=-1;phoneAccess();break;
 case 'phoneAll':{
  const uncheck=deviceFiltered.every(t=>chosenPhone.has(t.key));
  for(const t of deviceFiltered)if(uncheck)chosenPhone.delete(t.key);else chosenPhone.add(t.key);
  changeSelection();break
 }
 case 'phoneSave':
  if(chosenPhone.size){
   saveDevice([...chosenPhone])
  }break;
 case 'pinWidget':previewWidget(el);break;
 case 'go':go(i);break;
 case 'artists':case 'artistSearch':artistPicker(a==='artistSearch');break;
 case 'resetArtist':$('#findArtist').value='';paintArtists('');$('#findArtist').focus();break;
 case 'artistChoice':artistFilter=v;album='';mode='';filter='';if($('#filter'))$('#filter').value='';selected.clear();limit=40;dialog.close();results();break;
 case 'shelf':shelfMode='all';musicShelf();break;
 case 'files':explainOnce('files',()=>Nava.pick());break;
 case 'later':closeAccess();break;
 case 'allowAccess':{const action=acceptAction;closeAccess();action?.();break}
 case 'permission':if(v==='audio')phoneAccess(true);else askAccess(v);break;
 case 'removeFile':Nava.forgetFile(v);readShelf();showShelf();break;
 case 'shelfMode':switchFilter(el,()=>{shelfMode=v;showShelf()},'#shelfRows');break;
 case 'listShelf':listMenu(shelf.map(t=>t.key));break;
 case 'mixShelf':{
  const a=shelf.slice();
  for(let n=a.length-1;n>0;n--){const j=Math.floor(Math.random()*(n+1));[a[n],a[j]]=[a[j],a[n]]}
  launchList(a,0,false,true);break
 }
 case 'pick9':playKeys([v]);break;
 case 'playShelf':launchList(shelf,i,false,true);break;
 case 'drive':if(!dialog.classList.contains('driving')||!dialog.open)drive();break;
 case 'streamDrive':launchList(songList(),0);break;
 case 'continue600':{
  const previous=resumeCandidate();
  if(previous)launchList([previous],0,false,true,resumePoint.ms);
  else{resumePoint=null;draw();toast(L('آهنگ در دسترس نیست','Track unavailable'))}
  break
 }
 case 'mixPlay':{
  const songs=songList(true);car=false;save('car',false);
  if(!songs.length){shelfMode='all';musicShelf();break}
  for(let n=songs.length-1;n>0;n--){const k=Math.floor(Math.random()*(n+1));[songs[k],songs[n]]=[songs[n],songs[k]]}
  launchList(songs,0,false,true);break
 }
 case 'topShelf':shelfMode='hits';musicShelf();break;
 case 'loop15':showLoop15();break;
 case 'theme15':design15();break;
 case 'choose15':save('design15',v);dialog.close();if($('#homeMix'))$('#homeMix').innerHTML=horizon();break;
 case 'loopMark':
  if(v==='b'&&(!(now.pointA>=0)||now.ms-now.pointA<1000)){toast(L('اول A رو بزن و حداقل یک ثانیه صبر کن.','Set A and wait at least one second.'));break}
  Nava.music('loopMark',v);break;
 case 'syncCover':syncCover();break;
 case 'coverStyle':if(save('skin',v)){skin();if(pane.open)paintBeat({power:.21,kick:0,beat:false,bands:quietBands});$('#fxPreview').scrollIntoView({block:'nearest'})}break;
 case 'coverSettings':closeAccess();settings('player');$('#reactAudio')?.scrollIntoView({block:'center'});break;
 case 'studio':if(now.ready)studio();else toast(L('صبر کن آهنگ آماده بشه','Wait for playback to load'));break;
 case 'normal':if(!car)break;car=false;save('car',false);showPlayer();break;
 case 'bluetooth':outputPanel();break;
 case 'pair':Nava.bluetoothSettings();break;
 case 'askMusic':askMusic();break;
 case 'voiceSearch':explainOnce('speech',()=>{searchVoice=true;beginVoice(en?'en-US':'fa-IR',true)});break;
 case 'themes':Themes.open(el);break;
 case 'guide':voiceGuide();break;
 case 'privacy':privacyPanel();break;
 case 'exportPrefs':archivePrefs();break;
 case 'restorePrefs':explain('folder',L('انتخاب پشتیبان','Choose backup'),L('فایل JSON نواچین رو انتخاب کن. قبل از تغییر تنظیمات ازت تأیید می‌گیریم.','Select a NavaChin JSON file. Review before applying.'),L('انتخاب فایل','Choose file'),()=>Nava.backup(''));break;
 case 'voiceCancel':cancelVoice();break;
 case 'voiceLocal':captureVoice(true);break;
 case 'voiceRetry':
  if(permission('mic')==='on')captureVoice(false);
  else if(permission('mic')==='settings'){Nava.managePermission('mic')}
  else if(voiceSession){voiceSession.waiting=true;speechState('permission');Nava.managePermission('mic')}
  break;
 case 'voicePhone':{const s=leaveVoice();if(s)phoneVoice(s.lang,s.search);break}
 case 'tryVoice':closeAccess();
 case 'voice':explainOnce('speech',()=>{searchVoice=false;beginVoice(voiceLang,false)});break;
 case 'timer':openTimer();break;
 case 'setTimer':{
  const minutes=Number(digits($('#sleepMinutes').value,true));
  if(!/^[0-9]+$/.test(digits($('#sleepMinutes').value,true))||!Number.isInteger(minutes)||minutes<1||minutes>720){$('#sleepError').hidden=false;$('#sleepMinutes').focus();break}
  Nava.music('sleep',String(minutes));showPlayer();break
 }
 case 'extras':playerExtras();break;
 case 'jump':case 'single':case 'sleep':Nava.music(a,v);showPlayer();break;
 case 'moreRecent':{
  const first=main.querySelector('[data-folded]:not([hidden]) button');
  recentExpanded=!recentExpanded;syncRecentRows();
  if(recentExpanded&&!e.detail)first?.focus({preventScroll:true});
  if(!recentExpanded)el.scrollIntoView({block:'nearest'});
  break
 }
 case 'dropRecent':removeRecent(el.parentElement.querySelector('.recentItem'));break;
 case 'clearSites':explain('bins',L('همهٔ سایت‌های ذخیره‌شده حذف بشن؟','Remove all saved sites?'),L('این کار برگشت‌پذیر نیست.','This cannot be undone.'),L('حذف','Remove'),()=>{if(save('sources',[])){sources=[];draw()}});break;
 case 'emptyList':confirmList(L('همهٔ آهنگ‌ها از پلی‌لیست حذف بشن؟','Clear this playlist?'),()=>{
  const next=lists.slice();next[activeList]={...next[activeList],keys:[]};if(commitLists(next))openList(activeList)
 });break;
 case 'unfav':case 'clearFav':{
  const change=()=>{const next=a==='unfav'?[...fav].filter(k=>k!==v):selected.size?[...fav].filter(k=>!selected.has(k)):[];
   if(save('fav',next)){fav=new Set(next);if(a==='unfav')selected.delete(v);else selected.clear();draw();if($('#shelfRows')){readShelf();showShelf()}}};
  if(a==='unfav')change();else confirmList(selected.size?num(selected.size)+L(' مورد از محبوب‌ها حذف بشه؟',' favorites to remove?'):L('همهٔ محبوب‌ها حذف بشن؟','Clear all favorites?'),change);break
 }
 case 'dropQueue':{
  const drop=()=>{Nava.music('dropQueue',v);showPlayer()};
  if(i<0)confirmList(L('فقط آهنگ در حال پخش بمونه؟','Keep only the current track?'),drop);else drop();break
 }
 case 'dropStat':Nava.dropStat(v);readShelf();showShelf();break;
 case 'clearStats':case 'clearHistory':{
  const stats=a==='clearStats';
  explain('bins',stats?L('آمار شنیدن پاک بشه؟','Clear play counts?'):L('سابقهٔ جست‌وجو پاک بشه؟','Clear search history?'),
   L('این کار قابل برگشت نیست. فایل آهنگ‌ها دست‌نخورده می‌مونه.','This cannot be undone. Your music files will stay intact.'),L('پاک کن','Clear'),()=>{
    if(stats){Nava.clearStats();if($('#shelfRows')){readShelf();showShelf()}}else{if(save('history',[])){historyList=[];draw()}}
   });
  break
 }
 case 'expandDock':expandDock();break;
 case 'close':if(selectPhone&&$('#phoneRows'))exitSelect();else closeTool();break;
 case 'prefPage':openPref(v);break;
 case 'prefFind':findPref();break;
 case 'profile':settings();break;
 case 'about':about();break;
 case 'rateBazaar':Nava.rateBazaar();break;
 case 'link':Nava.open(['https://instagram.com/mage.code','https://mehdieslami.ir'][i]);break;
 case 'share':Nava.share();break;

 case 'history':if(!accessDialog.open&&historyList[i]){query=historyList[i];begin(true)}break;
 case 'pasteLink':requestSiteClip(true);break;
 case 'clearLink':clipRequest=null;site='';$('#site').value='';$('#site').removeAttribute('aria-invalid');$('#siteWarning').hidden=true;$('#site').focus();break;
 case 'scan':$('#site').blur();begin(false);break;
 case 'search':begin(true);break;
 case 'source':site=sources[i];begin(false);break;
 case 'forget':sources.splice(i,1);save('sources',sources);draw();break;
 case 'radarStop':case 'stop':if(run){const old=run;stopSearch();finish(old,true)}break;
 case 'continue':if(!run&&result&&(result.todo.length||result.probes.length))begin(result.tab===1,true);break;
 case 'favorites':go(4);mode='★';results();break;
 case 'fav':fav.has(v)?fav.delete(v):fav.add(v);save('fav',[...fav]);results();break;
 case 'mode':switchFilter(el,()=>{mode=v;selected.clear();limit=40;results()},'#results .songs');break;
 case 'related':{const r=run||result;r.showRelated=!r.showRelated;reset();results();break}
 case 'syncKnowledge':Knowledge5.sync();break;
 case 'sort':limit=40;sort=sort==='new'?'name':sort==='name'?'size':'new';results();break;
 case 'page':limit=Math.max(40,limit+40*i);results();
  $('.songs')?.scrollIntoView({block:'start'});break;
 case 'albums':albumPicker();break;
 case 'chooseAlbum':album=v;limit=40;selected.clear();dialog.close();results();break;
 case 'toggle':toggleResult(v);break;
 case 'removeHits':removeFromResults(v);break;
 case 'kind6':{const r=run||result;if(r)switchFilter(el,()=>{r.kind=v;limit=40;selected.clear();results()},'#results .songs');break}
 case 'appendLocal16':{
  const local=resolveKeys([v])[0];if(local&&now.title){Nava.music('append',JSON.stringify(local));dialog.close()}break
 }
 case 'append6':{
  if(!t||!now.title)break;
  const j=currentJobs().find(x=>x.key===v&&x.state==='done');
  Nava.music('append',JSON.stringify({key:t.key,title:[t.artist,t.title].filter(Boolean).join(' – '),artist:t.artist,album:t.album,...(j?{id:j.id}:{url:t.links[best(t)],...Knowledge5.playbackSource(t,{url:t.links[best(t)]})})}));
  dialog.close();toast(L('به انتهای صف اضافه شد','Added to queue'));break
 }
 case 'artist6':case 'album6':case 'versions6':case 'retry6':{
  if(!t)break;
  dialog.close();query=a==='artist6'?t.artist:a==='album6'?[t.artist,t.album].join(' '):[t.artist,t.title].filter(Boolean).join(' ');
  begin(true,false,{kind:a==='album6'?'album':a==='artist6'?'artist':'song',artist:t.artist,title:a==='artist6'?'':a==='album6'?t.album:t.title,text:query},a==='retry6');
  if(run&&a==='versions6')for(const v of ['ریمیکس','live','instrumental'])addHint(run,query+' '+v);
  if(run&&a==='retry6'){cache6.clear();run.exclude=new Set(Object.values(t.links));run.probes=run.probes.filter(x=>!run.exclude.has(x.url))}
  break
 }
 case 'sourceMenu8':filterPanel(true);break;
 case 'fullTitle':toast(el.textContent);break;
 case 'lyrics8':openLines();break;
 case 'lyAction':lyricAction(v);break;
 case 'lyJump':if(!car&&$('#lyLines')&&syncRows[i])seekTo(syncRows[i].ms+lyricState.shift);break;
 case 'rowMenu':trackMenu(el);break;
 case 'rowDetails':if(t)details(t,el);break;
 case 'details':if(selected.size&&el.closest('#results .song'))toggleResult(v);else startMusic(v,false);break;
 case 'quality':{
  const track=tracks.get(sheetKey);if(track?.links?.[v])submit([track],v);break
 }
 case 'savePlaying':submit([t]);break;
 case 'one':submit([t]);break;
 case 'lists':listMenu();break;
 case 'externalList':
  listMenu();
  toast(L('برای ذخیرهٔ این فایل، ابتدا آن را از گوشی وارد کنید.','Import this file from your phone before saving it.'));
  break;
 case 'addSong':listMenu([v]);break;
 case 'addGroup':listMenu(selection());break;
 case 'createList':chooseList(-1);break;
 case 'chooseList':chooseList(i);break;
 case 'askDelete':confirmDelete();break;
 case 'deleteList':removeEntry(-1);break;
 case 'dropSong':removeEntry(i);break;
 case 'playList':playKeys(lists[activeList].keys,i);break;
 case 'playGroup':playKeys(selection());break;
 case 'batch':review(visible().filter(t=>!selected.size||selected.has(t.key)));break;
 case 'pick':pop(L('چند آهنگ اول؟','How many from the top?'),'<input id="count" type="text" inputmode="numeric" min="1" value="100">'+btn('select',L('انتخاب','Select'),'wide primary')+btn('all',L('همه','All'),'wide')+btn('none',L('لغو انتخاب','Clear selection'),'wide'));break;
 case 'select':case 'all':case 'none':
  selected=new Set(visible().slice(0,a==='all'?Infinity:a==='none'?0:Math.max(0,Number(digits($('#count').value,true)))).map(t=>t.key));dialog.close();results();break;
 case 'old':Nava.play(+v);break;
 case 'play':startMusic(v,true);break;
 case 'only':startMusic(v,false,true);break;
 case 'listen':startMusic(v,false);break;
 case 'like':{
  if(activeDetail?.phone&&!fav.has(v))Nava.remapDevice?.(JSON.stringify([[v,0,0]]));
  fav.has(v)?fav.delete(v):fav.add(v);save('fav',[...fav]);el.classList.toggle('liked',fav.has(v));
  el.setAttribute('aria-pressed',fav.has(v));
  el.setAttribute('aria-label',fav.has(v)?L('حذف از محبوب‌ها','Unfavorite'):L('افزودن به محبوب‌ها','Favorite'));
  if(activeDetail?.phone&&phoneMode==='liked')activeDetail.refilter=true;
  if(mode==='★')results();break
 }
 case 'support':Nava.open(support);break;
 case 'dismiss':case 'quit':forgetRoute();playerOrigin=null;dialog.close();lockPage();persist();Nava.exit(a==='quit');break;
 case 'fullPlayer':showPlayer();break;
 case 'music':if(v==='repeat'){cycle18();break}Nava.music(v,'');if(v==='stop'){mount({});if(!restoreRoute())dialog.close()}break;
 case 'pauseAll':case 'resumeAll':
  Nava.action(a==='pauseAll'?'pause':'resume','');
  toast(a==='pauseAll'?L('در حال توقف دانلودها…','Pausing downloads…'):L('در حال ادامه دانلودها…','Resuming downloads…'));
  setTimeout(refresh,240);break;
 case 'qFind':toggleSearch();break;
 case 'qStats':downloadStats(el);break;
 case 'qSelect':case 'qNone':selectDownloads();break;
 case 'qMore':downloadMenu(el);break;
 case 'qFilter':switchDownloadFilter(el);break;
 case 'qAll':
  managerPicked=managerPicked.size===managerRows.length?new Set():new Set(managerRows.map(j=>j.id));
  paintManager();break;
 case 'qItem':{
  if(selectingDownloads)selectDownloads(v);
  else if(el.closest('.qItem.done'))startMusic(v,true);
  else itemDetails(v,el);
  break
 }
 case 'qBatch':{
  if(!selectingDownloads||!managerPicked.size)break;
  const valid={pause:['waiting','running'],resume:['paused'],retry:['failed'],front:['waiting']}[v];
  batchQueue(v,managerRows.filter(j=>managerPicked.has(j.id)&&(!valid||valid.includes(j.state))));break
 }
 case 'wipe':batchQueue('remove',currentJobs().slice());break;
 case 'clear':batchQueue('remove',currentJobs().filter(j=>j.state==='done'));break;
 case 'cancel':batchQueue('remove',currentJobs().filter(j=>j.id===v));break;
 case 'pause':case 'resume':case 'retry':case 'first':Nava.action(a,v);setTimeout(refresh,240);break
 }
});
let widgetListening=false;
function publishWidgets(){
 Nava.widgetLists?.(en,JSON.stringify(lists.map(p=>({name:p.name,count:p.keys.length}))))
}
function pinHelp(){
 explain('home',L('افزودن ویجت','Add a widget'),L('روی فضای خالی صفحهٔ اصلی گوشی نگه دار، «ویجت‌ها» رو بزن و NavaChin رو پیدا کن.','Long-press a blank spot on your home screen, choose Widgets and find NavaChin.'),L('باشه','OK'),()=>{})
}
function widgetOpen(action){
 if(accessDialog.open)closeAccess();
 if(dialog.open)dialog.close();
 if(run)run.autoSong=false;
 if(action==='voice'){
  const listen=()=>{widgetListening=true;searchVoice=false;beginVoice(en?'en-US':'fa-IR',true)};
  if(get('widgetVoiceConsent',false))listen();
  else explain('mic',L('اسم آهنگ رو بگو','Say a song name'),L('اول توی آهنگ‌های نواچین می‌گردم. اگه پیدا نشد، عبارت رو برای جست‌وجو به منابع اینترنتی می‌فرستم و اولین نتیجهٔ مرتبط رو پخش می‌کنم. سرویس گفتار گوشی هم ممکنه صدا رو آنلاین پردازش کنه. این انتخاب رو می‌تونی از تنظیمات تغییر بدی.','I’ll check your library first. If there is no match, I’ll send the query to online sources and play a matching result. Your speech provider may process audio online. You can change this in Settings.'),L('موافقم، شروع کن','Allow and start'),()=>{
   save('widgetVoiceConsent',true);listen()
  });
  return
 }
 if(action==='lists'){listMenu();return}
 if(action.startsWith('play:')||action.startsWith('open:')){
  const index=lists.findIndex(p=>p.name===action.slice(5));
  if(index<0)listMenu();
  else if(action.startsWith('play:')&&lists[index].keys.length)playKeys(lists[index].keys);
  else openList(index);
  return
 }
 pollPlayer();
 if(!now.title){musicShelf();return}
 showPlayer();
 if(action==='timer')openTimer()
}
function voiceMatches(term,rows,info=Knowledge5.analyze(term)){
 const i=info.intent;
 if(info.category>=0||i&&i.kind!=='song')return [];
 const wanted=i?.title||info.q,r={term:info.q,words:musicWords(info.q),info5:info,intent:i};
 const choices=[];
 for(const raw of rows){
  const t=searchLabels(raw);
  if(i?.artist&&artistId(t.artist)!==artistId(i.artist))continue;
  if(recordingVariant(wanted)!==recordingVariant(t.title)||titleAffinity(wanted,t.title)!==3)continue;
  const score=intentRank(r,t);
  if(score>=94)choices.push({raw,score,id:recordingId(t.artist,t.title)})
 }
 choices.sort((a,b)=>b.score-a.score||Number(!!b.raw.id)-Number(!!a.raw.id));
 // Multiple copies are safe, different performers for the same title are not.
 if(choices.some(x=>x.id!==choices[0].id))return [];
 return choices.map(x=>x.raw)
}
function widgetVoiceResult(raw){
 widgetListening=false;
 if(!raw||raw==='#missing'){toast(raw==='#missing'?L('تشخیص گفتار در دسترس نیست','Speech unavailable'):L('دوباره امتحان کن','Try again'));return}
 const q=raw.trim().replace(/^(?:play |search for |پخش کن |جستجو کن )/i,'').replace(/ (?:رو |را )?پخش کن$/,'').trim();
 if(!q||!norm(q)||q.includes('://')){toast(L('فقط اسم آهنگ رو بگو','Say a song title'));return}
 if(run)stopSearch();
 const online=Nava.network()!=='offline',info=Knowledge5.analyze(q);
 const broad=info.category>=0||info.intent&&info.intent.kind!=='song';
 const local=broad?[]:localVoiceRows(online);
 const matches=voiceMatches(q,local,info);
 if(matches.length){launchList(matches,0,false,true);return}
 // Keep local ambiguity visible instead of resolving it by network arrival order.
 const ambiguous=!broad&&!info.intent?.artist&&local.some(t=>titleAffinity(info.intent?.title||info.q,searchLabels(t).title)===3);
 query=q;begin(true,false,null,false,online&&!broad&&!ambiguous?q:null)
}
function localVoiceRows(online){
 readShelf();
 return shelfSource.filter(t=>online||t.id)
}
function widgetChoice(r){
 if(!r.autoSong||r!==run||document.hidden||tab!==1||dialog.open||accessDialog.open||query!==r.query)return null;
 const rows=[...r.hits].map(key=>tracks.get(key)).filter(t=>t&&!r.hiddenKeys?.has(t.key));
 return voiceMatches(r.query,rows,r.info5)[0]
}

function receive(){if(guardMode)return;
 const s=Nava.shared()||'';if(s.startsWith("#widget:")){widgetOpen(s.slice(8));return}if(s==='#player'){pollPlayer();if(now.title)showPlayer();return}if(s==='#queue')go(3);
 const url=s.match(/https:\/\/\S+/);if(url){site=url[0];go(2,false)}
}
function refreshAvailability(){
 const box=dialog.open?dialog.querySelector('[data-a=playList].track'):$('#results .availability');
 if(!box)return;
 const changed15=syncJobs();if(!changed15&&dialog.open)return;
 const done=new Set(jobs.filter(j=>j.state==='done').map(j=>j.key));
 if(dialog.open){
  for(const button of dialog.querySelectorAll('[data-a=playList].track')){
   const key=lists[activeList].keys[+button.dataset.v];
   if(done.has(key))button.querySelector('small').textContent=L('دانلود شده','Downloaded')
  }
 }else{
  const map=new Map(jobs.map(x=>[x.key,x]));
  for(const node of document.querySelectorAll('#results .availability')){
   const j=map.get(node.closest('.track').dataset.v);
   if(node.closest('.song').dataset.job15!==(j?.state||'')){results(true);return}
   if(j?.state==='running'&&changed15){
    const bar=node.querySelector('progress'),pct=downloadPercent(j);
    if(!bar)continue;
    if(pct==null)bar.removeAttribute('value');
    else if(!bar.hasAttribute('value')||bar.value!==pct)bar.value=pct;
    qText(node.querySelector('.rowPercent'),downloadLabel15(j,pct))
   }
  }
 }
}
let nextPowerCheck=0;
function refresh(){
 if(document.hidden)return;
 if(performance.now()>=nextPowerCheck){refreshPower6();nextPowerCheck=performance.now()+12000}
 network();Themes.tick();
 if(tab!==3)refreshAvailability();
 if(tab===3&&!dialog.open&&!accessDialog.open)refreshDownloads();
 if(run){
  updateLive();
  if((run.tab===tab||tab===4)&&run.changed&&!dialog.open&&!['SELECT','INPUT'].includes(document.activeElement.tagName)){
   run.changed=false;results(true)
  }
  if(Date.now()-lastRefresh>12000){lastRefresh=Date.now();persist()}
 }
}
Object.assign(paths,{
 mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0ZM5 11v1a7 7 0 0 0 14 0v-1M12 19v3M9 22h6',
 car:'M3 11l2-6q.4-1 2-1h10q1.6 0 2 1l2 6M2 12q0-2 2-2h16q2 0 2 2v6H2ZM5 18v2M19 18v2M6 14h2M16 14h2',
 artist:'M8 6a4 4 0 1 0 8 0 4 4 0 0 0-8 0M4 21v-2a7 6 0 0 1 7-6h2a7 6 0 0 1 7 6v2',
 chevron:'M6 9l6 6 6-6',plus:'M4 12h16M12 4v16'
});
let car=get('car',false),voiceLang=get('voiceLang',en?'en-US':'fa-IR'),artistRows=[],shelf=[],shelfMode='all';
const historyStats=()=>JSON.parse(Nava.stats?Nava.stats():'{}');
function artistButton(artists){
 if(!artists.length)return '';
 const name=artistFilter||L('همهٔ خواننده‌ها','All artists');
 return `<div class="artistBar">${btn('artists',icon('artist')+'<bdi>'+esc(name)+'</bdi><small>'+num(artists.length)+'</small>'+icon('chevron'),'fill')}${mini('artistSearch','search',L('جستجوی خواننده','Find artist'))}</div>`
}
function artistPicker(focus){
 const rows=tab===4?[...tracks.values()]:[...(scope||[])].map(k=>tracks.get(k)).filter(Boolean);
 const counts=new Map();
 for(const t of rows)if(t.artist)counts.set(t.artist,(counts.get(t.artist)||0)+1);
 const cmp=new Intl.Collator(en?'en':'fa',{sensitivity:'base'}).compare;
 artistRows=[...counts].sort((a,b)=>cmp(a[0],b[0]));
 pop(L('انتخاب خواننده','Choose artist'),`<div class="bar">${icon('search')}${field('findArtist',L('جست‌وجوی خواننده','Search artists'))}${mini('resetArtist','close',L('پاک‌کردن','Clear'))}</div><div id="artistRows"></div>`);
 paintArtists('');
 if(focus)$('#findArtist').focus()
}
function paintArtists(value){
 const q=digits(value,true);
 const found=value?artistRows.filter(([name])=>matches(q,digits(name,true))):artistRows;
 const list=$('#artistRows');
 if(!found.length){list.onscroll=null;list.innerHTML=empty('search',L('خواننده‌ای پیدا نشد','No matching artist'));return}
 windowRows(list,[null,...found],66,(item,i)=>!item?btn('artistChoice','<span class="avatar">'+icon('list')+'</span><span class="fill">'+L('همهٔ خواننده‌ها','All artists')+'</span>'+(!artistFilter?icon('check'):''),'artistRow allArtists '+(!artistFilter?'active':'')):artistItem(item,i));
}
function artistItem([name,count],i=0){return btn('artistChoice',`<span class="avatar shade${i%4}">${esc(name.match(/[\p{L}\p{N}]/u)?.[0]?.toUpperCase()||'♪')}</span><span class="fill"><bdi>${esc(name)}</bdi><small>${num(count)} ${L('آهنگ','tracks')}</small></span>${artistFilter===name?icon('check'):''}`,'artistRow '+(artistFilter===name?'active':''),name)}
function ranked(songs,stats=historyStats()){
 return songs.slice().sort((a,b)=>(Number(stats[b.key])||0)-(Number(stats[a.key])||0))
}
function songList(localOnly=false,stats=historyStats()){
 const saved=currentJobs().filter(j=>j.state==='done').map(j=>({id:j.id,title:j.title,key:j.key}));
 const files=JSON.parse(Nava.local?Nava.local():'[]').map(t=>({...tidyFile(t),id:t.id||t.key}));
 const songs=new Map([...saved,...files].map(t=>[t.key,t]));
 if(!localOnly)for(const t of tracks.values())if(!songs.has(t.key))songs.set(t.key,{key:t.key,title:[t.artist,t.title].filter(Boolean).join(' – '),url:t.links[best(t)]});
 return ranked([...songs.values()],stats)
}
function readShelf(){
 shelfScores=historyStats();
 shelfSource=songList(false,shelfScores);
 for(const t of shelfSource){const track=tracks.get(t.key);t.artist=t.artist||track?.artist;t.album=t.album||track?.album}
}
function musicShelf(){
 readShelf();
 pop(L('پخش‌کننده','Player'),`<div class="row shelfActions">${mini("lists","list",L("پلی‌لیست‌ها","Playlists"))}${btn('files',icon('plus')+L('از گوشی','Add files'),'fill')}${btn('drive',icon('car')+L('ماشین','Car mode'),'fill')}</div>
 <div class="bar">${icon('search')}${field('shelfSearch',L('جست‌وجو در آهنگ‌ها','Filter tracks'))}${mini('voiceSearch','mic',L('جست‌وجوی صوتی','Voice search'),'','accent')}</div>
 ${filterStrip('shelfMode',[['all',L('همه','All')],['offline',L('آفلاین','Offline')],['online',L('آنلاین','Online')],['fav',L('محبوب‌ها','Favorites')],['hits',L('پرپخش‌ها','Top plays')]],shelfMode,L('فیلتر کتابخانه','Filter library'))}
 <div class="shelfSort"><b id="shelfCount" aria-live="polite"></b><label>${L('ترتیب','Sort')}${select('shelfOrder',[['plays',L('بیشترین پخش','Most played')],['title',L('نام آهنگ','Title')],['artist',L('خواننده','Artist')],['album',L('آلبوم','Album')]],get('shelfOrder','plays'))}</label></div>
 <div id="shelfRows"></div>`);
 $('#shelfOrder').onchange=e=>{save('shelfOrder',e.target.value);showShelf()};
 showShelf()
}
function showShelf(){
 const scores=shelfScores,test=searchTest($('#shelfSearch').value);
 shelf=shelfSource.filter(t=>(shelfMode!=='online'||!t.id)&&(shelfMode!=='offline'||t.id)&&test(t)&&(shelfMode!=='fav'||fav.has(t.key))&&(shelfMode!=='hits'||scores[t.key]>0));
 const order=$('#shelfOrder').value;
 if(order!=='plays'){
  const cmp=new Intl.Collator(en?'en':'fa',{numeric:true}).compare;
  shelf.sort((a,b)=>cmp(a[order]||'￿',b[order]||'￿')||cmp(a.title,b.title))
 }
 $('#shelfCount').textContent=num(shelf.length)+L(' آهنگ',' tracks');
 $('#shelfRows').innerHTML=shelf.length?'<div class="row shelfPlay">'+btn('playShelf',icon('play')+L('پخش همه','Play all'),'primary fill','0')+
 mini('mixShelf','shuffle',L('پخش تصادفی','Shuffle'),'','accent')+mini('listShelf','plus',L('افزودن نتایج به پلی‌لیست','Add results to playlist'))+'</div>'+
 (shelfMode==='fav'?multiButton('favorites'):shelfMode==='hits'?multiButton('stats'):shelf.some(t=>String(t.id).startsWith('file:'))?multiButton('files'):'')+'<div class="shelfList"></div>':empty('note',L('اینجا هنوز آهنگی نیست','No tracks here yet'),L('از گوشی فایل اضافه کن یا یه آهنگ جستجو کن.','Add files or search for music.'))
 if(shelf.length)windowRows($("#shelfRows .shelfList"),shelf,88,(s,i)=>`<div class="row song" data-song16="${esc(s.key)}">${recordCover(s)}<button data-a="playShelf" data-v="${i}" class="fill track"><b dir="auto">${badge9(s)}${esc(clean15(s.title))}</b><small>${clean15(s.artist)&&!s.title.includes(s.artist)?esc(clean15(s.artist))+' · ':''}${s.id?L('آفلاین','Offline'):L('آنلاین','Online')}${scores[s.key]?' · '+num(scores[s.key])+L(' بار پخش',' plays'):''}</small>${searchSite(s)}</button>${rowArrow(s.title,i)}</div>`)
}
function imported(count){
 shelfMode='offline';musicShelf();
 if(!+count)$('#shelfRows').insertAdjacentHTML('afterbegin','<p>'+L('فایل تازه‌ای اضافه نشد.','No new files added.')+'</p>')
}
function syncLong2(){Nava.longOptions?.(opt.keepLong2!==false,opt.minLong2||10,opt.autoLong2==='auto')}
document.addEventListener('change',e=>{
 if(e.target.id==='keepLong2'){
  const group=$('#longOptions2');
  group.hidden=!e.target.checked;
  if(!group.hidden)revealPanel(group)
 }
});
// Explicit taps on an individual track are different from "Play all", shuffle,
// voice commands and opening the player via the mini-player.
function tappedCurrent(action,value,el){
 if(!now.key||!now.title||guardMode)return false;
 const i=+value,inMenu=el.closest('#choicePane');
 switch(action){
  case 'phoneNow':return !selectPhone&&deviceFiltered[i]?.key===now.key;
  case 'fileOp':return value.startsWith('play:')&&activeDetail?.key===now.key;
  case 'details':return !selected.size&&value===now.key;
  case 'listen':case 'pick9':return value===now.key;
  case 'playList':return !!(inMenu||el.closest('.song'))&&lists[activeList]?.keys[i]===now.key;
  case 'playShelf':return !!(inMenu||el.closest('.song'))&&shelf[i]?.key===now.key;
  case 'qItem':if(selectingDownloads)return false;
  case 'play':return jobs.some(j=>j.id===value&&j.state==='done'&&j.key===now.key);
  case 'jump':return i===now.index;
  default:return false
 }
}
function offerReplay(owner){
 const key=now.key,index=now.index,position=Math.max(0,playerPosition()),duration=+now.duration;
 const by=firstLabel(now.tags?.artist,now.artist,tracks.get(key)?.artist);
 const progress=duration>0?'<progress max="'+duration+'" value="'+Math.min(position,duration)+'"></progress>':'';
 const times='<bdi dir="ltr">'+clock(position)+(duration>0?' / '+clock(duration):'')+'</bdi>';
 openPane(L('پخش آهنگ فعلی','Current track'),'wave',
  '<div class="replaySong">'+recordCover(now,'detailRecord')+'<div><bdi>'+esc(playingName(now))+'</bdi><small dir="auto">'+esc(by)+'</small></div></div>'+
  '<div class="replayPosition">'+progress+times+'</div><div class="replayActions">'+
  btn('replayChoice',icon('play')+L('ادامهٔ پخش','Continue'),'primary','continue')+
  btn('replayChoice',icon('resetMix')+L('از ابتدا','From start'),'','restart')+'</div>',owner,'replaySheet');
 replayTarget={key,index}
}
function playCurrent(restart){
 const target=replayTarget;
 pollPlayer();
 if(!target||target!==replayTarget||!now.title||now.key!==target.key||now.index!==target.index){
  if(replayTarget)hidePane();
  return
 }
 hidePane();
 if(restart||!now.playing)Nava.music(restart?'restartCurrent':'resumeCurrent',JSON.stringify(target));
 if(restart){previewSeek=null;seekPending={key:now.key,ms:0,until:performance.now()+1200}}
 showPlayer()
}
function launchList(songs,i,single=false,ordered=false,resumeMs=0){
 if(!songs.length||!songs[i])return;
 if(!ordered&&now.key===songs[i].key&&now.title&&!single){if(!now.playing)Nava.music('play','');showPlayer();return}
 const first=songs[i],offlineNow=Nava.network()==='offline';
 if(!resumeMs&&opt.keepLong2!==false&&!nova.privateMode&&first.id&&first.key!==now.key){
  const [ms,dur]=JSON.parse(Nava.longPoint?.(first.key)||'[0,0]');
  if(ms>3000&&dur-ms>10000&&dur>=(opt.minLong2||10)*60000){
   if(car||opt.autoLong2==='auto')resumeMs=ms;
   else{
    const again=v=>{closeAccess();launchList(songs,i,single,ordered,v)};
    detailsPanel(L('ادامه شنیدن؟','Continue listening?'),'<bdi>'+esc(first.title)+'</bdi><progress class="wide" max="'+dur+'" value="'+ms+'"></progress><p>'+clock(ms)+' / '+clock(dur)+'</p><div class="row"><button id="resume2" class="primary fill">'+L('ادامه از ','Resume at ')+clock(ms)+'</button><button id="reset2" class="fill">'+L('از ابتدا','From start')+'</button></div>');
    $('#resume2').onclick=()=>again(ms);$('#reset2').onclick=()=>{Nava.clearLong(first.key);again(-1)};return
   }
  }
 }
 const rest=songs.filter(s=>s.key!==first.key&&(!offlineNow||s.id));
 if(!ordered)songs=[first,...(songs===shelf?rest:ranked(rest))];
 opening=true;lastPlayer='';
 mount({...first,local:!!first.id,ms:0,duration:0});
 showPlayer();
  const withTags=songs.map(s=>{const t=tracks.get(s.key);return t?{...s,artist:t.artist,album:t.album,...Knowledge5.playbackSource(t,s)}:s});
 if(resumeMs)withTags[ordered?i:0]={...withTags[ordered?i:0],resumeMs};
 Nava.music('start',JSON.stringify({songs:withTags,index:ordered?i:0,en,single}));
 setTimeout(()=>{opening=false;pollPlayer()},450)
}
function drive(){
 car=true;save('car',true);
 if(now.title)showPlayer();
 else{
  const local=songList(true);
  if(local.length)launchList(local,0);
  else if(songList().length)pop(L('حالت ماشین','Car mode'),'<p>'+L('آهنگ آفلاین نداری. از اینترنت فعلی برای پخش استفاده بشه؟','No offline tracks. Stream on the current connection?')+'</p>'+btn('streamDrive',L('پخش آنلاین','Stream'),'primary wide')+btn('files',L('افزودن از گوشی','Add files'),'wide'));
  else pop(L('حالت ماشین','Car mode'),'<p>'+L('قبل از حرکت آهنگ‌هات رو انتخاب کن.','Choose music while parked.')+'</p>'+btn('files',L('افزودن از گوشی','Add files'),'primary wide'))
 }
}
function commandFor(raw){
 const s=norm(raw).replace(/[.!?،؟]/g,'').trim();
 for(const [cmd,words] of Object.entries({play:['play','resume','play music','پخش','پخش کن','ادامه','ادامه بده'],pause:['pause','مکث','مکث کن'],rewind:['stop','stop music','توقف','توقف کن','قطع کن'],next:['next','next track','next song','بعدی','آهنگ بعدی','بعد'],prev:['previous','previous song','back','قبلی','آهنگ قبلی']}))if(words.includes(s))return cmd;
 return ''
}
let searchVoice=false;
let voiceSession=null;
function leaveVoice(){
 const session=voiceSession;voiceSession=null;
 if(accessDialog.hasAttribute('data-speaking')){
  accessDialog.removeAttribute('data-speaking');closeAccess()
 }
 return session
}
function cancelVoice(){
 Nava.stopSpeech?.();leaveVoice();
 webListening=widgetListening=searchVoice=false
}
function phoneVoice(lang,search){
 try{if(search)Nava.findSong(lang);else Nava.listen(lang)}catch{voiceResult('#missing')}
}
function beginVoice(lang,search){
 if(!Nava.recognize)return phoneVoice(lang,search);
 if(voiceSession||guardMode)return;
 voiceSession={lang,search,waiting:false};
 const mic=permission('mic');
 if(mic==='on')return captureVoice(false);
 if(mic==='settings')return speechState('9');
 voiceSession.waiting=true;speechState('permission');
 try{Nava.managePermission('mic')}catch{speechState('9')}
}
function captureVoice(local){
 if(!voiceSession||guardMode)return cancelVoice();
 if(permission('mic')!=='on')return speechState('9');
 voiceSession.waiting=false;
 speechState('starting');
 try{Nava.recognize(voiceSession.lang,local)}catch{speechState('missing')}
}
function speechState(code){
 if(!voiceSession)return;
 if(code==='cancel'||guardMode)return cancelVoice();
 const live={
  permission:L('برای تشخیص گفتار، اجازهٔ میکروفون رو بده.','Allow microphone access for speech recognition.'),
  starting:L('در حال آماده‌سازی میکروفون…','Starting microphone…'),
  ready:voiceSession.search?L('اسم آهنگ یا خواننده رو بگو','Say the song or artist name'):L('فرمان رو بگو، مثلاً «آهنگ بعدی»','Say a command, such as “next song”'),
  processing:L('در حال تشخیص صدا…','Recognizing speech…')
 };
 const message=live[code]||(
 code==='9'?L('اجازهٔ میکروفون فعال نیست. می‌تونی دسترسی رو فعال کنی یا از پنجرهٔ گفتار گوشی استفاده کنی.','Allow microphone access or use the system voice window.'):
 ['1','2','4','11'].includes(code)?L('ارتباط با سرویس گفتار برقرار نشد. اینترنت رو بررسی کن.','Could not reach the speech service. Check your connection.'):
 ['3','8'].includes(code)?L('میکروفون یا سرویس گفتار مشغوله. دوباره امتحان کن.','Microphone or speech service busy. Try again.'):
 ['6','7'].includes(code)?L('صدای واضحی تشخیص داده نشد. دوباره امتحان کن.','No clear speech detected. Please try again.'):
 ['12','13'].includes(code)?L('زبان انتخابی در این حالت در دسترس نیست. حالت دیگری رو امتحان کن.','Language unavailable in this mode. Try another option.'):
 L('تشخیص گفتار در دسترس نیست. می‌تونی از پنجرهٔ گفتار گوشی استفاده کنی.','Recognition unavailable. Try the system voice window.'));
 if(!accessDialog.hasAttribute('data-speaking')){
  if(accessDialog.open)closeAccess();
  accessDialog.dataset.speaking='1';
  accessDialog.innerHTML='<div class="explainIcon" data-symbol="mic">'+icon('mic')+'</div><h2 id="accessHeading">'+L('تشخیص گفتار','Speech recognition')+'</h2><p id="voiceNotice" role="status"></p><div id="voiceOptions"></div>'+btn('voiceCancel',L('انصراف','Cancel'),'text wide');
  accessDialog.showModal();lockPage()
 }
 $('#voiceNotice').textContent=message;
 $('#voiceOptions').innerHTML=live[code]?'':btn('voiceRetry',code==='9'?L('دسترسی میکروفون','Microphone access'):L('تلاش مجدد','Try again'),'primary wide')+
 (code!=='9'&&code!=='13'&&code!=='12'&&Nava.offlineVoice?.()?btn('voiceLocal',L('امتحان روی گوشی','Try on device'),'wide'):'')+
 btn('voicePhone',L('پنجرهٔ گفتار گوشی','System voice window'),'wide')
}
function voiceResult(raw){
 if(voiceSession)leaveVoice();
 if(guardMode){webListening=widgetListening=searchVoice=false;return}
 if(!raw){webListening=widgetListening=searchVoice=false;return}
 if(webListening){heardMusic(raw);return}
 if(widgetListening){widgetVoiceResult(raw);return}
 const search=searchVoice;
 searchVoice=false;
 if(search){
  if(!raw||raw==='#missing'){
   const input=$('#shelfSearch');
   if(input)input.placeholder=raw==='#missing'?L('تشخیص گفتار در دسترس نیست','Speech unavailable'):L('دوباره امتحان کن','Try again');
   return
  }
  if(!dialog.open||!$('#shelfSearch'))return;
  $('#shelfSearch').value=digits(raw.trim());
  showShelf();$('#shelfRows').scrollTop=0;return
 }
 const query=raw.replace(/^(?:search for |search |find |جستجو کن |جستجو |بگرد دنبال )/i,'').replace(/ (?:رو |را )?جست[‌ ]?جو کن$/,'').trim();
 if(query!==raw&&query){shelfMode='all';musicShelf();$('#shelfSearch').value=digits(query);showShelf();return}


 const cmd=commandFor(raw);
 if(cmd){if($('.speak small'))$('.speak small').textContent=raw;Nava.music(cmd,'');return}
 const msg=raw==='#missing'?L('سرویس تشخیص گفتار روی این گوشی در دسترس نیست.','Speech recognition is unavailable.'):L('دستور رو متوجه نشدم.','Command not recognized.');
 if($('.speak small'))$('.speak small').textContent=msg;else if($('.voiceHint'))$('.voiceHint').textContent=msg;else toast(msg)
}
function playerExtras(){
 const rawInfo=Nava.queueInfo?.()||'[]',rawList=Nava.queueView?.()||'[]';
 const info9=JSON.parse(rawInfo),list=JSON.parse(rawList);
 pop(L('صف پخش','Up next'),`<section class="queuePanel">
 <div class="queueButtons">${btn('fullPlayer',icon('play')+L('بازگشت به پخش‌کننده','Back to player'),'returnKey')}
 ${btn('single',icon(now.single?'check':'note')+L('توقف بعد از این آهنگ','Stop after this track'),'stopKey '+(now.single?'active':''))}
 ${btn('timer',icon('clock')+L('تایمر خواب','Sleep timer'),'timerKey')}</div>
 ${cueButtons()}<div class="queueCount"><small>${num(list.length)} ${L('آهنگ',list.length===1?'track':'tracks')}</small>${list.length>1?multiButton('queue'):''}</div>
 <div class="shelfList"></div></section>`);
 dialog.classList.add('full15');$('.queueButtons .stopKey').setAttribute('aria-pressed',String(!!now.single));
 const queue=dialog.querySelector('.shelfList');
 queue.refreshQueue=()=>{
  if(rawInfo!==(Nava.queueInfo?.()||'[]')||rawList!==(Nava.queueView?.()||'[]'))return playerExtras();
  for(const row of queue.querySelectorAll('.playEntry')){
   const current=+row.dataset.index16===now.index;
   row.classList.toggle('isNow',current);row.querySelector('.nowMark').hidden=!current
  }
 };
 windowRows(queue,list,62,(t,i)=>{
  const current=i===now.index;
  const label='<span class="rank">'+num(i+1)+'</span>'+recordCover(info9[i])+'<span class="qTitle"><bdi>'+badge9(info9[i])+esc(clean15(t))+'</bdi>'+searchSite(info9[i])+'</span>';
  return '<div data-song16="'+esc(info9[i]?.key||'')+'" data-index16="'+i+'" class="playEntry '+(current?'isNow':'')+'">'+btn('jump',label,'jumpKey',i)+'<span class="nowMark" role="img" '+(current?'':'hidden')+' aria-label="'+L('آهنگ فعلی','Current track')+'"></span>'+rowArrow(t,i)+'</div>'
 },now.index)
}

const support='https://t.me/Mr_MehdiEslami';
Object.assign(paths,{
 prev:'M5 5v14M19 5 8 12l11 7z',next:'M19 5v14M5 5l11 7-11 7z',
 repeat:'M3 11V8a3 3 0 0 1 3-3h14m-3-3 3 3-3 3m4 5v3a3 3 0 0 1-3 3H4m3-3-3 3 3 3',
 shuffle:'M3 5h3c6 0 6 14 12 14h3m-3-3 3 3-3 3M3 19h3q2 0 4-4M14 9q2-4 4-4h3m-3-3 3 3-3 3'
});
let now={},lastPlayer='',opening=false,resumePoint=null;
if(!nova.privateMode&&Nava.resumeHint){
 const last=JSON.parse(Nava.resumeHint()||'null');
 if(last?.key&&Number.isInteger(last.ms)&&last.ms>0)resumePoint=last
}
function exitPrompt(){
 if(['background','quit'].includes(opt.exitMode)){persist();Nava.exit(opt.exitMode==='quit');return}
 const active=currentJobs().some(j=>j.state==='running'||j.state==='waiting')||now.title;
 pop(L('از نواچین خارج می‌شی؟','Leave NavaChin?'),`
 <p>${active?L('با خروج کامل، پخش قطع می‌شه و دانلودها مکث می‌کنن. بعداً می‌تونی از صف دانلود ادامه‌شون بدی.','Exit stops playback and pauses downloads. You can resume them later.'):L('آهنگ‌ها و تنظیماتت ذخیره می‌مونن.','Your library and settings will be saved.')}${run?L(' بررسی فعلی سایت متوقف می‌شه.',' The current scan will stop.'):''}</p>
 ${active?btn('dismiss',L('ادامه در پس‌زمینه','Keep running in background'),'primary wide'):''}
 ${btn('quit',L('خروج کامل','Exit app'),'wide')}${btn('close',L('برگشت به برنامه','Stay here'),'wide text')}`)
}
function startMusic(v,offline,single=false){
 const done=currentJobs().filter(j=>j.state==='done');
 const map=new Map(done.map(j=>[j.key,j]));
 const asLocal=j=>({id:j.id,title:j.title,key:j.key});
 let songs=offline?done.map(asLocal):visible().map(t=>map.has(t.key)?asLocal(map.get(t.key)):{key:t.key,title:[t.artist,t.title].filter(Boolean).join(' – '),url:t.links[best(t)]});
 if(!offline&&!songs.some(song=>song.key===v))songs=resolveKeys([v]).filter(Boolean);
 const index=songs.findIndex(s=>offline?s.id===v:s.key===v);
 const first=tracks.get(songs[0]?.key);
 const ordered=!offline&&!single&&!!first?.album&&songs.every(s=>{
  const t=tracks.get(s.key);return t?.order!=null&&t.album===first.album&&t.artist===first.artist
 });
 launchList(songs,index,single,ordered)
}
function openTimer(){
 const options=[1,15,30,45,60,90];
 pop(L('تایمر خواب','Sleep timer'),`<section class="sleepPanel">
 <div class="timerState" id="timerState"></div>
 <div class="presets">${options.map(n=>btn('sleep',num(n)+L(' دقیقه',' min'),n===30?'primary':'',n)).join('')}</div>
 <label for="sleepMinutes">${L('زمان دلخواه به دقیقه','Custom minutes')}</label>
 <div class="row"><input class="fill" type="text" inputmode="numeric" id="sleepMinutes" min="1" max="720" dir="ltr" placeholder="${L('از ۱ تا ۷۲۰','1 to 720')}">${btn('setTimer',L('تنظیم','Set'),'primary')}</div>
 <p hidden id="sleepError" class="warning">${L('یه عدد بین ۱ تا ۷۲۰ وارد کن.','Enter 1 to 720 minutes.')}</p>
 ${btn('sleep',L('پایان همین آهنگ','End of this track'),'wide',-1)}
 <p>${L('اگه برای پخش زمان تعیین کنی، در ۸ ثانیهٔ آخر صدا کم‌کم پایین میاد و بعد پخش متوقف می‌شه.','Timed playback fades over the final 8 seconds, then pauses.')}</p>
 ${btn('sleep',L('خاموش کردن تایمر','Turn timer off'),'wide',0)}
 ${btn('fullPlayer',L('برگشت به پخش','Back to player'),'wide text')}
 </section>`);
 syncClocks()
}
function timerText(){
 return now.stopAtEnd?L('پایان آهنگ','Track end'):now.sleep>0?clock(Math.ceil(now.sleep/1000)*1000):''
}
// Keep the values aligned with the playback service's PlayOrder.
function mode18(){
 return now.repeatMode??(now.single?3:now.repeat?2:0)
}
function message18(m){
 return [L('تکرار خاموش شد','Repeat is off'),L('تکرار همهٔ آهنگ‌ها','Repeating all songs'),
  L('تکرار همین آهنگ','Repeating current song'),L('توقف بعد از این آهنگ','Stopping after current track')][m]
}
function paintRepeat18(){
 const button=$('#player .transport [data-v=repeat]');
 if(!button)return;
 const m=mode18();
 button.dataset.mode=String(m);
 button.setAttribute('aria-label',L('حالت پخش، ','Playback mode, ')+message18(m));
 button.setAttribute('aria-description',L('لمس برای تغییر حالت','Tap to change mode'));
 button.innerHTML=m===3?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12h11m-4-4 4 4-4 4"/><rect x="16" y="8" width="7" height="8" rx="1" fill="currentColor" stroke="none"/></svg>':
 m===2?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12V8a3 3 0 0 1 3-3h14m-3-3 3 3-3 3m4 4v4a3 3 0 0 1-3 3H4m3-3-3 3 3 3M10.5 10.5 12.5 9v6"/></svg>':icon('repeat')
}
function cycle18(){
 const m=(mode18()+1)%4;
 Nava.music('repeat',String(m));
 now={...now,repeatMode:m,repeat:m===2,single:m===3,pointA:-1,pointB:-1};
 paint(true);toast(message18(m))
}
const musicBtn=(op,i,t,c='')=>mini('music',i,t,op,c);
const clock=ms=>{
 const t=Math.max(0,Math.floor((ms||0)/1000));
 const pad=x=>String(x).padStart(2,'0');
 return (t>=3600?Math.floor(t/3600)+':'+pad(Math.floor(t/60)%60):Math.floor(t/60))+':'+pad(t%60)
};
let previewSeek=null,seekPending=null;
function updateSeekTip(box,position,length,formatted){
 const tip=box.querySelector('.seekTip');
 const ratio=length?position/length:0;
 tip.textContent=formatted;
 tip.style.left='clamp(40px,'+ratio*100+'%,100% - 40px)';
 tip.classList.toggle('visible',previewSeek!==null)
}

function resetGrip(){
 playerRoute?.view?.remove();
 dialog.style.removeProperty('transform');
 dialog.removeAttribute('data-pulling');
 window.syncWindowColors?.();
 if(dialog.open)refreshCover630()
}
function dismissPlayer(offset=0,speed=0){
 const grip=$('.playerBody .homeGrip');
 if(!grip||guardMode||pane.open||accessDialog.open||!dialog.open||grip.busy)return;
 function finish(){
  grip.busy=false;
  if(guardMode||!grip.isConnected||!dialog.open||pane.open||accessDialog.open){resetGrip();return}
  // Commit the restored page in the same frame, without repainting the player.
  dialog.style.removeProperty('transform');
  dialog.removeAttribute('data-pulling');
  if(!restoreRoute()){dialog.close();lockPage()}
  window.syncWindowColors?.()
 }
 if(nova.calm||reduced.matches)return finish();
 const travel=dialog.clientHeight+offset;
 revealRoute();grip.busy=true;
 dialog.dataset.pulling='exit';
 window.syncWindowColors?.();
 const animation=dialog.animate([{transform:'translate3d(0,'+offset+'px,0)'},{transform:'translate3d(0,-100%,0)'}],
  {duration:Math.min(245,Math.max(115,travel/(3+speed*.8))),easing:'cubic-bezier(.28,.55,.42,1)',fill:'forwards'});
 animation.onfinish=()=>{animation.cancel();finish()};
 animation.oncancel=()=>{if(grip.isConnected&&grip.busy){grip.busy=false;resetGrip()}}
}
function bindGrip(grip){
 let drag,moved=false,offset=0,rebound,frame,shine;
 const allowed=()=>!guardMode&&!grip.busy&&!pane.open&&!accessDialog.open&&dialog.open;
 function settle(){
  resetGrip();
  if(!allowed()||!grip.isConnected||nova.calm||reduced.matches)return;
  shine=light.animate([
   {transform:'scale(.28,.2)',opacity:0},
   {transform:'scale(.72,1)',opacity:.34,offset:.26},
   {transform:'scale(1,.54)',opacity:0}
  ],{duration:420,easing:'ease-out'})
 }
 const light=document.createElement('span');
 light.className='gripLight';light.setAttribute('aria-hidden','true');dialog.append(light);
 grip.onpointerdown=e=>{
  if(!allowed()||!e.isPrimary||e.button!==0||drag)return;
  offset=rebound?Math.min(0,dialog.getBoundingClientRect().top):0;
  rebound?.cancel();shine?.cancel();rebound=null;moved=false;
  drag={x:e.clientX,y:e.clientY,id:e.pointerId,start:offset,height:dialog.clientHeight,peak:0,samples:[[e.timeStamp,e.clientY]]};
  dialog.dataset.pulling='drag';grip.setPointerCapture(e.pointerId)
 };
 // Use only recent motion. A pause at the end cancels flick momentum.
 function sample(e){
  const points=drag.samples;
  points.push([e.timeStamp,e.clientY]);
  while(points.length>1&&e.timeStamp-points[0][0]>110)points.shift();
  const [time,y]=points[0];
  return Math.max(0,(y-e.clientY)/Math.max(16,e.timeStamp-time))
 }
 function move(e){
  if(!drag||e.pointerId!==drag.id)return;
  sample(e);
  const up=drag.y-e.clientY,dx=Math.abs(drag.x-e.clientX);
  moved ||= Math.max(dx,Math.abs(up))>6;
  drag.peak=Math.max(drag.peak,up);
  if(!allowed()||nova.calm||reduced.matches)return;
  if(!drag.vertical&&up>dx&&up>3){drag.vertical=true;revealRoute()}
  if(!drag.vertical)return;
  offset=Math.min(0,Math.max(-drag.height,drag.start-up));
  if(!frame)frame=requestAnimationFrame(()=>{
   frame=0;dialog.style.transform='translate3d(0,'+offset+'px,0)'
  })
 }
 function end(e){
  if(!drag||e.pointerId!==drag.id)return;
  cancelAnimationFrame(frame);frame=0;
  const up=drag.y-e.clientY,dx=Math.abs(drag.x-e.clientX);
  moved ||= e.type!=='pointerup'||Math.max(dx,Math.abs(up))>6;
  const reversed=drag.peak-up>Math.max(16,drag.height*.035);
  const speed=sample(e);
  const flick=up>=Math.max(36,Math.min(64,drag.height*.06))&&speed>=.85&&up>dx*1.35;
  const commit=e.type==='pointerup'&&allowed()&&!reversed&&up>dx&&(up>=drag.height*.4||flick);
  if(commit)offset=Math.max(-drag.height,Math.min(0,drag.start-up));
  drag=null;
  if(commit)dismissPlayer(offset,speed);
  else if(moved&&allowed()&&!nova.calm&&!reduced.matches){
   const duration=Math.min(350,185+Math.abs(offset)*.35);
   rebound=dialog.animate([{transform:'translate3d(0,'+offset+'px,0)'},{transform:'translate3d(0,0,0)'}],
    {duration,easing:'cubic-bezier(.2,.85,.28,1)'});
   dialog.style.removeProperty('transform');
   rebound.onfinish=()=>{rebound=null;settle()}
  }else resetGrip()
 }
 grip.onpointermove=move;
 grip.onpointerup=grip.onpointercancel=grip.onlostpointercapture=end;
 grip.onclick=e=>{if(!moved||(!e.detail&&!e.pointerType))dismissPlayer()}
}
dialog.addEventListener('close',resetGrip);
dialog.addEventListener('cancel',e=>{
 if(prefBack()){e.preventDefault();return}
 if(playerOrigin){e.preventDefault();closeTool();return}
 if($('.homeGrip')&&!guardMode){e.preventDefault();dismissPlayer()}
});

function timeline(id){
 const indicator=id==='seek'?'<span class="seekTip" aria-hidden="true"></span>':'';
 return `<div class="timeline" dir="ltr">
 <div class="railWrap">${indicator}<input id="${id}" class="scrubber" type="range" dir="ltr" min="0" max="1" value="0" step="1" disabled aria-label="${L('موقعیت پخش','Playback position')}"></div>
 <div class="readout"><span class="passed">0:00</span><span class="length">–:––</span><span class="remaining">–:––</span></div></div>`
}
function syncClocks(){
 const timer=timerText();
 if($('#timerState'))$('#timerState').textContent=timer||L('تایمر خاموشه','Timer off');
 if($('#sleepLabel')){
  const badge=$('#sleepLabel');
  badge.textContent=now.stopAtEnd?L('پایان','End'):timer;
  badge.parentElement.setAttribute('aria-label',L('تایمر خواب','Sleep timer')+(timer?' · '+timer:''));
  $('#sleepLabel').parentElement.classList.toggle('active',!!timer)
 }
 if($('#dockTimer'))$('#dockTimer').hidden=!timer;

 paintClock(true)
}
// Interpolate only the displayed time. The native sample stays authoritative
// for seeking, loop points, lyrics and persistence. No per-frame bridge calls.
let clockTask=0,clockSample=null,clockEpoch=0;
function playerPosition(){
 const ms=Number(now.ms)||0;
 if(!now.playing||!now.ready||!now.sampledAt||!(now.clockRate>0))return ms;
 if(clockSample!==now){
  clockSample=now;
  const age=Date.now()-now.sampledAt;
  clockEpoch=performance.now()-(age>=0&&age<=1250?age:0)
 }
 // Do not run indefinitely if the service or the network stops delivering samples.
 const elapsed=Math.max(0,Math.min(1250,performance.now()-clockEpoch));
 return Math.floor(ms+elapsed*now.clockRate)
}
function paintClock(full=false){
 clearTimeout(clockTask);clockTask=0;
 const length=Math.max(0,Number(now.duration)||0);
 const wait=seekPending&&seekPending.key===now.key&&performance.now()<seekPending.until;
 if(!wait||Math.abs(now.ms-seekPending.ms)<750)seekPending=null;
 const position=Math.max(0,Math.min(length,previewSeek??seekPending?.ms??playerPosition()));
 const second=Math.floor(position/1000);
 const progress=(length?position*100/length:0)+'%';
 if(full)syncLines(position);
 const screen=dialog.open&&dialog.classList.contains('screen');
 const dock=!dockPanel.hidden&&!dialog.open;
 if(dock||full)dockPanel.style.setProperty('--played',progress);
 for(const box of document.querySelectorAll('.timeline')){
  const slider=box.querySelector('input');
  if(!full&&(slider.id==='seek'?!screen:!dock))continue;
  if(full){
   slider.disabled=!length||!now.ready;
   if(+slider.max!==(length||1))slider.max=length||1
  }
  if(+slider.value!==position)slider.value=position;
  slider.style.setProperty('--pos',progress);
  if(!full&&box.clockSecond===second)continue;
  box.clockSecond=second;
  const formatted=digits(clock(position)),total=digits(clock(length));
  const value=length?formatted+L(' از ',' of ')+total:L('زمان نامشخص','Unknown duration');
  if(slider.getAttribute('aria-valuetext')!==value)slider.setAttribute('aria-valuetext',value);
  if(slider.id==='seek')updateSeekTip(box,position,length,formatted);
  const set=(selector,text)=>{const label=box.querySelector(selector);if(label.textContent!==text)label.textContent=text};
  set('.passed',formatted);
  set('.length',length?total:'–:––');
  set('.remaining',length?'−'+digits(clock(Math.max(0,Math.floor(length/1000)-second)*1000)):'–:––')
 }
 if(!document.hidden&&(screen||dock)&&now.ready&&now.playing&&now.sampledAt&&now.clockRate>0&&
    previewSeek===null&&!seekPending&&position<length&&performance.now()-clockEpoch<1250){
  const toSecond=(1000-position%1000)/now.clockRate;
  const step=nova.calm||reduced.matches?1000:motionEco||fxPrefs.eco?160:60;
  clockTask=setTimeout(paintClock,Math.max(12,Math.min(step,Math.ceil(toSecond))))
 }
}
function seekTo(ms){
 if(!now.duration||!now.ready)return;
 const target=Math.round(Math.max(0,Math.min(now.duration,ms)));
 seekPending={key:now.key,ms:target,until:performance.now()+1200};
 previewSeek=null;
 Nava.music('seek',String(target));syncClocks()
}
document.addEventListener('input',e=>{
 if(!e.target.matches('.scrubber'))return;
 previewSeek=+e.target.value;syncClocks()
});
document.addEventListener('change',e=>{if(e.target.matches('.scrubber'))seekTo(+e.target.value)});
document.addEventListener('pointercancel',e=>{if(e.target.matches('.scrubber')){previewSeek=null;syncClocks()}});
function showPlayer(){if(guardMode||!now.title)return;
 keepPlayerRoute();playerOrigin=null;
 dialog.removeAttribute('data-resumed');
 previewSeek=null;
 const switching=dialog.open&&dialog.classList.contains('screen');
 const fromMode=switching?tabOrigin(dialog.querySelector('.chosenMode')):null;
 dialog.setAttribute("aria-label",L("پخش‌کننده","Player"));dialog.className='screen'+(car?' driving':'')+(opt.hideCover?' noCover603':'');
 const mode=`<div class="switcher" role="group" aria-label="${L('حالت پخش','Player mode')}">
 ${btn('normal',icon('note')+L('عادی','Normal'),!car?'chosenMode':'')}
 ${btn('drive',icon('car')+L('ماشین','Car'),car?'chosenMode':'')}</div>`;
 const controls=`<div class="transport" dir="ltr">
 ${car?'':musicBtn('shuffle','shuffle',L('تصادفی','Shuffle'))}
 ${musicBtn('prev','prev',L('قبلی','Previous'))}
 ${musicBtn('toggle','play',L('پخش یا مکث','Play or pause'),'primary')}
 ${musicBtn('next','next',L('بعدی','Next'))}
 ${car?'':musicBtn('repeat','repeat',L('تکرار آهنگ','Repeat track'))}
 </div>`;
 const ab=btn('loop15','<bdi dir="ltr">A↔B</bdi>','mini ab16','',L('تکرار بخشی از آهنگ','Loop a section'));
 const tools=car?voicePanel():
 `<div class="playerTools">
 ${btn('timer',icon('clock')+'<span id="sleepLabel"></span>','mini timerKey','',L('تایمر خواب','Sleep timer'))}
 ${mini('voice','mic',L('فرمان صوتی','Voice command'))}
 ${mini('extras','list',L('صف پخش','Up next'))}
 ${ab}<span id="saveSong"></span>
 ${musicBtn('stop','close',L('توقف پخش','Stop playback'))}
 </div>`;
 dialog.innerHTML=`<div class="playerHead">
 ${car?mini('bluetooth','bluetooth',L('صدای ماشین','Car audio')):mini('studio','settings',L('اکولایزر و جلوه‌ها','Sound & effects'))}${mode}
 ${guardButton()}
 </div>
 <section id="${car?'carPlayer':'player'}" class="playerBody">
 <div class="artBox${car?' roadArt':''}"><div class="sleeve"><div class="disc"></div>${recordCover(null,'plainRecord')}</div></div>
 <div class="trackInfo"><div class="songHeading">${car?ab:""}${car?'':lyricsButton()}<h2 aria-live="polite"><button type="button" data-a="fullTitle" id="songtitle" dir="auto"></button></h2><span id="listPlus"></span></div><button type="button" data-a="infoTrack" id="trackBy"><bdi></bdi>${icon("info")}</button><span class="sourceGroup"><small id="source"></small> <span class="playOrder" dir="ltr"></span></span></div>
 ${timeline('seek')}${controls}${tools}
 <small class="voiceHint"></small><button type="button" class="homeGrip" aria-label="${L('بازگشت به صفحهٔ قبل','Back to previous screen')}"></button></section>`;
 bindGrip($('.playerBody .homeGrip'));
 dialog.querySelectorAll('.switcher button').forEach(b=>b.setAttribute('aria-pressed',String(b.classList.contains('chosenMode'))));
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;lockPage();
 if(switching){
  slideTab(fromMode,$('.chosenMode'));
  revealPanel($('.playerBody'))
 }
 paint(true)
}
function mount(s){
 if(replayTarget&&(s.key!==replayTarget.key||s.index!==replayTarget.index))hidePane();
 if(!s.title||s.error)playerOrigin=null;
 if(s.title)resumePoint=null;
 if(s.tags?.hasLyrics)markLyrics9(s.key);
 if(now.key!==s.key){clearPulse();previewSeek=null;seekPending=null}
 const refreshMarks=now.key!==s.key||now.index!==s.index||now.playing!==s.playing||!!now.title!==!!s.title;
 const resetDock=now.playing!==s.playing||!s.title||!now.title;
 const updateQueue=dialog.open&&$('.queuePanel')&&s.title&&now.index!==s.index;
 now=s;queueLyricLookup();Themes.apply();syncScreen();if(refreshMarks){refreshRows16();updateJump()}
 if(updateQueue){
  const queue=$('.queuePanel .shelfList');
  if(queue?.refreshQueue)queue.refreshQueue();else playerExtras()
 }
 if(tab===0&&$('#homeMix')){const el=$('#homeMix'),k=JSON.stringify([s.key,s.title,s.playing,s.cover,playingName(s)]);if(el.dataset.last!==k){el.innerHTML=horizon();el.dataset.last=k}}
 if(resetDock)expandDock();
 const dock=$('#dock');
 dock.hidden=!s.title||!get('mini15',false);document.body.classList.toggle('hasPlayer',!dock.hidden);
 if(!s.title){clearTimeout(clockTask);clockSample=null;dock.innerHTML='';return}
 if(!$('#miniSeek'))dock.innerHTML=`${btn('expandDock','<span class="miniDisc"></span><span class="miniStatus"></span>','bubble','',L('باز کردن مینی‌پلیر','Expand mini player'))}<div class="dockRow">
 ${musicBtn('toggle','play',L('پخش یا مکث','Play or pause'),'primary')}
 <span id="dockTimer" hidden>${icon('clock')}</span>${btn('fullPlayer','<span id="miniArt"></span><span class="miniCopy"><bdi></bdi><small></small></span>','text fill')}
 ${musicBtn('next','next',L('بعدی','Next'))}
 ${musicBtn('stop','close',L('توقف','Stop'))}</div>${timeline('miniSeek')}`;
 $('#dock bdi').innerHTML=badge9(s)+esc(playingName(s));
 $('#dock .miniCopy small').textContent=firstLabel(s.tags?.artist,s.artist,tracks.get(s.key)?.artist)||(s.local?L('روی گوشی','On device'):L('آنلاین','Online'));
 const art=recordCover(s,'miniRecord');
 updatePart($('#miniArt'),art);updatePart($('#dock .miniDisc'),art);
 $('#dock .miniStatus').innerHTML=icon(s.playing?'pause':'play');
 $('#dock [data-v=toggle]').innerHTML=icon(s.playing?'pause':'play');
 paint(true)
}
function outputName(){
 return ({bt:L('بلوتوث','Bluetooth'),phone:L('گوشی','Phone'),wire:L('کابل صدا','Wired'),usb:'USB',other:L('خروجی دیگر','Other output')})[now.route]||''
}
function outputPanel(){
 pop(L('صدای ماشین','Car audio'),`<p id="routeState"></p>
 ${btn('pair',icon('bluetooth')+L('تنظیمات بلوتوث','Bluetooth settings'),'wide primary')}
 <p>${L('قبل از حرکت، گوشی رو با ضبط جفت کن. صدای رسانه رو در تنظیمات دستگاه روشن کن و روی ضبط، ورودی بلوتوث رو انتخاب کن.','While parked, pair your stereo, enable Media audio for that device and select Bluetooth audio on the stereo.')}</p>
 <p>${L('اگه ضبط پشتیبانی کنه، از دکمه‌های پخش، مکث، قبلی و بعدی استفاده کن. فرمان جلو و عقب، آهنگ رو ۱۰ ثانیه جابه‌جا می‌کنه.','Compatible media buttons control playback and track selection. Fast forward and rewind skip 10 seconds.')}</p>
 ${btn('fullPlayer',L('برگشت به پخش','Back to player'),'wide')}`);
 updateRoute()
}
function updateRoute(){
 const state=$('#routeState');
 if(state)state.textContent=outputName()?L('خروجی صدا · ','Audio output · ')+outputName():L('برای دیدن خروجی، آهنگ رو پخش کن.','Start playback to check the output.');
}
function applyArt(){
 Themes.weather();
 const token=/^[a-f0-9-]{36}$/.test(now.cover||'')?now.cover:'';
 const key=dialog.open&&dialog.classList.contains('screen')?token:'';
 const thumb=playerRoute?.thumb;
 const preview=!key&&dialog.open&&dialog.classList.contains('screen')&&thumb?.key===now.key&&thumb&&!opt.hideCover;
 if(preview&&!dialog.hasAttribute('data-thumb')){
  dialog.setAttribute('data-thumb','');
  dialog.style.setProperty('--pending-cover','url("'+thumb.src+'")')
 }else if(!preview&&dialog.hasAttribute('data-thumb')){
  dialog.removeAttribute('data-thumb');dialog.style.removeProperty('--pending-cover')
 }
 if(dialog.dataset.cover===key)return;
 dialog.dataset.cover=key;artColor();
 if(key)dialog.style.setProperty('--art','url("cover/'+key+'")');
 else dialog.style.removeProperty('--art')
}
function paint(changed){
 const ab=$('.ab16');
 if(ab){
  const state=now.pointB>=0?'ab':now.pointA>=0?'a':'off';
  if(ab.dataset.state!==state){ab.dataset.state=state;ab.setAttribute('aria-pressed',String(state==='ab'))}
 }
 applyArt();updateRoute();
 syncClocks();
 if(!dialog.open||!dialog.classList.contains('screen')||!now.title||!changed)return;
 const body=$('.playerBody');
 const item=tracks.get(now.key);
 const artist=firstLabel(now.tags?.artist,now.artist,item?.artist);
 const oldLyrics=$('#player .lyrics8');
 if(!car){if(!oldLyrics)$('#songtitle').parentElement.insertAdjacentHTML('beforebegin',lyricsButton())}else oldLyrics?.remove();
 presentLyricNotice();
 $('#songtitle').textContent=playingName(now);
 $('#trackBy bdi').textContent=artist||L('اطلاعات آهنگ','Track details');
 $('#listPlus').innerHTML=now.key&&!now.key.startsWith('view:')?addSong(now.key):mini('externalList','plus',L('وارد کردن برای پلی‌لیست','Import for playlists'));
 const status=!now.ready?L('در حال آماده‌سازی…','Loading…'):!now.playing?L('مکث','Paused'):'';
 const source=$('#source');
 const output=[outputName(),now.device].filter(Boolean).join(' · ');
 {
  const origin=now.local?L('فایل محلی','Local file'):L('آنلاین','Online');
  source.innerHTML=now.local?'<svg aria-hidden="true" viewBox="0 0 24 24"><rect x="5" y="2" width="14" height="20" rx="3"/><path d="M10 5h4m-3 14h2"/></svg>':icon('globe');
  if(status)source.append(status);
  source.setAttribute('role','img');
  source.setAttribute('aria-label',[origin,status,output&&L('خروجی صدا ','Output ')+output].filter(Boolean).join(' · '));
  source.title=output
 }
 skin();const bluetooth=$('.playerHead [data-a=bluetooth]');
 if(bluetooth){
  bluetooth.classList.toggle('linked',now.route==='bt');
  bluetooth.setAttribute('aria-label',[L('صدای ماشین','Car audio'),output].filter(Boolean).join(' · '))
 }
 $('.playOrder').textContent=Number.isInteger(now.index)&&now.index>=0&&now.index<now.count?digits((now.index+1)+' / '+now.count):'';
 body.classList.toggle('spinning',!!now.playing);
 body.querySelector('[data-v=toggle]').innerHTML=icon(now.playing?'pause':'play');
 if(car)return;
 paintRepeat18();
 for(const name of ['shuffle']){
  const b=body.querySelector('[data-v='+name+']');b.classList.toggle('active',!!now[name]);b.setAttribute('aria-pressed',String(!!now[name]))
 }
 $('.voiceHint').textContent='';
 const downloadTool=!now.local&&tracks.has(now.key)&&!jobs.some(j=>j.key===now.key)?mini('savePlaying','down',L('دانلود این آهنگ','Download track'),now.key):'';
 if($('#saveSong').dataset.markup!==downloadTool){$('#saveSong').innerHTML=downloadTool;$('#saveSong').dataset.markup=downloadTool}
}
function lockPage(){
 document.documentElement.classList.toggle('dialogOpen',dialog.open||accessDialog.open||pane.open||liveRadar.sheet.open)
}
dialog.addEventListener('close',()=>{if(guardMode&&!dialog.open){dialog.showModal();guardHint();return}
 if(!dialog.open){
  if(!playerOrigin&&playerRoute&&restoreRoute())return;
  dialog.removeAttribute('data-resumed');
  dialog.removeAttribute('aria-label');
  if($('#scanLine'))cancelScan();
  if(tab===3&&$('#qRows')){syncJobs();paintManager()}
  dialog.replaceChildren();shelfSource=[];shelf=[];shelfScores={};artistRows=[];
  returnToPlayer();
 }
 applyArt();previewSeek=null;lockPage();syncClocks()});
let screenState;
function syncScreen(){
 const enabled=!!((opt.keepScreen&&now.playing)||(guardMode&&nova.keep));
 if(enabled!==screenState){
  screenState=enabled;
  Nava.screenDuringPlayback?.(enabled)
 }
}
function pollPlayer(){
 if(document.hidden||opening||!Nava.now)return;
 const json=Nava.now();
 if(json===lastPlayer){
  if(seekPending)syncClocks();
  return
 }
 lastPlayer=json;
 const s=JSON.parse(json);
 if(s.building)return;
 Knowledge5.played(s);
 if($('#mixNote'))$('#mixNote').textContent=s.speedOk===false?L('این سرعت یا زیر و بمی پشتیبانی نمی‌شه.','Speed or pitch unsupported.'):s.sound?.on&&!s.eqOk?L('اکولایزر در دسترس نیست.','Equalizer unavailable.'):'';
 if($('#studio')&&!s.title)dialog.close();
 if(($('#repeat15')||$('#playerList16'))&&(!s.title||s.error||now.key!==s.key))closeAccess();
 if((activeDetail?.playing||replayTarget)&&(!s.title||s.error||now.key!==s.key||replayTarget&&s.index!==replayTarget.index))hidePane();
 const refreshInfo=activeDetail?.followPlayback&&activeDetail.key===s.key&&
   (now.cover!==s.cover||now.duration!==s.duration||JSON.stringify(now.tags)!==JSON.stringify(s.tags));
 if(s.error||!s.title){
  if($('#lyLines'))closeAccess();
  if(guardMode){
   now={};cancelLyricJob();resetLyricNotice();syncScreen();syncClocks();
   const source=$('#source');
   source.removeAttribute('aria-label');source.removeAttribute('role');source.removeAttribute('title');
   source.textContent=L('پخش متوقف شد','Playback stopped');
   $('.playOrder').textContent='';guardHint();return
  }
  if($('#player')||$('#carPlayer'))dialog.close();
  if(s.error&&now.title)toast(L('پخش نشد. لینک یا فایل رو بررسی کن.','Could not play this track. Check the file or link.'));
  mount({});return
 }
 if(JSON.stringify(now.tags)!==JSON.stringify(s.tags)||['index','count','artist','album','route','device','cover','key','title','playing','ready','repeatMode','repeat','shuffle','local','single'].some(k=>now[k]!==s[k])||Math.ceil((now.sleep||0)/60000)!==Math.ceil((s.sleep||0)/60000))mount(s);
 else {const changed=now.duration!==s.duration;now=s;if(changed)queueLyricLookup();paint(false)}
 if($('#loopReadout'))loopReadout();
 if(refreshInfo)updateTrackFacts()
}


// Keep machine values, links and file paths intact. Localize the displayed text only.
function digits(text,english=en){
 return text.replace(/[0-9۰-۹٠-٩]/g,d=>String.fromCharCode((english?48:1776)+(d.charCodeAt(0)&15)))
}
function translateNumbers(root){
 if(root.nodeType===3){
  if(root.parentElement?.closest('[data-url]'))return;
  const value=digits(root.data);
  if(value!==root.data)root.data=value;
  return
 }
 if(root.nodeType!==1||root.matches('script,style,textarea,[data-url]'))return;
 for(const attr of ['aria-label','placeholder','title']){
  if(root.hasAttribute(attr))root.setAttribute(attr,digits(root.getAttribute(attr)))
 }
 if(root.matches('#count,#sleepMinutes'))root.value=digits(root.value);
 for(const child of root.childNodes)translateNumbers(child)
}
new MutationObserver(records=>{
 for(const change of records){
  if(change.type==='characterData')translateNumbers(change.target);
  else for(const node of change.addedNodes)if(node.isConnected)translateNumbers(node)
 }
}).observe(document.body,{subtree:true,childList:true,characterData:true});
document.addEventListener('input',e=>{
 const field=e.target;
 if(!field.matches('#count,#sleepMinutes')||e.isComposing)return;
 const pos=field.selectionStart;
 field.value=digits(field.value);
 field.setSelectionRange(pos,pos)
});
function openedAudio(json){if(guardMode)return;
 if(!json){toast(L('این فایل صوتی قابل باز کردن نیست.','Cannot open this audio file.'));return}
 launchList([JSON.parse(json)],0,true)
}
const dockPanel=$('#dock');
let foldId,holding=false,drag=null,suppressTap=false;
const positions=get('dockPositions',{});
let glide;
function magnet(mode){
 const pos=positions[mode];
 if(!pos)return;
 if(mode==='bubble'){
  pos.x=pos.x<.5?0:1;
  pos.y=Math.max(0,Math.min(1,pos.y))
 }else{
  pos.x=.5;
  pos.y=pos.y<.5?0:1
 }
}
magnet('bar');magnet('bubble');
const folded=()=>document.body.classList.contains('folded');
function bounds(){
 const w=dockPanel.offsetWidth,h=dockPanel.offsetHeight;
 const top=innerHeight>480?80:8;
 return {w,h,top,x:Math.max(0,innerWidth-w-16),y:Math.max(0,$('nav').getBoundingClientRect().top-h-top-8)}
}
function placeDock(){
 if(dockPanel.hidden)return;
 const pos=positions[folded()?'bubble':'bar'];
 dockPanel.classList.toggle('placed',!!pos);
 if(!pos)return;
 const area=bounds();
 dockPanel.style.setProperty('--dockX',Math.round(8+pos.x*area.x)+'px');
 dockPanel.style.setProperty('--dockY',Math.round(area.top+pos.y*area.y)+'px')
}
function expandDock(){
 clearTimeout(foldId);
 switchDock(false);
 if(now.playing&&!holding&&!dialog.open&&!document.hidden)foldId=setTimeout(()=>{
  if(now.playing&&!holding&&!dialog.open&&!dockPanel.querySelector(':focus-visible')){
   switchDock(true)
  }
 },5000)
}
dockPanel.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0)return;
 glide?.cancel();holding=true;clearTimeout(foldId);suppressTap=false;
 const grip=e.target.closest('.bubble,[data-a=fullPlayer]');
 if(!grip)return;
 const rect=dockPanel.getBoundingClientRect();
 glide?.cancel();
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:rect.left,top:rect.top,area:bounds(),mode:folded()?'bubble':'bar',moved:false};
 grip.setPointerCapture(e.pointerId)
});
function moveDock(e){
 const d=drag;
 if(!d||d.id!==e.pointerId)return;
 const dx=e.clientX-d.x,dy=e.clientY-d.y;
 if(!d.moved&&Math.hypot(dx,dy)<7)return;
 d.moved=true;
 const fraction=(px,span)=>span?Math.max(0,Math.min(1,(px-8)/span)):0;
 positions[d.mode]={x:fraction(d.left+dx,d.area.x),y:fraction(d.top+dy-d.area.top+8,d.area.y)};
 dockPanel.classList.add('moving');
 placeDock()
}
dockPanel.addEventListener('pointermove',moveDock);
function finishDock(e){
 if(!holding||!e.isPrimary||(drag&&drag.id!==e.pointerId))return;
 if(e.type==='pointerup')moveDock(e);
 const moved=drag?.moved,mode=drag?.mode;
 const tapped=drag&&!moved&&e.type==='pointerup'&&e.pointerType!=='mouse'?drag.mode:null;
 drag=null;holding=false;
 dockPanel.classList.remove('moving');
 if(moved){
  const from=dockPanel.getBoundingClientRect();
  magnet(mode);placeDock();
  glide?.cancel();
 const to=dockPanel.getBoundingClientRect();
  if(!nova.calm&&!reduced.matches){
   const dx=from.left-to.left,dy=from.top-to.top;
   const distance=Math.hypot(dx,dy);
   if(distance>1)glide=dockPanel.animate([
    {transform:'translate('+dx+'px,'+dy+'px)'},
    {transform:'translate(0,0)'}
   ],{duration:Math.min(310,165+distance*.5),easing:'cubic-bezier(.22,.85,.25,1)'})
  }
  save('dockPositions',positions);
  suppressTap=true
 }
 if(tapped){
  suppressTap=true;
  if(tapped==='bubble')expandDock();else showPlayer()
 }else if(!folded())expandDock()
}
for(const type of ['pointerup','pointercancel'])document.addEventListener(type,finishDock);
dockPanel.addEventListener('lostpointercapture',e=>{if(drag)finishDock(e)});
document.addEventListener('pointerdown',()=>{suppressTap=false},true);
document.addEventListener('click',e=>{
 if(suppressTap&&e.detail){e.stopImmediatePropagation();e.preventDefault();suppressTap=false}
},true);
dockPanel.addEventListener('focusout',()=>{if(!folded()&&!holding)expandDock()});
window.addEventListener('resize',placeDock);
function restoreTimeline(){
 if(!document.hidden&&dialog.open&&$('.playerBody #seek')){
  syncClocks();refreshCover630()
 }
}
window.addEventListener('resize',restoreTimeline);
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){clearTimeout(clockTask);return}
 pollPlayer();syncClocks();refreshCover630();presentLyricNotice()
});
const placeObserver=new ResizeObserver(placeDock);
placeObserver.observe(dockPanel);
placeObserver.observe($('nav'));
accessDialog.addEventListener('close',presentLyricNotice);
dialog.addEventListener('close',expandDock);
document.addEventListener('visibilitychange',expandDock);
let reactAudio=get('reactAudio',permission('mic')==='on'),capturing=false;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
reduced.addEventListener?.('change',()=>{if(liveRadar.sheet.open)updateLive()});
function animateWave(){
 if(dialog.hasAttribute("data-pulling"))return;
 const preview=!!$('#fxPreview .artBox');
 const active=now.playing&&reactAudio&&!nova.calm&&!document.hidden&&!reduced.matches&&
  (preview||dialog.open&&dialog.classList.contains('screen')&&!opt.hideCover&&!pane.open);
 if(!active){
  if(capturing){Nava.stopMeter?.();capturing=false}
  if(liveAudio)clearPulse();
  return
 }
 let frame=null;
 const time=performance.now(),gain=.4+fxPrefs.sensitivity*.014;
 if(reactAudio){
  capturing=true;
  if(Nava.audioFrame)frame=pulseMeter.read(Nava.audioFrame(),time,gain);
  else if(Nava.level){
   const value=Nava.level();if(value>=0)frame=pulseMeter.update(value/100,value/100,time,gain)
  }
 }
 if(liveAudio!==!!frame){liveAudio=!!frame;syncState()}

 if(preview){if(frame)paintBeat(frame);return}
 if(dialog.open&&!pane.open)paintBeat(frame||{power:0,kick:0,beat:false,bands:quietBands});
}
const quietBands=new Float32Array(24);
function waveLoop(){
 setTimeout(waveLoop,document.hidden||!now.playing||!reactAudio||nova.calm||reduced.matches||(!dialog.open&&!$('#fxPreview'))?220:(motionEco||fxPrefs.eco)?80:30);
 animateWave()
}
waveLoop();

// Common sheet for option lists, contextual help and bulk edits.
const pane=document.createElement('dialog');
pane.id='choicePane';pane.setAttribute('aria-labelledby','choiceHeading');
document.body.append(pane);
let paneOwner=null,paneMotion=null,activeDetail=null,replayTarget=null;
function hidePane(){
 const refilter=activeDetail?.refilter;
 paneMotion?.reset();paneMotion=null;activeDetail=null;replayTarget=null;pane.menuTrack=null;
 delete pane.dataset.key;
 pane.close();pane.replaceChildren();pane.className='';lockPage();refreshCover630();
 if(paneOwner?.isConnected)paneOwner.focus({preventScroll:true});
 paneOwner=null;
 if(refilter)queueMicrotask(()=>{if($('#phoneRows')&&phoneMode==='liked')filterPhone()})
}
function dismissPane(){if(paneMotion)paneMotion.dismiss();else hidePane()}
pane.oncancel=e=>{e.preventDefault();dismissPane()};
pane.onclick=e=>{if(e.target.closest('[data-dismiss]'))dismissPane()};
document.addEventListener('visibilitychange',()=>paneMotion?.visibility());
function openPane(heading,symbol,content,owner,kind=''){
 const studio=pane.classList.contains('themeStudio'),replacing=pane.open;
 if(replacing){
  paneMotion?.reset();paneMotion=null;activeDetail=null;replayTarget=null;
  delete pane.dataset.key;pane.className=''
 }else paneOwner=owner;
 const title='<span>'+icon(symbol)+'</span><h2 id="choiceHeading" tabindex="-1" autofocus>'+esc(heading)+'</h2>';
 if(studio){
  pane.innerHTML='<header class="sheetHead">'+title+'<button type="button" class="mini" data-dismiss aria-label="'+L('بستن','Close')+'">'+icon('close')+'</button></header>'+content
 }else{
  pane.className='bottomSheet '+kind;
  pane.innerHTML='<div class="sheetScrim" aria-hidden="true"></div><section class="sheetPanel">'+
   '<header class="sheetHead"><i class="sheetGrip" aria-hidden="true"></i>'+title+
   '<button type="button" class="srOnly" data-dismiss>'+L('بستن','Close')+'</button></header>'+
   '<div class="sheetBody">'+content+'</div></section>';
  paneMotion=sheetMotion(pane,pane.querySelector('.sheetPanel'),pane.querySelector('.sheetHead'),pane.querySelector('.sheetScrim'),hidePane)
 }
 if(!replacing)pane.showModal();
 lockPage();$('#choiceHeading').focus({preventScroll:true});
 if(replacing)revealPanel(pane.querySelector('.sheetBody'));else paneMotion?.open()
}
const optionNames=()=>({
 lang:L('زبان برنامه','App language'),theme:L('ظاهر برنامه','Theme'),exitMode:L('هنگام خروج','When leaving'),
 voiceLang:L('زبان فرمان صوتی','Voice language'),quality:L('کیفیت ترجیحی','Preferred quality'),
 parallel:L('دانلود هم‌زمان','Parallel downloads'),depth:L('حداکثر تعداد صفحات','Pages per scan'),group:L('پوشه‌بندی','Group by'),
 minLong2:L('حداقل مدت فایل','Minimum length'),autoLong2:L('رفتار ادامه پخش','Resume mode'),
 groupLocal:L('دسته‌بندی','Group by'),orderLocal:L('مرتب‌سازی','Sort by'),colLocal:L('تعداد ستون','Columns'),
 minLocal:L('حداقل زمان','Min duration'),sizeLocal:L('حداقل حجم','Min size'),
 phoneSort:L('ترتیب آهنگ‌ها','Track order'),phoneFolder:L('پوشهٔ موسیقی','Music folder'),shelfOrder:L('ترتیب پخش‌کننده','Player order'),
 queueMode:L('دانلود هم‌زمان','Parallel downloads'),qSort:L('ترتیب دانلودها','Download order'),album:L('انتخاب آلبوم','Choose album')
});
function optionsFor(s){
 if(s.disabled||pane.open)return;
 const name=optionNames()[s.id]||s.getAttribute('aria-label')||L('انتخاب','Select');
 const resumeLabels={ask:L('هر بار قبل از ادامه بپرس','Ask before resuming'),auto:L('خودکار از جای قبلی ادامه بده','Resume automatically')};
 const rows=Array.from(s.options,(o,i)=>({i,label:s.id==='autoLong2'?resumeLabels[o.value]:o.textContent,disabled:o.disabled}));
 const symbol={lang:'globe',voiceLang:'mic',theme:'palette',exitMode:'arrow',quality:'quality',parallel:'down',depth:'stack',group:'folder',phoneFolder:'folder',album:'note'}[s.id]||'list';
 openPane(name,symbol,(rows.length>9?'<input type="search" class="choiceSearch" placeholder="'+L('جست‌وجو در گزینه‌ها','Find an option')+'">':'')+'<div role="listbox" class="optionRows" aria-label="'+esc(name)+'"></div>',s);
 const list=pane.querySelector('.optionRows');
 const render=(q='')=>{
  const items=rows.filter(o=>norm(o.label).includes(norm(q)));
  windowRows(list,items,56,o=>'<button type="button" role="option" aria-selected="'+(s.selectedIndex===o.i)+'" data-option="'+o.i+'" '+(o.disabled?'disabled':'')+'><span class="choiceLabel"><bdi>'+esc(o.label)+'</bdi></span><span class="choiceMark" aria-hidden="true">'+icon('check')+'</span></button>',Math.max(0,items.findIndex(o=>o.i===s.selectedIndex)));
  if(!items.length)list.textContent=L('گزینه‌ای پیدا نشد','No matching options')
 };
 render();
 const filter=pane.querySelector('input');if(filter)filter.oninput=()=>render(filter.value);
 list.onclick=e=>{
  const b=e.target.closest('[data-option]');if(!b||!s.isConnected)return;
  const i=+b.dataset.option;hidePane();
  if(s.selectedIndex===i)return;
  s.selectedIndex=i;s.classList.add('changed');
  for(const type of ['input','change'])s.dispatchEvent(new Event(type,{bubbles:true}))
 }
}
document.addEventListener('mousedown',e=>{if(e.target.closest('select'))e.preventDefault()},true);
document.addEventListener('click',e=>{
 if(swallow&&swallow.contains(e.target)){e.preventDefault();e.stopImmediatePropagation();swallow=null;return}
 const s=e.target.closest('select')||e.target.closest('label')?.querySelector('select');
 if(s){e.preventDefault();e.stopImmediatePropagation();optionsFor(s)}
},true);
document.addEventListener('keydown',e=>{
 if(e.target.matches('select')&&['Enter',' ','ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();optionsFor(e.target)}
},true);

function multiButton(kind){
 return btn('multi',icon('bins')+L('انتخاب و حذف','Select & remove'),'bulkKey',kind)
}
function bulkEdit(kind,initial){
 let rows=[],apply,heading;
 const items=(a,label)=>a.map((x,i)=>({id:i,label:label(x)}));
 const refreshShelf=()=>{readShelf();showShelf()};
 const add=kind==='shelfAdd'||kind==='picksAdd';
 if(add){
  heading=L('افزودن به پلی‌لیست','Add to playlist');
  const items=kind==='picksAdd'?(tab===0?songList(true).slice(0,4):(run||result)?.local13?.slice(0,6)||[]):shelf;
  rows=items.map(t=>({id:t.key,key:t.key,artId:t.id,label:t.title}))
 }else if(kind==='sites'){
  heading=L('منابع ذخیره‌شده','Saved sources');
  const snapshot=sources.slice(),sourceRows=document.querySelectorAll('#savedRows .savedSource');
  rows=items(snapshot,x=>decode(x.replace(/^https?:\/\//,''))).filter(x=>!sourceRows[x.id]?.hidden);
  apply=set=>{const urls=new Set([...set].map(i=>snapshot[i])),next=sources.filter(x=>!urls.has(x));if(save('sources',next)){sources=next;draw()}}
 }else if(kind==='recent'){
  heading=L('جست‌وجوهای اخیر','Recent searches');
  const snapshot=historyList.slice();rows=items(snapshot,x=>x);
  apply=set=>{const terms=new Set([...set].map(i=>snapshot[i])),next=historyList.filter(x=>!terms.has(x));if(save('history',next)){historyList=next;draw()}}
 }else if(kind==='playlist'){
  const pos=activeList,entry=lists[pos],songs=resolveKeys(entry.keys);
  heading=entry.name;rows=items(entry.keys,(x)=>x);rows.forEach(x=>{x.key=entry.keys[x.id];x.artId=songs[x.id]?.id;x.label=songs[x.id]?.title||x.label});
  apply=set=>{if(lists[pos]!==entry)return;const next=lists.slice();next[pos]={...entry,keys:entry.keys.filter((_,i)=>!set.has(i))};if(commitLists(next))openList(pos)}
 }else if(kind==='lists'){
  heading=L('پلی‌لیست‌های من','My playlists');const snapshot=lists.slice();
  rows=items(snapshot,x=>x.name);
  apply=set=>{const removed=new Set([...set].map(i=>snapshot[i]));if(commitLists(lists.filter(x=>!removed.has(x))))listMenu()}
 }else if(kind==='queue'){
  heading=L('صف پخش','Play queue');
  const snapshot=Nava.queueView(),queueTracks=JSON.parse(Nava.queueInfo?.()||'[]');
  rows=items(JSON.parse(snapshot),x=>x).filter(x=>x.id!==now.index);
  for(const row of rows){row.key=queueTracks[row.id]?.key;row.artId=queueTracks[row.id]?.id}
  apply=set=>{if(Nava.queueView()!==snapshot)return toast(L('صف تغییر کرده، دوباره انتخاب کن','Queue changed. Select again.'));
   Nava.music('dropQueue',JSON.stringify([...set]));showPlayer()}
 }else{
  const files=kind==='files',stats=kind==='stats';
  heading=files?L('حذف از فهرست گوشی','Remove local entries'):stats?L('پاک کردن آمار پخش','Clear play counts'):L('حذف از محبوب‌ها','Remove favorites');
  rows=shelf.filter(t=>!files||String(t.id).startsWith('file:')).map(t=>({id:files?t.id:t.key,key:t.key,artId:t.id,label:t.title}));
  apply=set=>{
   if(files||stats)Nava.removeEntries(kind,JSON.stringify([...set]));
   else{const next=[...fav].filter(k=>!set.has(k));if(save('fav',next)){fav=new Set(next);draw()}}
   refreshShelf()
  }
 }
 if(!rows.length)return toast(L('موردی برای انتخاب نیست','Nothing to select'));
 const chosen=new Set();
 const first=initial===undefined?-1:rows.findIndex(r=>r.id===initial);
 if(first>=0)chosen.add(initial);
 openPane(heading,add?'plus':'bins','<div class="bulkTop"><label><input type="checkbox" class="markBox" id="markAll">'+L('انتخاب همه','Select all')+'</label><small></small></div><div class="optionRows"></div><button class="removeNow wide" disabled>'+(add?icon('plus')+heading:icon('bins')+L('حذف انتخاب‌ها','Remove selected'))+'</button>',document.activeElement);
 const list=pane.querySelector('.optionRows'),all=pane.querySelector('#markAll'),remove=pane.querySelector('.removeNow');
 function paint(){
  all.checked=chosen.size===rows.length;all.indeterminate=chosen.size>0&&!all.checked;
  pane.querySelector('small').textContent=num(chosen.size)+L(' از ',' of ')+num(rows.length);
  remove.disabled=!chosen.size
 }
 windowRows(list,rows,56,(row,i)=>'<label class="bulkRow" data-song16="'+esc(row.key||'')+'"><input type="checkbox" class="markBox" data-index="'+i+'" '+(chosen.has(row.id)?'checked':'')+'>'+(row.key?recordCover({key:row.key,id:row.artId}):'')+'<span class="choiceLabel"><bdi>'+esc(row.label)+'</bdi>'+searchSite(row)+'</span></label>',Math.max(first,0));
 paint();
 list.onchange=e=>{const id=rows[+e.target.dataset.index].id;if(e.target.checked)chosen.add(id);else chosen.delete(id);paint()};
 all.onchange=()=>{chosen.clear();if(all.checked)rows.forEach(r=>chosen.add(r.id));for(const c of list.querySelectorAll('input'))c.checked=all.checked;paint()};
 remove.onclick=()=>{
  if(add){hidePane();listMenu([...chosen]);return}
  const question=num(chosen.size)+L(' مورد حذف بشه؟',' items to remove?');
  hidePane();explain('bins',question,'<bdi>'+esc(heading)+'</bdi><br>'+L('فقط موارد انتخاب‌شده از این فهرست حذف می‌شن. فایل‌های گوشی باقی می‌مونن.','Only selected entries are removed. Files stay on the device.'),L('حذف','Remove'),()=>apply(chosen))
 }
}
function hintFor(target){
 const control=target.querySelector('input,select')||target;
 const a=control.id||control.dataset.fxp||target.dataset.a||target.id;
 const guide={
 rateBazaar:['صفحهٔ ثبت نظر در کافه‌بازار باز می‌شه. تعداد ستاره‌ها و متن نظر رو خودت انتخاب می‌کنی.','Open Cafe Bazaar to choose your rating and write a review.'],
 single:['با روشن کردن این گزینه، وقتی آهنگ فعلی تموم بشه، آهنگ بعدی پخش نمی‌شه. برای ادامهٔ پخش صف، دوباره روی همین گزینه بزن.','Stop at the end of the current track. Tap again to resume automatic playback.'],
 topShelf:['آهنگ‌هایی که بیشتر گوش دادی، بالای فهرست قرار می‌گیرن.','See your most frequently played tracks first.'],
 voice:['روی میکروفون بزن و بگو «آهنگ بعدی» یا «مکث».','Say a command such as “Next track” when the prompt opens.'],
 guide:['نمونه‌های فرمان صوتی رو ببین و با زبان انتخابی امتحان کن.','See example commands and try one in your chosen language.'],
 files:['برای اضافه کردن آهنگ، یک یا چند فایل صوتی رو از حافظه انتخاب کن.','Choose one or more audio files from your device.'],
 lists:['پلی‌لیست بساز یا آهنگ‌های یک فهرست رو پخش و مرتب کن.','Create a playlist or browse tracks in a saved list.'],
 artists:['نام خواننده رو جست‌وجو کن تا فهرست به آهنگ‌های همون خواننده محدود بشه.','Find an artist to show only their tracks.'],
 albums:['برای محدود کردن نتایج، نام یک آلبوم رو انتخاب کن.','Choose an album to narrow the results.'],
 loopMark:['ابتدای بخش دلخواه رو مشخص کن و بار دوم پایانش رو بزن تا همون بخش تکرار بشه.','Mark the start, then the end to repeat that section.'],
 bluetooth:['خروجی صدا رو بررسی کن و برای اتصال به ضبط ماشین وارد تنظیمات بلوتوث شو.','Check the output and connect to your car through Bluetooth settings.'],
 timer:['مدت زمان پخش رو انتخاب کن تا بعد از اون موسیقی خودکار متوقف بشه.','Choose how long to play before the music stops automatically.'],
 batch:['آهنگ‌های انتخابی یا کل نتایج رو قبل از افزودن به صف دانلود مرور کن.','Review your selection or all results before queuing downloads.'],
 pick:['تعداد آهنگ‌هایی رو که از ابتدای فهرست می‌خوای انتخاب کنی بنویس.','Enter how many tracks to select from the top of the list.'],
 addGroup:['آهنگ‌ها رو با هم به یک پلی‌لیست جدید یا قبلی اضافه کن.','Add the tracks to a new or existing playlist.'],
 phoneAll:['همهٔ آهنگ‌های فیلترشده رو انتخاب کن یا تیکشون رو بردار.','Select or deselect tracks matching your current filters.'],
 phoneRefresh:['اگه فایل تازه‌ای اضافه کردی، فهرست موسیقی گوشی رو دوباره بخون.','Scan your device again to show newly added music.'],
 pinWidget:['برای دیدن پیش‌نمایش و افزودن ویجت به صفحهٔ اصلی گوشی، روی آن بزن.','Tap to preview this widget and add it to your home screen.'],
 playShelf:['پخش رو از اولین آهنگ فهرست فیلترشده با ترتیب فعلی شروع کن.','Start with the first track in the current filtered order.'],
 shelf:['بین آهنگ‌های آنلاین و آفلاین جست‌وجو کن و ترتیب پخش رو تغییر بده.','Find online and offline tracks and change their playback order.'],
 favorites:['فقط آهنگ‌هایی رو ببین که با قلب علامت زدی.','Show tracks you marked with a heart.'],
 profile:['زبان، ظاهر، رفتار پخش و تنظیمات دانلود رو تغییر بده.','Change language, appearance, playback and download preferences.'],

 lang:['فارسی یا انگلیسی رو انتخاب کن و روی «ذخیره تنظیمات» بزن. جهت نوشته‌ها و شکل اعداد هم با زبان برنامه تغییر می‌کنن.','Choose the interface language, reading direction and digits, then save.'],
 theme:['حالت روشن یا تاریک رو انتخاب کن. «مثل گوشی» با تنظیمات دستگاه تغییر می‌کنه.','Choose light or dark. System follows the theme of your device.'],
 exitMode:['وقتی در صفحهٔ اصلی دکمهٔ برگشت رو می‌زنی، نواچین می‌تونه باز بمونه و آهنگ رو پخش کنه یا کامل بسته بشه. اگه می‌خوای هر بار خودت تصمیم بگیری، «هر بار بپرس» رو انتخاب کن.','Choose whether Back on Home asks first, keeps playing in the background or exits.'],
 voiceLang:['زبانی رو انتخاب کن که باهاش فرمان می‌دی. زبان منوها جداست.','Pick the language you speak to the player. Menu language is independent.'],
 keepScreen:['تا وقتی آهنگ پخش می‌شه و نواچین روی صفحه بازه، صفحه خاموش نمی‌شه. این گزینه مصرف باتری رو بیشتر می‌کنه.','Keep the display awake during playback while the app is visible. This consumes more battery.'],
 reactAudio:['اجازهٔ میکروفون رو بده تا موج و کاور با صدای خود پخش‌کننده هماهنگ بشن. صدای محیط ذخیره نمی‌شه.','Allow audio permission to sync the cover and waveform to this player. Ambient sound is not saved.'],
 widgetConsent:['ویجت صوتی اول کتابخانه‌ات رو می‌گرده. اگه آهنگ رو پیدا نکرد و این گزینه روشن بود، اسم آهنگ رو در اینترنت هم جست‌وجو می‌کنه.','The widget checks your phone first. If no match is found, allow it to send the query online.'],
 quality:['کیفیت بالاتر معمولاً حجم بیشتری داره. کیفیت نهایی به فایل‌های موجود در سایت بستگی داره.','Higher bitrates generally use more data. Available files depend on the source.'],
 parallel:['حالت هوشمند با توجه به سرعت و خطاها بین یک تا پنج فایل رو هم‌زمان دریافت می‌کنه. با انتخاب عدد، سقف ثابت می‌شه.','Smart adjusts between one and five tracks based on speed and errors. Choose a number for a fixed limit.'],
 depth:['مشخص کن نواچین برای پیدا کردن آهنگ‌ها حداکثر چند صفحه از سایت رو باز کنه. هرچه این عدد بالاتر باشه، جست‌وجو بیشتر طول می‌کشه و اینترنت بیشتری مصرف می‌شه.','Limit how many pages to check for a link. Larger limits take longer and use more data.'],
 group:['مشخص کن دانلودهای بعدی با چه روشی توی پوشه‌ها قرار بگیرن. فایل‌های قبلی جابه‌جا نمی‌شن.','Choose how future downloads are grouped into folders. Existing files stay put.'],
 wifi:['با روشن کردن این گزینه، دانلودها فقط با وای‌فای انجام می‌شن. جست‌وجو و بررسی لینک همچنان ممکنه از اینترنت موبایل استفاده کنن.','Wait for Wi-Fi to download files. Search and link checks can still use mobile data.'],
 numbered:['به ابتدای نام فایل‌های جدید شماره اضافه می‌شه تا مرتب کردن آهنگ‌ها روی فلش راحت‌تر باشه.','Add numbers to new filenames for easier sorting on a USB drive.'],
 suggestLinks:['وقتی وارد منابع می‌شی، برنامه می‌تونه لینک کپی‌شده رو برای جای‌گذاری پیشنهاد بده.','Suggest a copied link when you open Sources. You decide whether to paste it.'],
 shelfOrder:['فهرست و ترتیب پخش رو بر اساس نام، خواننده، آلبوم یا تعداد پخش مرتب کن.','Sort the displayed list and playback order by title, artist, album or play count.'],
 qSort:['نمایش دانلودها رو مرتب کن. ترتیب واقعی دریافت فایل‌ها با این گزینه عوض نمی‌شه.','Sort the download view without changing which file downloads next.'],
 phoneFolder:['یک پوشه انتخاب کن تا فقط آهنگ‌های همون مسیر نمایش داده بشن.','Choose a folder to show tracks from that location.'],
 phoneSort:['آهنگ‌های گوشی رو برای انتخاب یا پخش مرتب کن. فایل اصلی تغییر نمی‌کنه.','Sort phone tracks before choosing or playing them. Files stay unchanged.'],
 album:['فقط آهنگ‌های این آلبوم رو ببین. برای برداشتن فیلتر، همهٔ آلبوم‌ها رو انتخاب کن.','Show one album. Choose All albums to clear the filter.'],
 scan:['لینک صفحهٔ آهنگ یا آلبوم رو وارد کن. بعد از بررسی، قطعه‌های قابل پخش رو انتخاب کن.','Paste a song or album page and scan it to choose accessible tracks.'],
 drive:['کنترل‌های بزرگ و فرمان صوتی رو باز می‌کنه. قبل از حرکت تنظیمش کن.','Open large controls and voice commands. Set them up before driving.'],
 voiceSearch:['اسم آهنگ، خواننده یا آلبوم رو بگو. مثلاً «نقاب از سیاوش قمیشی».','Say the song, artist or album, for example “Neghab by Siavash Ghomayshi”.'],
 multi:['موارد دلخواه رو تیک بزن، تعداد رو بررسی کن و حذف رو تأیید کن. فایل اصلی پاک نمی‌شه.','Check individual rows or select all. Review the count and confirm. Audio files remain.'],
 toggle:['چند آهنگ رو انتخاب کن. بعد می‌تونی همه رو با هم پخش کنی، دانلود کنی یا به پلی‌لیست اضافه کنی.','Check several tracks, then play, download or add the selection to a playlist.'],
 qItem:['چند مورد رو انتخاب کن و از پایین صفحه توقف، ادامه یا حذف رو بزن.','Select items, then use the bottom actions to pause, resume or remove them.'],
 manageDownloads:['برای جزئیات سرعت روی موج بزن. برای انتخاب چند مورد، یک آهنگ رو نگه دار.','Tap the wave for speed details. Hold a track to select several.'],
 studio:['برای تقویت صدای بم، نوارهای سمت چپ اکولایزر رو کمی بالا ببر. نوارهای سمت راست صدای زیر رو تغییر می‌دن.','Adjust the frequency bands from bass on the left to treble on the right.'],
 mixShelf:['آهنگ‌های فهرست فعلی رو یک بار به ترتیب تصادفی می‌چینه و پخش می‌کنه.','Shuffle the current results into a new playback order.'],
 listShelf:['تمام آهنگ‌های همین فهرست رو به پلی‌لیست جدید یا قبلی اضافه کن.','Add the filtered tracks to a new or existing playlist.'],
 phoneMusic:['آهنگ‌ها رو از حافظهٔ گوشی پیدا کن. می‌تونی چند فایل رو انتخاب و به پلی‌لیست اضافه کنی.','Browse your device, select tracks and add them to a playlist.'],
 go:['این بخش رو باز کن تا به ابزارها و فهرست‌های اون دسترسی داشته باشی.','Open this section to see its tools and lists.'],
 exportPrefs:['نسخه‌ای از تنظیمات و نشانی منابع رو در فایل ذخیره کن. آهنگ‌ها داخلش نیستن.','Save settings and source addresses to a backup. Songs are excluded.'],
 restorePrefs:['فایل پشتیبان نواچین رو انتخاب کن تا تنظیمات و منابع بازیابی بشن.','Pick a NavaChin backup to restore preferences and sources.'],
 syncCover:['برای هماهنگ شدن جلوهٔ کاور با ضرب‌آهنگ، دسترسی میکروفون رو فعال کن. نواچین صدای خود آهنگ رو تحلیل می‌کنه.','Allow audio access to make this effect follow playback.'],
 response:['برای حرکت واضح‌تر کاور در بخش‌های آروم آهنگ، این مقدار رو بیشتر کن. صفر یعنی واکنش قبلی.','Boost soft sounds for the cover only. Zero restores the original response.'],
 sensitivity:['حساسیت بیشتر باعث می‌شه صدای آروم هم حرکت واضح‌تری ایجاد کنه.','Raise sensitivity to make quiet passages more visible.'],
 eco:['برای مصرف کمتر باتری، حرکت جلوه‌ها کمی کندتر و کم‌جزئیات‌تر می‌شه.','Render fewer frames to reduce battery use.'],
 glow:['شدت نوری که اطراف کاور دیده می‌شه رو تنظیم کن.','Set the light intensity around the artwork.'],
 motion:['مقدار بزرگ و کوچک شدن کاور همراه صدا رو تنظیم کن.','Set how much the artwork pulses with sound.'],
 };
 const name=optionNames()[a]||target.getAttribute('aria-label')||target.querySelector('.prefName,b')?.firstChild?.textContent||target.textContent.trim();
 let info=guide[a];
 if(a==='permission')info={
  mic:['برای جست‌وجو و فرمان صوتی و هماهنگی موج با موسیقی.','For voice search, commands and audio effects.'],
  audio:['با این مجوز می‌تونی آهنگ‌های گوشی رو یک‌جا ببینی و هر کدوم رو که خواستی به پلی‌لیست اضافه کنی.','Show music on this device and choose which tracks to add to your playlists.'],
  alerts:['اگه اعلان‌ها رو فعال کنی، می‌تونی بدون باز کردن برنامه پیشرفت دانلود رو ببینی.','Allow notifications to follow downloads without opening the app.']
 }[target.dataset.v];
 if(a==='go')info=[
 ['از اینجا می‌تونی پخش رو ادامه بدی یا به فهرست‌های موسیقی‌ات سر بزنی.','Continue listening or browse your collections.'],
 guide.voiceSearch,guide.scan,guide.manageDownloads,guide.shelf][target.dataset.v]||info;
 if(a==='music')info={repeat:['هر بار که بزنی، حالت پخش عوض می‌شه. به ترتیب همهٔ آهنگ‌ها تکرار می‌شن، همین آهنگ تکرار می‌شه، پخش بعد از این آهنگ متوقف می‌شه و بعد تکرار خاموش می‌شه.','Tap to cycle through repeat all, repeat one, stop after this track and repeat off.'],shuffle:['ترتیب پخش آهنگ‌های صف رو تصادفی کن.','Play upcoming tracks in random order.']}[target.dataset.v];
 if(target.classList.contains('trashKey'))info=['این مورد رو از فهرست حذف می‌کنه. فایل اصلی روی گوشی می‌مونه.','Removes this entry from the list. The original file stays on your device.'];
 const sub=target.querySelector('small')?.textContent;
 if(!info&&sub&&target.matches('.pref'))info=[sub,sub];
 if(!name||!info)return;
 return [name,L(...info)]
}
let hold=null,swallow=null;
function stopHint(){if(hold)clearTimeout(hold.timer);hold=null}
function explainControl(b,info){
 openPane(info[0],'info','<p class="hintCopy">'+esc(info[1])+'</p><button class="primary wide" data-dismiss>'+L('متوجه شدم','Got it')+'</button>',b)
}
document.addEventListener('pointerdown',e=>{
 stopHint();swallow=null;
 if(!e.isPrimary||e.button!==0||pane.open||e.target.closest(songTarget16)||e.target.closest('.playerTools,.artBox,.recentItem,#dock,.deck13'))return;
 const b=e.target.closest('.pref,.fxFlag,.fxRange,select,button,[data-a]');
 if(!b||b.disabled)return;
 const info=hintFor(b);if(!info)return;
 hold={x:e.clientX,y:e.clientY,timer:setTimeout(()=>{
  stopHint();if(!b.isConnected||document.hidden)return;
  swallow=b;explainControl(b,info)
 },1050)}
},true);
document.addEventListener('pointermove',e=>{if(hold&&Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>10)stopHint()},true);
for(const event of ['pointerup','pointercancel','scroll','visibilitychange'])document.addEventListener(event,stopHint,true);
window.addEventListener('blur',stopHint);

// Song rows can be recycled by windowRows or inserted by a live search.
const rows16='[data-song16],button.pick9';
const songTarget16='.song .rowDetails,.song .markTrack,.song>.listCover,.localPlay,.tileMain,.song .track,button.pick9,.jumpKey,.transfer [data-a=play].fill,.qItem .qPick';
function markRow16(row){
 if(!row.classList.contains('musicRow17'))row.classList.add('musicRow17');
 const key=row.dataset.song16||row.dataset.v;
 const active=!!now.title&&(row.hasAttribute('data-index16')?+row.dataset.index16===now.index:!!key&&key===now.key);
 row.classList.toggle('current16',active);
 row.classList.toggle('paused16',active&&!now.playing);
 if(active!==row.hasAttribute('aria-current')){if(active)row.setAttribute('aria-current','true');else row.removeAttribute('aria-current')}
}
function refreshRows16(root=document){root.querySelectorAll(rows16).forEach(markRow16)}
new MutationObserver(records=>{
 for(const record of records)for(const node of record.addedNodes){
  if(node.nodeType!==1||!node.isConnected)continue;
  if(node.matches(rows16))markRow16(node);
  else if(node.childElementCount)refreshRows16(node)
 }
}).observe(document.body,{childList:true,subtree:true});

function songMenu16(target){
 if(target.matches('.qPick')){Nava.selectionTick?.();selectDownloads(target.dataset.v);return}
 if(target.matches('.localPlay')){Nava.selectionTick?.();return changeSelection(+target.dataset.v)}
 if(target.matches('.tileMain'))return folderMenu(+target.dataset.v);
 const row=target.closest(rows16),key=row?.dataset.song16||row?.dataset.v;
 if(row?.closest('#results .songs')){Nava.selectionTick?.();toggleResult(key);return}
 const kind=row?.matches('.pick9')?'picksAdd':row?.closest('.playlistPanel')?'playlist':row?.matches('.playEntry')?'queue':
  row?.closest('#shelfRows')?(shelfMode==='fav'?'favorites':shelfMode==='hits'?'stats':'shelfAdd'):'';
 if(kind&&!(kind==='queue'&&+row.dataset.index16===now.index)){
  Nava.selectionTick?.();
  const index=kind==='queue'?+row.dataset.index16:kind==='playlist'?+row.querySelector('.track').dataset.v:key;
  return bulkEdit(kind,index)
 }
 const t=tracks.get(key);
 if(t)return details(t);
 const local=resolveKeys([key])[0];
 const queue=row?.hasAttribute('data-index16');
 if(!local&&!queue)return;
 const play=btn(queue?'jump':'pick9',icon('play')+L('پخش آهنگ','Play track'),'wide',queue?row.dataset.index16:key);
 pop(esc(clean15(local?.title||target.querySelector('.qTitle').textContent)),play+
 (local?btn('addSong',icon('plus')+L('افزودن به پلی‌لیست','Add to playlist'),'wide',key):'')+
 (local&&now.title?btn('appendLocal16',icon('list')+L('افزودن به صف پخش','Add to queue'),'wide',key):''))
}
let press16=null,blocked16=null;
function cancel16(){clearTimeout(press16?.timer);press16=null}
document.addEventListener('pointerdown',e=>{
 cancel16();blocked16=null;
 const target=e.target.closest(songTarget16);
 if(!target||!e.isPrimary||e.button!==0||pane.open)return;
 const resultKey=target.closest('#results .songs .song')?.dataset.song16,x=e.clientX,y=e.clientY;
 press16={x,y,timer:setTimeout(()=>{
  cancel16();
  if(document.hidden)return;
  if(!target.isConnected){
   // A live search can repaint the same song while the pointer is down.
   if(!resultKey)return;
   const current=document.elementFromPoint(x,y)?.closest('#results .songs .song');
   if(current?.dataset.song16!==resultKey)return;
   blocked16=current;songMenu16(current.querySelector('.track'));return
  }
  blocked16=target;songMenu16(target)
 },1000)}
},true);
document.addEventListener('pointermove',e=>{
 if(press16&&Math.hypot(e.clientX-press16.x,e.clientY-press16.y)>10)cancel16()
},true);
for(const event of ['pointerup','pointercancel','scroll','visibilitychange'])document.addEventListener(event,cancel16,true);
window.addEventListener('blur',cancel16);
document.addEventListener('contextmenu',e=>{if(e.target.closest(songTarget16))e.preventDefault()},true);
document.addEventListener('click',e=>{
 if(blocked16?.contains(e.target)){e.preventDefault();e.stopImmediatePropagation()}
 blocked16=null
},true);
document.addEventListener('keydown',e=>{
 const target=e.target.closest(songTarget16);
 if(!target)return;
 if(e.key==='ContextMenu'||(e.key==='F10'&&e.shiftKey)){e.preventDefault();songMenu16(target)}
 else if(target.matches('[role=button]')&&['Enter',' '].includes(e.key)){e.preventDefault();target.click()}
});

Knowledge5.boot();syncLong2();Nava.downloadMode?.(opt.parallel);draw();publishWidgets();receive();setInterval(refresh,850);
// Signal only after layout has requested the local font and the home DOM exists.
requestAnimationFrame(()=>{
 document.fonts.ready.then(()=>{
  document.body.classList.add('rendered21');
  requestAnimationFrame(()=>Nava.homeReady?.())
 })
});
setInterval(pollPlayer,500);
document.addEventListener('visibilitychange',refresh);
window.addEventListener('pagehide',persist);

new ResizeObserver(()=>document.documentElement.style.setProperty('--navHeight',$('nav').offsetHeight+'px')).observe($('nav'));

function detailsPanel(title,body){
 accessDialog.innerHTML=`<h2 id="accessHeading">${title}</h2>${body}${btn('later',L('برگشت','Back'),'wide')}`;
 if(!accessDialog.open)accessDialog.showModal();accessDialog.scrollTop=0;lockPage()
}
function voicePanel(){
 const fa=voiceLang==='fa-IR';
 return `<div class="voiceKey">
 ${btn('voice',icon('mic')+`<span>${L('لمس کن و بگو','Tap and say')}<small dir="auto" aria-live="polite">${fa?'«آهنگ بعدی»':'“Next track”'}</small></span>`,'speak','',L('فرمان صوتی','Voice command'))}
 ${btn('guide',icon('info')+L('راهنما','Guide'),'guideKey')}</div>`
}
function voiceGuide(){
 const fa=($('#voiceLang')?.value||voiceLang)==='fa-IR';
 const examples=fa?['پخش کن','مکث','توقف','بعدی','قبلی','داریوش رو جست‌وجو کن']:['Play','Pause','Stop','Next','Previous','Search for Adele'];
 const meanings=en?['Play / resume','Pause here','Back to start','Next track','Previous track','Search library']:['پخش یا ادامه','مکث در همین نقطه','توقف و برگشت به اول','آهنگ بعدی','آهنگ قبلی','جست‌وجو در آهنگ‌ها'];
 detailsPanel(L('راهنمای فرمان‌های صوتی','Voice controls'),`<p>${L('روی میکروفون بزن. وقتی گوشی آمادهٔ شنیدن شد، یکی از فرمان‌های زیر رو بگو. برای فرمان بعدی دوباره روی میکروفون بزن.','Tap the mic, wait for the listening prompt and say one phrase. Tap again for each command.')}</p>
 <div class="phrases">${examples.map((x,i)=>`<div><bdi>${x}</bdi>${meanings[i]}</div>`).join('')}</div>
 <p>${L('برای تغییر زبان، در تنظیمات به بخش «پخش و صدا» برو و «زبان فرمان صوتی» رو انتخاب کن. ممکنه گوشی برای تشخیص فرمان، صدات رو از طریق اینترنت پردازش کنه. این راهنما رو قبل از حرکت بخون.','Set the command language in Settings → Playback & sound. Your speech provider may process audio online. Read this guide while parked.')}</p>`+
 (dialog.classList.contains('screen')?btn('tryVoice',icon('mic')+L('امتحان کن','Try a command'),'primary wide'):''))
}
function privacyPanel(){
 const items=en?[
 ['On your phone','The library, saved sites, recent searches, likes, play counts and queue stay on this device. Clear searches and play counts separately in Settings. Removing the app does not remove exported files or public downloads.'],
 ['Clipboard','When suggestions are enabled, opening or returning to Sites checks the current clip locally. You can also tap Paste. A suggested address is not saved or sent by the suggestion. Scanning contacts the site and may save the address.'],
 ['Online services','Search terms and variants go directly to selected music sites or catalogues. Those sites can see your IP address. Lyrics lookup sends title and artist to LRCLIB and relevant sites. LRCLIB can also receive album and duration or a chosen recording ID. Automatic lookup is opt-in and pauses in private mode. Identifying a pasted link contacts its provider. Streaming and downloads contact the file host.'],
 ['Search knowledge','NavaChin checks the knowledge version on first setup and when you sync. It does not receive your search terms. Optional reports contain aggregate statistics, repeated problems or domain suggestions and use a random key that changes every 14 days. Personal domains require separate permission. Separate switches allow page layout markers and daily counts of access, track extraction and streaming. No page URLs or track names are reported. Private mode and opting out clear pending reports.'],
 ['Sound & files','Speech recognition runs on request through your phone’s provider, which may send audio online. With microphone permission, the optional wave analyzes player output locally. The file picker grants selected files only. Optional music access reads the Android music index locally and saves chosen entries. Backups are plain JSON.'],
 ['Home screen widgets','Playlist names and counts are cached locally for display. Widgets can show track names and covers on your home screen. With your consent, voice search uses web sources if the library has no match.'],
 ['Cafe Bazaar','Ratings and reviews are submitted in Bazaar. When you tap Share, Android offers to send the public app link to an app you choose.'],
 ['Credits & brand','Keep the MIT copyright and license in distributed copies. Do not publish the official NavaChin app or reuse its branding without crediting Mehdi Eslami / mage.code. Do not present forks as official.']
 ]:[
 ['روی گوشی خودت','کتابخانه، منابع، جست‌وجوها، محبوب‌ها، دفعات پخش و صف روی گوشی ذخیره می‌شن. سابقهٔ جست‌وجو و آمار پخش رو می‌تونی جداگانه در تنظیمات پاک کنی. با حذف برنامه، دانلودهای عمومی و بکاپ‌ها باقی می‌مونن.'],
 ['کلیپ‌بورد','اگر پیشنهاد لینک روشن باشه، موقع ورود یا برگشت به منابع، محتوای فعلی کلیپ‌بورد روی گوشی بررسی می‌شه. پیشنهاد و جای‌گذاری، لینک رو ذخیره یا ارسال نمی‌کنن. با بررسی لینک، برنامه به سایت وصل می‌شه و ممکنه آدرس ذخیره بشه.'],
 ['ارتباط با اینترنت','عبارت جست‌وجو و شکل‌های مشابهش مستقیم به منابع موسیقی منتخب می‌رسه. این سایت‌ها آدرس IP تو رو می‌بینن. برای متن آهنگ، نام خواننده و عنوان به LRCLIB و منابع مرتبط فرستاده می‌شه. LRCLIB ممکنه نام آلبوم و مدت یا شناسهٔ نسخهٔ انتخابی رو هم دریافت کنه. جست‌وجوی خودکار با انتخاب تو روشن می‌شه و در حالت خصوصی متوقفه. شناسایی لینک، پخش و دانلود هم به سایت مربوط وصل می‌شن.'],
 ['دانش جست‌وجو','نواچین موقع راه‌اندازی اولیه و همگام‌سازی، نسخهٔ دانش رو بررسی می‌کنه و متن جست‌وجوت رو دریافت نمی‌کنه. با اجازهٔ تو، آمار کلی، خطاهای تکراری یا پیشنهاد دامنه با یک شناسهٔ تصادفی فرستاده می‌شن که هر ۱۴ روز عوض می‌شه. پیشنهاد سایت شخصی اجازهٔ جداگانه می‌خواد. برای نشانه‌های قالب و آمار روزانهٔ دسترسی، استخراج و پخش دو اجازهٔ جدا می‌گیریم. نشانی صفحه و نام اثر ارسال نمی‌شن. حالت خصوصی یا لغو مشارکت گزارش‌های در انتظار رو پاک می‌کنه.'],
 ['صدا و فایل‌ها','سرویس گفتار گوشی فقط با درخواست تو باز می‌شه و ممکنه صدا رو آنلاین پردازش کنه. جلوه‌های صوتی با مجوز میکروفون، صدای پخش‌کننده رو روی گوشی تحلیل می‌کنن. انتخاب تکی با فایل‌منیجر ممکنه. با مجوز موسیقی، فهرست آهنگ‌ها روی گوشی خونده می‌شه و موارد انتخابی ذخیره می‌شن. فایل پشتیبان رمزگذاری نمی‌شه.'],
 ['ویجت‌های صفحه اصلی','اسم و تعداد قطعه‌های هر پلی‌لیست برای ویجت روی گوشی ذخیره می‌شن. نام آهنگ و کاور ممکنه روی صفحه اصلی دیده بشن. اگه آهنگ پیدا نشه، ویجت صوتی با اجازهٔ تو از جست‌وجوی وب استفاده می‌کنه.'],
 ['کافه‌بازار','امتیاز و نظر رو در بازار ثبت می‌کنی. با زدن دکمهٔ اشتراک‌گذاری، لینک عمومی نواچین به برنامه‌ای که خودت انتخاب می‌کنی فرستاده می‌شه.'],
 ['نام سازنده و برند','در نسخه‌های توزیع‌شده، متن مجوز MIT و حق نشر رو حفظ کن. بازنشر نسخه رسمی یا استفاده از هویت بصری نواچین بدون ذکر مهدی اسلامی و mage.code ممنوعه. نسخه تغییر‌یافته رو رسمی معرفی نکن.']];
 detailsPanel(L('حریم خصوصی و حقوق سازنده','Privacy & credits'),items.map(([t,s])=>`<article><b>${t}</b><p>${s}</p></article>`).join(''))
}
function switchDock(next){
 const animate=next!==folded()&&!dockPanel.hidden&&!dialog.open&&!nova.calm&&!reduced.matches&&!document.hidden;
 const from=animate&&dockPanel.getBoundingClientRect();
 const skin=animate&&getComputedStyle(dockPanel).background;
 document.body.classList.toggle('folded',next);placeDock();
 if(!from||!from.width)return;
 glide?.cancel();
 const to=dockPanel.getBoundingClientRect();
 if(!to.width)return;
 // Animate an empty shell. The cover and controls always keep their aspect ratio.
 const shell=document.createElement('div');
 shell.className='dockMorph';shell.setAttribute('aria-hidden','true');
 shell.style.background=skin;
 document.body.append(shell);
 const frame=(r,round)=>({width:r.width+'px',height:r.height+'px',transform:'translate3d('+r.left+'px,'+r.top+'px,0)',borderRadius:round?'50px':'23px'});
 const time=next?370:300;
 const morph=shell.animate([frame(from,!next),frame(to,next)],{duration:time,easing:'cubic-bezier(.27,.75,.22,1)',fill:'forwards'});
 glide=dockPanel.animate([{opacity:0},{opacity:0,offset:.46},{opacity:1,transform:'scale(1.035)',offset:.83},{opacity:1,transform:'scale(1)'}],{duration:time});
 const clean=()=>{morph.cancel();shell.remove()};
 glide.onfinish=glide.oncancel=clean
}
function validFolder(name){return !(typeof name!=='string'||name.length>128||/[\\/<>\x00-\x1f]/.test(name)||/^\.\.?$/.test(name))}

function showLoop15(){
 if(!now.title||!now.ready)return toast(L('اول یک آهنگ پخش کن.','Play a track first.'));
 detailsPanel(L('تکرار بخشی از آهنگ','Loop a section'),'<div id="repeat15"><p>'+L('به ابتدای بخش دلخواه برو و A رو بزن. وقتی به انتها رسیدی B رو بزن. برای پخش عادی، لغو رو انتخاب کن.','Tap A at the start and B at the end. Clear to resume normal playback.')+'</p><input id="seek16" type="range" dir="ltr" min="0" max="'+now.duration+'" value="'+now.ms+'" aria-label="'+L('زمان پخش','Playback position')+'">'+btn('music',icon(now.playing?'pause':'play')+L('پخش یا مکث','Play or pause'),'wide','toggle')+'<div dir="ltr" id="loopReadout"></div><div class="row" dir="ltr">'+btn('loopMark',L('شروع A','Set A'),'fill','a')+btn('loopMark',L('پایان B','Set B'),'fill','b')+btn('loopMark',L('لغو','Clear'),'fill','clear')+'</div></div>');
 $('#seek16').onchange=e=>seekTo(+e.target.value);
 loopReadout()
}
// Display and lyric queries only. Keep the same cases as NoticeLabels.clean.
// Remove full URLs before handles, then any domain fragments left by ID3 tags.
function clean15(v){
 if(!v)return '';
 return String(v).slice(0,1024).replace(/[\x00-\x1f\u200b\u200e\u200f\u202a-\u202e\u2066-\u2069]/g,' ').trim()
  .replace(/\.(?:mp3|m4a|ogg|flac|wav|opus|aac|wma|mp4)$/gi,'')
  .replace(/(?:https?:\/\/|www\.)[^\s\])}]+|(?:[a-z0-9][a-z0-9-]{0,62}\.){1,5}(?:ir|com|net|org|info|co|io|me|music|biz|cc|app|site|download|xyz|tv|pro|in|to|top|media|online|us|de|uk|ly|ws|mobi)\b(?:\/[^\s\])}]*)?/gi,' ')
  .replace(/(^|[\s|•·(\[{–—-])@[a-z0-9_][a-z0-9_.-]*/gi,'$1')
  .replace(/(^|[^a-z0-9\u0600-\u06ff])(?:up[ _-]?musics?|music[ _-]?viral|musics?[-_ ]?fa|musicdel|sevilmusic|musico|music[ _-]?af|download1music|melovaz|rozmusic|beh[ _-]?musics?|آپ[ ‌_-]?موزیک|موزیک[ ‌_-]?فا)(?![a-z0-9\u0600-\u06ff])/gi,'$1')
  .replace(/(^|[\s|@(\[{–—-])\.\s*(?:com|ir|net|org|info|co|biz|me|music|cc|site|xyz|online)\b/gi,'$1')
  .replace(/(?:download(?:ed)? (?:from|at)|free download|دانلود (?:آهنگ|اهنگ|موزیک|از)|پخش اختصاصی(?: از)?|کانال تلگرام|کانال رسمی|تلگرام|اینستاگرام|telegram)(?:\s*[:|–-])?(?=\s|$)/gi,' ')
  .replace(/\[[\s@|]*\]|\([\s@|]*\)|\{[\s@|]*\}/gi,' ').replace(/\s+/g,' ')
  .replace(/(^|\s)[@＠]+(?=\s|$)/g,'$1').replace(/\s+(?:\.{3,}|…)\s*$/,'')
  .replace(/^[\s@＠|:•·_–—~-]+|[\s@＠|:•·_–—~-]+$/g,'').replace(/\s{2,}/g,' ')
}
function download15(j){
 if(!j)return L('دانلود نشده','Not downloaded');
 if(j.state!=='running')return j.state==='done'?L('دانلود شده','Downloaded'):stateNames()[j.state]||'';
 const pct=downloadPercent(j),label=L('در حال دانلود','Downloading');
 return label+' · <bdi dir="ltr" class="rowPercent">'+downloadLabel15(j,pct)+'</bdi>'+
  '<progress aria-label="'+label+'" max="100"'+(pct==null?'':' value="'+pct+'"')+'></progress>'
}
function downloadLabel15(j,pct){
 return pct==null?(bytes(Math.max(0,+j.bytes||0))||L('در انتظار حجم','Size pending')):pctLabel(pct)
}
function coverTip15(){return L('برای باز کردن تنظیمات کاور، تصویر آهنگ رو سه ثانیه نگه دار.','Hold the artwork for 3 seconds to change effects.')}
function design15(){
 const current=get('design15','auto');
 pop(L('طرح پخش در خانه','Home player design'),'<p class="tip15">'+L('برای تغییر طرح، کارت پخش رو ۲ ثانیه نگه دار. حرکت با مکث آهنگ متوقف می‌شه.','Hold the player card for 2 seconds. Motion pauses with playback.')+'</p><div class="themes15">'+[
 ['auto',L('کاور یا کاست','Cover or tape'),'palette'],['tape',L('نوار کاست','Cassette'),'note'],['record',L('صفحهٔ گردان','Turntable'),'play'],['bars',L('موج رنگی','Color waves'),'wave']
 ].map(([v,n,k])=>btn('choose15',icon(k)+n+(current===v?icon('check'):''),current===v?'active':'',v)).join('')+'</div>')
}
let hold15=null,block15=0;
function release15(){clearTimeout(hold15?.timer);hold15=null}
document.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||!e.target.closest('.deck13'))return;
 release15();hold15={x:e.clientX,y:e.clientY,timer:setTimeout(()=>{
  release15();if(tab||dialog.open||document.hidden)return;
  block15=performance.now()+800;design15()
 },1800)}
});
document.addEventListener('pointermove',e=>{if(hold15&&Math.hypot(e.clientX-hold15.x,e.clientY-hold15.y)>10)release15()});
for(const event of ['pointerup','pointercancel','visibilitychange'])document.addEventListener(event,release15,true);
document.addEventListener('click',e=>{if(performance.now()<block15&&e.target.closest('.deck13')){e.preventDefault();e.stopImmediatePropagation()}},true);

// Passive edge feedback for the page and nested vertical lists, including modal sheets.
(()=>{
 let gesture,last=0;
 function scrollParent(el){
  for(;el&&el!==document.documentElement;el=el.parentElement){
   if(el.scrollHeight>el.clientHeight+1&&/auto|scroll/.test(getComputedStyle(el).overflowY))return el;
   if(el.tagName==='DIALOG')break
  }
 }
 function flash(el,top){
  if(!el||nova.calm||reduced.matches||guardMode||performance.now()-last<380)return;
  const r=el.getBoundingClientRect(),host=el.closest('dialog[open]')||document.body;
  const visibleBottom=host===document.body?$('nav').getBoundingClientRect().top:innerHeight;
  const y=top?Math.max(0,r.top):Math.min(r.bottom,visibleBottom);
  if(y<0||y>innerHeight)return;
  last=performance.now();
  const edge=document.createElement('span');
  edge.className='listEdgeFeedback';edge.setAttribute('aria-hidden','true');
  Object.assign(edge.style,{width:r.width+'px',left:r.left+'px',top:y+'px'});
  host.append(edge);
  const sign=top?1:-1;
  const anim=edge.animate([.04,1,.05].map((v,i)=>({
   transform:'scaleY('+sign*v+')',opacity:i===1?.26:0,offset:[0,.28,1][i]
  })),{duration:420,easing:'ease-out'});
  anim.onfinish=anim.oncancel=()=>edge.remove()
 }
 function check(g,dy){
  if(!g||g.shown||!dy)return;
  const el=g.el,top=dy<0;
  if(top?el.scrollTop<=0:el.scrollTop+el.clientHeight>=el.scrollHeight-1){
   g.shown=true;flash(el,top)
  }
 }
 const passive={passive:true,capture:true};
 document.addEventListener('touchstart',e=>{
  gesture=null;
  if(e.touches.length!==1||e.target.closest('input,textarea,nav,#dock,.homeGrip,.artBox,.timeline,.screen'))return;
  const el=scrollParent(e.target),t=e.touches[0];
  if(el)gesture={el,x:t.clientX,y:t.clientY,dy:0}
 },passive);
 document.addEventListener('touchmove',e=>{
  if(!gesture||e.touches.length!==1)return;
  const t=e.touches[0],dy=gesture.y-t.clientY;
  if(Math.abs(dy)<8||Math.abs(dy)<Math.abs(gesture.x-t.clientX))return;
  gesture.dy=dy;check(gesture,dy)
 },passive);
 document.addEventListener('scroll',e=>{
  if(gesture?.el===e.target)check(gesture,gesture.dy)
 },passive);
 document.addEventListener('touchend',()=>{
  const g=gesture;
  if(g)setTimeout(()=>{if(gesture===g)gesture=null},950)
 },passive);
 document.addEventListener('touchcancel',()=>{gesture=null},passive);
 document.addEventListener('wheel',e=>{
  const el=scrollParent(e.target);
  if(el&&Math.abs(e.deltaY)>Math.abs(e.deltaX))check({el},e.deltaY)
 },passive)
})();

// Keep native momentum and axis locking. Only displace a rail at its physical ends.
(()=>{
 const passive={capture:true,passive:true};
 let drag;
 const motions=new WeakMap();
 function recoil(el,sign,amount){
  if(!canSlide()||guardMode||motions.get(el)?.playState==='running')return;
  const dx=sign*Math.min(9,amount);
  const a=el.animate([{translate:'0px'},{translate:dx+'px',offset:.28},
   {translate:-dx*.06+'px',offset:.74},{translate:'0px'}],
   {duration:380,easing:'cubic-bezier(.25,.65,.36,1)'});
  motions.set(el,a)
 }
 function edge(el,dir){
  const max=el.scrollWidth-el.clientWidth;
  const x=el.scrollLeft+(dir==='rtl'?max:0);
  return x<=1?1:x>=max-1?-1:0
 }
 document.addEventListener('touchstart',e=>{
  drag=null;
  if(e.touches.length!==1||!canSlide()||e.target.closest('input,textarea,.timeline'))return;
  for(let el=e.target;el&&el!==document.body;el=el.parentElement){
   if(el.scrollWidth<=el.clientWidth+2||!/(auto|scroll)/.test(getComputedStyle(el).overflowX))continue;
   const t=e.touches[0];
   motions.get(el)?.cancel();drag={el,x:t.clientX,y:t.clientY,dir:getComputedStyle(el).direction};
   return
  }
 },passive);
 document.addEventListener('touchmove',e=>{
  if(!drag||drag.hit||e.touches.length!==1)return;
  const t=e.touches[0],dx=t.clientX-drag.x,dy=t.clientY-drag.y;
  if(Math.abs(dy)>Math.max(7,Math.abs(dx))){drag=null;return}
  if(Math.abs(dx)<9)return;
  drag.sign=Math.sign(dx);
  if(edge(drag.el,drag.dir)===drag.sign){
   drag.hit=true;recoil(drag.el,drag.sign,7+Math.abs(dx)*.16)
  }
 },passive);
 document.addEventListener('scroll',e=>{
  if(!drag||drag.hit||!drag.sign||drag.el!==e.target)return;
  if(edge(drag.el,drag.dir)===drag.sign){drag.hit=true;recoil(drag.el,drag.sign,10)}
 },passive);
 document.addEventListener('touchend',()=>{
  const g=drag;
  if(g)setTimeout(()=>{if(g===drag)drag=null},1100)
 },passive);
 document.addEventListener('touchcancel',()=>{drag=null},passive)
})();

;
// Keep press feedback independent of the WebView's delayed :active state.
(() => {
 const targets='#choicePane.qOptions button.wide,.picks9 .pick9,.filterStrip>button';
 let held;
 function clearPress(e){
  if(!held || (e?.pointerId!=null && e.pointerId!==held.id))return;
  held.node.classList.remove('held675');
  held=null;
 }
 document.addEventListener('pointerdown',e=>{
  if(!e.isPrimary || e.button!==0)return;
  clearPress();
  const node=e.target.closest(targets);
  if(!node || node.disabled)return;
  held={node,id:e.pointerId,x:e.clientX,y:e.clientY};
  node.classList.add('held675');
 },true);
 document.addEventListener('pointermove',e=>{
  if(held && e.pointerId===held.id && Math.hypot(e.clientX-held.x,e.clientY-held.y)>9)clearPress(e);
 },true);
 for(const type of ['pointerup','pointercancel','lostpointercapture','scroll','visibilitychange'])
  document.addEventListener(type,clearPress,true);
 window.addEventListener('blur',clearPress);
})();
