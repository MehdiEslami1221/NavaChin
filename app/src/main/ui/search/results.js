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
 const heading=$('#results .resultHeading');
 if(heading)paintCollectionToolbar(heading);
 const jobsByKey=changed?new Map(jobs.map(j=>[j.key,j])):null;
 for(const row of document.querySelectorAll('#results .songs .song')){
  const k=row.dataset.song16;
  if(changed||k===key)setResultSelection(row,tracks.get(k),jobsByKey?.get(k))
 }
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
 const all=collectionTracks();
 const search=tab===1&&(run||result);
 const related=search&&all.some(t=>search.ranks.get(t.key)<80);
 const list=visible(),cats=[...new Set(all.map(cat))],albums=[...new Set(all.map(t=>t.album).filter(Boolean))];
 const artists=[...new Set(all.map(t=>t.artist).filter(Boolean))];
 albumNames=albums;resultCount=list.length;
 limit=Math.min(limit,40*Math.max(1,Math.ceil(list.length/40)));
 const queued=new Map(jobs.map(j=>[j.key,j]));
 box.resultKeys=new Set(list.map(t=>t.key));
 if(!oldSongs)box.innerHTML='<div class="resultIntro"></div><div class="resultFilters"></div><div class="resultHeading"></div><div class="resultActions"></div><div class="songs"></div><div class="resultPager"></div>';
 const [intro,filters,heading,actions,songs,pages]=box.children;
 const left=intro.querySelector('.picks9')?.scrollLeft;
 if(updatePart(intro,options13(search))&&left&&intro.querySelector('.picks9'))intro.querySelector('.picks9').scrollLeft=left;
 const showing=tab===4||all.length>0;
 filters.hidden=heading.hidden=!showing;
 if(showing)paintCollectionControls(filters,heading,artists,albums,cats,search,related);
 if(list.length)updatePart(actions,'');
 else if(tab===4)updatePart(actions,libraryEmpty());
 else if(all.length)updatePart(actions,empty('search',L('آهنگی با این فیلترها پیدا نشد','No tracks match these filters'))+
  btn('clearResultsFilters',L('پاک کردن فیلترها','Clear filters'),'wide'));
 else updatePart(actions,empty('note',run?L('دارم لینک‌ها رو بررسی می‌کنم…','Checking audio links…'):search?.local13?.length?L('نتیجهٔ آنلاین بیشتری نیست','No additional online matches'):search?.dead?L('لینک‌های پیدا‌شده قابل پخش نبودن','Audio links could not be verified'):search?.errors&&search.errors>=search.pages?L('منابع پاسخ ندادن','Sources unavailable'):L('آهنگی پیدا نشد','No matching tracks'),run||search?.local13?.length?'':L('اسم کوتاه‌تر یا یه آدرس دیگه رو امتحان کن.','Try another spelling or site.')));
 syncItems(songs,list.slice(limit-40,limit),t=>t.key,(t,i,row)=>{
  const q=best(t),j=queued.get(t.key);
  const stamp=JSON.stringify([t.title,t.artist,t.album,cat(t),q,t.ext,t.sizes[q],j?.id,j?.state,
   search&&search.ranks.get(t.key)<80,searchSite(t,j),en]);
  if(!row||row.stamp!==stamp){
   row=itemNode(`<div data-song16="${esc(t.key)}" data-job15="${j?.state||''}" class="row song musicRow17 ${selected.has(t.key)?'chosen':''}">
 ${resultSlot(t,j)}
 <button class="fill track" data-a="details" data-v="${esc(t.key)}"><b class="rowName">${badge9(t,!!search)}<bdi>${esc(clean15(t.title))}</bdi></b><small class="rowArtist"><bdi>${esc(firstLabel(t.artist,t.album)||cat(t))}</bdi></small>${searchSite(t,j)}<small class="rowStatus"><span class="availability">${search&&search.ranks.get(t.key)<80?L('مشابه · ','Related · '):''}${j?download15(j):''}</span>${tab===4?'':'<bdi dir="ltr">'+[quality(t),bytes(t.sizes[q])].filter(Boolean).join(' · ')+'</bdi>'}</small></button>
 ${rowArrow(t.title,'','rowMenu',true)}</div>`);
   row.stamp=stamp
  }else setResultSelection(row,t,j);
  return row
 });
 updatePart(pages,pager(list.length));
 queueMicrotask(updateJump)
}

