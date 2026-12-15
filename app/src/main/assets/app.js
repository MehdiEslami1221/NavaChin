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
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{toast('حافظه برنامه پر شده')}}
let tab=0, seq=Date.now()%1000000000, tasks={}, timer, busy=false, notice='', generation=0;
let tracks=get('tracks'), queue=get('queue'), sources=get('sources'), fav=get('fav'),historyList=get('history');
let selected=new Set(), filter='', query='', site='', quality=get('quality','128'), wifi=get('wifi',false), folder=get('folder',''), numbered=get('numbered',false);
let albumFilter='',albums=[], mode=0, sortNewest=true, limit=50;
const fa=n=>Number(n).toLocaleString('fa-IR');
const norm=s=>String(s).toLowerCase().replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[\s‌_.-]+/g,' ').trim();
const key=t=>norm(t.artist+' '+t.title);
const openLink=u=>{if(/^https:\/\//i.test(u))Nava.open(u)};
function rpc(url,options){
 return new Promise((ok,no)=>{const id=++seq;tasks[id]={ok,no};Nava.request(id,url,options?JSON.stringify(options):'')})
}
function answer(id,v,e){const t=tasks[id];delete tasks[id];if(t)e?t.no(Error(e)):t.ok(v)}
function toast(t){clearTimeout(timer);$('#toast').textContent=t;$('#toast').hidden=false;timer=setTimeout(()=>$('#toast').hidden=true,3600)}
function net(){const n=Nava.network();$('#net').textContent=n==='VPN'?'● VPN فعاله':n==='offline'?'آفلاین':'● آنلاین'}
function back(){if(dialog.open)dialog.close();else if(tab)go(0);else return false;return true}
const btn=(a,t,c='',i='')=>`<button data-a="${a}" data-i="${i}" class="${c}">${t}</button>`;
const field=(id,ph,v='')=>`<input id="${id}" placeholder="${ph}" aria-label="${ph}" dir="auto" value="${esc(v)}">`;
const empty=t=>`<p class="panel">${t}</p>`;
function pop(html){dialog.innerHTML=html+btn('close','بستن','full');if(!dialog.open)dialog.showModal()}
function go(i){tab=i;window.scrollTo(0,0);draw()}
function draw(){
 net();
 $('nav').innerHTML=['خانه','جستجو','منابع','دانلودها','کتابخانه'].map((t,i)=>btn('go',icon(icons[i])+t,i===tab?'on':'',i)).join('');
 main.innerHTML=[home,search,sites,downloads,library][tab]();
 if(tab===1||tab===4)results();
}
function home(){
 return `<div class="hero"><div class="disc"></div><small>نواچین  /  mage.code</small><h1>امروز دلت چی<br>می‌خواد گوش بدی؟</h1>${btn('go','جستجوی خواننده '+icon('arrow'),'',1)}</div>
 <h2>دسترسی سریع</h2><div class="grid">
 ${btn('go',icon('globe')+'بررسی سایت<small>لینک سایت رو بده</small>','tile',2)}
 ${btn('profile',icon('flash')+'برای فلش ماشین<small>پوشه و شماره‌گذاری</small>','tile')}
 ${btn('go',icon('down')+'صف دانلود<small>'+fa(queue.length)+' مورد ثبت شده</small>','tile',3)}
 ${btn('go',icon('note')+'آهنگ‌های من<small>'+fa(tracks.length)+' آهنگ پیدا شده</small>','tile',4)}</div>
 <h2>آخرین جستجوها</h2>${historyList.length?'<div class="chips">'+historyList.map((q,i)=>btn('history',esc(q),'',i)).join('')+'</div>':empty('اسم یه خواننده رو جستجو کن تا دفعه بعد از همین‌جا پیداش کنی.')}
 ${busy||notice?status():''}`
}
function status(){return `<div id="status"><p class="${busy?'cyan':'warn'}">${esc(notice)}</p>${busy?btn('stop','توقف بررسی'):''}</div>`}
function search(){
 return `<h1>دنبال کی می‌گردی؟</h1><p>آلبوم‌ها رو از Apple و آثار دارای مجوز آزاد رو از Internet Archive می‌گردم.</p>
 <div class="row">${field('q','اسم خواننده به فارسی یا انگلیسی',query)}${btn('search',icon('search')+' بگرد','primary')}</div>
 ${btn('web','جستجو در وب ↗','full')}${status()}
 ${albums.length?'<h2>آلبوم‌ها · معرفی در Apple Music</h2>'+albums.map((a,i)=>btn('album',esc(a.collectionName)+' · '+esc(a.artistName)+' ↗','item full',i)).join(''):''}
 <h2>آهنگ‌ها و نتایج ذخیره‌شده</h2><div id="results"></div>`
}
function sites(){
 return `<h1>بررسی سایت</h1><p>لینک صفحه، آلبوم یا فایل صوتی رو بده. تا ۱۵ صفحه از همین سایت رو برای پیدا کردن لینک‌های مستقیم HTTPS بررسی می‌کنم.</p>
 <div class="row">${field('site','https://…',site)}</div>${btn('scan',icon('globe')+' شروع بررسی','primary full')}${status()}
 <h2>منابع ذخیره‌شده</h2>${sources.map((s,i)=>`<div class="item">${btn('source',esc(new URL(s).hostname),'grow',i)}${btn('forget',icon('close'),'square',i)}</div>`).join('')||empty('بعد از اولین بررسی، آدرس سایت اینجا می‌مونه.')}
 ${btn('go','رفتن به کتابخانه '+icon('arrow'),'full',4)}`
}
function library(){return `<h1>کتابخانه</h1>${field('filter','اسم آهنگ، خواننده یا آلبوم',filter)}${status()}<div id="results"></div>`}
function visible(){
 const q=norm(tab===1?query:filter);
 return tracks.map((t,i)=>i).filter(i=>{
  const t=tracks[i];return (!albumFilter||albumFilter===t.album)&&norm([t.title,t.artist,t.album,t.cat,t.search].join(' ')).includes(q)&&
  (!mode||(mode===1?fav.includes(key(t)):t.cat===mode))
 }).sort((a,b)=>sortNewest?(tracks[b].date||0)-(tracks[a].date||0)||b-a:a-b)
}
function results(){
 const list=visible();
 const groups=Array.from(new Set(tracks.map(t=>t.album).filter(Boolean)));
 $('#results').innerHTML=`<div class="chips">${[0,1,...new Set(tracks.map(t=>t.cat))].map(x=>btn('mode',esc(x===0?'همه':x===1?'محبوب‌ها':x),mode===x?'on':'',encodeURIComponent(x))).join('')}</div>
 ${groups.length?'<select class="full" id="albumFilter"><option value="">همه آلبوم‌های قابل دانلود</option>'+groups.map(a=>'<option value="'+esc(a)+'" '+(albumFilter===a?'selected':'')+'>'+esc(a)+'</option>').join('')+'</select>':''}
 <div class="row wrap"><b class="grow">${fa(list.length)} آهنگ</b>${btn('sort',sortNewest?'جدیدترین ↓':'ترتیب ثبت')}${btn('pick','انتخاب گروهی')}</div>
 ${selected.size?btn('confirm','افزودن '+fa(selected.size)+' آهنگ به صف','primary full'):''}
 ${list.slice(0,limit).map(i=>{
 const t=tracks[i];return `<div class="item"><input type="checkbox" aria-label="انتخاب" data-track="${i}" ${selected.has(i)?'checked':''}><div class="grow" data-detail="${i}"><b dir="auto">${esc(t.title)}</b><small>${esc([t.artist,t.album,t.cat].filter(Boolean).join(' · '))}</small><small class="cyan">${esc(Object.keys(t.links).join(' / '))} · ${t.date?new Date(t.date).toLocaleDateString('fa-IR'):'بدون تاریخ'}</small></div>${btn('fav',icon('heart'),'square '+(fav.includes(key(t))?'on':''),i)}</div>`
 }).join('')||empty('هنوز آهنگی با این مشخصات پیدا نکردم.')}
 ${list.length>limit?btn('more','نمایش بیشتر','full'):''}`
}
function downloads(){
 const states=JSON.parse(Nava.statuses());
 return `<h1>دانلودها</h1><p dir="ltr">Music / NavaChin</p>
 ${btn('profile','تنظیمات دانلود','full')}
 ${queue.map((t,i)=>{
 const [s,b,total,reason]=states[t.id]||[0,0,0,0];
 const msg=t.err||({1:'در صف',2:'در حال دانلود',4:'منتظر اتصال یا تلاش دوباره',8:'دانلود شد',16:'ناموفق · '+reason}[s]||(t.id?'در سیستم پیدا نشد':'بررسی فایل…'));
 return `<div class="item"><div class="grow"><b>${esc(t.title)}</b><small>${esc(msg)}${total>0?' · '+fa(Math.floor(b*100/total))+'٪':''}</small>${s===2?'<progress '+(total>0?'value="'+b+'" max="'+total+'"':'')+'></progress>':''}</div>
 ${s===8?btn('play',icon('play'),'square',i):s>0&&s<8?btn('cancel','لغو','',i):t.err||t.id?btn('retry','دوباره','',i):''}</div>`
 }).reverse().join('')||empty('صف خالیه. از کتابخانه چند تا آهنگ انتخاب کن.')}`
}

function profile(){
 pop(`<h1>تنظیمات دانلود</h1><label>کیفیت ترجیحی <select id="quality"><option>128</option><option>320</option><option>256</option></select></label><p>اگه این کیفیت نبود، نزدیک‌ترین کیفیت موجود رو می‌گیرم.</p>
 <label class="row"><input type="checkbox" id="wifi" ${wifi?'checked':''}>دانلود فایل فقط با وای‌فای</label>
 <label class="row"><input type="checkbox" id="numbered" ${numbered?'checked':''}>شماره‌گذاری برای فلش ماشین</label>
 ${field('folder','نام پوشه (پیش‌فرض بر اساس دسته)',folder)}
 <p>فایل‌ها رو از پوشه Music/NavaChin روی فلش کپی کن.</p>
 <div class="row">${btn('save','ذخیره تنظیمات','primary full')}</div>`);
 $('#quality').value=quality
}
function about(){
 pop(`<center><img width="96" src="logo.png" alt=""><h1>NavaChin · 0.1.0</h1><b>مهدی اسلامی</b><p dir="ltr">Mehdi Eslami / mage.code</p></center>
 <p>نواچین رو ساختم که برای جمع کردن آهنگ‌ها مجبور نباشی دونه‌دونه دنبالشون بگردی. اگه به کارت اومد، با یه ستاره توی گیت‌هاب خوشحالم کن.</p>
 ${['☆ ستاره دادن در گیت‌هاب','Instagram · @mage.code','mehdieslami.ir','نسخه‌های جدید','گزارش مشکل'].map((x,i)=>btn('link',x,'full item',i)).join('')}
 ${btn('share','فرستادن برای دوستام','item full')}
 <p>سابقه و لینک‌ها روی گوشی می‌مونن. جستجو برای Apple و Internet Archive فرستاده می‌شه. بررسی سایت و دانلود هم به همون منابع وصل می‌شن.</p>${btn('clear','پاک کردن سابقه جستجو','item full')}`)
}
function category(s){
 for(const [k,r] of Object.entries({'مداحی':/نوحه|مداح|مداحی|مولودی|maddah|nohe/i,'مازندرانی':/مازند|مازرون|mazand|mazan/i,'ریمیکس':/ریمیکس|remix/i,'سنتی':/سنتی|traditional/i,'پاپ':/پاپ|pop/i,'کردی':/کردی|kurd/i,'ترکی':/ترکی|turk/i,'رپ':/رپ|rap|hip hop/i}))if(r.test(s))return k;
 return 'سایر'
}
function add(url,title,artist='',album='',date='',hint='',search='',source=''){
 if(!url.startsWith('https://')||url.length>3000)return;
 const q=(title+' '+new URL(url).pathname).match(/(?:^|\D)(128|256|320)(?:\D|$)/)?.[1]||'اصلی';
 title=title.replace(/\.(mp3|wav|flac|ogg|m4a)$/i,'').replace(/[-_ ]*(128|256|320)(kbps|k)?\b/ig,'').replace(/_/g,' ').trim().slice(0,160)||'آهنگ';
 const t={title,artist:String(artist).slice(0,120),album:String(album).slice(0,150),date:Date.parse(date)||0,cat:category([title,hint,album,url].join(' ')),search,links:{[q]:url},source};
 const old=tracks.find(x=>Object.values(x.links).includes(url)||key(x)===key(t)&&x.album===t.album);
 if(old){if(!old.links[q])old.links[q]=url;if(search)old.search=search}
 else tracks.push(t)
}
const audioExt=/\.(mp3|m4a|ogg|flac|wav)(?:$|[?#])/i;
function filename(u){let s=new URL(u).pathname.split('/').pop();try{return decodeURIComponent(s)}catch{return s}}
function parsePage(html,url){
 const page=new DOMParser().parseFromString(html,'text/html');
 const pages=[],origin=new URL(url).origin;
 const date=page.querySelector('time[datetime]')?.getAttribute('datetime')||page.querySelector('[property="article:published_time"]')?.content||'';
 for(const el of page.querySelectorAll('a[href],audio[src],source[src],link[rel=next]')){
  let u;try{u=new URL(el.getAttribute('href')||el.getAttribute('src'),url);u.hash=''}catch{continue}
  if(u.protocol!=='https:'||u.username||u.password)continue;
  const label=el.textContent.trim();
  if(audioExt.test(u.href)){
   const title=filename(u.href);
   add(u.href,title,'','',date,page.title+' '+label,'',url)
  }else if(u.origin===origin&&u.href!==url&&!/\.(png|jpe?g|pdf|zip|webp|mp4)$/i.test(u.pathname)){
   if(el.rel==='next'||/بعدی|next|\/page\//i.test(label+u.pathname))pages.unshift(u.href);
   else if(/دانلود|آهنگ|مداح|موزیک|music|song|album|track|آلبوم/i.test(label+u.pathname))pages.push(u.href)
  }
 }
 return pages
}
function report(id,msg){
 if(id!==generation)return;
 notice=msg;
 if($('#status p'))$('#status p').textContent=msg
}
const warning='بعضی از منابع باز نشدن. اتصال رو بررسی کن یا با شبکه دیگه‌ای امتحان کن. ممکنه به VPN نیاز باشه.';
async function run(searching){
 if(busy)return toast('بررسی قبلی هنوز تموم نشده');
 const q=query.trim();let u;
 if(searching){
  if(!q)return toast('اول اسم خواننده رو بنویس');
  albums=[];historyList=[q,...historyList.filter(x=>x!==q)].slice(0,12);save('history',historyList)
 }else{
  try{u=new URL(site.includes('://')?site:'https://'+site);if(u.protocol!=='https:'||u.username||u.password)throw Error()}catch{return toast('یه آدرس معتبر HTTPS وارد کن')}
  sources=[u.href,...sources.filter(x=>x!==u.href)].slice(0,30);save('sources',sources)
 }
 albumFilter='';busy=true;notice='دارم می‌گردم…';mode=0;selected.clear();filter='';draw();
 const id=++generation,start=tracks.length;let failures=0,reason='';
 const fail=e=>{failures++;reason=e.message};
 if(searching){
  const enc=encodeURIComponent;
  const apple=rpc('https://itunes.apple.com/search?entity=album&limit=18&term='+enc(q)).then(s=>{
   if(id===generation)albums=JSON.parse(s).results||[]
  }).catch(fail);
  try{
   const term=q.replace(/["\\]/g,' ');
   const expr='mediatype:audio AND creator:"'+term+'" AND licenseurl:*';
   const data=JSON.parse(await rpc('https://archive.org/advancedsearch.php?q='+enc(expr)+'&fl[]=identifier&sort[]=date%20desc&rows=12&output=json'));
   for(const doc of data.response.docs){
    if(id!==generation)break;
    try{
     const code=enc(doc.identifier);
     const {metadata:m,files}=JSON.parse(await rpc('https://archive.org/metadata/'+code));
     if(id!==generation)break;
     if(!/^https?:\/\/(www\.)?creativecommons\.org\/(licenses\/by|publicdomain\/)/i.test(String(m.licenseurl))||m['access-restricted-item']==='true')continue;
     for(const f of files){
      if(f.private||!audioExt.test(f.name)||f.name.includes('/../'))continue;
      add('https://archive.org/download/'+code+'/'+f.name.split('/').map(enc).join('/'),f.title||f.name,m.creator||q,m.title,m.date,m.subject,q,'https://archive.org/details/'+code)
     }
     report(id,fa(tracks.length-start)+' آهنگ تازه پیدا کردم')
    }catch(e){fail(e)}
   }
  }catch(e){fail(e)}
  await apple
 }else{
  const todo=[u.href],seen=new Set();
  while(todo.length&&seen.size<15&&id===generation){
   const url=todo.shift();if(seen.has(url))continue;seen.add(url);
   report(id,'صفحه '+fa(seen.size)+' · '+fa(tracks.length-start)+' آهنگ تازه');
   if(audioExt.test(url)){add(url,filename(url));break}
   try{
    const html=await rpc(url);if(id!==generation)return;
    for(const next of parsePage(html,url))if(!seen.has(next)&&todo.length<80)todo.push(next);
    await new Promise(resolve=>setTimeout(resolve,450))
   }catch(e){fail(e);if(reason==='HTTP 429')break}
  }
 }
 if(id!==generation)return;
 busy=false;save('tracks',tracks);
 notice=fa(tracks.length-start)+' آهنگ تازه به کتابخانه اضافه شد. '+(failures?(reason==='size'?'حجم صفحه زیاده.':reason==='HTTP 404'?'صفحه پیدا نشد.':warning):'');
 if(tab===2&&!searching&&tracks.length>start)go(4);else draw()
}
function best(t){
 const distance=q=>Number.isFinite(+q)?Math.abs(+q-quality):999;
 return Object.keys(t.links).sort((a,b)=>distance(a)-distance(b))[0]
}
let workers=0;
function pump(){
 while(workers<3){
  const x=queue.find(t=>t.pending);
  if(!x)return;
  x.pending=false;workers++;
  rpc(x.url,x).then(id=>x.id=id).catch(e=>x.err=e.message==='format'?'فایل صوتی معتبر نبود':e.message.startsWith('HTTP')?'خطای منبع '+e.message:'اتصال برقرار نشد. شاید VPN لازم باشه').finally(()=>{
   workers--;save('queue',queue);if(tab===3&&!dialog.open)draw();pump()
  })
 }
}
function enqueue(){
 let n=0;
 for(const i of selected){
  const t=tracks[i],url=t.links[best(t)];
  if(queue.some(x=>(x.url===url||x.key===key(t))&&!x.err))continue;
  queue.push({url,key:key(t),title:(numbered?String(n+1).padStart(3,'0')+' - ':'')+[t.artist,t.title].filter(Boolean).join(' - '),folder:folder||t.cat,wifi,pending:true});n++
 }
 save('queue',queue);selected.clear();dialog.close();go(3);pump();toast(fa(n)+' آهنگ به صف اضافه شد. موارد تکراری رو رد کردم.')
}

$('#info').innerHTML=icon('info');$('#info').onclick=about;
document.addEventListener('input',e=>{
 const x=e.target;
 if(x.id==='albumFilter'){albumFilter=x.value;selected.clear();results()}
 if(x.id==='q'){query=x.value;results()}
 if(x.id==='site')site=x.value.trim();
 if(x.id==='filter'){filter=x.value;results()}
 if(x.dataset.track!=null){const i=+x.dataset.track;x.checked?selected.add(i):selected.delete(i);results()}
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&['site','q'].includes(e.target.id)){e.target.blur();run(e.target.id==='q')}});
document.addEventListener('click',e=>{
 const d=e.target.closest('[data-detail]');
 if(d){
  const i=+d.dataset.detail,t=tracks[i];
  return pop(`<h1>${esc(t.title)}</h1><p>${esc(t.artist)} · ${esc(t.album)}</p>
  ${Object.keys(t.links).map(q=>btn('listen',esc(q)+' · '+esc(new URL(t.links[q]).host)+' ↗','full item',i+':'+q)).join('')}
  ${t.source?btn('original','صفحه منبع و مجوز ↗','full item',i):''}
  ${field('cat','نام دسته',t.cat)}${btn('category','ذخیره دسته','full item',i)}`)
 }
 const el=e.target.closest('[data-a]');if(!el)return;
 const v=el.dataset.i,i=+v,x=queue[i];
 switch(el.dataset.a){
 case 'go':if(tab!==i){mode=0;albumFilter='';selected.clear()}go(i);break;
 case 'close':dialog.close();break;
 case 'profile':profile();break;
 case 'save':
  quality=$('#quality').value;wifi=$('#wifi').checked;numbered=$('#numbered').checked;folder=$('#folder').value.trim();
  Object.entries({quality,wifi,numbered,folder}).forEach(([k,v])=>save(k,v));dialog.close();toast('تنظیمات ذخیره شد');break;
 case 'search':run(true);break;
 case 'scan':run(false);break;
 case 'web':openLink('https://www.google.com/search?q='+encodeURIComponent(query+' آلبوم موسیقی'));break;
 case 'album':openLink(albums[i].collectionViewUrl);break;
 case 'stop':generation++;busy=false;save('tracks',tracks);notice='بررسی رو متوقف کردم.';draw();break;
 case 'source':site=sources[i];draw();run(false);break;
 case 'forget':sources.splice(i,1);save('sources',sources);draw();break;
 case 'history':query=historyList[i];go(1);run(true);break;
 case 'mode':mode=['0','1'].includes(v)?i:decodeURIComponent(v);limit=50;results();break;
 case 'more':limit+=50;results();break;
 case 'sort':sortNewest=!sortNewest;results();break;
 case 'fav':{const k=key(tracks[i]);fav=fav.includes(k)?fav.filter(y=>y!==k):[...fav,k];save('fav',fav);results();break}
 case 'listen':{const [j,q]=v.split(':');openLink(tracks[j].links[q]);break}
 case 'original':openLink(tracks[i].source);break;
 case 'category':tracks[i].cat=$('#cat').value.trim()||'سایر';save('tracks',tracks);mode=0;dialog.close();results();break;
 case 'pick':pop('<h1>چند تا انتخاب کنم؟</h1><p>از اول همین فهرست انتخاب می‌کنم. انتخاب‌های قبلی جایگزین می‌شن.</p><input type="number" id="count" value="100" min="1">'+btn('select','انتخاب','full item')+btn('all','همه نتایج','full item')+btn('none','لغو انتخاب‌ها','full item'));break;
 case 'select':case 'all':case 'none':
  selected=new Set(visible().slice(0,el.dataset.a==='all'?Infinity:el.dataset.a==='none'?0:Math.max(0,+$('#count').value)));dialog.close();results();break;
 case 'confirm':pop(`<h1>${fa(selected.size)} آهنگ انتخاب کردی</h1><p>کیفیت ترجیحی ${fa(quality)} · ${wifi?'دانلود فقط با وای‌فای':'با اینترنت گوشی یا وای‌فای'}</p><p>فقط آثاری رو بگیر که اجازه دانلودشون رو داری. تا ثبت همه فایل‌ها توی صف اندروید، برنامه رو باز نگه دار.</p>${btn('enqueue','شروع دانلود','primary full item')}`);break;
 case 'enqueue':enqueue();break;
 case 'play':Nava.play(+x.id);break;
 case 'cancel':Nava.cancel(+x.id);x.err='لغو شد';save('queue',queue);draw();break;
 case 'retry':if(queue.some(y=>y!==x&&y.url===x.url&&!y.err))return toast('قبلاً توی صف گذاشتیش');x.id=null;x.err='';x.pending=true;save('queue',queue);pump();draw();break;
 case 'share':Nava.share();break;
 case 'link':openLink([git,'https://instagram.com/mage.code','https://mehdieslami.ir',git+'/releases',git+'/issues'][i]);break;
 case 'clear':historyList=[];save('history',[]);dialog.close();draw();break;
 }
});
for(const t of queue)if(!t.id&&!t.err)t.err='بررسی ناتمام';
const shared=Nava.shared().match(/https:\/\/\S+/);
if(shared){site=shared[0];tab=2}
draw();
setTimeout(()=>$('#splash').remove(),1050);
setInterval(()=>{if(!document.hidden){net();if(tab===3&&!dialog.open)main.innerHTML=downloads()}},2500);

