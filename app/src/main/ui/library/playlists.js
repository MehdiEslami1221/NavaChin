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

