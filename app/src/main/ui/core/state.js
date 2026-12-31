let artistFilter='',libraryGenre='',lastRefresh=0;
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
