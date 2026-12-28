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
 run.autoSong=false;run.cancelled5=true;run=null;
 Nava.cancelSearch?.();
 for(const [id,p] of pending)if(!p.lyrics){pending.delete(id);p.no(Error('cancelled'))}
 // A replacement may be deferred (e.g. resolving a title). Retire the
 // old strip only if neither a replacement nor explicit Stop took over.
 if(typeof updateLive==='function')Promise.resolve().then(()=>{if(!run&&!result)updateLive()})
}
function linkedService(u){
 return /(^|\.)(radiojavan\.com|spotify\.com|soundcloud\.com|youtube\.com|youtube-nocookie\.com|youtu\.be|music\.apple\.com)$/i.test(u.hostname)
}
function publicQuery(u){
 if(!linkedService(u))return '';
 if(u.origin===rjBase)return decode(u.pathname.split('/').filter(Boolean).pop()||'').replace(/[-_]/g,' ');
 return ''
}
let nextApple=0;
function metaKey(t){return matchKey(t.artist)+'|'+matchKey(t.title)}
function enrich(r,t){
 const m=r.meta?.get(metaKey(t));
 if(!m||!t.artist||!t.title)return;
 t.catalog=m.service;
 if(!t.album&&m.album)t.album=m.album;
 if(m.year)t.year=m.year;
 if(m.release4&&edition(t.title)===edition(m.title)){
  const list=t.evidence5||=[];
  if(list.length<24&&!list.some(e=>e.kind==='catalog'&&e.date===m.release4))list.push({kind:'catalog',origin:'itunes.apple.com',date:m.release4});
  t.release4=earlier4(t.release4,m.release4)
 }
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
  const url=Knowledge5.searchUrl(r.plan,host+'/?s='+enc(phrase));
  if(!r.queued.has(url)){r.queued.add(url);r.todo.push(url)}
 }
}
async function metadata(r){
 const q=(r.term||r.query).slice(0,150),latin=r.variants.find(x=>/[a-z]/i.test(x)&&!faScript.test(x))||q;
  if(!r.priority.includes('itunes.apple.com')||!sourceOn(r.plan,"itunes.apple.com")||Date.now()<nextApple)return;
  nextApple=Date.now()+3200;
  const data=JSON.parse(await rpc('https://itunes.apple.com/search?media=music&entity=song&limit=18&term='+enc(latin),false,r));
  if(run!==r)return;
  for(const a of data.results||[])offer(r,{artist:a.artistName,title:a.trackName,album:a.collectionName,release4:stamp4(a.releaseDate),year:parseInt(a.releaseDate)||0,duration:Math.round(a.trackTimeMillis/1000),service:'iTunes'})
}
function classOf(t,k,r){
 const v=edition(t.title);
 switch(k){
 case 'best':return (r?.ranks.get(t.key)||0)>=80;
 case 'related':return (r?.ranks.get(t.key)||0)<80;
 case 'latest':return !!newest4(t);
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
