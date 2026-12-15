'use strict';
const $=q=>document.querySelector(q), main=$('main'), dialog=$('dialog');
const git='https://github.com/MehdiEslami1221/NavaChin';
const paths={
 home:'M3 10 12 3 21 10V21H15V14H9V21H3Z',
 search:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0M16 16l6 6',
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
 down:'M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5',
 note:'M9 17V5l12-3v12M9 17a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0M21 14a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 11v6M12 7v.2',
 arrow:'M20 12H4m7-7-7 7 7 7',play:'M6 3l14 9-14 9Z',heart:'M12 21 3 12C-2 4 7 0 12 6 17 0 26 4 21 12Z',
 close:'M5 5l14 14M5 19 19 5',flash:'M7 8h10v13H7zM9 8V2h6v6M12 14v3'
};
const icons=Object.keys(paths),icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>'&#'+x.charCodeAt(0)+';');
const get=(k,f=[])=>JSON.parse(localStorage.getItem(k)||'null')??f;
Object.assign(paths,{
 settings:'M3 6h7m4 0h7M3 18h3m4 0h11M3 12h12m4 0h2M10 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0M15 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0M6 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
 pause:'M8 5v14m8-14v14',check:'M4 13l5 5L20 6',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
 list:'M8 5h13M8 12h13M8 19h13M3 5h.2M3 12h.2M3 19h.2',up:'M12 21V5M5 12l7-7 7 7',star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z'
});
let artistFilter='',lastRefresh=0;
let en=get('en',false),tab=0,mode='',album='',filter='',query='',site='',limit=40,sort='new',jobs=[],selected=new Set(),scope=null,playing='',result=null,timer;
let fav=new Set(get('fav')),historyList=get('history'),sources=get('sources');
const tracks=new Map();
for(const t of get('tracks')){
 const key=t.key||norm(t.artist+' '+t.title);
 if(!t.links||!Object.values(t.links).some(x=>cleanURL(x)))continue;
 tracks.set(key,{...t,key,sizes:t.sizes||{},cat:typeof t.cat==='number'?t.cat:genre(t.cat),source:t.source||''})
}
const opt=get('options',{parallel:3,wifi:get('wifi',false),quality:get('quality','128'),numbered:get('numbered',false),folder:get('folder',''),depth:100,theme:'dark',group:'cat'});
const L=(fa,eng)=>en?eng:fa;
const num=n=>(+n).toLocaleString(en?'en-US':'fa-IR',{maximumFractionDigits:1});
const bytes=n=>n>0?(n>=1048576?num(n/1048576)+' MB':num(n/1024)+' KB'):'';
const categories=()=>en?['Other','Devotional','Mazandarani','Remix','Traditional','Pop','Kurdish','Turkish','Rap','Rock','Instrumental','Classical']:['سایر','مداحی','مازندرانی','ریمیکس','سنتی','پاپ','کردی','ترکی','رپ','راک','بی‌کلام','کلاسیک'];
const cat=t=>t.custom||categories()[t.cat]||categories()[0];
const best=t=>Object.keys(t.links).sort((a,b)=>(Math.abs(+a-opt.quality)||(+a===+opt.quality?0:999))-(Math.abs(+b-opt.quality)||(+b===+opt.quality?0:999)))[0];
const quality=(t,q=best(t))=>isFinite(+q)?num(q)+' kbps':(t.ext||'audio').toUpperCase();
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{toast(L('حافظه کتابخانه پر شده','Library storage is full'))}}
function persist(){save('tracks',[...tracks.values()])}
const btn=(a,t,c='',v='',label='')=>`<button type="button" class="${c}" data-a="${a}" data-v="${esc(v)}" ${label?'aria-label="'+esc(label)+'"':''}>${t}</button>`;
const mini=(a,i,label,v='',c='')=>btn(a,icon(i),'mini '+c,v,label);
const field=(id,ph,v='')=>`<input id="${id}" aria-label="${esc(ph)}" placeholder="${esc(ph)}" dir="auto" autocomplete="off" value="${esc(v)}">`;
const title=(t,action='')=>`<div class="row heading"><h2>${t}</h2>${action}</div>`;
const empty=(i,t,desc='')=>`<section class="empty">${icon(i)}<b>${t}</b><p>${desc}</p></section>`;
const row=(a,i,t,desc='',v='')=>btn(a,`<span class="badge">${icon(i)}</span><span class="fill">${esc(t)}<small>${esc(desc)}</small></span>${icon('arrow')}`,'row card',v);
function toast(t){clearTimeout(timer);$('#toast').textContent=t;$('#toast').hidden=false;timer=setTimeout(()=>$('#toast').hidden=true,3300)}
function pop(t,body){
 dialog.innerHTML=`<div class="row"><h2>${t}</h2>${mini('close','close',L('بستن','Close'))}</div>${body}`;
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0
}
function network(){
 const n=Nava.network();
 $('#net').textContent=n==='VPN'?'● VPN':n==='offline'?L('آفلاین','Offline'):L('● آنلاین','● Online')
}
function reset(){artistFilter='';mode='';filter='';album='';selected.clear();limit=40}
function go(i){tab=i;reset();window.scrollTo(0,0);draw()}
function back(){if(dialog.open)dialog.close();else if(tab)go(0);else return false;return true}
function draw(){
 const html=document.documentElement;
 html.lang=en?'en':'fa';html.dir=en?'ltr':'rtl';html.dataset.theme=opt.theme==='system'?(matchMedia('(prefers-color-scheme:light)').matches?'light':'dark'):opt.theme;
 $('#info').innerHTML=icon('settings');$('#info').ariaLabel=L('تنظیمات','Settings');network();
 $('nav').innerHTML=(en?['Home','Search','Sites','Queue','Library']:['خانه','جستجو','منابع','دانلودها','کتابخانه']).map((n,i)=>btn('go',icon(icons[i])+n,i===tab?'active':'',i)).join('');
 jobs=JSON.parse(Nava.jobs());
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
 ${row('go','down',L('صف دانلود','Downloads'),num(active)+L(' در جریان',' in progress')+'  ·  '+num(jobs.filter(j=>j.state==='done').length)+L(' دریافت‌شده',' saved'),3)}
 ${row('favorites','heart',L('محبوب‌ها','Favorites'),num(fav.size)+L(' آهنگ',' tracks'))}
 ${historyList.length?title(L('جستجوهای اخیر','Recent searches'))+recent():''}
 <footer>${btn('about','mage.code  ·  NavaChin 1.0','text')}</footer>`
}
function recent(){return '<div class="chips">'+historyList.map((t,i)=>btn('history',esc(t),'',i)).join('')+'</div>'}
function search(){
 return `<h1>${L('جستجوی موسیقی','Find music')}</h1>${searchBar('q')}
 <div id="results"></div>${!scope&&!run?title(L('جستجوهای اخیر','Recent searches'))+recent()+empty('search',L('اسم خواننده رو وارد کن','Start with an artist'),L('توی وب، آرشیوهای موسیقی و سایت‌های ذخیره‌شده می‌گردم. فقط فایل‌های قابل دانلود رو نشون می‌دم.','Search the web, audio archives and saved sites for direct downloads.')):''}`
}
function sites(){
 return `<h1>${L('آهنگ‌های سایت','Scan a site')}</h1>${searchBar('site')}
 <p>${L('لینک سایت، صفحه آلبوم یا فایل صوتی رو وارد کن.','Paste an HTTPS site, album or audio link.')}</p>
 <div id="results"></div>${title(L('سایت‌های ذخیره‌شده','Saved sites'))}
 ${sources.map((s,i)=>`<div class="row card">${btn('source',icon('globe')+'<bdi>'+esc(new URL(s).hostname)+'</bdi>','fill text',i)}${mini('forget','close',L('حذف','Remove'),i)}</div>`).join('')||empty('globe',L('هنوز سایتی ذخیره نکردی','No sites yet'))}`
}
function library(){return `<h1>${L('کتابخانه','Library')}</h1><div class="bar">${icon('search')}${field('filter',L('بین آهنگ‌ها بگرد','Filter your music'),filter)}</div><div id="results"></div>`}
function visible(){
 let a=tab===4?[...tracks.values()]:[...(scope||[])].map(k=>tracks.get(k)).filter(Boolean);
 a=a.filter(t=>(!artistFilter||artistFilter===t.artist)&&(!mode||(mode==='★'?fav.has(t.key):cat(t)===mode))&&(!album||album===t.album)&&matches(filter,[t.title,t.artist,t.album].join(' ')));
 return a.sort((a,b)=>sort==='name'?a.title.localeCompare(b.title):sort==='size'?(a.sizes[best(a)]||0)-(b.sizes[best(b)]||0):b.date-a.date)
}
function updateLive(){
 const r=run||result;
 if(!r||(!run&&tab!==r.tab)){$('#live').innerHTML='';return}
 const text=run?L('در حال بررسی','Scanning'):L('نتیجه بررسی','Results');
 $('#live').innerHTML=`<div class="row status ${run?'busy':''}"><span class="fill"><b>${text} · ${num(r.hits.size)} ${L('آهنگ','tracks')}</b><small>${num(r.pages)} ${L('صفحه','pages')} · ${num(r.fresh)} ${L('تازه','new')}${r.dead?' · '+num(r.dead)+L(' لینک نامعتبر',' unavailable'):''}</small></span>
 ${run?btn('stop',L('توقف','Stop')):(r.todo.length||r.probes.length)?btn('continue',L('ادامه','Continue')):''}</div>
 ${!run&&r.errors?'<p class="warning">'+L('بعضی منابع پاسخ ندادن. اتصال رو بررسی کن. شاید به VPN نیاز باشه.','Some sources were unreachable. Check your connection or VPN.')+'</p>':''}`
}
function results(){
 if(!$('#results'))return;
 if(tab!==4&&(!scope||(run||result)?.tab!==tab)){$('#results').innerHTML='';return}
 const all=tab===4?[...tracks.values()]:[...scope].map(k=>tracks.get(k)).filter(Boolean);
 const list=visible(),cats=[...new Set(all.map(cat))],albums=[...new Set(all.map(t=>t.album).filter(Boolean))];
 const artists=[...new Set(all.map(t=>t.artist).filter(Boolean))].sort();
 const queued=new Map(jobs.map(j=>[j.key,j]));
 $('#results').innerHTML=`<div class="chips">${['','★',...cats].map(c=>btn('mode',c==='★'?icon('heart'):esc(c||L('همه','All')),mode===c?'active':'',c,c==='★'?L('محبوب‌ها','Favorites'):'')).join('')}</div>
 ${artists.length>1?select("artistFilter",[[ "",L("همه خواننده‌ها","All artists")],...artists.map(a=>[a,a])],artistFilter):""}
 ${albums.length?select('album',[[ '',L('همه آلبوم‌ها','All albums')],...albums.map(a=>[a,a])],album):''}
 <div class="row heading"><b class="fill">${num(list.length)} ${L('آهنگ','tracks')}</b>${btn('sort',sort==='new'?L('جدیدترین ↓','Newest ↓'):sort==='name'?L('نام','Name'):L('حجم','Size'),'text')}${btn('pick',L('انتخاب','Select'),'text')}</div>
 ${list.length?btn('batch',icon('down')+(selected.size?L('دانلود انتخاب‌ها','Download selected'):L('دانلود همه','Download all'))+' · '+num(selected.size||list.length),'primary wide'):empty('note',run?L('دارم لینک‌ها رو بررسی می‌کنم…','Checking audio links…'):L('آهنگی پیدا نشد','No matching tracks'),run?'':L('اسم کوتاه‌تر یا یه آدرس دیگه رو امتحان کن.','Try another spelling or site.'))}
 <div class="songs">${list.slice(0,limit).map(t=>{
 const q=best(t),j=queued.get(t.key);
 return `<div class="row song ${selected.has(t.key)?'chosen':''}">
 ${mini('toggle',selected.has(t.key)?'check':'note',L('انتخاب','Select'),t.key,'art')}
 <button class="fill track" data-a="details" data-v="${esc(t.key)}"><b dir="auto">${esc(t.title)}</b><small dir="auto">${esc(t.artist||t.album||cat(t))}</small><small class="meta" dir="ltr">${[quality(t),bytes(t.sizes[q]),t.date?new Date(t.date).toLocaleDateString(en?'en-GB':'fa-IR'):''].filter(Boolean).join(' · ')}</small></button>
 ${mini('fav','heart',L('محبوب','Favorite'),t.key,fav.has(t.key)?'liked':'ghost')}
 ${j?mini(j.state==='done'?'play':'go',j.state==='done'?'play':'clock',L('دانلودها','Downloads'),j.state==='done'?j.id:3,'accent'):mini('one','down',L('دانلود','Download'),t.key,'accent')}</div>`
 }).join('')}</div>${list.length>limit?btn('more',L('بیشتر','Show more'),'wide'):''}`
}

function select(id,pairs,val){
 return `<select id="${id}">${pairs.map(([v,t])=>`<option value="${esc(v)}" ${String(v)===String(val)?'selected':''}>${esc(t)}</option>`).join('')}</select>`
}
function setting(id,t,pairs,val){return `<label class="row option"><span class="fill">${t}</span>${select(id,pairs,val)}</label>`}
function check(id,text,v){return `<label class="row option"><span class="fill">${text}</span><input id="${id}" type="checkbox" ${v?'checked':''}></label>`}
function settings(){
 pop(L('تنظیمات','Settings'),`
 ${setting('lang','زبان / Language',[[0,'فارسی'],[1,'English']],+en)}
 ${setting('theme',L('ظاهر','Theme'),[['dark',L('تیره','Dark')],['light',L('روشن','Light')],['system',L('مثل گوشی','System')]],opt.theme)}
 ${setting('quality',L('کیفیت ترجیحی','Preferred quality'),[128,256,320].map(q=>[q,q+' kbps']),opt.quality)}
 ${setting('parallel',L('دانلود هم‌زمان','Parallel files'),[1,2,3,4,5].map(i=>[i,num(i)]),opt.parallel)}
 ${setting('depth',L('صفحه در هر بررسی','Pages per scan'),[30,100,300,1000].map(i=>[i,num(i)]),opt.depth)}
 ${check('wifi',L('دانلود فقط با وای‌فای','Download over Wi-Fi only'),opt.wifi)}
 <p>${L('برای دانلودهای بعدی اعمال می‌شه. بررسی اولیه لینک‌ها از اتصال فعلی استفاده می‌کنه.','Applies to new downloads. Link checks use your current connection.')}</p>
 ${check('numbered',L('شماره‌گذاری برای فلش','Number files for USB'),opt.numbered)}
 ${setting('group',L('پوشه‌بندی','Folders'),[['cat',L('سبک','Category')],['artist',L('خواننده','Artist')],['album',L('آلبوم','Album')]],opt.group)}
 ${field('folder',L('پوشه دلخواه به‌جای دسته‌بندی','Optional folder override'),opt.folder)}
 ${btn('save',L('ذخیره تنظیمات','Save changes'),'primary wide')}
 ${row('about','info',L('درباره نواچین','About NavaChin'),'mage.code · 1.0.0')}
 ${btn('clearHistory',L('پاک‌کردن سابقه جستجو','Clear search history'),'text wide')}`)
}
function about(){
 pop('NavaChin 1.0',`<center><img width="80" src="logo.png" alt=""><h2>${L('مهدی اسلامی','Mehdi Eslami')}</h2><p>${L('نواچین رایگانه. اگه به کارت اومد، با یه ستاره توی گیت‌هاب خوشحالم کن.','NavaChin is free. If it helped, a star on GitHub would make my day.')}</p></center>
 ${[L('ستاره در گیت‌هاب','Star on GitHub'),'@mage.code','mehdieslami.ir',L('نسخه‌ها','Releases'),L('گزارش مشکل','Report a problem')].map((t,i)=>btn('link',esc(t),'wide',i)).join('')}
 ${btn('share',L('اشتراک‌گذاری','Share'),'primary wide')}
 <p>${L('فهرست آهنگ‌ها روی گوشیته. عبارت جستجو به موتور جستجو، آرشیوها و سایت‌های موسیقی فرستاده می‌شه. فقط لینک عمومی و آثاری رو وارد کن که اجازه دریافتشون رو داری.','Your library stays on device. Searches go to the search engine, archives and music sites. Only use public links and authorized recordings.')}</p>`)
}
function downloads(){
 const count=s=>jobs.filter(j=>j.state===s).length;
 const active=count('running')+count('waiting');
 const old=get('queue').filter(t=>t.id&&!t.err);
 const states=old.length?JSON.parse(Nava.statuses()):{};
 const labels=en?{running:'Downloading',waiting:'Queued · needs a connection',paused:'Paused',done:'Saved',failed:'Failed'}:{running:'در حال دانلود',waiting:'در صف · منتظر اتصال',paused:'متوقف',done:'ذخیره شد',failed:'ناموفق'};
 return `<h1>${L('دانلودها','Downloads')}</h1>
 <section class="summary"><small dir="ltr">Music / NavaChin</small><h2>${num(count('done'))} ${L('از','of')} ${num(jobs.length)} ${L('دریافت شد','saved')}</h2>
 <progress value="${count('done')}" max="${jobs.length||1}"></progress>
 <div class="row"><span class="fill">${num(active)} ${L('در جریان','active')}</span><bdi>${bytes(jobs.reduce((s,j)=>s+j.speed,0))||'0 KB'}/s</bdi></div></section>
 <div class="chips">${active?btn('pause',L('مکث همه','Pause all')):''}${count('paused')?btn('resume',L('ادامه همه','Resume all')):''}${count('failed')?btn('retry',L('تلاش مجدد','Retry failed')):''}${btn('profile',icon('settings')+L('تنظیمات','Settings'))}${count('done')?btn('clear',L('پاک‌کردن سابقه','Clear finished')):''}</div>
 ${jobs.slice(0,limit).map(j=>{
 const s=j.state,pct=j.size>0?Math.min(100,100*j.bytes/j.size):0;
 const err=j.error==='space'?L('فضای ناکافی یا فایل بالای ۱ گیگ','Low space or file over 1 GB'):j.error==='format'?L('فرمت نامعتبر','Invalid audio'):j.error;
 return `<div class="card transfer"><div class="row"><div class="fill"><b dir="auto">${esc(j.title)}</b>
 <small>${labels[s]} ${esc(err)} · ${esc(j.folder)}</small></div>
 ${s==='waiting'?mini('first','up',L('اول صف','Move up'),j.id):''}
 ${s==='done'?mini(playing===j.id?'stopPlay':'play',playing===j.id?'pause':'play',L('پخش','Play'),j.id,'accent'):mini(s==='failed'?'retry':s==='paused'?'resume':'pause',s==='failed'||s==='paused'?'play':'pause',L('ادامه یا مکث','Resume or pause'),j.id)+mini('cancel','close',L('لغو','Cancel'),j.id)}</div>
 ${s==='running'||s==='paused'?`<progress max="100" ${j.size>0?'value="'+pct+'"':''}></progress><small dir="ltr">${[bytes(j.bytes),bytes(j.size)].filter(Boolean).join(' / ')} · ${num(pct)}% ${j.speed?(' · '+bytes(j.speed)+'/s · '+num(Math.max(0,(j.size-j.bytes)/j.speed))+'s'):''}</small>`:''}</div>`
 }).join('')||empty('down',L('صف خالیه','Nothing queued'),L('از جستجو یا کتابخانه آهنگ انتخاب کن.','Choose a song from Search or Library.'))}
 ${jobs.length>limit?btn('more',L('بیشتر','More'),'wide'):''}
 ${old.length?title(L('دانلودهای نسخه قبل','Previous version'))+old.map(t=>states[t.id]?.[0]===8?btn('old',esc(t.title)+' ▶','wide',t.id):'').join(''):''}`
}
function begin(isSearch,more=false){
 if(run)return toast(L('اول بررسی قبلی رو متوقف کن','Stop the current scan first'));
 const q=isSearch?query.trim():'';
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
  site=url;todo=[url];sources=[url,...sources.filter(s=>s!==url)].slice(0,30);save('sources',sources)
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
 const n=Nava.add(JSON.stringify({items,parallel:opt.parallel,en}));
 selected.clear();dialog.close();jobs=JSON.parse(Nava.jobs());results();
 toast(n<0?L('صف ثبت نشد','Could not save queue'):n?num(n)+L(' آهنگ رفت توی صف',' added to queue'):L('قبلاً توی صف ثبت شده','Already queued'))
}
function review(list){
 const fresh=list.filter(t=>!jobs.some(j=>t.key===j.key));
 if(!fresh.length)return toast(L('همه قبلاً ثبت شدن','Already queued'));
 const size=fresh.reduce((s,t)=>s+Math.max(0,t.sizes[best(t)]||0),0);
 pop(L('دانلود گروهی','Batch download'),`<h1>${num(fresh.length)} ${L('آهنگ','tracks')}</h1><p>${L('حجم شناخته‌شده','Known size')} · ${bytes(size)||'—'}</p><p>${num(opt.quality)} kbps · ${opt.wifi?L('فقط وای‌فای','Wi-Fi only'):L('اینترنت گوشی یا وای‌فای','Mobile data or Wi-Fi')}</p>
 <p>${L('موارد تکراری کنار گذاشته شدن. فقط آهنگ‌هایی رو بگیر که اجازه دانلودشون رو داری.','Duplicates skipped. Only download music you have permission to save.')}</p><button class="primary wide" id="startBatch">${L('شروع دانلود','Start download')}</button>`);
 $('#startBatch').onclick=()=>submit(fresh)
}
function details(t){
 pop(esc(t.title),`<p dir="auto">${esc([t.artist,t.album,t.source].filter(Boolean).join(' · '))}</p>
 ${Object.keys(t.links).map(q=>btn('quality',icon('down')+' '+quality(t,q)+' '+bytes(t.sizes[q]),'primary wide',q)).join('')}
 ${field('category',L('دسته دلخواه','Custom category'),cat(t))}${btn('category',L('ذخیره دسته','Save category'),'wide')}`);
 dialog.dataset.key=t.key
}

function ended(error=false){playing='';if(tab===3)draw();if(error)toast(L('فایل باز نشد','Could not open audio'))}
$('#info').onclick=settings;
document.addEventListener('input',e=>{
 const x=e.target;
 if(x.id==='filter'){filter=x.value;selected.clear();results()}
 if(x.id==='q')query=x.value;
 if(x.id==='site')site=x.value.trim();
 if(x.id==='artistFilter'){artistFilter=x.value;selected.clear();results()}
 if(x.id==='album'){album=x.value;selected.clear();results()}
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&['q','site'].includes(e.target.id)){e.target.blur();begin(e.target.id==='q')}});
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-a]');if(!el)return;
 const {a,v}=el.dataset,i=+v,t=tracks.get(v);
 switch(a){
 case 'go':go(i);break;
 case 'close':dialog.close();break;
 case 'profile':settings();break;
 case 'about':about();break;
 case 'save':
  en=!!+$('#lang').value;save('en',en);
  for(const k of ['theme','quality','group','folder'])opt[k]=$('#'+k).value.trim();
  for(const k of ['wifi','numbered'])opt[k]=$('#'+k).checked;
  for(const k of ['depth','parallel'])opt[k]=+$('#'+k).value;
  save('options',opt);dialog.close();reset();draw();break;
 case 'link':Nava.open([git,'https://instagram.com/mage.code','https://mehdieslami.ir',git+'/releases',git+'/issues'][i]);break;
 case 'share':Nava.share();break;
 case 'clearHistory':historyList=[];save('history',[]);dialog.close();draw();break;
 case 'history':query=historyList[i];begin(true);break;
 case 'scan':begin(false);break;
 case 'search':begin(true);break;
 case 'source':site=sources[i];begin(false);break;
 case 'forget':sources.splice(i,1);save('sources',sources);draw();break;
 case 'stop':if(run)finish(run);break;
 case 'continue':begin(result.tab===1,true);break;
 case 'favorites':go(4);mode='★';results();break;
 case 'fav':fav.has(v)?fav.delete(v):fav.add(v);save('fav',[...fav]);results();break;
 case 'mode':mode=v;selected.clear();limit=40;results();break;
 case 'sort':sort=sort==='new'?'name':sort==='name'?'size':'new';results();break;
 case 'more':limit+=40;if(tab===3)draw();else results();break;
 case 'toggle':selected.has(v)?selected.delete(v):selected.add(v);results();break;
 case 'details':details(t);break;
 case 'quality':submit([tracks.get(dialog.dataset.key)],v);break;
 case 'category':tracks.get(dialog.dataset.key).custom=$('#category').value.trim();persist();mode='';dialog.close();results();break;
 case 'one':submit([t]);break;
 case 'batch':review(visible().filter(t=>!selected.size||selected.has(t.key)));break;
 case 'pick':pop(L('چند آهنگ اول؟','How many from the top?'),'<input id="count" type="number" min="1" value="100">'+btn('select',L('انتخاب','Select'),'wide primary')+btn('all',L('همه','All'),'wide')+btn('none',L('لغو انتخاب','Clear selection'),'wide'));break;
 case 'select':case 'all':case 'none':
  selected=new Set(visible().slice(0,a==='all'?Infinity:a==='none'?0:Math.max(0,+$('#count').value)).map(t=>t.key));dialog.close();results();break;
 case 'old':Nava.play(+v);break;
 case 'play':playing=v;Nava.action('play',v);go(3);break;
 case 'stopPlay':Nava.action('stop','');ended();break;
 case 'clear':case 'pause':case 'resume':case 'cancel':case 'retry':case 'first':Nava.action(a,v);setTimeout(refresh,240);break
 }
});
function receive(){
 const s=Nava.shared();if(s==='#queue')go(3);
 const url=s.match(/https:\/\/\S+/);if(url){site=url[0];go(2)}
}
function refresh(){
 if(document.hidden)return;
 network();
 if(tab===3&&!dialog.open){
  const next=Nava.jobs();
  if(next!==JSON.stringify(jobs)){jobs=JSON.parse(next);main.innerHTML=downloads()}
 }
 if(run){
  updateLive();
  if((run.tab===tab||tab===4)&&run.changed&&!dialog.open&&!['SELECT','INPUT'].includes(document.activeElement.tagName)){
   run.changed=false;results()
  }
  if(Date.now()-lastRefresh>12000){lastRefresh=Date.now();persist()}
 }
}
if(Nava.api()<31&&!sessionStorage.shown){
 $('#splash').hidden=false;sessionStorage.shown='1';
 if(en)$('#splash span').textContent='Your music, in one place';
 setTimeout(()=>$('#splash').remove(),1050)
}
draw();receive();setInterval(refresh,850);
document.addEventListener('visibilitychange',refresh);
window.addEventListener('pagehide',persist);

