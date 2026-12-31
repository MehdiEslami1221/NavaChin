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
function dismissPane(){
 const picker=pane.querySelector('.studioPicker');
 if(picker)return picker.restore();
 if(paneMotion)paneMotion.dismiss();else hidePane()
}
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
// The theme editor already owns choicePane. Keep its controls and draft alive
// while the list is visible, including when Android Back cancels the choice.
function studioOptions(s,name,content){
 const heading=$('#choiceHeading'),body=$('#themeBody'),title=heading.textContent,y=body.scrollTop;
 const controls=[pane.querySelector('.studioTabs'),body,$('#themeApply')];
 const picker=document.createElement('section');
 picker.className='studioPicker';
 picker.innerHTML=content;
 picker.restore=()=>{
  picker.remove();
  heading.textContent=title;
  for(const node of controls)node.hidden=false;
  body.scrollTop=y;
  s.focus({preventScroll:true})
 };
 for(const node of controls)node.hidden=true;
 heading.textContent=name;
 pane.append(picker);
 heading.focus({preventScroll:true});
 return picker
}
function optionsFor(s){
 const studio=pane.open&&pane.classList.contains('themeStudio')&&s.closest('#themeBody')&&pane.contains(s);
 if(s.disabled||(pane.open&&!studio)||pane.querySelector('.studioPicker'))return;
 const name=optionNames()[s.id]||s.getAttribute('aria-label')||L('انتخاب','Select');
 const resumeLabels={ask:L('هر بار قبل از ادامه بپرس','Ask before resuming'),auto:L('خودکار از جای قبلی ادامه بده','Resume automatically')};
 const rows=Array.from(s.options,(o,i)=>({i,label:s.id==='autoLong2'?resumeLabels[o.value]:o.textContent,disabled:o.disabled}));
 const symbol={lang:'globe',voiceLang:'mic',theme:'palette',exitMode:'arrow',quality:'quality',parallel:'down',depth:'stack',group:'folder',phoneFolder:'folder',album:'note'}[s.id]||'list';
 const city=studio&&s.dataset.rmKey==='ramadanCity';
 const hint=city?L('جست‌وجوی شهر به فارسی یا انگلیسی','Search cities in English or Persian'):L('جست‌وجو در گزینه‌ها','Find an option');
 const content=(rows.length>9?'<input type="search" class="choiceSearch" autocomplete="off" aria-label="'+hint+'" placeholder="'+hint+'">':'')+'<div role="listbox" class="optionRows" aria-label="'+esc(name)+'"></div>';
 const picker=studio?studioOptions(s,name,content):null;
 if(!picker)openPane(name,symbol,content,s);
 const host=picker||pane,list=host.querySelector('.optionRows');
 const cityKey=v=>norm(v).replace(/\s/g,'').replace(/آ/g,'ا');
 const render=(q='')=>{
  const key=city?cityKey(q):norm(q);
  const items=rows.filter(o=>city?
   [o.label,s.options[o.i].dataset.alias,s.options[o.i].value].some(v=>cityKey(v).includes(key)):
   norm(o.label).includes(key));
  windowRows(list,items,56,o=>'<button type="button" role="option" aria-selected="'+(s.selectedIndex===o.i)+'" data-option="'+o.i+'" '+(o.disabled?'disabled':'')+'><span class="choiceLabel"><bdi>'+esc(o.label)+'</bdi></span><span class="choiceMark" aria-hidden="true">'+icon('check')+'</span></button>',Math.max(0,items.findIndex(o=>o.i===s.selectedIndex)));
  if(!items.length)list.textContent=L('گزینه‌ای پیدا نشد','No matching options')
 };
 render();
 const filter=host.querySelector('.choiceSearch');if(filter)filter.oninput=()=>render(filter.value);
 list.onclick=e=>{
  const b=e.target.closest('[data-option]');if(!b||!s.isConnected)return;
  const i=+b.dataset.option;
  if(picker)picker.restore();else hidePane();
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
