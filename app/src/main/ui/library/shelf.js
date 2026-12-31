let car=get('car',false),voiceLang=get('voiceLang',en?'en-US':'fa-IR'),artistRows=[],shelf=[],shelfMode='all';
const historyStats=()=>JSON.parse(Nava.stats?Nava.stats():'{}');
function artistButton(artists){
 if(!artists.length)return '';
 const name=artistFilter||L('همهٔ خواننده‌ها','All artists');
 return `<div class="artistBar">${btn('artists',icon('artist')+'<bdi>'+esc(name)+'</bdi><small>'+num(artists.length)+'</small>'+icon('chevron'),'fill')}${mini('artistSearch','search',L('جستجوی خواننده','Find artist'))}</div>`
}
function artistPicker(focus){
 const rows=tab===4?[...tracks.values()]:[...(scope||[])].map(k=>tracks.get(k)).filter(Boolean);
 const counts=new Map();
 for(const t of rows)if(t.artist)counts.set(t.artist,(counts.get(t.artist)||0)+1);
 const cmp=new Intl.Collator(en?'en':'fa',{sensitivity:'base'}).compare;
 artistRows=[...counts].sort((a,b)=>cmp(a[0],b[0]));
 pop(L('انتخاب خواننده','Choose artist'),`<div class="bar">${icon('search')}${field('findArtist',L('جست‌وجوی خواننده','Search artists'))}${mini('resetArtist','close',L('پاک‌کردن','Clear'))}</div><div id="artistRows"></div>`);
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
function musicShelf(){
 readShelf();
 pop(L('پخش‌کننده','Player'),`<div class="row shelfActions">${mini("lists","list",L("پلی‌لیست‌ها","Playlists"))}${btn('files',icon('plus')+L('از گوشی','Add files'),'fill')}${btn('drive',icon('car')+L('ماشین','Car mode'),'fill')}</div>
 <div class="bar">${icon('search')}${field('shelfSearch',L('جست‌وجو در آهنگ‌ها','Filter tracks'))}${mini('voiceSearch','mic',L('جست‌وجوی صوتی','Voice search'),'','accent')}</div>
 ${filterStrip('shelfMode',[['all',L('همه','All')],['offline',L('آفلاین','Offline')],['online',L('آنلاین','Online')],['fav',L('محبوب‌ها','Favorites')],['hits',L('پرپخش‌ها','Top plays')]],shelfMode,L('فیلتر کتابخانه','Filter library'))}
 <div class="shelfSort"><b id="shelfCount" aria-live="polite"></b><label>${L('ترتیب','Sort')}${select('shelfOrder',[['plays',L('بیشترین پخش','Most played')],['title',L('نام آهنگ','Title')],['artist',L('خواننده','Artist')],['album',L('آلبوم','Album')]],get('shelfOrder','plays'))}</label></div>
 <div id="shelfRows"></div>`);
 $('#shelfOrder').onchange=e=>{save('shelfOrder',e.target.value);showShelf()};
 showShelf()
}
function showShelf(){
 const scores=shelfScores,test=searchTest($('#shelfSearch').value);
 shelf=shelfSource.filter(t=>(shelfMode!=='online'||!t.id)&&(shelfMode!=='offline'||t.id)&&test(t)&&(shelfMode!=='fav'||fav.has(t.key))&&(shelfMode!=='hits'||scores[t.key]>0));
 const order=$('#shelfOrder').value;
 if(order!=='plays'){
  const cmp=new Intl.Collator(en?'en':'fa',{numeric:true}).compare;
  shelf.sort((a,b)=>cmp(a[order]||'￿',b[order]||'￿')||cmp(a.title,b.title))
 }
 $('#shelfCount').textContent=num(shelf.length)+L(' آهنگ',' tracks');
 $('#shelfRows').innerHTML=shelf.length?'<div class="row shelfPlay">'+btn('playShelf',icon('play')+L('پخش همه','Play all'),'primary fill','0')+
 mini('mixShelf','shuffle',L('پخش تصادفی','Shuffle'),'','accent')+mini('listShelf','plus',L('افزودن نتایج به پلی‌لیست','Add results to playlist'))+'</div>'+
 (shelfMode==='fav'?multiButton('favorites'):shelfMode==='hits'?multiButton('stats'):shelf.some(t=>String(t.id).startsWith('file:'))?multiButton('files'):'')+'<div class="shelfList"></div>':empty('note',L('اینجا هنوز آهنگی نیست','No tracks here yet'),L('از گوشی فایل اضافه کن یا یه آهنگ جستجو کن.','Add files or search for music.'))
 if(shelf.length)windowRows($("#shelfRows .shelfList"),shelf,88,(s,i)=>`<div class="row song" data-song16="${esc(s.key)}">${recordCover(s)}<button data-a="playShelf" data-v="${i}" class="fill track"><b dir="auto">${badge9(s)}${esc(clean15(s.title))}</b><small>${clean15(s.artist)&&!s.title.includes(s.artist)?esc(clean15(s.artist))+' · ':''}${s.id?L('آفلاین','Offline'):L('آنلاین','Online')}${scores[s.key]?' · '+num(scores[s.key])+L(' بار پخش',' plays'):''}</small>${searchSite(s)}</button>${rowArrow(s.title,i)}</div>`)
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
