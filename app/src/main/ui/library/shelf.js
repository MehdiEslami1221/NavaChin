let car=get('car',false),voiceLang=get('voiceLang',en?'en-US':'fa-IR'),artistRows=[],shelf=[],shelfMode='all';
const historyStats=()=>JSON.parse(Nava.stats?Nava.stats():'{}');
function artistPicker(focus){
 const rows=collectionTracks();
 const counts=new Map();
 for(const t of rows)if(t.artist)counts.set(t.artist,(counts.get(t.artist)||0)+1);
 const cmp=new Intl.Collator(en?'en':'fa',{sensitivity:'base'}).compare;
 artistRows=[...counts].sort((a,b)=>cmp(a[0],b[0]));
 pop(L('انتخاب خواننده','Choose artist'),`<div class="bar">${icon('search')}${field('findArtist',L('جست‌وجوی خواننده','Search artists'))}${mini('resetArtist','close',L('پاک‌کردن','Clear'))}</div><div id="artistRows"></div>`,'mic');
 paintArtists('');
 if(focus)$('#findArtist').focus()
}
function paintArtists(value){
 const q=digits(value,true);
 const found=value?artistRows.filter(([name])=>matches(q,digits(name,true))):artistRows;
 const list=$('#artistRows');
 if(!found.length){list.onscroll=null;list.innerHTML=empty('search',L('خواننده‌ای پیدا نشد','No matching artist'));return}
 windowRows(list,[null,...found],66,(item,i)=>!item?btn('artistChoice','<span class="avatar">'+icon('list')+'</span><span class="fill">'+L('همهٔ خواننده‌ها','All artists')+'</span>'+(!artistFilter?icon('check'):''),'artistRow allArtists '+(!artistFilter?'active':'')):artistItem(item,i));
}
function artistItem([name,count],i=0){return btn('artistChoice',`<span class="avatar shade${i%4}">${esc(name.match(/[\p{L}\p{N}]/u)?.[0]?.toUpperCase()||'♪')}</span><span class="fill"><bdi>${esc(name)}</bdi><small>${num(count)} ${L('آهنگ','tracks')}</small></span>${artistFilter===name?icon('check'):''}`,'artistRow '+(artistFilter===name?'active':''),name)}
function ranked(songs,stats=historyStats()){
 return songs.slice().sort((a,b)=>(Number(stats[b.key])||0)-(Number(stats[a.key])||0))
}
function songList(localOnly=false,stats=historyStats()){
 const saved=currentJobs().filter(j=>j.state==='done').map(j=>({id:j.id,title:j.title,key:j.key}));
 const files=JSON.parse(Nava.local?Nava.local():'[]').map(t=>({...tidyFile(t),id:t.id||t.key}));
 const songs=new Map([...saved,...files].map(t=>[t.key,t]));
 if(!localOnly)for(const t of tracks.values())if(!songs.has(t.key))songs.set(t.key,{key:t.key,title:[t.artist,t.title].filter(Boolean).join(' – '),url:t.links[best(t)]});
 return ranked([...songs.values()],stats)
}
function readShelf(){
 shelfScores=historyStats();
 shelfSource=songList(false,shelfScores);
 for(const t of shelfSource){const track=tracks.get(t.key);t.artist=t.artist||track?.artist;t.album=t.album||track?.album}
}
function shelfOrders(){
 return [['plays',L('بیشترین پخش','Most played'),'wave'],['title',L('نام آهنگ','Title'),'note'],
  ['artist',L('خواننده','Artist'),'artist'],['album',L('آلبوم','Album'),'disc']]
}
function shelfMore(owner){
 const remove=shelfMode==='fav'?'favorites':shelfMode==='hits'?'stats':shelf.some(t=>String(t.id).startsWith('file:'))?'files':'';
 const actions=collectionOption('lists','list',L('پلی‌لیست‌ها','Playlists'))+
  (shelf.length?collectionOption('listShelf','plus',L('افزودن همه به پلی‌لیست','Add all to playlist'))+
   collectionOption('multi','selectTracks',L('انتخاب برای پلی‌لیست','Select for playlist'),'shelfAdd'):'')+
  (shelf.length&&remove?collectionOption('multi','bins',remove==='stats'?L('انتخاب و پاک کردن آمار','Select and clear play counts'):
   remove==='favorites'?L('انتخاب و حذف از محبوب‌ها','Select and remove favorites'):L('انتخاب و حذف از فهرست گوشی','Select and remove local entries'),remove):'');
 collectionSheet(owner,L('گزینه‌های پخش‌کننده','Player options'),'list',actions)
}
function shelfModes(){
 return [['all',L('همه','All'),'list'],['offline',L('آفلاین','Offline'),'down'],['online',L('آنلاین','Online'),'globe'],
  ['fav',L('محبوب','Favorites'),'heart'],['hits',L('پرپخش','Top plays'),'wave']]
}
function shelfFilters(owner){
 collectionSheet(owner,L('فیلتر پخش‌کننده','Player filters'),'settings',shelfModes().map(([key,label,symbol])=>
  collectionOption('shelfMode',symbol,label,key,shelfMode===key)).join(''))
}
function musicShelf(){
 readShelf();
 pagePop(L('پخش‌کننده','Player'),`<div class="bar collectionSearch">${icon('search')}${field('shelfSearch',L('جست‌وجو در آهنگ‌ها','Filter tracks'))}
  ${mini('clearCollection','close',L('پاک کردن جست‌وجو','Clear search'),'','clearCollection')}
  ${mini('voiceSearch','mic',L('جست‌وجوی صوتی','Voice search'))}
  ${btn('shelfFilters',filterGlyph(),'mini collectionFilters')}</div>
  ${collectionToolbar('shelf')}<div id="shelfRows"></div>`);
 const head=dialog.firstElementChild;
 head.classList.add('collectionTitle');
 head.lastElementChild.insertAdjacentHTML('beforebegin',
  btn('files',icon('plus')+L('از گوشی','Add files'),'collectionLists')+
  mini('drive','car',L('حالت ماشین','Car mode')));
 showShelf();
}
function showShelf(){
 const scores=shelfScores,test=searchTest($('#shelfSearch').value);
 shelf=shelfSource.filter(t=>(shelfMode!=='online'||!t.id)&&(shelfMode!=='offline'||t.id)&&test(t)&&(shelfMode!=='fav'||fav.has(t.key))&&(shelfMode!=='hits'||scores[t.key]>0));
 const preferred=get('shelfOrder','plays'),orders=shelfOrders();
 const [order,label]=orders.find(([v])=>v===preferred)||orders[0];
 if(order!=='plays'){
  const cmp=new Intl.Collator(en?'en':'fa',{numeric:true}).compare;
  const titleOf=t=>tracks.get(t.key)?.title||t.title;
  shelf.sort((a,b)=>order==='title'?cmp(titleOf(a),titleOf(b)):cmp(a[order]||'￿',b[order]||'￿')||cmp(titleOf(a),titleOf(b)))
 }
 const filters=dialog.querySelector('[data-a=shelfFilters]');
 const active=shelfModes().find(([key])=>key===shelfMode)[1];
 filters.setAttribute('aria-pressed',String(shelfMode!=='all'));
 filters.setAttribute('aria-label',L('فیلتر پخش‌کننده','Player filters')+' · '+active);
 filters.setAttribute('aria-haspopup','dialog');
 const count=$('#shelfCount');
 qText(count,num(shelf.length)+L(' آهنگ',shelf.length===1?' track':' tracks')+(shelfMode==='all'?'':' · '+active));
 qText(count.nextElementSibling,label);
 count.closest('button').setAttribute('aria-label',count.textContent+' · '+L('مرتب‌سازی','Sort')+' · '+label);
 for(const b of dialog.querySelectorAll('.shelfTools :is([data-a=playShelf],[data-a=mixShelf])'))b.disabled=!shelf.length;
 $('#shelfRows').innerHTML=shelf.length?'<div class="shelfList"></div>':shelfSource.length?
  empty('search',L('آهنگی با این فیلترها پیدا نشد','No matching tracks'))+btn('resetShelf',L('پاک کردن جست‌وجو و فیلترها','Clear search and filters'),'wide'):
  empty('note',L('اینجا هنوز آهنگی نیست','No tracks here yet'),L('از گوشی فایل اضافه کن یا یه آهنگ جستجو کن.','Add files or search for music.'));
 if(shelf.length)windowRows($('#shelfRows .shelfList'),shelf,88,(s,i)=>{
  const {title,artist}=pickLabels(s);
  const info=[artist,s.id?L('آفلاین','Offline'):L('آنلاین','Online'),scores[s.key]?num(scores[s.key])+L(' بار پخش',' plays'):''].filter(Boolean).map(esc).join(' · ');
  return `<div class="row song musicRow17" data-song16="${esc(s.key)}">${recordCover(s)}<button data-a="playShelf" data-v="${i}" class="fill track"><b class="rowName">${badge9(s)}<bdi>${esc(title)}</bdi></b><small>${info}</small>${searchSite(s)}</button>${rowArrow(title,i,'rowMenu',true)}</div>`
 });
 queueMicrotask(updateJump)
}
function imported(count){
 shelfMode='offline';musicShelf();
 if(!+count)$('#shelfRows').insertAdjacentHTML('afterbegin','<p>'+L('فایل تازه‌ای اضافه نشد.','No new files added.')+'</p>')
}
function syncLong2(){Nava.longOptions?.(opt.keepLong2!==false,opt.minLong2||10,opt.autoLong2==='auto')}
document.addEventListener('change',e=>{
 if(e.target.id==='keepLong2'){
  const group=$('#longOptions2');
  group.hidden=!e.target.checked;
  if(!group.hidden)revealPanel(group)
 }
});
// Explicit taps on an individual track are different from "Play all", shuffle,
// voice commands and opening the player via the mini-player.
function tappedCurrent(action,value,el){
 if(!now.key||!now.title||guardMode)return false;
 const i=+value,inMenu=el.closest('#choicePane');
 switch(action){
  case 'phoneNow':return !selectPhone&&deviceFiltered[i]?.key===now.key;
  case 'fileOp':return value.startsWith('play:')&&activeDetail?.key===now.key;
  case 'details':return !selected.size&&value===now.key;
  case 'listen':case 'pick9':return value===now.key;
  case 'playList':return !!(inMenu||el.closest('.song'))&&lists[activeList]?.keys[i]===now.key;
  case 'playShelf':return !!(inMenu||el.closest('.song'))&&shelf[i]?.key===now.key;
  case 'qItem':if(selectingDownloads)return false;
  case 'play':return jobs.some(j=>j.id===value&&j.state==='done'&&j.key===now.key);
  case 'jump':return i===now.index;
  default:return false
 }
}
function offerReplay(owner){
 const key=now.key,index=now.index,position=Math.max(0,playerPosition()),duration=+now.duration;
 const by=firstLabel(now.tags?.artist,now.artist,tracks.get(key)?.artist);
 const progress=duration>0?'<progress max="'+duration+'" value="'+Math.min(position,duration)+'"></progress>':'';
 const times='<bdi dir="ltr">'+clock(position)+(duration>0?' / '+clock(duration):'')+'</bdi>';
 openPane(L('پخش آهنگ فعلی','Current track'),'wave',
  '<div class="replaySong">'+recordCover(now,'detailRecord')+'<div><bdi>'+esc(playingName(now))+'</bdi><small dir="auto">'+esc(by)+'</small></div></div>'+
  '<div class="replayPosition">'+progress+times+'</div><div class="replayActions">'+
  btn('replayChoice',icon('play')+L('ادامهٔ پخش','Continue'),'primary','continue')+
  btn('replayChoice',icon('resetMix')+L('از ابتدا','From start'),'','restart')+'</div>',owner,'replaySheet');
 replayTarget={key,index}
}
