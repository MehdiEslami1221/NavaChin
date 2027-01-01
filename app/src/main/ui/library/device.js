let resultCount=0;
// Store stable keys only. Re-resolve download IDs and stream links at playback.
let deviceRows=[],deviceFiltered=[],chosenPhone=new Set(),phoneTarget=-1,awaitAudio=false;
let awaitDeviceTab=false;
function phoneAccess(fromSettings=false,fromNav=false){
 const state=permission('audio');
 if(!fromSettings&&state==='on'){startPhone(false,fromNav);return}
 explain('note',L('موسیقی‌های گوشی','Music on this phone'),
 L('برای دیدن و انتخاب همهٔ آهنگ‌ها، نواچین فهرست صوتی اندروید رو روی همین گوشی می‌خونه. چیزی آپلود نمی‌شه. بدون این مجوز هم از «از گوشی» در پلیر می‌تونی فایل انتخاب کنی.','Browse Android’s music index on this device. Nothing is uploaded. You can still use Add files in Player without granting library access.'),
 state==='ask'?L('درخواست دسترسی','Request access'):L('تنظیمات اندروید','Android settings'),()=>{
  awaitDeviceTab=fromNav;awaitAudio=!fromSettings;Nava.managePermission('audio')
 })
}
function clearPhone(){
 phoneOrder=null;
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
 if(phoneMode==='chosen'){
  if(!chosenPhone.size){phoneMode='all';phoneTools()}
  filterPhone()
 }else phoneCount()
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
 const layout=['grid','compact'].includes(v?.layout)?v.layout:'list';
 // Older preferences used the song ordering for both views.
 const folderSort=['added','modified','size','duration','plays','recent'].includes(v?.sort)?v.sort:'name';
 return {tree:false,group:'folder',sort:'title',reverse:false,folderSort,folderReverse:!!v?.reverse,pinned:[],hidden:[],seconds:0,kb:0,voice:false,records:false,sub:false,...v,layout,columns:[2,3].includes(v?.columns)?v.columns:1,view:"songs",version:2}
}
let phoneCfg,phoneFolder='',phoneGroups=[],phoneRecent={},phoneStage=[],phoneBusy=false;
let phoneOrder=null;
function phoneCommit(){phoneOrder=null;save('offlineFolders',[JSON.stringify(phoneCfg)])}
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
function startPhone(force=false,fromNav=force&&dialog.classList.contains('fromBottomNav')){
 clearPhone();phoneStage=[];phoneAction=null;phoneMode='all';phoneScores=historyStats();phoneBusy=true;
 phoneCfg=phonePrefs();phoneFolder='';if(phoneIntent==='similar')phoneMode='duplicate';phoneRecent=JSON.parse(Nava.deviceRecent?.()||'{}');
 pagePop(L('موسیقی گوشی','Phone music'),`
 <div id="selectionBar" hidden>${mini('exitSelect','close',L('انصراف','Cancel'))}<b class="fill" aria-live="polite"></b>${btn('phoneAll',L('انتخاب همه','Select all'),'text')}</div>
 ${collectionSearch(true)}
 <div id="deviceModes" class="modeRail" lang="${en?'en':'fa'}" role="group" aria-label="${L('نمای موسیقی گوشی','Device music view')}"><span class="modePill" aria-hidden="true"></span>${btn('deviceView',icon('list')+L('آهنگ‌ها','Tracks'),'','songs')}${btn('deviceView',icon('folderPhone')+L('پوشه‌ها','Folders'),'','folders')}</div>
 <div id="phoneTools" hidden></div>
 ${collectionToolbar('phone')}
 <div id="phoneRows" class="shelfList"></div>`,fromNav);
 dialog.className='devicePage glassPhone';
 const row=dialog.firstElementChild;
 row.className='collectionTitle';
 row.lastElementChild.insertAdjacentHTML('beforebegin',mini('phoneRefresh','refresh',L('بازخوانی آهنگ‌ها','Rescan music')));
 $('[data-a=phoneSave]').hidden=true;
 $('[data-a=currentJump]').hidden=true;
 dialog.setAttribute('aria-label',L('موسیقی گوشی','Phone music'));
 const phoneInput=$('#phoneSearch');
 phoneInput.oninput=()=>{
  cancelAnimationFrame(phoneInput.pendingFrame);
  phoneInput.pendingFrame=requestAnimationFrame(()=>{if(phoneInput.isConnected)filterPhone()})
 };
 $('#phoneCount').textContent=L('در حال پیدا کردن آهنگ‌ها…','Finding music…');
 $('[data-a=phoneAll]').hidden=true;
 $('#phoneRows').setAttribute('aria-busy','true');
 observePhoneWidth($('#phoneRows'));
 for(const b of dialog.querySelectorAll('button:not([data-a=close],[data-a=deviceView]),input'))b.disabled=true;
 if(fromNav)dialog.classList.add('fromBottomNav');
 syncPhoneNav();
 phoneTools();
 if(force&&Nava.refreshPhone)Nava.refreshPhone();else Nava.scanPhone()
}
function phonePage(raw){
 if(!dialog.open||!$('#phoneRows'))return;
 if(raw==='error'){
  $('#phoneRows').removeAttribute('aria-busy');
  phoneBusy=false;phoneStage=[];$('#phoneCount').textContent=L('دسترسی به آهنگ‌ها ممکن نیست.','Cannot read the music index.');
  $('[data-a=phoneRefresh]').disabled=false;return
 }
 const [last,rows]=JSON.parse(raw);
 for(const t of rows)phoneStage.push(phoneClean(t));
 if(!last)return;
 deviceRows=phoneStage;phoneStage=[];phoneBusy=false;phoneOrder=null;
 $('#phoneRows').removeAttribute('aria-busy');
 reconcilePhone();
 for(const b of dialog.querySelectorAll('button,input'))b.disabled=false;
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
 return {x:r.left+r.width/2+(matrix?.m41||0),w:r.width*(matrix?.m11||1)}
}
function slideTab(from,to){
 if(!from||!to||!canSlide()||!window.KeyframeEffect||!('pseudoElement' in KeyframeEffect.prototype))return;
 to.tabMotion?.cancel();
 const r=to.getBoundingClientRect(),dx=from.x-r.left-r.width/2;
 if(!r.width||!r.height||Math.abs(dx)<1)return;
 to.tabMotion=to.animate([
  {transform:'translateX('+dx+'px) scaleX('+from.w/r.width+')'},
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
function phoneFilterOptions(){
 const filters=[['all',L('همهٔ آهنگ‌ها','All tracks'),'note'],['liked',L('محبوب‌ها','Favorites'),'heart'],
  ['long',L('یک دقیقه و بیشتر','At least a minute'),'clock'],['duplicate',L('مشابه‌ها','Possible duplicates'),'stack']];
 if(selectPhone&&chosenPhone.size)filters.push(['chosen',L('فقط انتخاب‌ها','Selected only'),'selectTracks']);
 return filters
}
function phoneTools(){
 const folders=phoneCfg.view==='folders';
 const rail=$('#deviceModes'),next=folders?'2':'1';
 const changed=rail.dataset.mode&&rail.dataset.mode!==next;
 rail.dataset.mode=next;
 rail.classList.toggle('noSlide',!canSlide());
 for(const key of rail.querySelectorAll('button'))key.setAttribute('aria-pressed',String(key.dataset.v===phoneCfg.view));
 if(changed)slideModeBody($('#phoneRows'),+next);
 const active=phoneFilterOptions().find(([v])=>v===phoneMode);
 const crumb=phoneFolder?btn('deviceBack',icon('arrow')+'<bdi>'+esc(phoneCfg.group==='folder'?phoneLabel(phoneFolder):phoneFolder)+'</bdi>','deviceBack'):'';
 const groupBtn=$('[data-a=deviceView][data-v=folders]');
 groupBtn.innerHTML=icon('folderPhone')+({folder:L('پوشه‌ها','Folders'),artist:L('خوانندگان','Artists'),album:L('آلبوم‌ها','Albums')})[phoneCfg.group];
 const chip=phoneMode!=='all'&&active?btn('phoneMode',icon(active[2])+'<bdi>'+active[1]+'</bdi>'+icon('close'),'facet applied','all',L('حذف فیلتر ','Remove filter ')+active[1]):'';
 const tools=$('#phoneTools');
 tools.innerHTML=crumb+chip;tools.hidden=!tools.childElementCount;
 $('.phoneBar .collectionFilters').setAttribute('aria-pressed',String(!!chip||phoneCfg.seconds>0||phoneCfg.kb>0||!!phoneCfg.hidden.length))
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
function phoneLine(s,i,similar=false){
 const meta=similar?phoneLabel(s.path)+' / '+s.filename+' · '+bytes(s.size)+(s.duration?' · '+Math.round(s.size*8/s.duration)+' kbps':''):s.artist||s.album||L('نامشخص','Unknown');
 const art=phoneCfg.layout==='compact'?'<span class="trackNumber" aria-hidden="true">'+num(i+1)+'</span>':recordCover(s,'phoneSleeve');
 const label='<span class="fill"><bdi>'+esc(s.title)+'</bdi><small dir="auto">'+esc(meta)+'</small></span>';
 const play=btn('phoneNow',art+label+'<small class="trackTime" dir="ltr">'+clock(s.duration)+'</small>','localPlay',i);
 const selected=chosenPhone.has(s.key);
 const pick=btn('phoneOne','<span class="deviceTick">'+icon('check')+'</span>','deviceSong localCheck '+(selected?'picked':''),i,L('انتخاب','Select')+' '+s.title)
  .replace('<button','<button aria-pressed="'+selected+'"');
 return '<div class="localLine '+phoneCfg.layout+'Track" data-song16="'+esc(s.key)+'">'+play+pick+rowArrow(s.title,i,'phoneInfo',true)+'</div>'
}
function groupPhoneRows(rows,tree,folder){
   const {collate}=phoneOrder,c=phoneCfg,k=c.folderSort,sign=c.folderReverse?-1:1,lines=[];
   const groups=new Map(),names=new Map();
   for(const s of rows){
    let path=phoneGroup(s);
    if(tree){
     if(path===folder)continue;
     path=folder+path.slice(folder.length).split('/')[0]+'/';
    }
    if(!groups.has(path)){
     const name=c.group==='folder'?path.split('/').filter(Boolean).slice(1).pop()||phoneLabel(path):path;
     names.set(name,(names.get(name)||0)+1);
     groups.set(path,{name,path,rows:[],pin:c.group==='folder'&&c.pinned.includes(path),size:0,duration:0,added:0,modified:0,plays:0,recent:0})
    }
    const g=groups.get(path);g.rows.push(s);g.size+=s.size||0;g.duration+=s.duration||0;g.added=Math.max(g.added,s.added||0);g.modified=Math.max(g.modified,s.modified||0);g.plays+=phoneScores[s.key]||0;g.recent=Math.max(g.recent,phoneRecent[s.key]||0)
   }
   const value=g=>k==='count'?g.rows.length:k==='name'?0:g[k];
   const phoneGroups=[...groups.values()].sort((a,b)=>Number(b.pin)-Number(a.pin)||
    sign*(value(b)-value(a)||collate(a.name,b.name)||collate(a.path,b.path)));
   const cols=c.columns;
   phoneGroups.forEach((g,i)=>{g.ambiguous=names.get(g.name)>1;if(i%cols===0)lines.push([]);lines.at(-1).push([g,i])});
   return {groups:phoneGroups,lines}
}
function phonePreview(next){
 if(phoneBusy||!phoneOrder)return '';
 if(next===1){
  const rows=phoneOrder.ordered.slice(0,12),spec=phoneMetrics($('#phoneRows'));
  let html='';
  for(let i=0;i<rows.length;i+=spec.cols)html+=trackBand(rows,i,Math.min(rows.length,i+spec.cols),spec,false);
  return html
 }
 const grid=phoneOrder.grid??=groupPhoneRows(phoneOrder.ordered,phoneCfg.tree&&phoneCfg.group==='folder','');
 return grid.lines.slice(0,7).map(line=>folderBand(line,phoneCfg.columns===1?68:126)).join('')
}
function folderBand(line,height){
 return '<div class="folderBand'+(phoneCfg.columns===1?' folderList':'')+'" style="--cols:'+phoneCfg.columns+';height:'+height+'px">'+line.map(([g,j])=>folderTile(g,j)).join('')+'</div>'
}
function phoneMetrics(box){
 const width=box.clientWidth;
 if(phoneCfg.layout!=='grid')return {cols:1,height:phoneCfg.layout==='compact'?56:74};
 if(width>=500&&box.clientHeight>0&&box.clientHeight<240)return {cols:2,height:92,short:true};
 const cols=width>=500?3:2;
 // Reserve the same artwork, caption and gutter height for every virtual band.
 return {cols,height:Math.floor((width-12*(cols-1))/cols)+68}
}
function trackBand(rows,start,end,spec,similar){
 if(spec.cols===1)return phoneLine(rows[start],start,similar);
 let html='';
 for(let i=start;i<end;i++)html+=phoneLine(rows[i],i,similar);
 return '<div class="trackBand'+(spec.short?' shortBand':'')+'" style="--cols:'+spec.cols+';height:'+spec.height+'px">'+html+'</div>'
}
function phoneAnchor(box){
 const top=box.getBoundingClientRect().top;
 for(const row of box.querySelectorAll('.localLine')){
  if(row.getBoundingClientRect().bottom>top)return row.dataset.song16
 }
 return ''
}
function observePhoneWidth(box){
 if(!window.ResizeObserver)return;
 new ResizeObserver(()=>{
  if(!box.isConnected||!box.clientWidth||!box.trackWidth||phoneBusy)return;
  if(box===$('#phoneRows')&&(box.clientWidth!==box.trackWidth||
    phoneMetrics(box).height!==box.trackHeight))filterPhone(phoneAnchor(box))
 }).observe(box)
}
function setFolderColumns(columns){
 if(![1,2,3].includes(columns)||columns===phoneCfg.columns||!$('#phoneRows'))return;
 const next={...phoneCfg,columns};
 if(!save('offlineFolders',[JSON.stringify(next)]))return;
 phoneCfg=next;
 // Only rebuild the folder bands. The sorted track index remains valid.
 if(phoneOrder)delete phoneOrder.grid;
 filterPhone();revealPanel($('#phoneRows'))
}
function setPhoneLayout(layout){
 const box=$('#phoneRows');
 if(!box||!['list','grid','compact'].includes(layout)||phoneCfg.layout===layout)return;
 const next={...phoneCfg,layout};
 if(!save('offlineFolders',[JSON.stringify(next)]))return;
 phoneCfg=next;
 // No rescan or re-sort. The folder grouping, filter and selection are independent.
 filterPhone(phoneAnchor(box));revealPanel(box)
}
function renderPhoneRows(box,folders,folderHeight,tracks,anchor){
 const spec=phoneMetrics(box),similar=phoneMode==='duplicate';
 box.trackWidth=box.clientWidth;box.trackHeight=spec.height;
 // Keep the common flat list allocation-free, even for large libraries.
 if(!folders.length&&!similar&&spec.cols===1){
  const i=anchor?tracks.findIndex(s=>s.key===anchor):-1;
  windowRows(box,tracks,spec.height,(s,i)=>phoneLine(s,i),i>0?i+2:0);
  if(i>0)box.scrollTop=i*spec.height;
  return
 }
 // Virtual positions describe horizontal bands. Playback and selection always
 // address the original flat track indices, even after a short final band.
 const bands=folders.slice(),offsets=Array.from({length:folders.length+1},(_,i)=>i*folderHeight);
 let previous='',focus=0;
 for(let start=0;start<tracks.length;){
  const key=similar?similarKey(tracks[start]):'';
  const heading=similar&&key!==previous;
  let end=start+1;
  while(end<tracks.length&&end-start<spec.cols&&(!similar||similarKey(tracks[end])===key))end++;
  if(anchor)for(let i=start;i<end;i++)if(tracks[i].key===anchor)focus=bands.length;
  bands.push({start,end,heading});
  offsets.push(offsets.at(-1)+spec.height+(heading?30:0));
  previous=key;start=end
 }
 const draw=band=>{
  if(Array.isArray(band))return folderBand(band,folderHeight);
  const {start,end,heading}=band;
  const label=heading?'<div class="similarTitle">'+L('شباهت احتمالی','Possible match')+' · '+esc(tracks[start].title)+'</div>':'';
  return label+trackBand(tracks,start,end,spec,similar)
 };
 windowRows(box,bands,spec.height,draw,focus?focus+2:0,0,offsets);
 box.jumpIndex=()=>{
  const i=tracks.findIndex(s=>s.key===now.key);
  return i<0?-1:bands.findIndex(b=>b.start<=i&&i<b.end)
 };
 if(focus)box.scrollTop=offsets[focus]
}
function filterPhone(anchor=''){
 if(phoneBusy||!$('#phoneRows'))return;
 const term=musicText($('#phoneSearch').value).split(' ').filter(Boolean);
 const c=phoneCfg,tree=inTree(),grid=c.view==='folders'&&(!phoneFolder||tree);
 // One sorted index per scan and settings revision. Filters never sort this array in place.
 const k=c.sort,sign=c.reverse?-1:1;
 if(!phoneOrder||phoneOrder.en!==en){
  const collate=new Intl.Collator(en?'en':'fa',{numeric:true,sensitivity:'base'}).compare;
  const metric=s=>k==='plays'?phoneScores[s.key]:k==='recent'?phoneRecent[s.key]:s[k];
  const byName=['artist','title','album'].includes(k);
  const ordered=deviceRows.filter(phoneAllowed);
  ordered.sort((a,b)=>sign*((byName?collate(a[k]||'',b[k]||''):(metric(b)||0)-(metric(a)||0))||collate(a.title,b.title)));
  phoneOrder={en,ordered,collate}
 }
 const {ordered,collate}=phoneOrder;
 const rootList=!phoneFolder&&!term.length&&phoneMode==='all';
 const dup=new Map();
 if(phoneMode==='duplicate')for(const s of ordered)dup.set(similarKey(s),(dup.get(similarKey(s))||0)+1);
 deviceFiltered=rootList?ordered:ordered.filter(s=>(!phoneFolder||phoneGroup(s)===phoneFolder||(tree||c.sub)&&c.group==='folder'&&s.path.startsWith(phoneFolder))
 &&term.every(w=>s.words.includes(w))&&(phoneMode==='all'||phoneMode==='liked'&&fav.has(s.key)||phoneMode==='chosen'&&chosenPhone.has(s.key)||phoneMode==='long'&&s.duration>=60000||phoneMode==='duplicate'&&dup.get(similarKey(s))>1));
 const box=$('#phoneRows');box.classList.toggle('folderMode',grid);
 if(phoneMode==='duplicate')deviceFiltered.sort((a,b)=>collate(similarKey(a),similarKey(b)));
 phoneGroups=[];
 const allRows=deviceFiltered;
 let lines=[],height=0;
 if(grid){
  if(rootList&&phoneOrder.grid){
   ({groups:phoneGroups,lines}=phoneOrder.grid)
  }else{
   ({groups:phoneGroups,lines}=groupPhoneRows(deviceFiltered,tree,phoneFolder));
   if(rootList)phoneOrder.grid={groups:phoneGroups,lines}
  }
  // Share one band height with the virtual scroller, including mixed tree rows.
  const pathSpace=phoneGroups.some(g=>g.ambiguous)?15:0;
  const artHeight=Math.max(42,Math.min(62,Math.floor((box.clientHeight||378)/3)-64-pathSpace));
  box.style.setProperty('--folder-height',artHeight+'px');
  height=c.columns===1?68:artHeight+64+pathSpace;
  if(tree)deviceFiltered=c.sub&&phoneFolder?allRows:allRows.filter(s=>s.path===phoneFolder);
 }
 renderPhoneRows(box,lines,height,grid&&!tree?[]:deviceFiltered,anchor);
 if(tree&&!phoneFolder)deviceFiltered=allRows;
 if(!deviceFiltered.length&&!phoneGroups.length)box.innerHTML=empty('note',L('آهنگی پیدا نشد','No matching music'))+btn('devicePrefs',L('بررسی فیلترها و پوشه‌ها','Review filters and folders'),'wide');
 phoneCount()
}
function phoneNavigate(view,path=''){
 selectPhone=false;chosenPhone.clear();phoneCfg.view=view;phoneFolder=path;phoneMode='all';$('#phoneSearch').value='';
 phoneTools();filterPhone()
}
function folderMenu(i){
 const g=phoneGroups[i];if(!g)return;
 const folder=phoneCfg.group==='folder';
 detailsPanel(esc(g.name),'<div class="localFacts"><bdi>'+esc(folder?phoneLabel(g.path):g.name)+'</bdi><small>'+num(g.rows.length)+L(' آهنگ',' tracks')+' · '+bytes(g.size)+' · '+clock(g.duration)+'</small></div>'+
 [['play',L('پخش پوشه','Play group')],['mix',L('پخش تصادفی','Shuffle')],['list',L('افزودن به پلی‌لیست','Add to playlist')],...(folder?[['pin',g.pin?L('برداشتن سنجاق','Unpin'):L('سنجاق کردن','Pin')],['hide',L('مخفی کردن پوشه و زیرپوشه‌ها','Hide folder and children')]]:[])].map(([a,t])=>btn('folderOp',icon(({play:'play',mix:'shuffle',list:'plus',pin:'star',hide:'close'})[a])+'<span class="fill">'+t+'</span>','action2',a+':'+i)).join(''))
}
function phoneSorts(){
 return [['title',L('نام آهنگ','Title')],['artist',L('خواننده','Artist')],['album',L('آلبوم','Album')],['added',L('تازه‌ها','Newest')],['modified',L('آخرین تغییر','Modified')],['duration',L('مدت زمان','Duration')],['size',L('حجم','Size')],['plays',L('بیشترین پخش','Most played')],['recent',L('آخرین پخش','Recently played')]]
}
function folderSorts(){
 return [['name',L('نام','Name')],['count',L('تعداد آهنگ','Track count')],...phoneSorts().slice(3)]
}
function phoneSettings(sortOnly=false){
 if(!$('#phoneRows'))phoneCfg=phonePrefs();
 const c=phoneCfg;
 const togg=(id,name,on)=>'<label class="phoneOption"><span>'+name+'</span><input type="checkbox" role="switch" id="'+id+'" '+(on?'checked':'')+'></label>';
 const pick=(id,label,pairs,v)=>'<label class="phoneOption"><span>'+label+'</span>'+select(id,pairs,v)+'</label>';
 const fields=sortOnly?
 pick('groupLocal',L('دسته‌بندی','Group by'),[['folder',L('پوشه','Folder')],['artist',L('خواننده','Artist')],['album',L('آلبوم','Album')]],c.group)+
 pick('orderFolders',L('ترتیب پوشه‌ها','Folder order'),folderSorts(),c.folderSort)+
 togg('reverseFolders',L('معکوس کردن پوشه‌ها','Reverse folders'),c.folderReverse)+
 pick('orderLocal',L('ترتیب آهنگ‌ها','Track order'),phoneSorts(),c.sort)+
 togg('reverseLocal',L('معکوس کردن آهنگ‌ها','Reverse tracks'),c.reverse):
 togg('treeLocal',L('نمای درختی پوشه‌ها','Folder tree'),c.tree)+pick('colLocal',L('تعداد ستون','Columns'),[[1,L('فهرستی','List')],[2,num(2)],[3,num(3)]],c.columns)+
 pick('minLocal',L('حداقل زمان','Min duration'),[0,15,30,60,120].map(n=>[n,n?num(n)+L(' ثانیه',' sec'):L('همه','All')]),c.seconds)+
 pick('sizeLocal',L('حداقل حجم','Min size'),[0,100,500,1024,2048].map(n=>[n,n?num(n)+' KB':L('همه','All')]),c.kb)+
 togg('subLocal',L('نمایش زیرپوشه‌ها داخل پوشه','Include subfolders'),c.sub)+togg('voiceLocal',L('پیام‌های صوتی','Voice messages'),c.voice)+togg('recLocal',L('صدای ضبط‌شده','Recordings'),c.records)+
 (c.hidden.length?'<h3>'+L('پوشه‌های مخفی','Hidden folders')+'</h3>'+c.hidden.map((p,i)=>btn('unhideLocal',esc(phoneLabel(p))+' · '+L('نمایش','Show'),'wide',i)).join(''):'');
 detailsPanel(sortOnly?L('مرتب‌سازی و دسته‌بندی','Sort and group'):L('مدیریت آهنگ‌های گوشی','Device music settings'),
  '<div class="phoneSettings">'+fields+'</div>',sortOnly?'sortPhone':'settings',
  btn('localApply',L('اعمال','Apply'),'primary',sortOnly?'sort':'settings'))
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
// Shuffle only a disposable copy. The ordered index and current selection stay intact.
function shuffledTracks(rows){
 for(let i=rows.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[rows[i],rows[j]]=[rows[j],rows[i]]}
 return rows
}
function phoneBatch(rows,op){
 if(!rows.length)return;
 if(op==='mix')shuffledTracks(rows)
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
 if(mix)shuffledTracks(rows)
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
 $('#selectionBar').hidden=!selectPhone;dialog.querySelector('.collectionTitle').hidden=selectPhone;
 $('#selectionBar b').textContent=num(count)+L(' انتخاب',' selected');
 $('[data-a=startSelect]').hidden=grid||selectPhone||!deviceFiltered.length;
 updateJump();
 const counter=$('#phoneCount');
 const groupName={folder:L(' پوشه',' folders'),artist:L(' خواننده',' artists'),album:L(' آلبوم',' albums')}[phoneCfg.group];
 const total=num(deviceFiltered.length)+L(' آهنگ',' tracks');
 qText(counter,grid?num(phoneGroups.length)+groupName:total);
 const sortName=(grid?folderSorts():phoneSorts()).find(([k])=>k===(grid?phoneCfg.folderSort:phoneCfg.sort))?.[1]||'';
 qText(counter.nextElementSibling,grid?total+' · '+sortName+(phoneCfg.folderReverse?' ↑':''):sortName+(phoneCfg.reverse?' ↑':''));
 counter.closest('button').setAttribute('aria-label',counter.textContent+' · '+L('مرتب‌سازی و دسته‌بندی','Sort and group')+' · '+sortName);
 all.hidden=!selectPhone||!deviceFiltered.length;
 all.textContent=deviceFiltered.every(t=>chosenPhone.has(t.key))?L('لغو انتخاب','Deselect all'):L('انتخاب همه','Select all');
 add.hidden=!selectPhone;add.disabled=!count;
 const play=$('[data-a=phonePlay]');
 play.setAttribute('aria-label',selectPhone?L('پخش انتخاب‌ها','Play selected'):L('پخش همه','Play all'));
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
