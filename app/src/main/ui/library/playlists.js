let lists=get('playlists'), pendingKeys=[], activeList=-1;
let savedKeys17=new Set(lists.flatMap(list=>list.keys));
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
const playlistCount=n=>num(n)+L(' آهنگ',n===1?' track':' tracks');
// Use the same sleeve in the picker and in the playlist, without requesting extra artwork.
function playlistArt(index){
 return '<span class="playlistArt art'+index%4+'" aria-hidden="true"><i></i><span>'+icon(['wave','note','disc','list'][index%4])+'</span></span>'
}
function listMenu(keys=[]){
 pendingKeys=keys;
 const picking=keys.length>0,hasLists=lists.length>0;
 const heading=picking?L('افزودن به پلی‌لیست','Add to playlist'):L('پلی‌لیست‌های من','My playlists');
 const search=hasLists&&(picking||lists.length>=5);
 const find=search?'<div class="bar collectionSearch">'+icon('search')+field('findList2',L('جست‌وجو در پلی‌لیست‌ها','Search playlists'))+
  mini('clearCollection','close',L('پاک کردن جست‌وجو','Clear search'),'','clearCollection')+'</div>':'';
 const tools=hasLists?'<div class="listToolbar">'+
  btn('newList',icon('plus')+L('پلی‌لیست جدید','New playlist'),'newList').replace('<button','<button aria-expanded="false" aria-controls="listComposer"')+
  (picking?'<small>'+playlistCount(keys.length)+'</small>':mini('multi','selectTracks',L('انتخاب و حذف پلی‌لیست‌ها','Select and remove playlists'),'lists'))+'</div>':
  '<div class="listEmpty">'+playlistArt(0)+'<h3>'+L('اولین پلی‌لیستت رو بساز','Create your first playlist')+'</h3><p>'+
  (picking?playlistCount(keys.length)+L(' به این پلی‌لیست اضافه می‌شه.',' will be added to this playlist.'):
  L('آهنگ‌های گوشی و جست‌وجو رو کنار هم بذار.','Keep tracks from your device and search together.'))+'</p></div>';
 const composer='<div id="listComposer"'+(hasLists?' hidden':'')+'><div class="row create17">'+field('listName',L('نام پلی‌لیست','Playlist name'))+
  btn('createList',L('ساخت','Create'),'primary')+'</div><small id="listError" role="alert"></small></div>';
 const choices=lists.map((list,i)=>{
  const present=picking&&keys.every(k=>list.keys.includes(k));
  return btn('chooseList',playlistArt(i)+'<span class="fill"><bdi>'+esc(list.name)+'</bdi><small>'+playlistCount(list.keys.length)+
   (present?L(' · اضافه شده',' · Added'):'')+'</small></span>'+icon(present?'check':picking?'plus':'chevron'),'row choice17'+(present?' saved17':picking?'':' browseList'),i)
 }).join('');
 const content=find+tools+composer+'<section class="listChoices17">'+choices+'</section>'+
  '<p id="noListMatch" role="status" hidden>'+L('پلی‌لیستی با این نام پیدا نشد.','No playlists match that name.')+'</p>';
 if(picking&&dialog.open&&dialog.classList.contains('screen')){
  accessDialog.classList.add('full15');
  accessDialog.innerHTML='<div class="row"><h2 id="accessHeading">'+heading+'</h2>'+mini('later','close',L('بستن','Close'))+'</div><section id="playerList16">'+content+'</section>';
  accessDialog.showModal();accessDialog.scrollTop=0;lockPage()
 }else{pagePop(heading,content);dialog.classList.add('full15','playlistHome')}
 const name=$('#listName'),filterField=$('#findList2');
 if(filterField)filterField.oninput=()=>{
  const query=norm(filterField.value);
  let matches=0;
  for(const b of document.querySelectorAll('.listChoices17 button')){
   b.hidden=!norm(lists[+b.dataset.v].name).includes(query);
   if(!b.hidden)matches++
  }
  $('#noListMatch').hidden=matches>0
 };
 name.maxLength=64;
 name.setAttribute('aria-describedby','listError');
 name.oninput=()=>{$('#listError').textContent='';name.removeAttribute('aria-invalid')};
 name.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();chooseList(-1)}}
}
function toggleListComposer(button){
 const editor=$('#listComposer');
 editor.hidden=!editor.hidden;
 button.setAttribute('aria-expanded',String(!editor.hidden));
 if(!editor.hidden)$('#listName').focus()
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
   $('#listError').textContent=name?L('این نام قبلاً استفاده شده.','This name is already in use.'):L('نام پلی‌لیست رو وارد کن.','Enter a playlist name.');
   $('#listName').setAttribute('aria-invalid','true');$('#listName').focus();return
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
function playlistOptions(owner){
 const entry=lists[activeList];
 collectionSheet(owner,entry.name,'list',
  (entry.keys.length?collectionOption('multi','selectTracks',L('انتخاب و حذف آهنگ‌ها','Select and remove tracks'),'playlist'):'')+
  collectionOption('askDelete','bins',L('حذف پلی‌لیست','Delete playlist')))
}
function openList(i,focus=0){
 activeList=i;pendingKeys=[];
 const {keys,name}=lists[i],songs=resolveKeys(keys);
 const add=btn('phoneMusic',icon('phoneNote')+L('افزودن از گوشی','Add from device'),'addFromPhone',i);
 const play=btn('playList',icon('play')+L('پخش همه','Play all'),'primary playlistPlay',0);
 const summary=keys.length?
  '<section class="playlistSummary">'+playlistArt(i)+'<div class="fill"><b>'+playlistCount(keys.length)+'</b>'+add+'</div>'+play+'</section><div class="shelfList"></div>':
  '<section class="listEmpty">'+playlistArt(i)+'<h3>'+L('هنوز آهنگی اینجا نیست','No tracks yet')+'</h3><p>'+
   L('از گوشی آهنگ اضافه کن یا در جست‌وجو و کتابخانه روی + بزن.','Add tracks from your device or tap + in Search or Library.')+'</p>'+add+'</section>';
 pagePop('<bdi>'+esc(name)+'</bdi>',summary);
 dialog.classList.add('full15','playlistPanel');
 const header=dialog.firstElementChild;
 header.insertAdjacentHTML('afterbegin',mini('lists','arrow',L('بازگشت به پلی‌لیست‌ها','Back to playlists')));
 header.querySelector('h2').insertAdjacentHTML('afterend',mini('playlistOptions','collectionMore',L('گزینه‌های پلی‌لیست','Playlist options')));
 if(keys.length)windowRows(dialog.querySelector('.shelfList'),keys,82,(key,n)=>{
  const s=songs[n];
  const {title,artist}=s?pickLabels(s):{title:clean15(key)||L('بدون عنوان','Untitled'),artist:''};
  const availability=!s?L('در دسترس نیست','Unavailable'):s.id?String(s.id).startsWith('file:')?L('روی گوشی','On device'):L('دانلود شده','Downloaded'):L('آنلاین','Online');
  const meta=(artist&&artist!==title?'<bdi>'+esc(artist)+'</bdi> · ':'')+'<span class="listState">'+availability+'</span>';
  return '<div class="row song musicRow17" data-song16="'+esc(key)+'">'+recordCover(s||{key})+
   btn('playList','<b>'+badge9(s)+'<bdi>'+esc(title)+'</bdi></b><small>'+meta+'</small>'+searchSite(s),'fill track',n)+
   rowArrow(title,n,'rowMenu',true)+'</div>'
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

