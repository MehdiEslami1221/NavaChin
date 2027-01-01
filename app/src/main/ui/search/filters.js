let albumNames=[],shelfSource=[],shelfScores={},pendingFilter;
function delayed(input,action){
 clearTimeout(pendingFilter);
 if(tracks.size<200&&shelfSource.length<200)return action();
 pendingFilter=setTimeout(()=>{if(input.isConnected)action()},120)
}
const searchKeys=new WeakMap();
function searchTest(term){
 const words=norm(digits(term,true)).split(' ').filter(Boolean);
 if(!words.length)return ()=>true;
 return t=>{
  let entry=searchKeys.get(t);
  if(!entry||entry.title!==t.title||entry.artist!==t.artist||entry.album!==t.album){
   entry={title:t.title,artist:t.artist,album:t.album,text:norm(digits([t.title,t.artist,t.album].join(' '),true))};
   searchKeys.set(t,entry)
  }
  return words.every(w=>entry.text.includes(w))
 }
}
function albumPicker(){
 pop(L('آلبوم‌ها','Albums'),`<div class="bar">${icon('search')}${field('findAlbum',L('نام آلبوم','Album name'))}</div><div id="albumRows"></div>`,'disc');
 paintAlbums('')
}
function paintAlbums(term){
 const rows=['',...albumNames.filter(a=>!term||matches(digits(term,true),digits(a,true)))];
 windowRows($('#albumRows'),rows,60,a=>btn('chooseAlbum','<bdi>'+esc(a||L('همهٔ آلبوم‌ها','All albums'))+'</bdi>','albumItem '+(album===a?'active':''),a))
}
function pager(total){
 if(total<=40)return '';
 return `<div class="row pages">${limit>40?btn('page',L('قبلی','Previous'),'fill',-1):''}<small dir="ltr">${num(limit/40)} / ${num(Math.ceil(total/40))}</small>${limit<total?btn('page',L('بعدی','Next'),'fill',1):''}</div>`
}

function visible(){
 const list=rankedResults(),order=$('#results')?.readingOrder;
 if(!order)return list;
 const byKey=new Map(list.map(t=>[t.key,t])),kept=[];
 for(const k of order)if(byKey.has(k)){kept.push(byKey.get(k));byKey.delete(k)}
 return kept.concat([...byKey.values()])
}
function collectionTracks(){
 return tab===4?[...tracks.values()]:[...(scope||[])].map(k=>tracks.get(k)).filter(Boolean)
}
function rankedResults(){
 const test=searchTest(filter);
 let a=collectionTracks();
 a=a.filter(t=>(!artistFilter||artistFilter===t.artist)&&(!mode||(mode==='★'?fav.has(t.key):cat(t)===mode))
  &&(!libraryGenre||cat(t)===libraryGenre)&&(!album||album===t.album)&&test(t));
 a=extraResults(a);
 const search=tab===1&&(run||result);
 if(search&&search.strong&&!search.showRelated&&!search.kind)a=a.filter(t=>search.ranks.get(t.key)>=80);
 if(search?.kind)a=a.filter(t=>classOf(t,search.kind,search));
 const orderedAlbum=a.length&&a[0].album&&a.every(t=>t.order!=null&&titleId(t.album)===titleId(a[0].album)&&artistId(t.artist)===artistId(a[0].artist));
 if(search?.info5){
  const time=search.info5.mode;
  if(search.kind==='latest'||sort==='new'&&['newest','old'].includes(time))return Knowledge5.rank(a,search,time);
  if(time==='popular'&&sort==='new')return Knowledge5.popular(a,search)
 }
 if(search?.genre14!==undefined&&sort==='new'){
  const dates=new Map(a.map(t=>[t.key,newest4(t)]));
  return a.sort((x,y)=>dates.get(y.key)-dates.get(x.key)||
   (search.ranks.get(y.key)||0)-(search.ranks.get(x.key)||0)||x.key.localeCompare(y.key))
 }
 if(search&&sort==='new'&&!orderedAlbum){
  const scores=new Map(a.map(t=>[t.key,(search.ranks.get(t.key)||0)+12*featuresScore(search,t)]));
  return a.sort((x,y)=>(search.latest&&(year6(y)-year6(x)||y.date-x.date))||scores.get(y.key)-scores.get(x.key)||y.date-x.date||x.key.localeCompare(y.key))
 }
 return a.sort((a,b)=>sort==='name'?a.title.localeCompare(b.title):sort==='size'?(a.sizes[best(a)]||0)-(b.sizes[best(b)]||0):orderedAlbum?a.order-b.order:(search?search.ranks.get(b.key)-search.ranks.get(a.key):0)||b.date-a.date)
}
function updateLive(){liveRadar.update()}

// The status strip has a stable tree, including while its counters change.
// One motion controller for every bottom sheet. Only the header captures drags,
// so native scrolling, selection and the controls below it keep their gestures.
const easeOut='cubic-bezier(.2,.82,.22,1)';
const sheetQuiet=()=>nova.calm||nova.contrast||economy6||motionEco||reduced.matches||document.hidden;
