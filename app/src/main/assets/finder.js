'use strict';
// Pair features: lexical score, artist agreement, title agreement, version fit,
// catalog confirmation, conflicting performer, and lyrics evidence.
// Small, manually labelled examples. No listening history or telemetry.
const matchModel=(()=>{
 const samples=[
 [1,1,1,1,1,0,0,1],[.94,1,1,1,0,0,0,1],[.8,1,0,1,0,0,0,1],
 [.6,1,1,1,0,0,0,1],[.62,0,1,1,1,0,0,1],[1,0,1,1,0,0,0,1],
 [.45,0,0,1,1,0,1,1],[.5,0,0,1,0,0,1,1],[.72,1,0,1,1,0,0,1],
 [.35,0,0,1,0,0,0,0],[.7,0,1,1,0,1,0,0],[.62,0,0,0,0,0,0,0],
 [.94,1,1,0,0,0,0,0],[.4,0,0,1,1,0,0,0],[.8,0,0,1,0,1,0,0],
 [.8,1,0,0,1,0,0,0],[.4,0,0,0,0,0,1,0],[.6,0,0,1,0,0,0,0]];
 const w=Array(8).fill(0);
 const predict=x=>1/(1+Math.exp(-w.reduce((s,v,i)=>s+v*(i===7?1:x[i]),0)));
 for(let n=0;n<100;n++)for(const x of samples){
  const delta=.12*(x[7]-predict(x));
  for(let i=0;i<8;i++)w[i]+=delta*(i===7?1:x[i])
 }
 return predict
})();
const editions=[['remix',/ریمیکس|رمیکس|\bremix\b/i],['live',/زنده|کنسرت|\b(live|concert)\b/i],['instrumental',/بی[\s‌]*کلام|\b(instrumental|karaoke)\b/i]];
function edition(s){return editions.find(x=>x[1].test(s))?.[0]||'standard'}
const versionNames=()=>({remix:L('ریمیکس','Remix'),live:L('اجرای زنده','Live'),instrumental:L('بی‌کلام','Instrumental'),standard:L('نسخه عادی','Standard')});
function matchKey(s){return musicWords(s||'').map(w=>/[a-z]/.test(w)?respell(w):w).join(' ')}
function featuresScore(r,t){
 const k=r.ranks.get(t.key)||0,i=r.intent||{},a=matchKey(i.artist),b=matchKey(t.artist);
 return matchModel([Math.min(1,k/100),+(!!a&&a===b),+(!!i.title&&matchKey(i.title)===matchKey(t.title)),+(edition(r.query)===edition(t.title)),+!!t.catalog,+(!!a&&!!b&&a!==b),+(!!t.lyrics&&k===76)])
}
const cache6=new Map();
function stopSearch(){
 if(!run)return;
 run.autoSong=false;run=null;
 Nava.cancelSearch?.();
 for(const [id,p] of pending){pending.delete(id);p.no(Error('cancelled'))}
}
function linkedService(u){
 return /(^|\.)(radiojavan\.com|spotify\.com|soundcloud\.com|youtube\.com|youtube-nocookie\.com|youtu\.be|music\.apple\.com)$/i.test(u.hostname)
}
function publicQuery(u){
 if(!linkedService(u))return '';
 if(u.origin===rjBase)return decode(u.pathname.split('/').filter(Boolean).pop()||'').replace(/[-_]/g,' ');
 return ''
}
let nextMB=0,nextApple=0;
function metaKey(t){return matchKey(t.artist)+'|'+matchKey(t.title)}
function enrich(r,t){
 const m=r.meta?.get(metaKey(t));
 if(!m||!t.artist||!t.title)return;
 t.catalog=m.service;
 if(!t.album&&m.album)t.album=m.album;
 if(m.year)t.year=m.year;
 if(m.duration)t.seconds=m.duration
}
function offer(r,item){
 if(run!==r||typeof item.title!=='string'||typeof item.artist!=='string'||!item.title||!item.artist||!intentRank(r,item))return;
 item.title=item.title.slice(0,155);item.artist=item.artist.slice(0,110);item.album=String(item.album||'').slice(0,120);
 const key=metaKey(item);
 if(!r.meta.has(key)&&r.meta.size<60){
  r.meta.set(key,item);
  for(const k of r.hits){const t=tracks.get(k);if(t&&metaKey(t)===key){enrich(r,t);r.changed=true}}
 }
 if(r.expanded>= (economy6?3:8))return;
 addHint(r,item.artist+' '+item.title);
 const alt=scriptForm(item.artist,true);
 if(alt&&alt!==item.artist)addHint(r,alt+' '+scriptForm(item.title,true))
}
function addHint(r,words){
 const phrase=musicText(words).slice(0,120);
 if(!phrase||r.expanded>=(economy6?3:8)||r.hints.has(phrase))return;
 r.hints.add(phrase);r.expanded++;
 for(const host of [...r.seeds].slice(0,2)){
  const url=host+'/?s='+enc(phrase);
  if(!r.queued.has(url)){r.queued.add(url);r.todo.unshift(url)}
 }
}
async function metadata(r){
 const q=r.query.slice(0,150),latin=r.variants.find(x=>/[a-z]/i.test(x)&&!faScript.test(x))||q;
 const tasks=[
 async()=>{
  if(!sourceOn(r.plan,"play.radiojavan.com"))return;
  const url=r.direct||rjArtist(r.intent?.artist||q);
  if(!url)return;
  const artist=r.intent?.artist||decode(new URL(url).pathname.split('/').filter(Boolean).pop()).replace(/-/g,' ');
  const html=await rpc(url);if(run!==r)return;
  const songs=rjParse(html,url);
  if(r.direct&&/\/(playlist|album)\//.test(url))for(const song of songs.slice(0,6)){
   const slug=decode(new URL(song.url).pathname.split('/').pop()).replace(/-/g,' ');
   r.collection.add(matchKey(song.title));r.collection.add(matchKey(slug));addHint(r,slug)
  }
  if(!songs.length&&url.includes('/song/'))addHint(r,artist);
  for(const s of songs)offer(r,{artist,title:s.title,service:'Radio Javan'})
 },
 async()=>{
  if(!sourceOn(r.plan,"itunes.apple.com")||Date.now()<nextApple)return;
  nextApple=Date.now()+3200;
  const data=JSON.parse(await rpc('https://itunes.apple.com/search?media=music&entity=song&limit=18&term='+enc(latin)));
  for(const a of data.results||[])offer(r,{artist:a.artistName,title:a.trackName,album:a.collectionName,year:parseInt(a.releaseDate)||0,duration:Math.round(a.trackTimeMillis/1000),service:'iTunes'})
 },
 async()=>{
  if(!sourceOn(r.plan,"musicbrainz.org")||Date.now()<nextMB)return;
  nextMB=Date.now()+1150;
  const data=JSON.parse(await rpc('https://musicbrainz.org/ws/2/recording/?fmt=json&limit=12&query='+enc(musicText(latin))));
  for(const a of data.recordings||[])offer(r,{artist:a['artist-credit']?.[0]?.name,title:a.title,album:a.releases?.[0]?.title,year:parseInt(a['first-release-date'])||0,duration:Math.round(a.length/1000),service:'MusicBrainz'})
 },
 ...indexedHosts.filter(domain=>sourceOn(r.plan,domain)&&sourceOn(r.plan,'www.bing.com')).map(domain=>async()=>{
  if(run!==r)return;
  const xml=new DOMParser().parseFromString(await rpc('https://www.bing.com/search?format=rss&q='+enc('site:'+domain+' '+latin)),'application/xml');
  for(const el of [...xml.querySelectorAll('item')].slice(0,5)){
   const link=cleanURL(el.querySelector('link')?.textContent||'');
   if(!link||new URL(link).hostname!==domain)continue;
   const name=el.querySelector('title')?.textContent?.split(/\s+[|•]\s+/)[0].replace(/(?: - )?(?:YouTube Music|Spotify|SoundCloud|Radio Javan)$/i,'').trim();
   if(name&&musicRank(r.words,{title:name})&&run===r)addHint(r,name)
  }
 })];
 await parallel(tasks,economy6?1:2,async f=>{if(run===r)try{await f()}catch{r.metadataErrors=(r.metadataErrors||0)+1}})
}
function classOf(t,k,r){
 const v=edition(t.title);
 switch(k){
 case 'best':return (r?.ranks.get(t.key)||0)>=80;
 case 'related':return (r?.ranks.get(t.key)||0)<80;
 case 'latest':return !!(t.year||t.date);
 case 'album':return !!t.album;
 case 'duet':return /(?:feat\.?|\bft\.?| & | و |با همکاری)/i.test(t.artist+' '+t.title);
 case 'artist':return !!t.artist&&matchKey(t.artist)===matchKey(r?.intent?.artist||r?.query);
 default:return k===v
 }
}
function facets(r,all){
 if(!r||all.length<2)return '';
 const names={best:L('بهترین تطابق','Top matches'),artist:L('آثار خواننده','Artist'),latest:L('جدیدترین','Newest'),album:L('آلبوم‌دار','With album'),duet:L('همکاری','Featuring'),...versionNames(),related:L('نتایج نزدیک','Related')};
 const keys=Object.keys(names).filter(k=>k!=='related'&&k!=='best'&&all.some(t=>classOf(t,k,r))&&(k!=='standard'||all.some(t=>edition(t.title)!=='standard')));
 return keys.length?'<div class="chips findKinds">'+['',...keys].map(k=>btn('kind6',names[k]||L('همه نتایج','All results'),(r.kind||'')===k?'active':'',k)).join('')+'</div>':''
}
function year6(t){return t.year|| (t.date?new Date(t.date).getFullYear():0)}
let tagRequest=0;
function renderTags(raw){
 const box=$('#tagSummary');if(!box||!dialog.open)return;
 const t=JSON.parse(raw);if(t.request!==tagRequest)return;
 const text=[t.genre,t.year,t.duration?clock(Number(t.duration)):null].filter(Boolean).map(esc).join(' · ');
 box.innerHTML=(/^[a-f0-9-]{36}$/.test(t.cover)?'<img width="100" height="100" alt="" src="cover/'+t.cover+'">':'')+'<small>'+text+'</small>';
 box.hidden=!text&&!t.cover
}
function metaLine(t){
 return [t.album,edition(t.title)!=='standard'?versionNames()[edition(t.title)]:'',t.year?num(t.year):'',t.seconds?clock(t.seconds*1000):''].filter(Boolean).map(esc).join(' · ')
}

// Resolve only the public title. Never load a provider player or an embed's HTML.
let resolveTicket=0;
async function resolveTitle(link){
 if(run)stopSearch();
 const ticket=++resolveTicket;
 const host=link.hostname;
 try{
  if(link.protocol!=='https:'||link.username||link.password||link.port)throw Error();
  let api='',target=link.origin+link.pathname;
  if(host==='open.spotify.com'&&/^\/(intl-[a-z]+\/)?(track|album|artist|playlist)\/[\w-]+\/?$/.test(link.pathname))api='https://open.spotify.com/oembed?';
  else if(['soundcloud.com','www.soundcloud.com','m.soundcloud.com'].includes(host))api='https://soundcloud.com/oembed?format=json&';
  else if(/(^|\.)(youtube\.com|youtu\.be|youtube-nocookie\.com)$/.test(host)){
   const id=host==='youtu.be'?link.pathname.slice(1):link.searchParams.get('v')||link.pathname.match(/^\/(?:embed|shorts)\/([\w-]+)/)?.[1];
   if(!/^[\w-]{11}$/.test(id||''))throw Error();
   target='https://www.youtube.com/watch?v='+id;api='https://www.youtube.com/oembed?format=json&'
  }
  if(!api)throw Error();
  toast(L('در حال پیدا کردن نام آهنگ…','Looking up track name…'));
  const info=JSON.parse(await rpc(api+'url='+enc(target)));
  if(ticket!==resolveTicket||guardMode)return;
  const name=String(info.title||'').replace(/\s*[([](?:official|lyrics|music video|audio)[^)\]]*[)\]]/ig,'').replace(/https?:\/\/\S+/gi,'').trim().slice(0,160);
  if(!musicText(name)||linkedServiceName(name))throw Error();
  query=name;begin(true)
 }catch{if(ticket===resolveTicket)toast(L('نام آهنگ از لینک پیدا نشد. اسمش رو بنویس یا بگو.','Could not identify the track. Enter its name instead.'))}
}
function linkedServiceName(s){try{return linkedService(new URL('https://'+s))}catch{return false}}
