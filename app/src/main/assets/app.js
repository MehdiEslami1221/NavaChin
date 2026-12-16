'use strict';
const $=q=>document.querySelector(q), main=$('main'), dialog=$('dialog');
const git='https://github.com/MehdiEslami1221/NavaChin';
const paths={
 bluetooth:'M6 6l12 12-6 4V2l6 4L6 18',
 home:'M3 10 12 3 21 10V21H15V14H9V21H3Z',
 search:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0M16 16l6 6',
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
 down:'M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5',
 note:'M9 17V5l12-3v12M9 17a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0M21 14a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 11v6M12 7v.2',
 arrow:'M20 12H4m7-7-7 7 7 7',play:'M6 3l14 9-14 9Z',heart:'M12 21 3 12C-2 4 7 0 12 6 17 0 26 4 21 12Z',
 close:'M5 5l14 14M5 19 19 5',flash:'M7 8h10v13H7zM9 8V2h6v6M12 14v3'
};
const tabIcons=['home','search','globe','down','note'],icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>'&#'+x.charCodeAt(0)+';');
const get=(k,f=[])=>JSON.parse(localStorage.getItem(k)||'null')??f;
Object.assign(paths,{
 settings:'M3 6h7m4 0h7M3 18h3m4 0h11M3 12h12m4 0h2M10 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0M15 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0M6 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
 pause:'M8 5v14m8-14v14',check:'M4 13l5 5L20 6',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
 list:'M8 5h13M8 12h13M8 19h13M3 5h.2M3 12h.2M3 19h.2',up:'M12 21V5M5 12l7-7 7 7',star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z'
});
let artistFilter='',lastRefresh=0;
let en=get('en',false),tab=0,mode='',album='',filter='',query='',site='',limit=40,sort='new',jobs=[],selected=new Set(),scope=null,result=null,timer;
let fav=new Set(get('fav')),historyList=get('history'),sources=get('sources');
const tracks=new Map();
for(const t of get('tracks')){
 const key=t.key||norm(t.artist+' '+t.title);
 if(!t.links||!Object.values(t.links).some(x=>cleanURL(x)))continue;
 tracks.set(key,{...t,key,sizes:t.sizes||{},cat:typeof t.cat==='number'?t.cat:genre(t.cat),source:t.source||''})
}
const opt=get('options',{parallel:3,wifi:get('wifi',false),quality:get('quality','128'),numbered:get('numbered',false),folder:get('folder',''),depth:100,theme:'dark',group:'cat'});
const L=(fa,eng)=>en?eng:fa;
const formats=['fa-IR','en-US'].map(lang=>new Intl.NumberFormat(lang,{maximumFractionDigits:1}));
const num=n=>formats[+en].format(+n);
const bytes=n=>n>0?(n>=1048576?num(n/1048576)+' MB':num(n/1024)+' KB'):'';
const categories=()=>en?['Other','Devotional','Mazandarani','Remix','Traditional','Pop','Kurdish','Turkish','Rap','Rock','Instrumental','Classical']:['سایر','مداحی','مازندرانی','ریمیکس','سنتی','پاپ','کردی','ترکی','رپ','راک','بی‌کلام','کلاسیک'];
const cat=t=>t.custom||categories()[t.cat]||categories()[0];
const best=t=>Object.keys(t.links).sort((a,b)=>(Math.abs(+a-opt.quality)||(+a===+opt.quality?0:999))-(Math.abs(+b-opt.quality)||(+b===+opt.quality?0:999)))[0];
const quality=(t,q=best(t))=>isFinite(+q)?num(q)+' kbps':(t.ext||'audio').toUpperCase();
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{toast(L('حافظه کتابخانه پر شده','Library storage is full'))}}
let libraryDirty=false;
function persist(){
 if(!libraryDirty)return;
 if(save('tracks',[...tracks.values()]))libraryDirty=false
}
const btn=(a,t,c='',v='',label='')=>`<button type="button" class="${c}" data-a="${a}" data-v="${esc(v)}" ${label?'aria-label="'+esc(label)+'"':''}>${t}</button>`;
const mini=(a,i,label,v='',c='')=>btn(a,icon(i),'mini '+c,v,label);
const field=(id,ph,v='')=>`<input id="${id}" aria-label="${esc(ph)}" placeholder="${esc(ph)}" dir="auto" autocomplete="off" value="${esc(v)}">`;
const title=(t,action='')=>`<div class="row heading"><h2>${t}</h2>${action}</div>`;
const empty=(i,t,desc='')=>`<section class="empty">${icon(i)}<b>${t}</b><p>${desc}</p></section>`;
const row=(a,i,t,desc='',v='')=>btn(a,`<span class="badge">${icon(i)}</span><span class="fill">${esc(t)}<small>${esc(desc)}</small></span>${icon('arrow')}`,'row card',v);
function toast(t){clearTimeout(timer);$('#toast').textContent=t;$('#toast').hidden=false;timer=setTimeout(()=>$('#toast').hidden=true,3300)}
function pop(t,body){
 dialog.dataset.cover='';dialog.style.removeProperty('--art');dialog.className=body.includes('id="shelfRows"')?'shelfDialog':'';
 dialog.innerHTML=`<div class="row"><h2>${t}</h2>${mini('close','close',L('بستن','Close'))}</div>${body}`;
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0;lockPage()
}
function network(){
 const n=Nava.network();
 $('#net').textContent=n==='VPN'?'● VPN':n==='offline'?L('آفلاین','Offline'):L('● آنلاین','● Online')
}
function reset(){artistFilter='';mode='';filter='';album='';selected.clear();limit=40}
function go(i){
 const prev=tab;
 tab=i;reset();window.scrollTo(0,0);draw();
 if(prev===i||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const x=Math.sign(i-prev)*(en?1:-1)*10;
 main.animate([{opacity:.32,transform:'translateX('+x+'px)'},{opacity:1,transform:'none'}],{duration:245,easing:'cubic-bezier(.2,.8,.2,1)'});
 const target=$('nav .active');
 target.animate([{backgroundColor:'transparent',transform:'translateY(3px)'},{transform:'translateY(0)'}],{duration:280,easing:'ease-out'})
}
function back(){if(accessDialog.open)closeAccess();else if(dialog.open)dialog.close();else if(tab)go(0);else exitPrompt();return true}
let jobsRevision=0;
function syncJobs(){
 if(!Nava.changes){
  const next=Nava.jobs();
  if(next===JSON.stringify(jobs))return false;
  jobs=JSON.parse(next);return true
 }
 const raw=Nava.changes(jobsRevision);
 if(!raw)return false;
 const [stamp,full,changed]=JSON.parse(raw);
 jobsRevision=stamp;
 if(full)jobs=changed;
 else for(const row of changed)jobs[row.position]=row;
 return full||changed.length>0
}
function currentJobs(){syncJobs();return jobs}
function draw(){
 const html=document.documentElement;
 html.style.setProperty("--nav-x",String((en?1:-1)*100*tab)+"%");
 html.lang=en?'en':'fa';html.dir=en?'ltr':'rtl';html.dataset.theme=opt.theme==='system'?(matchMedia('(prefers-color-scheme:light)').matches?'light':'dark'):opt.theme;
 $('#info').innerHTML=icon('settings');$('#info').ariaLabel=L('تنظیمات','Settings');network();
 $('nav').innerHTML=(en?['Home','Search','Sites','Queue','Library']:['خانه','جستجو','منابع','دانلودها','کتابخانه']).map((n,i)=>btn('go',icon(tabIcons[i])+n,i===tab?'active':'',i)).join('');
 syncJobs();
 main.innerHTML=[home,search,sites,downloads,library][tab]();
 updateLive();results()
}
function searchBar(id){
 const scan=id==='site';
 return `<div class="bar">${icon(scan?'globe':'search')}${field(id,scan?'https://…':L('اسم خواننده، آهنگ یا آلبوم','Artist, song or album'),scan?site:query)}${mini(scan?'scan':'search','arrow',scan?L('بررسی سایت','Scan site'):L('جستجو','Search'),'','primary')}</div>`
}
function home(){
 const active=jobs.filter(j=>['running','waiting'].includes(j.state)).length;
 return `<section class="hero"><div class="record"></div><div class="rings"></div><small dir="ltr">NAVA / 01</small><h1>${L('امروز چی<br>گوش می‌دی؟','What’s on<br>repeat today?')}</h1>${searchBar('q')}</section>
 <div class="grid">${btn('go',icon('globe')+'<b>'+L('آهنگ‌های سایت','Scan a site')+'</b><small>'+L('با لینک صفحه','Paste a link')+'</small>','tile',2)}
 ${btn('profile',icon('flash')+'<b>'+L('برای فلش ماشین','Car playlist')+'</b><small>'+L('پوشه و شماره‌گذاری','Folders & numbering')+'</small>','tile')}</div>
 ${title(L('موسیقی من','My music'),btn('go',L('همه آهنگ‌ها','View all'),'text',4))}
 <div class="row launchMusic">${btn('shelf',icon('play')+L('پخش‌کننده','Player'),'primary fill')}${btn('drive',icon('car')+L('حالت ماشین','Car mode'),'fill')}</div>
 ${row('go','down',L('صف دانلود','Downloads'),num(active)+L(' در جریان',' in progress')+'  ·  '+num(jobs.filter(j=>j.state==='done').length)+L(' دریافت‌شده',' saved'),3)}
 ${row('favorites','heart',L('محبوب‌ها','Favorites'),num(fav.size)+L(' آهنگ',' tracks'))}
 ${historyList.length?title(L('جستجوهای اخیر','Recent searches'))+recent():''}
 <footer>${btn('about','mage.code  ·  NavaChin 4.2.1','text')}</footer>`
}
function recent(){
 if(!historyList.length)return '';
 return '<div class="chips">'+historyList.map((t,i)=>btn('history',esc(t),'recentItem',i)).join('')+'</div><small class="recentTip">'+L('برای حذف، روی عبارت نگه دار.','Hold a search to remove it.')+'</small>'
}
function removeRecent(button){
 const term=historyList[+button.dataset.v];
 if(!term||!button.isConnected)return;
 explain('bins',L('از جست‌وجوهای اخیر حذف بشه؟','Remove this search?'),'<bdi>'+esc(term)+'</bdi>',L('حذف','Remove'),()=>{
  const next=historyList.filter(t=>t!==term);
  if(save('history',next)){historyList=next;draw();toast(L('از جست‌وجوهای اخیر حذف شد','Search removed'))}
 })
}
let press;
function releaseRecent(e){
 if(!press||(e?.pointerId!=null&&press.id!==e.pointerId))return;
 clearTimeout(press.timer);press.button.classList.remove('holding');press=null
}
document.addEventListener('pointerdown',e=>{
 releaseRecent();
 const button=e.target.closest('.recentItem');
 if(!button||!e.isPrimary||e.button!==0)return;
 button.classList.add('holding');
 button.setPointerCapture(e.pointerId);
 press={button,x:e.clientX,y:e.clientY,id:e.pointerId,timer:setTimeout(()=>{
  releaseRecent();removeRecent(button)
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
 return `<h1>${L('جستجوی موسیقی','Find music')}</h1>${searchBar('q')}
 <div id="results"></div>${!scope&&!run?title(L('جستجوهای اخیر','Recent searches'))+recent()+empty('search',L('اسم خواننده رو وارد کن','Start with an artist'),L('توی وب، آرشیوهای موسیقی و سایت‌های ذخیره‌شده می‌گردم. فقط فایل‌های قابل دانلود رو نشون می‌دم.','Search the web, audio archives and saved sites for direct downloads.')):''}`
}
function sites(){
 return `<h1>${L('آهنگ‌های سایت','Scan a site')}</h1>${searchBar('site')}
 <p>${L('لینک سایت، فایل صوتی یا لینک مستقیم MP4 با صدای AAC رو وارد کن. برای ذخیره صدا، کل ویدیو دریافت می‌شه.','Paste a site, audio link or direct HTTPS MP4 with AAC audio. Saving audio transfers the entire video.')}</p>
 <div id="results"></div>${title(L('سایت‌های ذخیره‌شده','Saved sites'))}
 ${sources.map((s,i)=>`<div class="row card">${btn('source',icon('globe')+'<bdi>'+esc(new URL(s).hostname)+'</bdi>','fill text',i)}${mini('forget','close',L('حذف','Remove'),i)}</div>`).join('')||empty('globe',L('هنوز سایتی ذخیره نکردی','No sites yet'))}`
}
function library(){return `<h1>${L('کتابخانه','Library')}</h1><div class="bar">${icon('search')}${field('filter',L('بین آهنگ‌ها بگرد','Filter your music'),filter)}</div><div id="results"></div>`}
// Only mount a viewport plus overscan. Retain the overlapping rows during scroll.
function windowRows(box,rows,height,render,focus=0){
 box.onscroll=null;
 if(rows.length<=36){
  box.innerHTML=rows.map(render).join('');
  box.scrollTop=focus?Math.max(0,box.children[focus]?.offsetTop-box.offsetTop-70):0;
  return
 }
 const space=document.createElement('div');
 space.className='rowSpace';
 space.style.height=height*rows.length+'px';
 box.replaceChildren(space);
 box.scrollTop=Math.max(0,(focus-2)*height);
 let start=-1,end=-1,frame=0;
 function fill(){
  frame=0;
  if(space.parentNode!==box||!box.isConnected)return;
  const first=Math.max(0,Math.floor(box.scrollTop/height)-6);
  const last=Math.min(rows.length,Math.ceil((box.scrollTop+Math.max(500,box.clientHeight))/height)+6);
  if(first===start&&last===end)return;
  for(const node of [...space.children]){
   const i=+node.dataset.row;
   if(i<first||i>=last)node.remove()
  }
  let front='',back='';
  for(let i=first;i<last;i++){
   if(i>=start&&i<end)continue;
   const html=`<div class="windowRow" data-row="${i}" style="top:${i*height}px;height:${height}px">${render(rows[i],i)}</div>`;
   if(i<start)front+=html;else back+=html
  }
  if(front)space.insertAdjacentHTML('afterbegin',front);
  if(back)space.insertAdjacentHTML('beforeend',back);
  start=first;end=last
 }
 box.onscroll=()=>{if(!frame)frame=requestAnimationFrame(fill)};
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
 windowRows($('#albumRows'),rows,60,a=>btn('chooseAlbum',esc(a||L('همه آلبوم‌ها','All albums')),'albumItem '+(album===a?'active':''),a))
}
function pager(total){
 if(total<=40)return '';
 return `<div class="row pages">${limit>40?btn('page',L('قبلی','Previous'),'fill',-1):''}<small dir="ltr">${num(limit/40)} / ${num(Math.ceil(total/40))}</small>${limit<total?btn('page',L('بعدی','Next'),'fill',1):''}</div>`
}

function visible(){
 const test=searchTest(filter);
 let a=tab===4?[...tracks.values()]:[...(scope||[])].map(k=>tracks.get(k)).filter(Boolean);
 a=a.filter(t=>(!artistFilter||artistFilter===t.artist)&&(!mode||(mode==='★'?fav.has(t.key):cat(t)===mode))&&(!album||album===t.album)&&test(t));
 return a.sort((a,b)=>sort==='name'?a.title.localeCompare(b.title):sort==='size'?(a.sizes[best(a)]||0)-(b.sizes[best(b)]||0):b.date-a.date)
}
function updateLive(){
 const r=run||result;
 if(!r||(!run&&tab!==r.tab)){$('#live').innerHTML='';return}
 const text=run?L('در حال بررسی','Scanning'):L('نتیجه بررسی','Results');
 $('#live').innerHTML=`<div class="row status ${run?'busy':''}"><span class="fill"><b>${text} · ${num(r.hits.size)} ${L('آهنگ','tracks')}</b><small>${num(r.pages)} ${L('صفحه','pages')} · ${num(r.fresh)} ${L('تازه','new')}${r.dead?' · '+num(r.dead)+L(' لینک نامعتبر',' unavailable'):''}</small></span>
 ${run?btn('stop',L('توقف','Stop')):(r.todo.length||r.probes.length)?btn('continue',L('ادامه','Continue')):''}</div>
 ${r.video&&!r.errors?'<p>'+L('پخش صوتی ویدیو · ذخیره به صورت M4A به دریافت کل ویدیو نیاز داره.','Audio playback · Saving M4A transfers the entire video.')+'</p>':''}
 ${!run&&r.errors?'<p class="warning">'+L('بعضی منابع پاسخ ندادن. اتصال رو بررسی کن. شاید به VPN نیاز باشه.','Some sources were unreachable. Check your connection or VPN.')+'</p>':''}`
}
let resultCount=0;
function results(){
 if(!$('#results'))return;
 if(tab!==4&&(!scope||(run||result)?.tab!==tab)){$('#results').innerHTML='';return}
 const all=tab===4?[...tracks.values()]:[...scope].map(k=>tracks.get(k)).filter(Boolean);
 const list=visible(),cats=[...new Set(all.map(cat))],albums=[...new Set(all.map(t=>t.album).filter(Boolean))];
 const artists=[...new Set(all.map(t=>t.artist).filter(Boolean))];
 albumNames=albums;resultCount=list.length;
 limit=Math.min(limit,40*Math.max(1,Math.ceil(list.length/40)));
 const queued=new Map(jobs.map(j=>[j.key,j]));
 $('#results').innerHTML=`<div class="chips">${['','★',...cats].map(c=>btn('mode',c==='★'?icon('heart'):esc(c||L('همه','All')),mode===c?'active':'',c,c==='★'?L('محبوب‌ها','Favorites'):'')).join('')}</div>
 ${artistButton(artists)}
 ${albums.length>80?btn('albums',icon('list')+esc(album||L('همه آلبوم‌ها','All albums'))+' · '+num(albums.length),'wide'):albums.length?select('album',[[ '',L('همه آلبوم‌ها','All albums')],...albums.map(a=>[a,a])],album):''}
 <div class="row heading"><b class="fill">${num(list.length)} ${L('آهنگ','tracks')}</b>${btn('sort',sort==='new'?L('جدیدترین ↓','Newest ↓'):sort==='name'?L('نام','Name'):L('حجم','Size'),'text')}${btn('pick',L('انتخاب','Select'),'text')}</div>
 ${list.length?btn('batch',icon('down')+(selected.size?L('دانلود انتخاب‌ها','Download selected'):L('دانلود همه','Download all'))+' · '+num(selected.size||list.length),'primary wide'):empty('note',run?L('دارم لینک‌ها رو بررسی می‌کنم…','Checking audio links…'):L('آهنگی پیدا نشد','No matching tracks'),run?'':L('اسم کوتاه‌تر یا یه آدرس دیگه رو امتحان کن.','Try another spelling or site.'))}
 <div class="songs">${list.slice(limit-40,limit).map(t=>{
 const q=best(t),j=queued.get(t.key);
 return `<div class="row song ${selected.has(t.key)?'chosen':''}">
 ${mini('toggle',selected.has(t.key)?'check':'note',L('انتخاب','Select'),t.key,'art')}
 <button class="fill track" data-a="details" data-v="${esc(t.key)}"><b dir="auto">${esc(t.title)}</b><small dir="auto">${esc(t.artist||t.album||cat(t))}</small><small class="meta" dir="ltr">${[quality(t),bytes(t.sizes[q]),t.date?new Date(t.date).toLocaleDateString(en?'en-GB':'fa-IR'):''].filter(Boolean).join(' · ')}</small></button>
 ${j?.state==='done'?mini('fav','heart',L('محبوب','Favorite'),t.key,fav.has(t.key)?'liked':'ghost'):mini('listen','play',L('پخش آنلاین','Stream'),t.key,'ghost')}
 ${j?mini(j.state==='done'?'play':'go',j.state==='done'?'play':'clock',L('دانلودها','Downloads'),j.state==='done'?j.id:3,'accent'):mini('one','down',L('دانلود','Download'),t.key,'accent')}</div>`
 }).join('')}</div>${pager(list.length)}`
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
 acceptAction=null;accessDialog.close();accessDialog.replaceChildren();lockPage()
}
accessDialog.addEventListener('cancel',e=>{e.preventDefault();closeAccess()});
function explain(symbol,heading,text,label,action){
 if(accessDialog.open)return;
 acceptAction=action;
 accessDialog.innerHTML=`<div class="explainIcon">${icon(symbol)}</div>
 <h2 id="accessHeading">${heading}</h2><p>${text}</p>
 ${btn('allowAccess',label,'primary wide')}
 ${btn('later',L('فعلاً نه','Not now'),'text wide')}`;
 accessDialog.showModal();lockPage()
}
const permission=key=>Nava.permissionState?.(key)||'ask';
function refreshAccess(){
 const oldNotice=$('#prefsNotice');if(oldNotice)oldNotice.textContent='';
 const mic=permission('mic');
 if(mic!=='on'&&reactAudio&&Nava.permissionState){
  reactAudio=false;save('reactAudio',false);Nava.stopMeter?.()
 }
 const toggle=$('#reactAudio');
 if(toggle&&mic!=='on')toggle.checked=false;
 if(pendingWave&&mic==='on'){
  if(toggle)toggle.checked=true;
  pendingWave=false
 }
 for(const key of ['mic','alerts']){
  const status=$('#state-'+key);
  if(!status)continue;
  const enabled=permission(key)==='on';
  status.classList.toggle('enabled',enabled);
  status.textContent=enabled?L('مجاز','Allowed'):L('غیرفعال','Off')
 }
}
function accessResult(key){
 refreshAccess();
 const note=$('#prefsNotice');
 if(note)note.textContent=permission(key)==='on'?L('دسترسی فعال شد.','Permission granted.'):
  L('مجوز داده نشد. از بخش دسترسی‌ها می‌تونی دوباره اقدام کنی.','Permission declined. Try again under Permissions.');
 pendingWave=false
}
function askAccess(key,wave=false){
 const mic=key==='mic',state=permission(key);
 const text=mic?L('اندروید برای هماهنگ کردن موج با صدای آهنگ، مجوز میکروفون می‌خواد. نواچین فقط خروجی پلیر خودش رو تحلیل می‌کنه و صدای محیط رو ضبط نمی‌کنه. بدون این مجوز موج ساده نمایش داده می‌شه.','Android needs microphone permission for the reactive waveform. NavaChin analyzes its own playback and does not record your surroundings. Without access the simple wave stays available.'):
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
 return btn(action,`<span class="prefIcon">${icon(i)}</span><span class="prefName">${label}${sub?'<small dir="auto">'+sub+'</small>':''}</span>${key?'<span class="accessState" id="state-'+key+'"></span>':''}${icon('arrow')}`,'pref',key)
}
function settings(){
 pendingWave=false;
 dialog.className='preferences';dialog.dataset.cover='';dialog.style.removeProperty('--art');
 dialog.innerHTML=`<div class="prefTop">${mini('close','arrow',L('بازگشت','Back'))}<h1>${L('تنظیمات','Settings')}</h1><span class="prefVersion" dir="ltr">NavaChin 4.2.1</span></div>
 <div id="prefScroll"><div class="prefInner">
 ${section(L('زبان و ظاهر','Language & appearance'),
 setting('lang','globe',L('زبان برنامه','App language'),[[0,'فارسی'],[1,'English']],+en)+
 setting('theme','palette',L('ظاهر برنامه','Theme'),[['system',L('مثل گوشی','System')],['dark',L('تیره','Dark')],['light',L('روشن','Light')]],opt.theme))}
 ${section(L('پخش و صدا','Playback & sound'),
 setting('voiceLang','mic',L('زبان فرمان صوتی','Voice commands'),[['en-US','English'],['fa-IR','فارسی']],voiceLang)+
 prefLink('guide','info',L('راهنمای فرمان صوتی','Voice guide'))+
 check('reactAudio','wave',L('موج هماهنگ با موسیقی','Audio-reactive wave'),reactAudio,L('حرکت نوار با صدای آهنگ','Animate to the music')),'aqua')}
 ${section(L('دسترسی‌ها','Permissions'),
 prefLink('permission','bell',L('اعلان‌ها','Notifications'),'alerts')+prefLink('permission','mic',L('میکروفون','Microphone'),'mic')+
 '<small role="status" id="prefsNotice"></small>','gold')}
 ${section(L('دانلود و جست‌وجو','Downloads & search'),
 setting('quality','quality',L('کیفیت ترجیحی','Preferred quality'),[128,256,320].map(q=>[q,q+' kbps']),opt.quality)+
 setting('parallel','down',L('دانلود هم‌زمان','Parallel downloads'),[1,2,3,4,5].map(i=>[i,num(i)]),opt.parallel)+
 setting('depth','stack',L('صفحه در هر بررسی','Pages per scan'),[30,100,300,1000].map(i=>[i,num(i)]),opt.depth)+
 check('wifi','wifi',L('دانلود فقط با وای‌فای','Wi-Fi downloads only'),opt.wifi,L('برای دانلودهای بعدی، جست‌وجو با اینترنت فعلی انجام می‌شه.','For new downloads. Search uses any connection.')))}
 ${section(L('ذخیره‌سازی','Storage'),
 check('numbered','flash',L('شماره‌گذاری برای فلش','Number files for USB'),opt.numbered)+
 setting('group','folder',L('پوشه‌بندی','Group by'),[['cat',L('سبک','Genre')],['artist',L('خواننده','Artist')],['album',L('آلبوم','Album')]],opt.group)+
 '<div class="folderField">'+field('folder',L('پوشه دلخواه به‌جای دسته‌بندی','Optional folder override'),opt.folder)+'</div>','aqua')}
 ${section(L('پشتیبان','Backup'),prefLink('exportPrefs','down',L('ذخیره تنظیمات و منابع','Export settings & sites'))+prefLink('restorePrefs','folder',L('بازیابی از فایل','Restore from file')))}
 ${section(L('حریم خصوصی','Privacy'),prefLink('privacy','info',L('حریم خصوصی و حقوق سازنده','Privacy & credits'))+prefLink('clearStats','bins',L('پاک‌کردن آمار شنیدن','Clear play counts'))+prefLink('clearHistory','clock',L('پاک‌کردن سابقه جستجو','Clear search history')),'rose')}
 ${section(L('پشتیبانی','Support'),prefLink('support','paper',L('گزارش مشکل در تلگرام','Report via Telegram'),'','@Mr_MehdiEslami')+prefLink('about','info',L('درباره نواچین','About NavaChin'),'','mage.code'))}
 </div></div>
 <div class="prefBottom">${btn('save',icon('check')+L('ذخیره تنظیمات','Save changes'),'primary wide')}</div>`;
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;lockPage();refreshAccess()
}
document.addEventListener('change',event=>{
 const field=event.target;
 if(field.id==='reactAudio'&&field.checked&&permission('mic')!=='on'){
  field.checked=false;askAccess('mic',true)
 }
});
function about(){
 if(!dialog.open||!dialog.classList.contains('preferences'))return aboutBody(pop);
 aboutBody((t,body)=>{
  acceptAction=null;
  accessDialog.innerHTML=`<h2 id="accessHeading">${t}</h2>${body}${btn('later',L('بازگشت','Back'),'wide')}`;
  accessDialog.showModal();accessDialog.scrollTop=0
 })
}
function aboutBody(show){
 show('NavaChin 4.2.1',`<center><img width="80" src="logo.png" alt=""><h2>${L('مهدی اسلامی','Mehdi Eslami')}</h2><p>${L('نواچین رایگانه. اگه به کارت اومد، با یه ستاره توی گیت‌هاب خوشحالم کن.','NavaChin is free. If it helped, a star on GitHub would make my day.')}</p></center>
 ${[L('ستاره در گیت‌هاب','Star on GitHub'),'@mage.code','mehdieslami.ir',L('نسخه‌ها','Releases'),L('گزارش مشکل در تلگرام','Report via Telegram')+' · @Mr_MehdiEslami'].map((t,i)=>btn('link',esc(t),'wide',i)).join('')}
 ${btn('share',L('اشتراک‌گذاری','Share'),'primary wide')}
 <p>${L('فهرست آهنگ‌ها روی گوشیته. عبارت جستجو به موتور جستجو، آرشیوها و سایت‌های موسیقی فرستاده می‌شه. فقط لینک عمومی و آثاری رو وارد کن که اجازه دریافتشون رو داری.','Your library stays on device. Searches go to the search engine, archives and music sites. Only use public links and authorized recordings.')}</p>`)
}
function downloads(){
 limit=Math.min(limit,40*Math.max(1,Math.ceil(jobs.length/40)));
 const count=s=>jobs.filter(j=>j.state===s).length;
 const active=count('running')+count('waiting');
 const old=get('queue').filter(t=>t.id&&!t.err);
 const states=old.length?JSON.parse(Nava.statuses()):{};
 const labels=en?{running:'Downloading',waiting:'Queued · needs a connection',paused:'Paused',done:'Saved',failed:'Failed'}:{running:'در حال دانلود',waiting:'در صف · منتظر اتصال',paused:'متوقف',done:'ذخیره شد',failed:'ناموفق'};
 return `<h1>${L('دانلودها','Downloads')}</h1>
 <section class="summary"><small dir="ltr">Music / NavaChin</small><h2>${num(count('done'))} ${L('از','of')} ${num(jobs.length)} ${L('دریافت شد','saved')}</h2>
 <progress value="${count('done')}" max="${jobs.length||1}"></progress>
 <div class="row"><span class="fill">${num(active)} ${L('در جریان','active')}</span><bdi>${bytes(jobs.reduce((s,j)=>s+j.speed,0))||'0 KB'}/s</bdi></div></section>
 ${active||count('paused')?`<div class="queueActions">
 ${active?btn('pauseAll',icon('pause')+L('توقف همه','Pause all')+' · '+num(active),'holdQueue'):''}
 ${count('paused')?btn('resumeAll',icon('play')+L('ادامه همه','Resume all')+' · '+num(count('paused')),'runQueue'):''}</div>`:''}
 <div class="chips">${count('failed')?btn('retry',L('تلاش مجدد','Retry failed')):''}${btn('profile',icon('settings')+L('تنظیمات','Settings'))}${count('done')?btn('clear',L('پاک‌کردن سابقه','Clear finished')):''}</div>
 ${jobs.slice(limit-40,limit).map(j=>{
 const s=j.state,pct=j.size>0?Math.min(100,100*j.bytes/j.size):0;
 const err=({no_audio:L('فایل صدای AAC قابل ذخیره نداره','No supported AAC track'),space:L('فضای خالی برای ذخیره کافی نیست','Insufficient storage'),storage:L('ذخیره در پوشه موسیقی انجام نشد','Could not save to Music'),format:L('فایل صوتی معتبر نیست','Invalid audio'),network:L('اتصال به منبع برقرار نشد','Connection failed'),incomplete:L('فایل ناقص دریافت شد','Incomplete transfer'),unknown_size:L('حجم فایل بدون مشخصات از ۴ گیگ بیشتر شد','Unknown-size stream exceeded 4 GiB')})[j.error]||j.error;
 return `<div class="card transfer"><div class="row"><div class="fill"><b dir="auto">${esc(j.title)}</b>
 <small>${labels[s]} ${esc(err)} · ${esc(j.folder)}</small></div>
 ${s==='waiting'?mini('first','up',L('اول صف','Move up'),j.id):''}
 ${s==='done'?mini('play','play',L('پخش','Play'),j.id,'accent'):mini(s==='failed'?'retry':s==='paused'?'resume':'pause',s==='failed'||s==='paused'?'play':'pause',L('ادامه یا مکث','Resume or pause'),j.id)+mini('cancel','close',L('لغو','Cancel'),j.id)}</div>
 ${s==='running'||s==='paused'?`<progress max="100" ${j.size>0?'value="'+pct+'"':''}></progress><small dir="ltr">${[bytes(j.bytes),bytes(j.size)].filter(Boolean).join(' / ')} · ${num(pct)}% ${j.speed?(' · '+bytes(j.speed)+'/s · '+num(Math.max(0,(j.size-j.bytes)/j.speed))+'s'):''}</small>`:''}</div>`
 }).join('')||empty('down',L('صف خالیه','Nothing queued'),L('از جستجو یا کتابخانه آهنگ انتخاب کن.','Choose a song from Search or Library.'))}
 ${pager(jobs.length)}
 ${old.length?title(L('دانلودهای نسخه قبل','Previous version'))+old.map(t=>states[t.id]?.[0]===8?btn('old',esc(t.title)+' ▶','wide',t.id):'').join(''):''}`
}
function begin(isSearch,more=false){
 if(run)return toast(L('اول بررسی قبلی رو متوقف کن','Stop the current scan first'));
 const raw=(isSearch?query:site).trim();
 if(!more){
  let link;
  try{link=new URL(raw.includes('://')?raw:'https://'+raw)}catch{}
  if(link&&/(^|\.)(youtube\.com|youtube-nocookie\.com|youtu\.be)$/i.test(link.hostname)){
   pop(L('لینک یوتیوب','YouTube link'),'<p>'+L('این لینک صفحهٔ یوتیوبه. نواچین نمی‌تونه صدای ویدیوهای یوتیوب رو جدا یا دانلود کنه. تغییر VPN هم این قابلیت رو فعال نمی‌کنه.','NavaChin cannot extract or download audio from YouTube pages. Changing VPN settings will not enable this feature.')+'</p><p>'+L('اگه لینک مستقیم فایل مجاز MP4 با صدای AAC یا فایل صوتی رو داری، همون رو اینجا وارد کن.','Paste a direct HTTPS link to an authorized MP4 with AAC audio or an audio file instead.')+'</p>');
   return
  }
  if(isSearch&&/^https:\/\//i.test(raw)){site=raw;isSearch=false}
 }
 const q=isSearch?raw:'';
 let seeds=[],todo=[];
 if(more){todo=result.todo.slice();seeds=[...result.seeds]}
 else if(isSearch){
  if(!q)return toast(L('یه اسم وارد کن','Enter a name'));
  historyList=[q,...historyList.filter(s=>s!==q)].slice(0,12);save('history',historyList);
  seeds=[...new Set([...sources.map(u=>new URL(u).origin),'https://behmusics.com'])].slice(0,6);
  todo=seeds.map(s=>s+'/?s='+enc(q))
 }else{
  const url=cleanURL(site.includes('://')?site:'https://'+site);
  if(!url)return toast(L('آدرس HTTPS معتبر وارد کن','Enter a valid HTTPS address'));
  site=url;todo=[url];
  if(!/\.mp4$/i.test(new URL(url).pathname))sources=[url,...sources.filter(s=>s!==url)].slice(0,30);save('sources',sources)
 }
 const r={query:more?result.query:q,tab:isSearch?1:2,todo,continuing:more,seeds:new Set(seeds),pages:0,errors:0,dead:0,fresh:0,urls:new Set(),max:isSearch?48:opt.depth,probes:more?result.probes.slice():[],visited:more?result.visited:new Set(),queued:new Set(todo),hits:more?result.hits:new Set()};
 run=r;
 if(q&&!more)for(const t of tracks.values())if(matches(q,[t.title,t.artist,t.album].join(' ')))candidate(r,t);
 scope=r.hits;result=null;discover(r);go(r.tab)
}
function finish(r){
 
 result=r;run=null;persist();updateLive();
 if(tab===r.tab||tab===4)results()
}
function submit(list,chosen=''){
 const items=list.map((t,i)=>{
  const q=chosen||best(t);
  return {key:t.key,title:(opt.numbered?String(i+1).padStart(3,'0')+' - ':'')+[t.artist,t.title].filter(Boolean).join(' - '),url:t.links[q],quality:q,size:t.sizes[q]||-1,folder:opt.folder||t[opt.group==='cat'?'custom':opt.group]||cat(t),wifi:opt.wifi}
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
 if(tab===3)main.innerHTML=downloads();else results();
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
function details(t){
 pop(esc(t.title),`<p dir="auto">${esc([t.artist,t.album,t.source].filter(Boolean).join(' · '))}</p>
 <div class="row">${btn('listen',icon('play')+L('پخش آهنگ','Play track'),'fill',t.key)}${btn('like',icon('heart')+L('محبوب','Favorite'),fav.has(t.key)?'liked':'',t.key)}</div>
 ${btn('only',L('فقط همین آهنگ رو پخش کن','Play only this track'),'wide',t.key)}
 ${Object.keys(t.links).map(q=>btn('quality',icon('down')+' '+quality(t,q)+' '+bytes(t.sizes[q]),'primary wide',q)).join('')}
 ${field('category',L('دسته دلخواه','Custom category'),cat(t))}${btn('category',L('ذخیره دسته','Save category'),'wide')}`);
 dialog.dataset.key=t.key
}


$('#info').onclick=settings;
document.addEventListener('input',e=>{
 const x=e.target;
 if(x.id==='filter'){filter=x.value;limit=40;selected.clear();delayed(x,results)}
 if(x.id==='q')query=x.value;
 if(x.id==='site')site=x.value.trim();
 if(x.id==='findArtist')delayed(x,()=>paintArtists(x.value));
 if(x.id==='findAlbum')delayed(x,()=>paintAlbums(x.value));
 if(x.id==='shelfSearch')delayed(x,showShelf)
 if(x.id==='album'){limit=40;album=x.value;selected.clear();results()}
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&['q','site'].includes(e.target.id)){e.target.blur();begin(e.target.id==='q')}});
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-a]');if(!el)return;
 const {a,v}=el.dataset,i=+v,t=tracks.get(v);
 switch(a){
 case 'go':go(i);break;
 case 'artists':case 'artistSearch':artistPicker(a==='artistSearch');break;
 case 'resetArtist':$('#findArtist').value='';paintArtists('');$('#findArtist').focus();break;
 case 'artistChoice':artistFilter=v;album='';mode='';filter='';if($('#filter'))$('#filter').value='';selected.clear();limit=40;dialog.close();results();break;
 case 'shelf':shelfMode='all';musicShelf();break;
 case 'files':explainOnce('files',()=>Nava.pick());break;
 case 'later':closeAccess();break;
 case 'allowAccess':{const action=acceptAction;closeAccess();action?.();break}
 case 'permission':askAccess(v);break;
 case 'removeFile':Nava.forgetFile(v);readShelf();showShelf();break;
 case 'shelfMode':shelfMode=v;
 dialog.querySelectorAll('[data-a=shelfMode]').forEach(x=>x.classList.toggle('active',x.dataset.v===v));
 showShelf();break;
 case 'playShelf':launchList(shelf,i);break;
 case 'drive':if(!dialog.classList.contains('driving')||!dialog.open)drive();break;
 case 'streamDrive':launchList(songList(),0);break;
 case 'normal':if(!car)break;car=false;save('car',false);showPlayer();break;
 case 'bluetooth':outputPanel();break;
 case 'pair':Nava.bluetoothSettings();break;
 case 'voiceSearch':explainOnce('speech',()=>{searchVoice=true;Nava.findSong(en?'en-US':'fa-IR')});break;
 case 'guide':voiceGuide();break;
 case 'privacy':privacyPanel();break;
 case 'exportPrefs':archivePrefs();break;
 case 'restorePrefs':explain('folder',L('انتخاب پشتیبان','Choose backup'),L('فایل JSON نواچین رو انتخاب کن. قبل از تغییر تنظیمات ازت تأیید می‌گیریم.','Select a NavaChin JSON file. Review before applying.'),L('انتخاب فایل','Choose file'),()=>Nava.backup(''));break;
 case 'tryVoice':closeAccess();
 case 'voice':explainOnce('speech',()=>{searchVoice=false;Nava.listen(voiceLang)});break;
 case 'timer':openTimer();break;
 case 'setTimer':{
  const minutes=Number(digits($('#sleepMinutes').value,true));
  if(!/^[0-9]+$/.test(digits($('#sleepMinutes').value,true))||!Number.isInteger(minutes)||minutes<1||minutes>720){$('#sleepError').hidden=false;$('#sleepMinutes').focus();break}
  Nava.music('sleep',String(minutes));showPlayer();break
 }
 case 'extras':playerExtras();break;
 case 'jump':case 'single':case 'sleep':Nava.music(a,v);showPlayer();break;
 case 'clearStats':case 'clearHistory':{
  const stats=a==='clearStats';
  explain('bins',stats?L('آمار شنیدن پاک بشه؟','Clear play counts?'):L('سابقه جستجو پاک بشه؟','Clear search history?'),
   L('این کار قابل برگشت نیست. فایل آهنگ‌ها دست‌نخورده می‌مونه.','This cannot be undone. Your music files will stay intact.'),L('پاک کن','Clear'),()=>{
    if(stats)Nava.clearStats();else{historyList=[];save('history',[]);draw()}
   });
  break
 }
 case 'expandDock':expandDock();break;
 case 'close':dialog.close();break;
 case 'profile':settings();break;
 case 'about':about();break;
 case 'save':
  if(!validFolder($('#folder').value.trim())){explain('folder',L('نام پوشه معتبر نیست','Invalid folder name'),L('یک نام ساده تا ۱۲۸ حرف وارد کن، بدون علامت مسیر.','Choose a single folder name, up to 128 characters.'),L('باشه','OK'),()=>$('#folder').focus());break}
  voiceLang=$('#voiceLang').value;save('voiceLang',voiceLang);en=!!+$('#lang').value;save('en',en);
  for(const k of ['theme','quality','group','folder'])opt[k]=$('#'+k).value.trim();
  for(const k of ['wifi','numbered'])opt[k]=$('#'+k).checked;
  for(const k of ['depth','parallel'])opt[k]=+$('#'+k).value;
  reactAudio=$('#reactAudio').checked&&permission('mic')==='on';
  save('reactAudio',reactAudio);pendingWave=false;
  save('options',opt);dialog.close();reset();draw();translateNumbers(document.body);break;
 case 'link':Nava.open([git,'https://instagram.com/mage.code','https://mehdieslami.ir',git+'/releases',support][i]);break;
 case 'share':Nava.share();break;

 case 'history':if(!accessDialog.open&&historyList[i]){query=historyList[i];begin(true)}break;
 case 'scan':begin(false);break;
 case 'search':begin(true);break;
 case 'source':site=sources[i];begin(false);break;
 case 'forget':sources.splice(i,1);save('sources',sources);draw();break;
 case 'stop':if(run)finish(run);break;
 case 'continue':begin(result.tab===1,true);break;
 case 'favorites':go(4);mode='★';results();break;
 case 'fav':fav.has(v)?fav.delete(v):fav.add(v);save('fav',[...fav]);results();break;
 case 'mode':mode=v;selected.clear();limit=40;results();break;
 case 'sort':limit=40;sort=sort==='new'?'name':sort==='name'?'size':'new';results();break;
 case 'page':limit=Math.max(40,limit+40*i);if(tab===3)main.innerHTML=downloads();else results();
  $(tab===3?'.transfer':'.songs')?.scrollIntoView({block:'start'});break;
 case 'albums':albumPicker();break;
 case 'chooseAlbum':album=v;limit=40;selected.clear();dialog.close();results();break;
 case 'toggle':{
  const chosen=!selected.has(v);
  if(chosen)selected.add(v);else selected.delete(v);
  el.closest('.song').classList.toggle('chosen',chosen);
  el.innerHTML=icon(chosen?'check':'note');
  const batch=$('#results [data-a=batch]');
  if(batch)batch.textContent=(selected.size?L('دانلود انتخاب‌ها','Download selected'):L('دانلود همه','Download all'))+' · '+num(selected.size||resultCount);
  break
 }
 case 'details':details(t);break;
 case 'quality':submit([tracks.get(dialog.dataset.key)],v);break;
 case 'category':libraryDirty=true;tracks.get(dialog.dataset.key).custom=$('#category').value.trim();persist();mode='';dialog.close();results();break;
 case 'savePlaying':submit([t]);break;
 case 'one':submit([t]);break;
 case 'batch':review(visible().filter(t=>!selected.size||selected.has(t.key)));break;
 case 'pick':pop(L('چند آهنگ اول؟','How many from the top?'),'<input id="count" type="text" inputmode="numeric" min="1" value="100">'+btn('select',L('انتخاب','Select'),'wide primary')+btn('all',L('همه','All'),'wide')+btn('none',L('لغو انتخاب','Clear selection'),'wide'));break;
 case 'select':case 'all':case 'none':
  selected=new Set(visible().slice(0,a==='all'?Infinity:a==='none'?0:Math.max(0,Number(digits($('#count').value,true)))).map(t=>t.key));dialog.close();results();break;
 case 'old':Nava.play(+v);break;
 case 'play':startMusic(v,true);break;
 case 'only':startMusic(v,false,true);break;
 case 'listen':startMusic(v,false);break;
 case 'like':fav.has(v)?fav.delete(v):fav.add(v);save('fav',[...fav]);el.classList.toggle('liked',fav.has(v));results();break;
 case 'support':Nava.open(support);break;
 case 'dismiss':case 'quit':persist();Nava.exit(a==='quit');break;
 case 'fullPlayer':showPlayer();break;
 case 'music':Nava.music(v,'');if(v==='stop'){dialog.close();mount({})}break;
 case 'pauseAll':case 'resumeAll':
  Nava.action(a==='pauseAll'?'pause':'resume','');
  toast(a==='pauseAll'?L('در حال توقف دانلودها…','Pausing downloads…'):L('در حال ادامه دانلودها…','Resuming downloads…'));
  setTimeout(refresh,240);break;
 case 'clear':case 'pause':case 'resume':case 'cancel':case 'retry':case 'first':Nava.action(a,v);setTimeout(refresh,240);break
 }
});
function receive(){
 const s=Nava.shared();if(s==='#player'){pollPlayer();if(now.title)showPlayer();return}if(s==='#queue')go(3);
 const url=s.match(/https:\/\/\S+/);if(url){site=url[0];go(2)}
}
function refresh(){
 if(document.hidden)return;
 network();
 if(tab===3&&!dialog.open){
  if(syncJobs())main.innerHTML=downloads()
 }
 if(run){
  updateLive();
  if((run.tab===tab||tab===4)&&run.changed&&!dialog.open&&!['SELECT','INPUT'].includes(document.activeElement.tagName)){
   run.changed=false;results()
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
 const name=artistFilter||L('همه خواننده‌ها','All artists');
 return `<div class="artistBar">${btn('artists',icon('artist')+'<bdi>'+esc(name)+'</bdi><small>'+num(artists.length)+'</small>'+icon('chevron'),'fill')}${mini('artistSearch','search',L('جستجوی خواننده','Find artist'))}</div>`
}
function artistPicker(focus){
 const rows=tab===4?[...tracks.values()]:[...(scope||[])].map(k=>tracks.get(k)).filter(Boolean);
 const counts=new Map();
 for(const t of rows)if(t.artist)counts.set(t.artist,(counts.get(t.artist)||0)+1);
 const cmp=new Intl.Collator(en?'en':'fa',{sensitivity:'base'}).compare;
 artistRows=[...counts].sort((a,b)=>cmp(a[0],b[0]));
 pop(L('انتخاب خواننده','Choose artist'),`<div class="bar">${icon('search')}${field('findArtist',L('اسم خواننده رو بنویس','Search artists'))}${mini('resetArtist','close',L('پاک‌کردن','Clear'))}</div><div id="artistRows"></div>`);
 paintArtists('');
 if(focus)$('#findArtist').focus()
}
function paintArtists(value){
 const q=digits(value,true);
 const found=value?artistRows.filter(([name])=>matches(q,digits(name,true))):artistRows;
 const list=$('#artistRows');
 if(!found.length){list.onscroll=null;list.innerHTML=empty('search',L('خواننده‌ای پیدا نشد','No matching artist'));return}
 windowRows(list,[null,...found],78,(item,i)=>!item?btn('artistChoice',icon('list')+L('همه خواننده‌ها','All artists')+(!artistFilter?icon('check'):''),'allArtists wide'):artistItem(item,i));
}
function artistItem([name,count],i=0){return btn('artistChoice',`<span class="avatar shade${i%4}">${esc(Array.from(name.trim())[0]?.toUpperCase()||'♪')}</span><span class="fill"><bdi>${esc(name)}</bdi><small>${num(count)} ${L('آهنگ','tracks')}</small></span>${artistFilter===name?icon('check'):''}`,'artistRow '+(artistFilter===name?'active':''),name)}
function ranked(songs,stats=historyStats()){
 return songs.slice().sort((a,b)=>(Number(stats[b.key])||0)-(Number(stats[a.key])||0))
}
function songList(localOnly=false,stats=historyStats()){
 const saved=currentJobs().filter(j=>j.state==='done').map(j=>({id:j.id,title:j.title,key:j.key}));
 const files=JSON.parse(Nava.local?Nava.local():'[]').map(t=>({...t,id:t.key}));
 const songs=new Map([...saved,...files].map(t=>[t.key,t]));
 if(!localOnly)for(const t of tracks.values())if(!songs.has(t.key))songs.set(t.key,{key:t.key,title:[t.artist,t.title].filter(Boolean).join(' – '),url:t.links[best(t)]});
 return ranked([...songs.values()],stats)
}
function readShelf(){
 shelfScores=historyStats();
 shelfSource=songList(false,shelfScores);
 for(const t of shelfSource)t.artist=tracks.get(t.key)?.artist
}
function musicShelf(){
 readShelf();
 pop(L('پخش‌کننده','Player'),`<div class="row shelfActions">${btn('files',icon('plus')+L('از گوشی','Add files'),'fill')}${btn('drive',icon('car')+L('ماشین','Car mode'),'fill')}</div>
 <div class="bar">${icon('search')}${field('shelfSearch',L('جستجو در آهنگ‌ها','Filter tracks'))}${mini('voiceSearch','mic',L('جست‌وجوی صوتی','Voice search'),'','accent')}</div>
 <div class="chips">${[['all',L('همه','All')],['offline',L('آفلاین','Offline')],['fav',L('محبوب‌ها','Favorites')],['hits',L('پراستماع','Top plays')]].map(([k,t])=>btn('shelfMode',t,k===shelfMode?'active':'',k)).join('')}</div>
 <div id="shelfRows"></div>`);
 showShelf()
}
function showShelf(){
 const scores=shelfScores,test=searchTest($('#shelfSearch').value);
 shelf=shelfSource.filter(t=>(shelfMode!=='offline'||t.id)&&test(t)&&(shelfMode!=='fav'||fav.has(t.key))&&(shelfMode!=='hits'||scores[t.key]>0));
 $('#shelfRows').innerHTML=shelf.length?btn('playShelf',icon('play')+L('پخش از اول فهرست','Play from top')+' · '+num(shelf.length),'primary wide','0')+
 '<div class="shelfList"></div>':empty('note',L('اینجا هنوز آهنگی نیست','No tracks here yet'),L('از گوشی فایل اضافه کن یا یه آهنگ جستجو کن.','Add files or search for music.'))
 if(shelf.length)windowRows($("#shelfRows .shelfList"),shelf,88,(s,i)=>`<div class="row song">${mini('playShelf','play',L('پخش','Play'),i,'accent')}<button data-a="playShelf" data-v="${i}" class="fill track"><b dir="auto">${esc(s.title)}</b><small>${s.id?L('آفلاین','Offline'):L('آنلاین','Online')}${scores[s.key]?' · '+num(scores[s.key])+L(' بار پخش',' plays'):''}</small></button>${s.id?.startsWith('file:')?mini('removeFile','close',L('حذف از فهرست','Remove from list'),s.id):''}</div>`)
}
function imported(count){
 shelfMode='offline';musicShelf();
 if(!+count)$('#shelfRows').insertAdjacentHTML('afterbegin','<p>'+L('فایل تازه‌ای اضافه نشد.','No new files added.')+'</p>')
}
function launchList(songs,i,single=false){
 if(!songs.length||!songs[i])return;
 if(now.key===songs[i].key&&now.title&&!single){if(!now.playing)Nava.music('play','');showPlayer();return}
 const first=songs[i],offlineNow=Nava.network()==='offline';
 const rest=songs.filter(s=>s.key!==first.key&&(!offlineNow||s.id));
 songs=[first,...(songs===shelf?rest:ranked(rest))];
 opening=true;lastPlayer='';
 mount({...first,local:!!first.id,ms:0,duration:0});
 showPlayer();
  const withTags=songs.map(s=>{const t=tracks.get(s.key);return t?{...s,artist:t.artist,album:t.album}:s});
 Nava.music('start',JSON.stringify({songs:withTags,index:0,en,single}));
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
function voiceResult(raw){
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
 const query=raw.replace(/^(?:search for |search |find |جستجو کن |جستجو |بگرد دنبال )/i,'');
 if(query!==raw&&query){shelfMode='all';musicShelf();$('#shelfSearch').value=digits(query);showShelf();return}

 const cmd=commandFor(raw);
 if(cmd){if($('.speak small'))$('.speak small').textContent=raw;Nava.music(cmd,'');return}
 const msg=raw==='#missing'?L('سرویس تشخیص گفتار روی این گوشی در دسترس نیست.','Speech recognition is unavailable.'):L('دستور رو متوجه نشدم.','Command not recognized.');
 if($('.speak small'))$('.speak small').textContent=msg;else if($('.voiceHint'))$('.voiceHint').textContent=msg;else toast(msg)
}
function playerExtras(){
 const list=JSON.parse(Nava.queueView?Nava.queueView():'[]');
 pop(L('صف پخش','Up next'),`${btn('fullPlayer',icon('arrow')+L('برگشت به پخش','Back to player'),'wide')}
 ${btn('single',L('فقط همین آهنگ','Play only this track')+(now.single?' ✓':''),'wide '+(now.single?'active':''))}
 ${btn('timer',icon('clock')+L('تایمر خواب','Sleep timer'),'wide')}
 <div class="shelfList"></div>`);
 windowRows(dialog.querySelector('.shelfList'),list,62,(t,i)=>btn('jump','<bdi>'+esc(t)+'</bdi>','wide '+(i===now.index?'active':''),i),now.index)
}

const support='https://t.me/Mr_MehdiEslami';
Object.assign(paths,{
 prev:'M5 5v14M19 5 8 12l11 7z',next:'M19 5v14M5 5l11 7-11 7z',
 repeat:'M3 11V8a3 3 0 0 1 3-3h14m-3-3 3 3-3 3m4 5v3a3 3 0 0 1-3 3H4m3-3-3 3 3 3',
 shuffle:'M3 5h3c6 0 6 14 12 14h3m-3-3 3 3-3 3M3 19h3q2 0 4-4M14 9q2-4 4-4h3m-3-3 3 3-3 3'
});
let now={},lastPlayer='',opening=false;
function exitPrompt(){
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
 const index=songs.findIndex(s=>offline?s.id===v:s.key===v);
 launchList(songs,index,single)
}
function openTimer(){
 const options=[1,15,30,45,60,90];
 pop(L('تایمر خواب','Sleep timer'),`<section class="sleepPanel">
 <div class="timerState" id="timerState"></div>
 <div class="presets">${options.map(n=>btn('sleep',num(n)+L(' دقیقه',' min'),n===30?'primary':'',n)).join('')}</div>
 <label for="sleepMinutes">${L('زمان دلخواه به دقیقه','Custom minutes')}</label>
 <div class="row"><input class="fill" type="text" inputmode="numeric" id="sleepMinutes" min="1" max="720" placeholder="1 – 720">${btn('setTimer',L('تنظیم','Set'),'primary')}</div>
 <p hidden id="sleepError" class="warning">${L('یه عدد بین ۱ تا ۷۲۰ وارد کن.','Enter 1 to 720 minutes.')}</p>
 ${btn('sleep',L('پایان همین آهنگ','End of this track'),'wide',-1)}
 <p>${L('در حالت زمان‌دار، صدا توی ۸ ثانیه آخر آروم کم می‌شه و پخش مکث می‌کنه.','Timed playback fades over the final 8 seconds, then pauses.')}</p>
 ${btn('sleep',L('خاموش کردن تایمر','Turn timer off'),'wide',0)}
 ${btn('fullPlayer',L('برگشت به پخش','Back to player'),'wide text')}
 </section>`);
 syncClocks()
}
function timerText(){
 return now.stopAtEnd?L('پایان آهنگ','Track end'):now.sleep>0?clock(Math.ceil(now.sleep/1000)*1000):''
}
const musicBtn=(op,i,t,c='')=>mini('music',i,t,op,c);
const clock=ms=>{
 const t=Math.max(0,Math.floor((ms||0)/1000));
 const pad=x=>String(x).padStart(2,'0');
 return (t>=3600?Math.floor(t/3600)+':'+pad(Math.floor(t/60)%60):Math.floor(t/60))+':'+pad(t%60)
};
let previewSeek=null,seekPending=null;
function timeline(id){
 return `<div class="timeline" dir="ltr">
 <div class="railWrap"><canvas class="wave" aria-hidden="true"></canvas><input id="${id}" class="scrubber" type="range" dir="ltr" min="0" max="1" value="0" step="1" disabled aria-label="${L('موقعیت پخش','Playback position')}"></div>
 <div class="readout"><span class="passed">0:00</span><span class="length">–:––</span><span class="remaining">–:––</span></div></div>`
}
function syncClocks(){
 const timer=timerText();
 if($('#timerState'))$('#timerState').textContent=timer||L('تایمر خاموشه','Timer off');
 if($('#sleepLabel')){
  $('#sleepLabel').textContent=timer||L('تایمر خواب','Sleep timer');
  $('#sleepLabel').parentElement.classList.toggle('active',!!timer)
 }
 if($('#dockTimer'))$('#dockTimer').hidden=!timer;

 const length=Math.max(0,Number(now.duration)||0);
 const wait=seekPending&&seekPending.key===now.key&&performance.now()<seekPending.until;
 if(!wait||Math.abs(now.ms-seekPending.ms)<750)seekPending=null;
 const position=Math.max(0,Math.min(length,previewSeek??seekPending?.ms??now.ms??0));
 const formatted=digits(clock(position)),total=digits(clock(length));
 dockPanel.style.setProperty('--played',(length?position*100/length:0)+'%');
 for(const box of document.querySelectorAll('.timeline')){
  const slider=box.querySelector('input');
  slider.disabled=!length||!now.ready;
  slider.max=length||1;
  if(+slider.value!==position)slider.value=position;
  slider.style.setProperty('--pos',(length?position*100/length:0)+'%');
  slider.setAttribute('aria-valuetext',length?formatted+L(' از ',' of ')+total:L('زمان نامشخص','Unknown duration'));
  box.querySelector('.passed').textContent=formatted;
  box.querySelector('.length').textContent=length?total:'–:––';
  box.querySelector('.remaining').textContent=length?'−'+clock(Math.max(0,Math.floor(length/1000)-Math.floor(position/1000))*1000):'–:––'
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
function showPlayer(){
 if(!now.title)return;
 previewSeek=null;
 const switching=dialog.open&&dialog.classList.contains('screen');
 dialog.className='screen'+(car?' driving':'');
 const mode=`<div class="switcher" role="group" aria-label="${L('حالت پخش','Player mode')}">
 ${btn('normal',icon('note')+L('حالت عادی','Normal'),!car?'chosenMode':'')}
 ${btn('drive',icon('car')+L('ماشین','Car'),car?'chosenMode':'')}</div>`;
 const controls=`<div class="transport" dir="ltr">
 ${car?'':musicBtn('shuffle','shuffle',L('تصادفی','Shuffle'))}
 ${musicBtn('prev','prev',L('قبلی','Previous'))}
 ${musicBtn('toggle','play',L('پخش یا مکث','Play or pause'),'primary')}
 ${musicBtn('next','next',L('بعدی','Next'))}
 ${car?'':musicBtn('repeat','repeat',L('تکرار آهنگ','Repeat track'))}
 </div>`;
 const tools=car?voicePanel():
 `<div class="playerTools">
 ${btn('timer',icon('clock')+'<span id="sleepLabel"></span>','timerKey')}
 ${mini('voice','mic',L('فرمان صوتی','Voice command'))}
 ${mini('extras','list',L('صف پخش و تایمر خواب','Queue and sleep timer'))}
 <span id="saveSong"></span>
 ${musicBtn('stop','close',L('توقف پخش','Stop playback'))}
 </div>`;
 dialog.innerHTML=`<div class="playerHead">
 ${mini('close','chevron',L('کوچک کردن','Minimize'))}${mode}
 ${mini('bluetooth','bluetooth',L('صدای ماشین','Car audio'))}</div>
 <section id="${car?'carPlayer':'player'}" class="playerBody">
 ${car?'<div class="roadArt" aria-hidden="true"><div class="sleeve"><div class="disc"></div></div></div>':'<div class="artBox"><div class="sleeve"><div class="disc"></div></div></div>'}
 <div class="trackInfo"><h2 id="songtitle" dir="auto"></h2><small id="source"></small> <span class="playOrder" dir="ltr"></span></div>
 ${timeline('seek')}${controls}${tools}
 <small class="voiceHint"></small></section>`;
 dialog.querySelectorAll('.switcher button').forEach(b=>b.setAttribute('aria-pressed',String(b.classList.contains('chosenMode'))));
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;lockPage();
 if(switching&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const direction=(en?1:-1)*(car?-1:1);
  $('.chosenMode').animate([{transform:'translateX('+direction*100+'%)'},{transform:'translateX(0)'}],{duration:225,easing:'ease-out'});
  $('.playerBody').animate([{opacity:.55},{opacity:1}],{duration:190})
 }
 paint(true)
}
function mount(s){
 if(now.key!==s.key){previewSeek=null;seekPending=null}
 const resetDock=now.playing!==s.playing||!s.title||!now.title;
 now=s;
 if(resetDock)expandDock();
 const dock=$('#dock');
 dock.hidden=!s.title;document.body.classList.toggle('hasPlayer',!!s.title);
 if(!s.title){dock.innerHTML='';return}
 if(!$('#miniSeek'))dock.innerHTML=`${btn('expandDock','<span class="meterBars"><i></i><i></i><i></i><i></i><i></i></span>','bubble','',L('باز کردن مینی‌پلیر','Expand mini player'))}<div class="dockRow">
 ${musicBtn('toggle','play',L('پخش یا مکث','Play or pause'),'primary')}
 <span id="dockTimer" hidden>${icon('clock')}</span>${btn('fullPlayer','<bdi></bdi>','text fill')}
 ${musicBtn('next','next',L('بعدی','Next'))}
 ${musicBtn('stop','close',L('توقف','Stop'))}</div>${timeline('miniSeek')}`;
 $('#dock bdi').textContent=s.title;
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
 const token=/^[a-f0-9-]{36}$/.test(now.cover||'')?now.cover:'';
 const key=dialog.open&&dialog.classList.contains('screen')?token:'';
 if(dialog.dataset.cover===key)return;
 dialog.dataset.cover=key;
 if(key)dialog.style.setProperty('--art','url("cover/'+key+'")');
 else dialog.style.removeProperty('--art')
}
function paint(changed){
 applyArt();updateRoute();
 syncClocks();
 if(!dialog.open||!dialog.classList.contains('screen')||!now.title||!changed)return;
 const body=$('.playerBody');
 $('#songtitle').textContent=now.title;
 const status=!now.ready?L('در حال آماده‌سازی…','Loading…'):!now.playing?L('مکث','Paused'):car?L('در حال پخش','Playing'):now.local?L('از حافظه گوشی','On device'):L('پخش آنلاین','Streaming');
 $('#source').textContent=[status,outputName()].filter(Boolean).join(' · ');
 $('.playerHead [data-a=bluetooth]').classList.toggle('linked',now.route==='bt');
 $('.playOrder').textContent=now.count?(now.index+1)+' / '+now.count:'';
 body.classList.toggle('spinning',!!now.playing);
 body.querySelector('[data-v=toggle]').innerHTML=icon(now.playing?'pause':'play');
 if(car)return;
 for(const name of ['shuffle','repeat']){
  const b=body.querySelector('[data-v='+name+']');b.classList.toggle('active',!!now[name]);b.setAttribute('aria-pressed',String(!!now[name]))
 }
 $('.voiceHint').textContent=[now.single?L('فقط این آهنگ','Single track'):'',''].filter(Boolean).join(' · ');
 $('#saveSong').innerHTML=!now.local&&tracks.has(now.key)&&!jobs.some(j=>j.key===now.key)?mini('savePlaying','down',L('دانلود این آهنگ','Download track'),now.key):''
}
function lockPage(){
 document.documentElement.classList.toggle('dialogOpen',dialog.open||accessDialog.open)
}
dialog.addEventListener('close',()=>{
 if(!dialog.open){
  dialog.replaceChildren();shelfSource=[];shelf=[];shelfScores={};artistRows=[];
 }
 applyArt();previewSeek=null;lockPage();syncClocks()});
function pollPlayer(){
 if(document.hidden||opening||!Nava.now)return;
 const json=Nava.now();
 if(json===lastPlayer){if(seekPending)syncClocks();return;}
 lastPlayer=json;
 const s=JSON.parse(json);
 if(s.building)return;
 if(s.error||!s.title){
  if($('#player')||$('#carPlayer'))dialog.close();
  if(s.error&&now.title)toast(L('پخش نشد. لینک یا فایل رو بررسی کن.','Could not play this track. Check the file or link.'));
  mount({});return
 }
 if(['route','cover','key','title','playing','ready','repeat','shuffle','local','single'].some(k=>now[k]!==s[k])||Math.ceil(now.sleep/60000)!==Math.ceil(s.sleep/60000))mount(s);
 else {now=s;paint(false)}
}


const intro=$('#splash');
if(Nava.showIntro?.()&&!sessionStorage.shown){
 sessionStorage.shown='1';
 if(en)intro.querySelector('span').textContent='Your music, in one place';
 intro.hidden=false;
 const finish=()=>intro.remove();
 intro.addEventListener('animationend',e=>{if(e.animationName==='introExit')finish()});
 setTimeout(finish,matchMedia('(prefers-reduced-motion: reduce)').matches?710:3000)
}else intro.remove()
// Keep machine values, links and file paths intact. Localize the displayed text only.
function digits(text,english=en){
 return text.replace(/[0-9۰-۹٠-٩]/g,d=>String.fromCharCode((english?48:1776)+(d.charCodeAt(0)&15)))
}
function translateNumbers(root){
 if(root.nodeType===3){
  const value=digits(root.data);
  if(value!==root.data)root.data=value;
  return
 }
 if(root.nodeType!==1||root.matches('script,style,textarea'))return;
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
function openedAudio(json){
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
  if(!reduced.matches){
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
const placeObserver=new ResizeObserver(placeDock);
placeObserver.observe(dockPanel);
placeObserver.observe($('nav'));
dialog.addEventListener('close',expandDock);
document.addEventListener('visibilitychange',expandDock);
let reactAudio=get('reactAudio',false),capturing=false;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let phase=0,amplitude=0,previous=null;
function animateWave(){
 const active=now.playing&&!document.hidden&&!reduced.matches&&
  (dialog.open?dialog.classList.contains('screen'):!document.body.classList.contains('folded'));
 const canvas=active?$(dialog.open?'dialog canvas.wave':'#dock canvas.wave'):null;
 if(capturing&&(!canvas||!reactAudio)){Nava.stopMeter?.();capturing=false}
 if(!canvas){
  if(previous){previous.width=previous.width;previous=null}
  return
 }
 previous=canvas;
 const w=canvas.clientWidth,h=canvas.clientHeight;
 if(!w||!h)return;
 if(canvas.width!==2*w||canvas.height!==2*h){canvas.width=w*2;canvas.height=h*2}
 let level=-1;
 if(reactAudio&&Nava.level){level=Nava.level();capturing=true}
 phase+=.33;
 amplitude+=((level<0 ? .46+.15*Math.sin(phase*.6):Math.min(1,level/70))-amplitude)*.55;
 const ctx=canvas.getContext('2d');
 ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,w,h);
 const pos=+canvas.nextElementSibling.value/+canvas.nextElementSibling.max;
 ctx.fillStyle=getComputedStyle(canvas).color;
 for(let x=2;x<w;x+=5){
  const size=amplitude*(h-2)*(.16+.48*Math.abs(Math.sin(x*.13+phase))+.36*Math.sin(x*.045-phase)**2);
  ctx.globalAlpha=x<w*pos ? .72:.25;
  ctx.fillRect(x,(h-size)/2,2.4,size)
 }
}
setInterval(animateWave,65);

draw();receive();setInterval(refresh,850);
setInterval(pollPlayer,500);
document.addEventListener('visibilitychange',refresh);
window.addEventListener('pagehide',persist);

new ResizeObserver(()=>document.documentElement.style.setProperty('--navHeight',$('nav').offsetHeight+'px')).observe($('nav'));

function detailsPanel(title,body){
 accessDialog.innerHTML=`<h2 id="accessHeading">${title}</h2>${body}${btn('later',L('برگشت','Back'),'wide')}`;
 accessDialog.showModal();accessDialog.scrollTop=0;lockPage()
}
function voicePanel(){
 const fa=voiceLang==='fa-IR';
 return `<div class="voiceKey">
 ${btn('voice',icon('mic')+`<span>${L('لمس کن و بگو','Tap and say')}<small dir="auto" aria-live="polite">${fa?'«آهنگ بعدی»':'“Next track”'}</small></span>`,'speak','',L('فرمان صوتی','Voice command'))}
 ${btn('guide',icon('info')+L('راهنما','Guide'),'guideKey')}</div>`
}
function voiceGuide(){
 const fa=($('#voiceLang')?.value||voiceLang)==='fa-IR';
 const examples=fa?['پخش کن','مکث','توقف','بعدی','قبلی','جستجو کن داریوش']:['Play','Pause','Stop','Next','Previous','Search for Adele'];
 const meanings=en?['Play / resume','Pause here','Back to start','Next track','Previous track','Search library']:['پخش یا ادامه','مکث در همین نقطه','توقف و برگشت به اول','آهنگ بعدی','آهنگ قبلی','جست‌وجو در آهنگ‌ها'];
 detailsPanel(L('با صدا کنترل کن','Voice controls'),`<p>${L('میکروفون رو بزن، منتظر نشانهٔ شنیدن بمون و یکی از این جمله‌ها رو بگو. برای هر فرمان دوباره میکروفون رو بزن.','Tap the mic, wait for the listening prompt and say one phrase. Tap again for each command.')}</p>
 <div class="phrases">${examples.map((x,i)=>`<div><bdi>${x}</bdi>${meanings[i]}</div>`).join('')}</div>
 <p>${L('زبان فرمان‌ها رو از تنظیمات، بخش «پخش و صدا» انتخاب کن. سرویس گفتار گوشی ممکنه صدات رو برای پردازش آنلاین بفرسته. راهنما رو وقتی ماشین پارکه بخون.','Set the command language in Settings → Playback & sound. Your speech provider may process audio online. Read this guide while parked.')}</p>`+
 (dialog.classList.contains('screen')?btn('tryVoice',icon('mic')+L('امتحان کن','Try a command'),'primary wide'):''))
}
function privacyPanel(){
 const items=en?[
 ['On your phone','The library, saved sites, recent searches, likes, play counts and queue stay on this device. Clear searches and play counts separately in Settings. Removing the app does not remove exported files or public downloads.'],
 ['Online services','Search terms and your IP can reach search providers and saved sites. Streaming and downloads contact the file host. No NavaChin account, advertising SDK or analytics service.'],
 ['Sound & files','Speech recognition runs on request through your phone’s provider, which may send audio online. The optional wave reads player output locally. The system picker grants access to selected files. Backups are plain JSON.'],
 ['Credits & brand','Keep the MIT copyright and license in distributed copies. Do not publish the official NavaChin app or reuse its branding without crediting Mehdi Eslami / mage.code. Do not present forks as official.']
 ]:[
 ['روی گوشی خودت','کتابخانه، منابع، جست‌وجوها، محبوب‌ها، دفعات پخش و صف روی گوشی ذخیره می‌شن. سابقه جست‌وجو و آمار پخش رو جداگانه از تنظیمات پاک کن. با حذف برنامه، دانلودهای عمومی و بکاپ‌ها باقی می‌مونن.'],
 ['ارتباط با اینترنت','موقع جست‌وجو، عبارت جست‌وجو و آدرس اینترنتی تو ممکنه به موتور جست‌وجو و سایت‌های ذخیره‌شده برسه. پخش و دانلود هم به میزبان فایل وصل می‌شن. نواچین حساب کاربری، تبلیغات و سرویس آمارگیری نداره.'],
 ['صدا و فایل‌ها','سرویس گفتار گوشی فقط با درخواست تو باز می‌شه و ممکنه صدا رو آنلاین پردازش کنه. موج صدا خروجی پلیر رو روی گوشی تحلیل می‌کنه. دسترسی فایل‌ها با انتخاب خودته. فایل پشتیبان رمزگذاری نمی‌شه.'],
 ['نام سازنده و برند','در نسخه‌های توزیع‌شده، متن مجوز MIT و حق نشر رو حفظ کن. بازنشر نسخه رسمی یا استفاده از هویت بصری نواچین بدون ذکر مهدی اسلامی و mage.code ممنوعه. نسخه تغییر‌یافته رو رسمی معرفی نکن.']];
 detailsPanel(L('حریم خصوصی و حقوق سازنده','Privacy & credits'),items.map(([t,s])=>`<article><b>${t}</b><p>${s}</p></article>`).join(''))
}
function switchDock(next){
 const animate=next!==folded()&&!dockPanel.hidden&&!dialog.open&&!reduced.matches;
 const from=animate&&dockPanel.getBoundingClientRect();
 document.body.classList.toggle('folded',next);placeDock();
 if(!from||!from.width)return;
 glide?.cancel();
 const to=dockPanel.getBoundingClientRect();
 if(!to.width)return;
 const x=from.left-to.left+(from.width-to.width)/2,y=from.top-to.top+(from.height-to.height)/2;
 for(const child of dockPanel.children)if(child.offsetWidth)child.animate([{opacity:0},{opacity:0,offset:.46},{opacity:1}],{duration:320});
 glide=dockPanel.animate([{transform:`translate(${x}px,${y}px) scale(${from.width/to.width},${from.height/to.height})`,opacity:.88,borderRadius:'26px'},{transform:'translate(0,0) scale(1)',opacity:1}],{duration:320,easing:'cubic-bezier(.22,.75,.22,1)'})
}
function backupSites(list){
 return [...new Set(list.map(s=>{
  if(typeof s!=='string'||!cleanURL(s))throw Error();
  return cleanURL(s).split('?')[0]
 }))]
}
function archivePrefs(){
 explain('folder',L('ذخیره پشتیبان','Export backup'),L('تنظیمات ذخیره‌شده، نام پوشه و آدرس سایت‌ها بدون پارامترهای بعد از علامت سؤال، در فایل JSON بدون رمز ذخیره می‌شن. فایل رو خصوصی نگه دار. آهنگ، مجوز و سابقه پخش داخلش نیست.','Saved settings, folder name and site URLs without query strings go into a plain JSON file. Keep it private. No music, permissions or listening history.'),L('انتخاب محل ذخیره','Choose destination'),()=>{
  Nava.backup(JSON.stringify({format:'NavaChin/1',opt,en,voiceLang,sites:backupSites(sources)}))
 })
}
function backupResult(raw){
 const notify=t=>detailsPanel(t,'');
 if(raw==='ok')return notify(L('پشتیبان ذخیره شد','Backup saved'));
 try{
  const b=JSON.parse(raw),values={};
  if(b.format!=='NavaChin/1'||typeof b.en!=='boolean'||!['fa-IR','en-US'].includes(b.voiceLang)||!Array.isArray(b.sites)||b.sites.length>30)throw Error();
  for(const [k,allowed] of Object.entries({theme:['system','dark','light'],group:['cat','artist','album'],parallel:[1,2,3,4,5],quality:['128','256','320'],depth:[30,100,300,1000],numbered:[true,false],wifi:[true,false]})){
   if(!allowed.includes(b.opt[k]))throw Error();
   values[k]=b.opt[k]
  }
  if(!validFolder(b.opt.folder))throw Error();
  values.folder=b.opt.folder;
  const sites=backupSites(b.sites);
  const merged=[...new Set([...sources,...sites])].slice(0,30);
  const n=merged.length-sources.length;
  explain('folder',L('برگردوندن تنظیمات','Restore preferences'),L(`فقط فایل مطمئن رو تأیید کن. تنظیمات و زبان فعلی جایگزین می‌شن. از ${sites.length} منبع، ${n} مورد تازه جا می‌گیره. جست‌وجوهای بعدی به این سایت‌ها هم فرستاده می‌شن. فایل‌های قبلی جابه‌جا نمی‌شن.`,`Only restore trusted files. Replace preferences and language, adding ${n} of ${sites.length} sources. Sites may receive future searches. Existing files stay in place.`),L('بازیابی','Restore'),()=>{
   const entries={options:values,voiceLang:b.voiceLang,en:b.en,sources:merged};
   const old=Object.keys(entries).map(k=>[k,localStorage.getItem(k)]);
   try{for(const [k,v] of Object.entries(entries))localStorage.setItem(k,JSON.stringify(v))}
   catch{for(const [k,v] of old)v===null?localStorage.removeItem(k):localStorage.setItem(k,v);return notify(L('فضای کافی نیست','Storage full'))}
   Object.assign(opt,values);voiceLang=b.voiceLang;en=b.en;sources=merged;
   dialog.close();reset();draw();translateNumbers(document.body);toast(L('تنظیمات برگشت','Settings restored'))
  })
 }catch{notify(L('فایل نامعتبره یا دسترسی بهش ممکن نیست','Invalid or inaccessible backup'))}
}

function validFolder(name){return !(typeof name!=='string'||name.length>128||/[\\/<>\x00-\x1f]/.test(name)||/^\.\.?$/.test(name))}
