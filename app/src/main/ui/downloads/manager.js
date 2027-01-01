let managerCounts={},managerFilter='all',managerRows=[],managerPicked=new Set(),pendingBatch=null;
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
 qStatus:'M3 5h18l-7 8v5l-4 2v-7z',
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
 ${mini('qFind','search',L('جست‌وجو در دانلودها','Search downloads'))}
 ${mini('qSelect','qChoose',L('انتخاب چند آهنگ','Select tracks'))}
 ${mini('qMore','qMore',L('گزینه‌های دانلود','Download options'))}</div>
 <div id="qHero">
 <div class="qSummary"><div><div class="qComplete" hidden>${icon('check')}${L('دانلود کامل شد','Downloads complete')}</div><div class="qSpeed">${icon('qSpeed')}<bdi dir="ltr"><b id="qRate"></b> <span id="qUnit"></span></bdi></div><small id="qSaved"></small></div>
 <div id="qMain"></div></div>
 <button type="button" class="qWave" data-a="qStats" aria-haspopup="dialog" aria-label="${L('نمایش نمودار و جزئیات سرعت دانلود','Show speed graph and details')}">
 <span id="qBars" role="progressbar" aria-label="${L('حجم دریافت‌شده','Bytes downloaded')}" aria-valuemin="0" aria-valuemax="100"><i></i></span>
 <span class="qVolume"><span><b id="qPercent"></b> <bdi dir="ltr" id="qSize"></bdi></span><span id="qTime">${icon('clock')}${icon('wave')}<span></span></span></span></button>
 </div>
 <div class="qLine" id="qTools" hidden><div class="bar collectionSearch">${icon('search')}${field('qSearch',L('آهنگ، خواننده یا پوشه','Track, artist or folder'),queueTerm)}
 ${mini('clearCollection','close',L('پاک کردن جست‌وجو','Clear search'),'','clearCollection')}</div></div>
 <div class="qLine" id="qSelectLine" hidden>${btn('qAll','','text')}<small id="qTotal"></small>${btn('qNone',L('لغو','Cancel'),'text')}</div>
 </div>
 <div class="qContents">
 <div class="qListTools">
 <button type="button" data-a="qStatus" aria-haspopup="dialog">${icon('qStatus')}<bdi></bdi><span></span>${icon('qChevron')}</button>
 <label class="qOrder">${icon('sortPhone')}${select('qSort',[['status',L('فعال‌ها اول','Active first')],['queue',L('ترتیب صف','Queue order')],['name',L('نام آهنگ','Title')],['big',L('حجم بیشتر','Largest')],['small',L('حجم کمتر','Smallest')],['left',L('نزدیک به پایان','Progress')]],queueOrder)}</label>
 </div>
 <div id="qRows"></div>
 <footer id="qFoot" hidden></footer>
 </div></section>
 ${previous.length?title(L('دانلودهای نسخه قبل','Previous version'))+previous.map(t=>btn('old',esc(t.title)+' ▶','wide',t.id)).join(''):''}`
}
function bindDownloads(){
 $('#qSort').onchange=e=>{queueOrder=e.target.value;paintManager(true)};
 $('#qSearch').oninput=e=>{queueTerm=e.target.value;managerReset()};
 $('#qSort').setAttribute('aria-label',optionNames().qSort);
 paintManager()
}
function queueTools(){
 $('#qTools').hidden=!queueSearch;$('#qSelectLine').hidden=!selectingDownloads;
 $('#qHero').hidden=selectingDownloads||queueSearch;
 $('[data-a=qSelect]').setAttribute('aria-pressed',selectingDownloads);
 $('[data-a=qFind]').setAttribute('aria-expanded',queueSearch);
 $('#downloads654').classList.toggle('choosing',selectingDownloads);
}
function managerReset(){managerPicked.clear();paintManager(true)}
// A single status picker replaces the two-row strip. Only the results animate.
function queueStatusSheet(owner){
 const symbols={all:'list',running:'qSpeed',waiting:'clock',paused:'pause',failed:'info',done:'check'};
 const choices=Object.entries(stateNames()).map(([key,title])=>
  `<button type="button" class="wide" data-a="qFilter" data-v="${key}" aria-pressed="${key===managerFilter}">
    ${icon(symbols[key])}<bdi class="fill">${title}</bdi><span>${num(managerCounts[key])}</span>${key===managerFilter?icon('check'):''}</button>`
 ).join('');
 collectionSheet(owner,L('وضعیت دانلود','Download status'),'qStatus','<div id="qFilters" role="group" aria-labelledby="choiceHeading">'+choices+'</div>')
}
function switchDownloadFilter(value){
 if(managerFilter===value||!Object.hasOwn(stateNames(),value))return;
 managerFilter=value;
 managerReset();
 revealPanel($('#qRows'))
}
function parallelSheet(){
 const choices=downloadModes().map(([n,label])=>
  collectionOption('qSetMode',n?'down':'wave',label,n,opt.parallel===n)).join('');
 collectionSheet($('[data-a=qMore]'),L('دانلود هم‌زمان','Parallel downloads'),'down',choices+
  '<p class="qHint">'+L('در حالت هوشمند، تعداد دانلودهای هم‌زمان با سرعت و وضعیت اتصال تنظیم می‌شه.','Smart mode adjusts the limit to your connection speed and errors.')+'</p>')
}
function setParallel(mode){
 if(mode===opt.parallel||!downloadModes().some(([n])=>mode===n)||!save('options',{...opt,parallel:mode}))return;
 opt.parallel=mode;Nava.downloadMode?.(mode);
 toast(L('دانلود هم‌زمان','Parallel downloads')+' · '+downloadModes()[mode][1])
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
 const choice=(a,i,t)=>btn(a,icon(i)+'<span class="fill">'+t+'</span>','wide');
 openPane(L('گزینه‌های دانلود','Download options'),'down',
  btn('qParallel',icon('stack')+'<span class="fill">'+L('دانلود هم‌زمان','Parallel downloads')+'</span><bdi>'+downloadModes()[opt.parallel][1]+'</bdi>'+icon('qChevron'),'wide')+
  choice('similarFiles','folderPhone',L('مشابه‌ها در گوشی','Similar files on device'))+
  choice('qSettings','settings',L('تنظیمات دانلود','Download settings'))+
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
 openPane(clean15(tracks.get(j.key)?.title)||clean15(j.title),'note','<p>'+esc(info)+'</p>'+searchSite(j,j)+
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
 const label=/^[0-9۰-۹٠-٩]+$/.test(title)&&track?.title?pickLabels(track).title||title:
  artist&&title.startsWith(artist+' - ')?title.slice(artist.length+3):title;
 const note=state==='failed'?jobError(j):artist||j.folder;
 const meta=[note?'<bdi>'+esc(note)+'</bdi>':'',+j.quality>0?'<bdi dir="ltr">'+num(j.quality)+' kbps</bdi>':''].filter(Boolean).join(' · ');
 const side=state==='done'?icon('check')+'<span class="srOnly">'+stateNames().done+'</span>':
  live&&pct!=null?pctLabel(pct):stateNames()[state];
 const info=state==='running'&&j.speed?downloadRate(j.speed):bytes(live?j.bytes||j.size:j.size);
 return `<div data-song16="${esc(j.key)}" data-id="${esc(j.id)}" class="qItem ${state}${marked?' marked':''}">
 <button type="button" class="qPick" data-a="qItem" data-v="${esc(j.id)}" ${selectingDownloads?'aria-pressed="'+marked+'"':''}>
 <span class="deviceTick">${icon('check')}</span>${recordCover({key:j.key,id:state==='done'?j.id:''})}<span class="fill"><bdi>${badge9(j)}${esc(label)}</bdi><small>${meta}</small>${searchSite(j,j)}</span>
 <span class="qNumbers"><b class="qPct">${side}</b><bdi class="qMeta" dir="ltr">${esc(info)}</bdi></span></button>

 ${live?btn(action,'<span class="qRing" style="--pct:'+ (pct||0)+'%"><span>'+icon(symbol)+'</span></span>','qControl',j.id,hint[action]+' '+label):mini(action,symbol,hint[action]+' '+label,j.id,'accent')}${rowArrow(label,'','rowMenu',true)}
 </div>`
}
function paintManager(reset=false){
 const box=$('#qRows');if(!box)return;
 queueDirty=false;queueTools();
 const test=searchTest(queueTerm.trim()),sort=queueOrder;
 const counts={all:0,running:0,waiting:0,paused:0,failed:0,done:0};
 managerRows=[];
 for(const j of jobs){
  if(queueTerm&&!test({title:j.title+' '+(tracks.get(j.key)?.title||''),artist:j.folder,album:tracks.get(j.key)?.artist}))continue;
  counts.all++;counts[j.state]++;
  if(managerFilter!=='all'&&j.state!==managerFilter)continue;
  managerRows.push(j)
 }
 managerCounts=counts;
 const status=$('[data-a=qStatus]'),label=stateNames()[managerFilter];
 status.classList.toggle('applied',managerFilter!=='all');
 qText(status.querySelector('bdi'),label);
 qText(status.querySelector('span'),num(counts[managerFilter]));
 status.setAttribute('aria-label',L('فیلتر وضعیت دانلود، ','Download status filter, ')+label+' '+num(counts[managerFilter]));
 // Transfers can complete while the sheet is open. Keep focus and touch targets stable.
 for(const b of document.querySelectorAll('#qFilters button'))qText(b.querySelector('span'),num(counts[b.dataset.v]));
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
 $('#qHero').classList.toggle('qFinished',done);
 $('#qHero .qSpeed').hidden=done;
 $('#qHero .qComplete').hidden=!done;
 qText($('#qRate'),parts[0]);qText($('#qUnit'),parts[1]);
 const savedText=done?num(d.saved)+L(' آهنگ',' tracks')+(d.known&&d.size?' · \u2066'+bytes(d.size)+'\u2069':''):
  num(d.saved)+L(' از ',' of ')+num(jobs.length)+L(' آهنگ ذخیره شد',' tracks saved');
 qText($('#qSaved'),savedText);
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
