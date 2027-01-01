'use strict';
const enc=encodeURIComponent;
const norm=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[\u064B-\u065F]/g,'').replace(/[\s‌_.-]+/g,' ').trim();
const matches=(q,s)=>norm(q).split(' ').every(w=>norm(s).includes(w));
const audio=/\.(mp3|wav|flac|ogg|m4a|oga)(?:$|[?#])/i;
const cleanURL=(raw,base)=>{
 try{
  const u=new URL(raw,base);u.hash='';
  if(u.protocol!=='https:'||u.port||u.username||u.password||u.href.length>3000)return '';
  return u.href.replace(/\[/g,'%5B').replace(/\]/g,'%5D')
 }catch{return ''}
};
const decode=s=>{try{return decodeURIComponent(s)}catch{return s}};
const nameOf=u=>decode(new URL(u).pathname.split('/').pop()).replace(audio,'').replace(/[\[( _-]*(?:128|256|320)(?:kbps|k)?[\]) ]*$/i,'').replace(/_/g,' ').trim();
function genre(text){
 const labels=[/مداح|نوحه|مولودی|روضه|maddah|nohe/i,/مازند|مازرون|mazan/i,/ریمیکس|remix/i,/سنتی|traditional/i,/پاپ|\bpop\b/i,/کردی|kurd/i,/ترکی|turk/i,/رپ|\brap\b|hip hop/i,/راک|\brock\b/i,/بی[\s‌]*کلام|بدون کلام|\b(instrumental|bi[\s_-]*kalam|karaoke)\b/i,/کلاسیک|classical/i];
 return labels.findIndex(r=>r.test(text))+1
}
// A legacy media URL is only a hint. Never request it over cleartext.
function mediaURL(raw,base){
 if(!raw)return '';
 try{
  const u=new URL(raw,base);
  if(u.protocol==='http:'&&audio.test(u.href)&&!u.port)u.protocol='https:';
  return cleanURL(u.href,base)
 }catch{return ''}
}
function numberedAlbum(doc,url){
 const headings=doc.querySelectorAll('h1');
 if(headings.length!==1)return [];
 const m=headings[0].textContent.trim().replace(/\s+/g,' ').match(/^(?:دانلود )?[آا]لبوم (?:جدید )?(.{1,80}?) (?:به نام|به اسم|از) (.{1,120})$/);
 if(!m)return [];
 const reverse=m[0].includes(' از ')&&!/ به (نام|اسم) /.test(m[0]);
 const artist=reverse?m[2]:m[1],album=reverse?m[1]:m[2];
 const rows=new Map();
 for(const node of (headings[0].closest('article')||doc).querySelectorAll('a[href],audio[src],source[src]')){
  let link=mediaURL(node.getAttribute('href')||node.getAttribute('src'),url);
  if(!audio.test(link))continue;
  const u=new URL(link);
  if(/^\?_=\d+$/.test(u.search))link=u.origin+u.pathname;
  const parts=nameOf(link).match(/^(\d{1,3})\s*[-.]\s*(.+)$/);
  if(!parts)continue;
  const order=Number(parts[1]),key=order+'|'+norm(parts[2]);
  let row=rows.get(key);
  if(!row){
   row={artist,album,order,title:parts[2],files:new Map()};
   rows.set(key,row)
  }
  const label=node.closest('p')?.previousElementSibling?.textContent.trim().replace(/\s+/g,' ');
  const info=label?.match(/^(?:متن |دانلود )?(ریمیکس )?[آا]هنگ (.{1,100}) از (.{1,70})$/);
  if(info)row.title=info[2]+(info[1]?' (ریمیکس)':'');
  const streaming=/\/online\//i.test(u.pathname)||!!node.closest('audio');
  const quality=decode(u.pathname.split('/').pop()).match(/[ [(.-](128|256|320)(?:kbps)?[\])]?[.]\w+$/i)?.[1]||'auto';
  const file=row.files.get(link);
  if(!file||!streaming)row.files.set(link,{link,streaming,quality})
 }
 if(rows.size<2)return [];
 return [...rows.values()].map(({files,...row})=>{
  const links={},fallbacks={};
  for(const f of [...files.values()].sort((a,b)=>a.streaming-b.streaming)){
   if(!links[f.quality])links[f.quality]=f.link;
   else if(!fallbacks[f.quality])fallbacks[f.quality]=f.link
  }
  return {...row,links,fallbacks}
 })
}

// Allow one omitted word in an otherwise contiguous lyric phrase. Keep
// these candidates below the exact title threshold, including for voice.
function lyricPhrase13(query,lyrics){
 if(!lyrics||!query||musicWords(query).length<3)return false;
 const q=musicText(query).split(' '),line=musicText(lyrics).split(' ');
 for(let start=0;start<=line.length-q.length;start++){
  if(line[start]!==q[0])continue;
  let gap=0,k=1;
  for(;k<q.length;k++){
   if(line[start+k+gap]===q[k])continue;
   if(gap||line[start+k+1]!==q[k])break;
   gap=1
  }
  if(k===q.length)return true
 }
 return false
}
// Some search pages expose a non-WordPress GET search form. Follow only
// the declared query field on the same origin, once per site and search.
function searchForm13(doc,url,query){
 if(!query||!new URL(url).searchParams.has('s'))return '';
 for(const input of doc.querySelectorAll('form input[name]')){
  if(!/^(q|query|keyword|search|s)$/i.test(input.name)||input.form?.method!=='get')continue;
  const action=cleanURL(input.form.getAttribute('action')||'/',url);
  if(!action)continue;
  const u=new URL(action);
  if(u.origin!==new URL(url).origin||!(u.pathname==='/'||/search|جستجو/i.test(decode(u.pathname))))continue;
  u.search='';u.hash='';u.searchParams.set(input.name,query);
  if(input.name==='s'&&u.pathname==='/')continue;
  return u.href
 }
 return ''
}
// A search result is a lead, not a verified recording. Rank title and path
// separately so unrelated words in a menu or URL don't outrank an exact hit.
function pageScore14(words,label,path){
 const clean=label.replace(/^(?:دانلود|پخش) (?:آهنگ|اهنگ|موزیک|ترانه) (?:جدید )?/,'').split(/ با کیفیت | [|+] /)[0];
 const slug=decode(path).split('/').filter(Boolean).pop()||'';
 const title=musicRank(words,{title:clean}),permalink=musicRank(words,{title:slug});
 if(title||permalink)return Math.max(title,permalink)+(title>=94&&permalink>=94?8:0);
 return musicRank(words,{title:label+' '+decode(path)})?55:0
}
// Treat a known release as stronger evidence than a page or upload date.
function stamp4(value,allowFuture=false){
 const now=allowFuture?Date.UTC(2201,0):Date.now();
 if(typeof value==='number')return Number.isFinite(value)&&value>=Date.UTC(1900,0)&&value!==0&&value<=now?value:0;
 if(typeof value!=='string')return 0;
 let s=value.trim().replace(/[۰-۹٠-٩]/g,d=>String(d.charCodeAt(0)&15));
 const months='فروردین اردیبهشت خرداد تیر مرداد شهریور مهر آبان آذر دی بهمن اسفند'.split(' ');
 const named=s.match(/^(\d{1,2})\s+([^\s]+)\s+(1[34]\d{2})/);
 if(named&&months.includes(named[2]))s=named[3]+'/'+(months.indexOf(named[2])+1)+'/'+named[1];
 const m=s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?=$|T|\s)/);
 if(!m)return 0;
 const [y,mo,d]=m.slice(1).map(Number);
 if(!mo||mo>12||!d||d>31)return 0;
 if(y>=1300&&y<1500){
  try{
   const fmt=stamp4.fa||=new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn',{timeZone:'UTC',year:'numeric',month:'numeric',day:'numeric'});
   const offset=(mo-1)*30+Math.min(6,mo-1)+d-1;
   for(const base of [21,20,22]){
    const ts=Date.UTC(y+621,2,base+offset);
    const parts=Object.fromEntries(fmt.formatToParts(ts).map(p=>[p.type,+p.value]));
    if(parts.year===y&&parts.month===mo&&parts.day===d)return stamp4(ts,allowFuture)
   }
  }catch{}
  return 0
 }
 const day=new Date(Date.UTC(y,mo-1,d));
 if(day.getUTCFullYear()!==y||day.getUTCMonth()!==mo-1||day.getUTCDate()!==d)return 0;
 return stamp4(day.getTime(),allowFuture)
}
function published4(scope){
 const time=scope?.querySelector('time[datetime],time,.post-date,[itemprop="datePublished"]');
 return stamp4(time?.getAttribute('datetime')||time?.getAttribute('content')||time?.textContent)
}
function newest4(t){
 const release=stamp4(t.release4);
 if(release)return release;
 const year=Number(t.year),page=stamp4(t.date);
 if(Number.isInteger(year)&&year>=1900&&year<=new Date().getFullYear()){
  return page&&new Date(page).getUTCFullYear()===year?page:Date.UTC(year,0)
 }
 return page||0
}
function earlier4(a,b){return a&&b?Math.min(a,b):a||b||0}
// BM embeds a site-wide player queue even on single tracks and search pages.
// Bind rows to the recording before applying its title, date, genre or lyrics.
function embeddedRecordings(doc,url,parsed){
 const rows=[],buttons=doc.querySelectorAll('[data-bm-playtrack]');
 const player=doc.querySelector('#bm-player-data');
 if(!buttons.length&&!player)return rows;
 const pageKey=raw=>{
  const link=raw&&cleanURL(raw,url);
  if(!link)return '';
  const u=new URL(link);
  return u.origin+decode(u.pathname).replace(/\/+$/,'')+(u.pathname==='/'?u.search:'')
 };
 const pages=new Set([pageKey(url)]);
 const canonical=doc.querySelector('link[rel=canonical]')?.getAttribute('href');
 if(canonical&&cleanURL(canonical,url)&&new URL(canonical,url).origin===new URL(url).origin)pages.add(pageKey(canonical));
 const record=parsed.page.record;
 const media=new Set([].concat(record?.audio||[],record||[]).map(o=>mediaURL(o?.contentUrl||o?.src,url)).filter(Boolean));
 const collect=(item,queue)=>{
  if(typeof item?.t!=='string'||!item.t.trim())return;
  const links={128:item.src128,320:item.src320};
  const own=pages.has(pageKey(item.url))||Object.values(links).some(raw=>media.has(mediaURL(raw,url)));
  if(queue&&!own)return;
  if(parsed.detail&&!own&&(item.url||media.size||record?.name&&norm(record.name)!==norm(item.t)))return;
  if(!Object.values(links).some(raw=>typeof raw==='string'&&audio.test(raw)))return;
  rows.push({title:item.t.trim(),artist:typeof item.a==='string'?item.a.trim():'',links})
 };
 for(const el of buttons)try{collect(JSON.parse(el.dataset.bmPlaytrack),false)}catch{}
 if(player&&!parsed.page.listing)try{
  const queue=JSON.parse(player.textContent).queue;
  if(Array.isArray(queue))for(const item of queue.slice(0,200))collect(item,true)
 }catch{}
 return rows
}
function audioAttribute(el){
 const values=[el.dataset.mp3,el.dataset.audio,el.dataset.file,el.dataset.download,el.dataset.src,el.dataset.url,el.getAttribute('content'),el.getAttribute('href'),el.getAttribute('src')].filter(Boolean);
 return values.find(x=>audio.test(x))||values[0]
}
function trackDataLink(el,url){
 let file=el.dataset.trackUrl||el.dataset.music||el.dataset.song;
 if(el.dataset.mppFirstTrack)try{file=JSON.parse(el.dataset.mppFirstTrack).audio_url}catch{return ''}
 return mediaURL(file,url)
}
function pageTracks(html,url,query='',song=null,owner=null,receipt=null){
 const words=query?musicWords(query):[];
 const doc=new DOMParser().parseFromString(html,'text/html');
 const pages=[],next=[],found=[],used=new Set(),pageScores=new Map(),pageDates=new Map();
 const parsed=Knowledge5.inspect(doc,url,owner);
 if(parsed.directory)return {found:[],pages:[],directory:true};
 if(parsed.restricted){
  if(receipt?.type==='html'){receipt.type='http';Knowledge5.refused(owner,url,receipt)}
  return {found:[],pages:[],restricted:true}
 }
 const {sample,values:fields}=parsed;
 const items=[];
 function observed(){
  if(!receipt||receipt.type!=='html'||!owner)return;
  const page=parsed.page;
  const valid=!!(html.trim()&&doc.body&&doc.querySelector('h1,h2,main,article,audio,source,[itemprop],a[href],script[type="application/ld+json"],[data-bm-playtrack],.entry-content')&&
    !/^(?:not found|404|forbidden|service unavailable|خطای ۴۰۴)/i.test(doc.title.trim()));
  const expected=!page.listing&&(page.kind==='track'||page.expected);
  if(page.kind==='track'&&versions.size>1&&!page.record)return;
  const outcome=expected?(valid?(items.length?2:1):0):undefined;
  Knowledge5.note(owner,url,receipt,valid?doc:null,page,items,outcome)
 }
 const block=doc.querySelector('[itemprop="lyrics"],.song-lyrics,.lyrics,#lyrics');
 let lyrics='';
 if(block&&doc.querySelectorAll('h1').length===1){
  const copy=block.cloneNode(true);
  copy.querySelectorAll('script,style,button,iframe,form,noscript').forEach(x=>x.remove());
  copy.querySelectorAll('br,p,div,li').forEach(x=>x.after('\n'));
  const text=copy.textContent.trim();
  if(text.length<=12000)lyrics=text
 }
 const lyricHit=lyricPhrase13(query,lyrics);
 const origin=new URL(url).origin;
 const single=!parsed.page.listing&&doc.querySelectorAll('article').length<=1&&!new URL(url).searchParams.has('s')&&doc.querySelectorAll('h1').length===1;
 const date=single?(stamp4(doc.querySelector('[property="article:published_time"]')?.content)||published4(doc)):0;
 const releaseNode=single&&doc.querySelector('[property="music:release_date"],[itemprop="dateReleased"]');
 const rawRelease=releaseNode&&(releaseNode.content||releaseNode.getAttribute('datetime')||releaseNode.textContent);
 const release4=single?stamp4(rawRelease):0;
 const embedded=embeddedRecordings(doc,url,parsed),structured=[];
 structuredMusic(doc,url,row=>structured.push(row));
 const dataTracks=doc.querySelectorAll('[data-track-url],[data-music],[data-song],[data-mpp-first-track]');
 const mediaNodes=doc.querySelectorAll('a[href],audio[src],source[src],[data-src],[data-audio],[data-url],[data-mp3],[data-file],[data-download],meta[property="og:audio"],meta[property="og:audio:url"],link[rel=next]');
 const versions=new Set();
 const noteFile=link=>{
  if(!link||!audio.test(link))return;
  const path=new URL(link).pathname.replace(/[^/]+$/,'').replace(/\/(?:128|256|320)(?:kbps)?\//gi,'/');
  versions.add(path+(norm(nameOf(link))||link))
 };
 for(const row of [...embedded,...structured]){
  for(const raw of Object.values(row.links))noteFile(mediaURL(raw,url));
  if(versions.size>1)break
 }
 if(versions.size<=1)for(const el of dataTracks){
  noteFile(trackDataLink(el,url));
  if(versions.size>1)break
 }
 if(versions.size<=1)for(const el of mediaNodes){
  const raw=audioAttribute(el);
  if(raw&&audio.test(raw))noteFile(mediaURL(raw,url));
  if(versions.size>1)break
 }
 const meta=parsed.page.listing||versions.size>1?null:singleTrackMeta(doc,url);
 const detail=parsed.detail&&versions.size<=1;
 const instrumental=genreIndex14(query||owner?.term)===2;
 if(sample&&new URL(url).search)sample.resultsPage=true;
 const dates=new Map();
 function dateOf(el){
  const card=el.closest('article,.post,.entry');
  if(!card)return date;
  if(!dates.has(card))dates.set(card,published4(card)||date);
  return dates.get(card)
 }
 const hint=Array.from(doc.querySelectorAll('a[rel="category tag"],.post-categories,.breadcrumb')).map(e=>e.textContent).join(' ').slice(0,200);
 const addRow=(row)=>{
  const links={};
  for(const [q,raw] of Object.entries(row.links)){
   if(!raw)continue;
   const u=mediaURL(raw,url);
   if(u&&!used.has(u)){links[q]=u}
  }
  if(!Object.keys(links).length)return;
  if(sample)sample.candidates=(sample.candidates||0)+1;
  if(detail){
   if(fields.title)row.title=fields.title;
   if(fields.artist)row.artist=fields.artist;
   if(fields.cover)row.coverHint5=fields.cover;
   if(fields.recording)row.release4=fields.published||row.release4;
   else if(fields.published)row.date=fields.published;
   if(Knowledge5.future(rawRelease)||fields.future)row.future5=true
  }
  // An eligible page counts once, before relevance filtering, file probes and de-duplication.
  if(receipt?.type==='html'&&items.length<32&&Knowledge5.realTitle(row.title)&&!row.future5&&
     Object.values(links).some(link=>audio.test(link)))items.push({title:row.title,artist:row.artist});
  const names=Object.values(links).map(nameOf);
  // Navigation tags, surrounding lyrics and the word "piano" are not
  // enough evidence that every track in a list is instrumental.
  const styleText=[row.title,row.album,...names,instrumental?'':row.artist,detail||!instrumental?hint:''].join(' ');
  const styleMatch=instrumental?genreMatch13('بی کلام',styleText):!!query&&genreMatch13(query,styleText);
  const broad=owner?.info5?.category===7&&row.title&&row.artist;
  const match=query?intentRank({words,intent:song,term:query},row):0;
  // Precision is measured on the first 20 distinct recordings in actual
  // result lists only. Do not count page navigation or related-post widgets.
  if(sample&&query&&parsed.page.kind==='search'&&!owner.feeds14?.has(url)){
   const top=sample.listSample||=new Map();
   if(top.size<20)top.set(recordingId(row.artist,row.title),!!(styleMatch||!instrumental&&(broad||match>=80)))
  }
  if(!styleMatch&&(instrumental||query&&!broad&&!match&&(!lyricHit||versions.size>1))){
   if(sample)sample.irrelevant=(sample.irrelevant||0)+1;
   return
  }
  if(sample){
   sample.detailHits=true;
   if(row.title&&row.artist)sample.structured=true
  }
  if(query&&(broad||styleMatch))row.genreMatch13=true;
  if(lyrics&&versions.size<=1){row.lyrics=lyrics;row.lyricHit=lyricHit}
  Object.values(links).forEach(u=>used.add(u));found.push({...row,links,cat:instrumental?10:genre(styleText+' '+(row.extra||'')),date:row.date||date,release4:row.release4||(versions.size<=1?release4:0),source:origin})
 };
 const albumTracks=numberedAlbum(doc,url);
 if(albumTracks.length){
  albumTracks.forEach(addRow);observed();
  return {found,pages:[]}
 }
 embedded.forEach(addRow);
 structured.forEach(addRow);
 for(const el of dataTracks){
  const link=trackDataLink(el,url);
  if(!link||!audio.test(link)||used.has(link))continue;
  const parent=el.closest('[data-artist][data-song]');
  const raw=nameOf(link).replace(/\b(?:Musics-Fa|Musico)\s*$/i,'').trim();
  const parts=raw.split(/\s+[-–—]\s+/);
  const artist=el.dataset.trackArtist||el.dataset.artist||parent?.dataset.artist||'';
  const title=el.dataset.trackTitle||el.dataset.track||parent?.dataset.song||'';
  const fromName={title:parts.at(-1),artist:parts.length>1?parts[0]:''};
  const tags={artist,title};
  const row=title&&!audio.test(title)&&(!query||musicRank(words,tags)>=musicRank(words,fromName))?tags:fromName;
  const quality=decode(link).match(/(?:^|\D)(128|256|320)(?:\D|$)/)?.[1]||'auto';
  addRow({...row,date:dateOf(el),links:{[quality]:link}})
 }
 const articleCache=new WeakMap();
 for(const el of mediaNodes){
  const link=mediaURL(audioAttribute(el),url);
  if(!link||used.has(link))continue;
  const label=(el.textContent+' '+(el.getAttribute('aria-label')||'')+' '+(el.title||'')+' '+(el.querySelector('img')?.alt||'')).trim().slice(0,160);
  if(audio.test(link)){
   if(meta?.files.has(link)){
    const labels=meta.files.get(link).labels;
    const quality=labels.size===1?[...labels][0]:'auto';
    const alternate=meta.latin&&{artist:meta.latin[0],title:meta.latin[1]};
    const names=query&&alternate&&!musicRank(words,meta)&&musicRank(words,alternate)?alternate:meta;
    addRow({title:names.title,artist:names.artist,extra:label,date:dateOf(el),links:{[quality]:link}});
    continue
   }
   const raw=nameOf(link),parts=raw.split(/\s+[-–—]\s+/);
   let artist=parts.length>1?parts.shift():'';
   const q=(decode(link)+' '+label).match(/(?:^|\D)(128|256|320)(?:\D|$)/)?.[1]||'auto';
   let title=parts.join(' - ')||raw||label;
   const identified=parsed.page.listing&&!el.closest('article,.post,.entry-content')?null:articleNames(el,link,url,articleCache);
   if(identified&&query&&(!artist||!identified.artist||matchKey(artist)===matchKey(identified.artist))&&musicRank(words,identified)>musicRank(words,{artist,title})){
    title=identified.title;artist=identified.artist
   }
   if(query&&!artist&&title===raw&&/^(?:enc|track|audio|song|file)?[\s\d-]+$/i.test(raw)){
    const article=el.closest('article')||doc;
    const heading=article.querySelector('h1,h2,h3')?.textContent.trim().slice(0,150);
    if(musicRank(words,{title:label}))title=label;
    else if(heading&&(!parsed.page.listing||article!==doc)&&article.querySelectorAll('a[href*=".mp3"],audio[src],source[src]').length===1)title=heading
   }
   addRow({title,artist,extra:label,date:dateOf(el),links:{[q]:link}});
   continue
  }
  const u=new URL(link);
  if(u.origin!==origin||url===link||/\.(png|jpe?g|pdf|zip|webp|mp4|svg|gif|js|css)$|\/(wp-admin|login|logout|feed)\b/i.test(u.pathname))continue;
  if(el.rel==='next'||/بعدی|^next|\/page\/\d+|[?&](paged?|pageno)=\d+/i.test(label+u.pathname+u.search)){
   if(!query||u.search.includes('s='))next.push(link)
  }else if((el.closest('article,h2,h3')||el.rel==='bookmark'||/دانلود|آهنگ|مداح|موزیک|music|song|album|track|آلبوم|\/post\//i.test(label+u.pathname))){
   let score=query?pageScore14(words,label,u.pathname):1;
   // Some lists omit the singer. Permit a single title-only lead, but never
   // use the requested singer to fill in missing metadata on the detail page.
   if(!score&&song?.title&&song.artist&&song.kind==='song'&&matchKey(label)===matchKey(song.title))score=81;
   if(!score&&!genreMatch13(query,label+' '+decode(u.pathname)))continue;
   pageScores.set(link,Math.max(score,pageScores.get(link)||0));
   const published=dateOf(el);if(published)pageDates.set(link,published);
   pages.push(link)
  }
 }
 if(sample&&detail&&!sample.candidates&&doc.querySelector('audio,[itemprop="lyrics"],[data-bm-playtrack],meta[property="og:audio"]'))sample.suspect=true;
 if(parsed.tracks.length)pages.unshift(...parsed.tracks);
 observed();
 if(lyrics&&new Set(found.map(t=>t.title)).size!==1)for(const t of found){delete t.lyrics;delete t.lyricHit}
 if(query&&genreIndex14(query)<0)pages.sort((a,b)=>pageScores.get(b)-pageScores.get(a));
 return {found,pages:[...new Set([...pages,...next])],pageScores,pageDates,alternate:!found.length&&!pages.length?searchForm13(doc,url,query):''}
}
const pending=new Map();let seq=0,run=null;
// Ephemeral UI data only. Do not mix it with observations, ranking or V5 reports.
// The request owner is the run, never the currently selected tab or dialog.
class SearchActivity{
 constructor(r,previous){
  this.pages=previous?.pages||0;
  this.sources=new Map();
  this.checks=new WeakMap();
  this.next=previous?.next||0;
  if(previous)for(const [id,s] of previous.sources){
   this.sources.set(id,{...s,keys:new Set(s.keys),active:0,waiting:0})
  }
  for(const url of r.todo)if(!r.visited.has(url))this.queue(url)
  for(const t of r.probes||[])this.reserve(t)
 }
 source(host){
  const id=host8Key(host.replace(/\.$/,''));
  if(!this.sources.has(id)){
   this.sources.set(id,{id,host,slot:this.next++,active:0,waiting:0,replies:0,errors:0,ms:null,keys:new Set()})
  }
  return this.sources.get(id)
 }
 queue(url){this.source(new URL(url).hostname).paused=false}
 current(){return run?.radar===this&&!this.sealed}
 // Time a real bridge round trip. Cache reads and file checks on another
 // host must never masquerade as the response time of the source page.
 request(url,cached){
  if(!this.current())return;
  const s=this.source(new URL(url).hostname);
  s.paused=false;
  if(cached){s.replies++;this.notify?.();return}
  const start=this.clock();
  s.active++;this.notify?.();
  return error=>{
   if(!this.current())return;
   s.active--;
   if(error)s.errors++;
   else{s.replies++;s.ms=Math.max(0,Math.round(this.clock()-start))}
   this.notify?.()
  }
 }
 clock(){return globalThis.performance?.now()??Date.now()}
 page(url,restricted){
  if(!this.current())return;
  if(restricted){
   const s=this.source(new URL(url).hostname);
   s.replies=Math.max(0,s.replies-1);s.errors++
  }else this.pages++;
  this.notify?.()
 }
 // A parsed page can still have candidates waiting for a worker. Do not
 // label it empty while those checks are queued, or count a candidate as a hit.
 reserve(t){
  let host;
  try{host=provider4(t)}catch{return}
  const s=this.source(host);
  this.checks.set(t,s);s.waiting++;s.paused=false
 }
 probe(t){
  if(!this.current())return;
  const s=this.checks.get(t);
  if(!s)return;
  this.checks.delete(t);s.waiting--;
  if(run.hiddenKeys?.has(t.key))return;
  const start=this.clock();
  s.paused=false;
  s.active++;this.notify?.();
  return ok=>{
   if(!this.current())return;
   s.active--;
   if(ok){
    // A direct file has no HTML page. Only time the direct, uncached check.
    if(!run.query&&!s.replies&&s.ms===null)s.ms=Math.max(0,Math.round(this.clock()-start));
    this.hit(s.host,t.key)
   }else if(!s.replies)s.errors++;
   this.notify?.()
  }
 }
 hit(host,key){
  if(!this.current()||run.hiddenKeys?.has(key))return;
  const s=this.source(host);
  if(!s.keys.has(key)){s.keys.add(key);this.notify?.()}
 }
 state(s){
  return s.active||s.waiting&&s.replies?'active':s.keys.size?'found':s.paused?'paused':
   s.replies?'empty':s.errors?'failed':'queued'
 }
 seal(r){
  this.sealed=true;this.notify=null;
  const waiting=new Set(r.todo.filter(u=>!r.visited.has(u)).map(u=>host8Key(new URL(u).hostname)));
  for(const [id,s] of this.sources){
   s.paused=!!s.active||!!s.waiting||s.paused;s.active=0;s.waiting=0;
   // Skipped jobs (e.g. metadata cooldown) are not completed checks.
   if(this.state(s)==='queued'&&!waiting.has(id))this.sources.delete(id)
  }
 }
}
function rpc(url,probe=false,owner=null,receipt=null,activity=owner?.radar){
 const use=!nova.privateMode&&run?.query&&url.length<1500;
 const k=(probe?'p':'m')+url,c=use&&cache6.get(k);
 const cached=!!c&&c.until>Date.now();
 const reply=!probe&&activity?.request(url,cached);
 if(cached)return Promise.resolve(c.value);
 const sample=owner&&!probe&&owner.query?observation4(owner,new URL(url).hostname):null;
 const start=Date.now();
 function measure(error){
  if(reply)reply(error);
  if(!sample||owner!==run||nova.privateMode)return;
  sample.pages++;sample.elapsed+=Math.min(20500,Math.max(0,Date.now()-start));
  if(error){
   sample.errors++;
   if(owner.plan?.routes5?.has(url)&&/^HTTP (404|410)$/.test(error.message))sample.badRoute=true;
   Knowledge5.failure(owner,new URL(url).hostname,error)
  }
 }
 return new Promise((ok,no)=>{const id=++seq;
 const timer=setTimeout(()=>{if(pending.delete(id)){measure(Error('timeout'));no(Error('timeout'))}},run?.query?20500:45000);
 pending.set(id,{receipt,ok:value=>{
  measure(false);
  clearTimeout(timer);
  if(use&&!nova.privateMode&&value&&value.length<=48000){
   if(cache6.size>=24)cache6.delete(cache6.keys().next().value);
   cache6.set(k,{value,until:Date.now()+(probe?30000:90000)})
  }
  ok(value)
 },no:e=>{measure(e);clearTimeout(timer);no(e)}});Nava.request(id,url,probe?'probe':'')})
}
function answer(id,v,e,source=''){
 const t=pending.get(id);pending.delete(id);
 if(t?.receipt)t.receipt.type=source;
 if(t)e?t.no(Error(e)):t.ok(v)
}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function parallel(items,n,fn){
 let at=0;
 await Promise.all(Array.from({length:Math.min(items.length,n)},async()=>{while(at<items.length)await fn(items[at++])}))
}
function candidate(r,t){
 const title=String(t.title||'').slice(0,155).trim();
 if(!title||run!==r)return;
 const artist=String(t.artist||'').slice(0,110),album=String(t.album||'').slice(0,120);
 const lyricHit=lyricPhrase13(r.term||r.query,t.lyrics);
 const rank=r.query?(t.genreMatch13?85:intentRank(r,{title,artist,album})||(t.routeRank677||0))||(lyricHit?76:r.collection?.size&&(r.collection.has(matchKey(title))||r.collection.has(matchKey(artist+' '+title)))?90:0):0;
 if(r.query&&!rank||t.future5&&!t.release4)return;
 let key=norm([artist,title].join(' '));
 if(r.query&&artist&&title&&musicText(title)&&musicText(artist)){
  const id=recordingId(artist,title);
  const known=r.identities||=new Map();
  if(!known.has(id))known.set(id,key);
  key=known.get(id)
 }
 if(!key)return;
 for(const [q,raw] of Object.entries(t.links)){
  const url=cleanURL(raw);
  if(!url||r.exclude?.has(url))continue;
  if(r.urls.has(url)||r.verified5?.has(url)){
   if(r.query&&tracks.get(key)!==t){
    const observed={key,url,rank,source:t.source,date:t.date,release4:t.release4};
    const verified=r.verified5?.get(url);
    if(verified===key)credit5(r,observed,tracks.get(key));
    else if(!verified){
     const votes=r.shared5||=new Map();
     if(!votes.has(url))votes.set(url,new Map());
     const sources=votes.get(url);
     if(sources.size<8)sources.set(provider4(observed),observed)
    }
   }
   continue
  }
  if(r.genre14!==undefined&&r.urls.size>=(economy6?64:128))continue;
  if(r.query&&r.plan&&!sourceOn(r.plan,new URL(url).hostname))continue;
  r.urls.add(url);
  r.probes.push({key,rank,coverHint5:t.coverHint5,saved4:tracks.get(key)===t,lyrics:t.lyrics,lyricHit,title,artist,album,order:t.order,total:t.total,popularity:t.popularity,fallback:cleanURL(t.fallbacks?.[q]||''),source:t.origins?.[q]||t.source||new URL(url).origin,date:stamp4(t.date),release4:stamp4(t.release4),cat:t.cat||genre([artist,title,album].join(' ')),q,url})
  r.radar?.reserve(r.probes.at(-1))
 }
}
// Reconcile shared links only after the file probe succeeded.
function credit5(r,t,row){
 if(!row||row.key!==t.key)return;
 Knowledge5.evidence(row,t,r.plan.public5);
 const host=provider4(t),s=observation4(r,host);
 r.radar?.hit(host,t.key);
 if(t.rank>=80)(r.providers||=new Set()).add(host);
 if(s){
  const proofs=s.probes||=new Set();
  if(proofs.has(t.url)){s.duplicates=(s.duplicates||0)+1;return}
  if(t.rank>=80)(s.recordings||=new Set()).add(t.key);
  proofs.add(t.url);s.rank=Math.max(s.rank,t.rank);s.valid=(s.valid||0)+1;
  if(t.release4){
   s.trusted=Knowledge5.resolve(row,r.plan.public5).tier>=2;
   if(s.trusted&&Date.now()-t.release4<=r.plan.public5.ageDays*86400000)s.recent=true
  }
 }
 if(!r.continuing&&r.info5?.mode==='exact'&&r.intent?.kind==='song'&&r.intent.artist&&r.intent.title&&t.rank===115){
  const confirmed=r.confirmed5||=new Map();
  if(!confirmed.has(t.key))confirmed.set(t.key,new Set());
  const hosts=confirmed.get(t.key);hosts.add(host);
  if(hosts.size>=2||s?.structured&&s?.detailHits&&r.seeds.size===1){r.satisfied=true;r.max=r.pages}
 }
}
async function inspect(r,t){
 if(r!==run)return;
 const checkedSource=r.radar?.probe(t);
 if(r.hiddenKeys?.has(t.key))return;
 let accepted=false;
 try{
  let checked;
  try{checked=await rpc(t.url,true)}
  catch(e){
   if(!t.fallback||(r.query&&!sourceOn(r.plan,new URL(t.fallback).hostname))||run!==r||r.hiddenKeys?.has(t.key))throw e;
   t.url=t.fallback;checked=await rpc(t.url,true)
  }
  const [ext,size,lyricTag]=checked.split('|');
  if(run!==r||r.hiddenKeys?.has(t.key))return;
  if(!ext)throw Error('format');
  libraryDirty=true;
  if(typeof changedSongs5!=='undefined')changedSongs5.add(t.key);
  let row=tracks.get(t.key);
  if(!row){
   row={key:t.key,title:t.title,artist:t.artist,album:t.album,source:t.source,date:t.date,cat:t.cat,links:{},sizes:{}};
   tracks.set(t.key,row);r.fresh++
  }
  if(lyricTag==='lyrics')markLyrics9(t.key);
  if(t.lyrics)row.lyrics=t.lyrics;
  if(r.query){
   (r.verified5||=new Map()).set(t.url,t.key);
   if(!t.saved4)credit5(r,t,row);
   for(const vote of r.shared5?.get(t.url)?.values()||[])credit5(r,vote,row);
   r.shared5?.delete(t.url);
   if(t.coverHint5)row.coverHint5=t.coverHint5;
   enrich(r,row)
  }
  if(t.order!=null){
   row.order=t.order;if(t.album)row.album=t.album;
   if(t.total>=t.order&&r.intent?.kind==='album'&&t.rank===115){
    const sizes=r.albumSizes||=new Set();sizes.add(t.total)
   }
   if(!nova.privateMode)rememberAlbum(row)
  }
  if(t.popularity&&r.query){
   const counts=r.listens||=new Map();
   const bySource=counts.get(provider4(t))||new Map();
   bySource.set(t.key,Math.max(bySource.get(t.key)||0,t.popularity));
   counts.set(provider4(t),bySource)
  }
  row.date=earlier4(stamp4(row.date),t.date);
  row.release4=earlier4(stamp4(row.release4),t.release4);
  if(!row.cat)row.cat=t.cat;
  if(r.query){const host=new URL(t.url).origin;(r.goodHosts||(r.goodHosts=new Set())).add(host)}
  if(r.query){
   // Compare only verified links for this recording and quality. Preserve the
   // winning page, link and size together, irrespective of callback order.
   const byKey=r.proofs.get(t.key)||new Map();
   r.proofs.set(t.key,byKey);
   const options=byKey.get(t.q)||new Map();
   byKey.set(t.q,options);
   const host=provider4(t);
   const pos=r.priority.indexOf(host);
   options.set(t.url,{host,source:t.source,url:t.url,size:Number(size),ext,order:pos<0?Infinity:pos,rank:t.rank});
   const sorted=[...options.values()].sort((a,b)=>a.order-b.order||a.url.localeCompare(b.url));
   const winner=sorted[0];
   (row.origins||={})[t.q]=winner.source;
   (row.mirrors||={})[t.q]=sorted.slice(1,3).map(o=>o.url);
   row.links[t.q]=winner.url;row.sizes[t.q]=winner.size;row.ext=winner.ext;
   row.source=row.origins[best(row)]||winner.source;
  }else{
   if(row.links[t.q]&&row.links[t.q]!==t.url){
    row.mirrors=row.mirrors||{};
    row.mirrors[t.q]=[...new Set([row.links[t.q],...(row.mirrors[t.q]||[])])].filter(u=>u!==t.url).slice(0,2)
   }
   row.links[t.q]=t.url;row.sizes[t.q]=Number(size);row.ext=ext;
  }
  if(r.query){r.ranks.set(t.key,Math.max(t.rank,r.ranks.get(t.key)||0));if(t.rank>=80)r.strong=true;if(t.rank>=100)r.exact=true}
  r.hits.add(t.key);r.changed=true;accepted=true;
  if(checkedSource)checkedSource(true);
 }catch(e){
  if(run===r&&r.query&&!t.saved4){
   const sample=observation4(r,provider4(t));
   // Transport and policy failures on a CDN are not extraction failures.
   if(sample){
    if(/^(?:dns|network|timeout|rate:|restricted|HTTP (?:401|403|429|451|5..))/.test(e.message))sample.mediaAccessFailed=true;
    else if(e.message==='format')sample.failed++
   }
  }
  if(run!==r)return;
  r.dead++;if(e.message==='network'||e.message==='HTTP 403'||e.message==='HTTP 451')r.errors++}
 finally{if(!accepted)checkedSource?.(false)}
}
async function catalog(r,host){
 const q=r.english||r.term||r.query;
 const providers=[
  async()=>{
   const data=JSON.parse(await rpc('https://api.openverse.org/v1/audio/?q='+enc(q)+'&page_size=40',false,r));
   for(const a of data.results)if(!a.mature&&a.url)candidate(r,{title:a.title,artist:a.creator,album:a.album?.name,source:'Openverse · '+a.license,links:{auto:a.url}})
  },
  async()=>{
   const term=q.replace(/["\\]/g,' ');
   const expr='mediatype:audio AND '+musicText(term).split(' ').slice(0,10).map(w=>'(creator:"'+w+'" OR title:"'+w+'")').join(' AND ')+' AND licenseurl:*';
   const data=JSON.parse(await rpc('https://archive.org/advancedsearch.php?q='+enc(expr)+'&fl%5B%5D=identifier&sort%5B%5D=date%20desc&rows=18&output=json',false,r));
   await parallel(data.response.docs,2,async doc=>{
    if(run!==r||r.blocked13.has('https://archive.org'))return;
    try{
     const code=enc(doc.identifier);
     const endpoint='https://archive.org/metadata/'+code,receipt={};
     let data;
     try{data=JSON.parse(await rpc(endpoint,false,r,receipt))}
     catch(e){
      if(receipt.type==='json')Knowledge5.note(r,endpoint,receipt,null,null,[],0);
      else Knowledge5.refused(r,endpoint,receipt,true);
      if(/^(rate:|restricted|HTTP (401|403|429|451))/.test(e.message))r.blocked13.add('https://archive.org');
      throw e
     }
     if(run!==r)return;
     const m=data?.metadata,files=data?.files;
     const accessible=!!(m&&typeof m==='object'&&Object.keys(m).length&&Array.isArray(files)&&String(m['access-restricted-item'])!=='true');
     const usable=accessible&&/^https?:\/\/(www\.)?creativecommons\.org\/(licenses\/by|publicdomain\/)/i.test(String(m.licenseurl))&&
      files.some(f=>!f.private&&typeof f.name==='string'&&audio.test(f.name)&&!f.name.includes('../')&&Knowledge5.realTitle(f.title||nameOf('https://archive.org/'+enc(f.name))));
     if(receipt.type==='json')Knowledge5.note(r,endpoint,receipt,null,null,[],accessible?usable?2:1:0);
     if(!accessible)return;
     if(!/^https?:\/\/(www\.)?creativecommons\.org\/(licenses\/by|publicdomain\/)/i.test(String(m.licenseurl))||String(m['access-restricted-item'])==='true')return;
     for(const f of files)if(!f.private&&audio.test(f.name)&&!f.name.includes('../')){
      const url='https://archive.org/download/'+code+'/'+f.name.split('/').map(enc).join('/');
      candidate(r,{title:f.title||nameOf(url),artist:m.creator,album:m.title,date:Date.parse(m.date),cat:genre(m.subject),source:'Internet Archive',links:{auto:url}})
     }
    }catch{r.errors++}
   })
  }
 ];
 return providers[host==='archive.org'?1:0]()
}
// Fixed adapters. Only the native verifier accepts signed route descriptors.
function adapter677(plan,host){
 if(plan?.extractors?.[host]?.search)return '';
 const known=host==='navaapp.com'?'nava-v1':host==='vaezin.com'?'vaezin-v1':'';
 const routes=plan?.public5?.sourceRoutes;
 return known&&(!routes||routes[host]?.adapter===known)?known:''
}
function plan677(r){
 const q=(r.info5?.q||r.query).trim();
 if(!faScript.test(q)||r.info5.category>=0&&r.info5.category!==5)return;
 const term=q.replace(/^(?:سخنرانی|مداحی|نوحه|روضه)\s+/,'').trim()||q;
 const vaez=vaezinPlan(term),nava=navaURL677(term);
 if(term!==q)r.routeWords677=musicWords(term);
 const special=[],tail=[],skip=new Set();
 for(const h of r.priority){
  if(!r.seeds.has('https://'+h)||!sourceOn(r.plan,h))continue;
  const mode=adapter677(r.plan,h);
  if(mode==='nava-v1'&&nava){
   skip.add(h);special.push(nava);r.plan.routes5.add(nava)
  }else if(mode==='vaezin-v1'&&vaez&&r.info5.category<0){
   skip.add(h);r.vaezTerm=vaez.term;
   r.directPages?.add(vaez.url);
   if(/سخنران|حاج آقا|حاج اقا|حجت الاسلام|استاد/.test(q))special.unshift(vaez.home,vaez.url);
   else{special.push(vaez.url);tail.push(vaez.home)}
  }
 }
 if(!special.length)return;
 const normal=r.todo.filter(u=>!skip.has(new URL(u).hostname));
 const directed=!!r.intent?.artist||r.info5.style!=='other';
 const at=r.info5.style==='religious'?0:Math.min(normal.length,directed?(economy6?14:24):(economy6?7:12));
 normal.splice(at,0,...special);
 normal.splice(at+special.length+4,0,...tail);
 r.todo=[...new Set(normal)]
}
// Front-load useful query alternatives, then reserve space for other origins.
// Preserve direct/genre routes, per-origin serialization and the queue for More.
function spreadRequests(r){
 const head=[],next=[],later=[],special=[],seen=new Set();
 const start=r.genre14!==undefined?12:r.info5.style==='religious'?8:r.intent?.artist?10:6;
 for(const url of r.todo){
  const host=new URL(url).hostname;
  if(r.info5.style!=='religious'&&adapter677(r.plan,host)){special.push(url);continue}
  if(head.length<start)head.push(url);
  else if(!seen.has(host))next.push(url);
  else later.push(url);
  seen.add(host)
 }
 const lead=r.intent?.artist?(economy6?14:22):(economy6?8:10);
 next.splice(Math.min(lead,next.length),0,...special);
 r.firstCoverage=head.length+next.length;
 r.todo=head.concat(next,later)
}
function routed677(html,url,r,receipt){
 const u=new URL(url),mode=adapter677(r.plan,u.hostname);
 if(!mode||(!r.query&&mode==='vaezin-v1'&&u.pathname==='/'))return null;
 const nava=mode==='nava-v1';
 const listing=nava?u.pathname.startsWith('/search/'):u.pathname==='/'||u.pathname.startsWith('/category/');
 if(nava&&!listing&&!u.pathname.startsWith('/nava/'))return null;
 const p=r.routeStats677||={term:r.vaezTerm||'',details:0,candidates:0,blocked:0,remaining:6};
 const doc=new DOMParser().parseFromString(html,'text/html');
 const info=Knowledge5.inspect(doc,url,r.query?r:null);
 if(info.restricted||info.directory)return {found:[],pages:[],restricted:info.restricted,directory:info.directory};
 const value=nava?navaPage677(doc,url,p):vaezinPage(doc,url,p);
 if(r.query&&r.routeWords677)for(const track of value.found){
  track.routeRank677=musicRank(r.routeWords677,track)
 }
 if(!nava&&listing){
  value.pages=value.pages.filter(v=>new URL(v).pathname.startsWith('/category/')||(!r.queued.has(v)&&p.remaining-- > 0))
 }
 if(r.query){
  const o=info.sample;
  if(o&&value.found.length){
   o.candidates=(o.candidates||0)+value.found.length;o.detailHits=true;
   if(value.found.some(t=>t.artist))o.structured=true
  }
  Knowledge5.note(r,url,receipt,doc,info.page,value.found.map(({artist,title})=>({artist,title})),listing?undefined:value.found.length?2:1)
 }
 return value
}
function vaezinPlan(input){
 const q=input.trim(),home='https://vaezin.com/';
 if(/^https?:\/\//i.test(q)){
  const s=cleanURL(q);
  if(!s||!s.startsWith(home))return null;
  const path=new URL(s).pathname;
  if(!/^\/[^/]+\/?$/.test(path)||/\.|%2f/i.test(path))return null;
  return {url:home+path.slice(1),term:''}
 }
 const term=musicText(q);
 if(!term||term.length>140||q.includes('/')||!/[\u0600-\u06ff]/.test(term))return null;
 return {url:home+enc(norm(q).replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,''))+'/',term,home}
}
function vaezinPage(doc,url,p){
 const out={found:[],pages:[]};
 const root='https://vaezin.com',path=new URL(url).pathname;
 const links=Array.from(doc.querySelectorAll('a[href]'));
 const href=a=>cleanURL(a.getAttribute('href'),url);
 const speaker=a=>href(a).startsWith(root+'/category/homepost/sokhanraniha/')&&
  /^\/category\/homepost\/sokhanraniha\/[^/]+\/?$/.test(new URL(href(a)).pathname);
 const words=p.term.split(' ').filter(Boolean);
 const fits=text=>words.every(w=>musicText(text).includes(w));
 if(path==='/'||path.startsWith('/category/')){
  const list=new Set(),archives=new Set();
  for(const a of links){
   const u=href(a);
   if(!u.startsWith(root+'/'))continue;
   const dest=new URL(u);
   if(speaker(a)&&path==='/'&&musicText(a.textContent)&&
     (fits(a.textContent)||p.term.includes(musicText(a.textContent))))archives.add(u);
   if(!/^\/[^/]+\/?$/.test(dest.pathname)||/\.|%2f/i.test(dest.pathname))continue;
   const label=decode(dest.pathname)+' '+a.textContent;
   if(!/[\u0600-\u06ff]/.test(decode(dest.pathname)))continue;
   if(fits(label+' '+(p.speaker||'')))list.add(root+dest.pathname)
  }
  if(archives.size)p.speaker=links.find(a=>archives.has(href(a)))?.textContent.trim();
  out.pages=[...archives].slice(0,1).concat([...list].slice(0,6));
  if(path.startsWith('/category/')&&!list.size&&!path.includes('/page/')){
   const next=links.map(href).find(v=>v===root+path.replace(/\/?$/,'/page/2/'));
   if(next)out.pages.push(next)
  }
  return out
 }
 const title=doc.querySelector('h1')?.textContent.trim();
 const artist=links.find(a=>speaker(a)&&!a.closest('header,nav,footer,aside'))?.textContent.trim()||'';
 if(!title||!fits(title+' '+artist))return out;

 const download=links.find(a=>/دانلود این سخنرانی/.test(a.textContent));
 const raw=[download?.getAttribute('href'),...Array.from(doc.querySelectorAll('audio[src],audio source[src]'),el=>el.getAttribute('src'))];
 const files=new Set(raw.filter(Boolean).map(s=>mediaURL(s,url)).filter(s=>/^https:\/\/(?:dll\.)?vaezin\.com\//i.test(s)&&audio.test(s)));
 if(!files.size){
  const anchors=new Set(links.map(a=>mediaURL(a.getAttribute('href'),url)).filter(s=>s.startsWith('https://dll.vaezin.com/')&&audio.test(s)));
  if(anchors.size===1)files.add([...anchors][0])
 }
 if(files.size){
  p.candidates++;
  out.found.push({title,artist,source:url,links:{auto:[...files][0]}})
 }
 return out
}
function navaURL677(value){
 const q=value.trim().slice(0,200);
 if(/^https?:\/\//i.test(q)){
  const url=cleanURL(q);
  return url&&/^https:\/\/navaapp\.com\/nava\/[^/?#]+\/?(?:\?.*)?$/.test(url)?url:''
 }
 return /[\p{L}\p{N}]/u.test(q)&&!q.includes('/')?'https://navaapp.com/search/'+enc(q)+'?tab=nava':''
}
function navaPage677(doc,url,stats){
 const pages=[],found=[],output={pages,found};
 if(new URL(url).pathname.startsWith('/search/')){
  const seen=new Set();
  for(const a of doc.querySelectorAll('a[href]')){
   const link=cleanURL(a.getAttribute('href'),url);
   if(!link)continue;
   const dest=new URL(link);
   if(dest.origin!=='https://navaapp.com'||!/^\/nava\/[^/]+\/?$/.test(dest.pathname)||/^\/nava\/teenager\/?$/.test(dest.pathname))continue;
   seen.add(dest.origin+dest.pathname);
   if(seen.size===6)break
  }
  pages.push(...seen);stats.listed=pages.length;
  return output
 }

 const label=doc.title.match(/«([^»]+)».*?«([^»]+)»/);
 const title=doc.querySelector('h1')?.textContent.trim()||label?.[1];
 if(!title)return output;
 const artist=label?.[2]||'';
 const seen=new Set();
 function offer(raw){
  if(typeof raw!=='string'||!raw.trim()||seen.size>=4)return;
  const link=cleanURL(raw,url);
  if(!link||link===url||seen.has(link))return;
  const path=new URL(link).pathname;
  if(/\.m3u8$/i.test(path)){stats.hls=true;return}
  if(!audio.test(link)&&/\.[a-z0-9]{2,6}$/i.test(path))return;
  seen.add(link);stats.candidates++;
  found.push({title,artist,source:url,links:{auto:link}})
 }
 for(const el of doc.querySelectorAll('audio[src],audio source[src],meta[property="og:audio"],meta[property="og:audio:url"],meta[property="og:audio:secure_url"],[data-audio],[data-mp3]')){
  offer(el.getAttribute('src')||el.getAttribute('content')||el.dataset.audio||el.dataset.mp3)
 }
 for(const a of doc.querySelectorAll('a[href]')){
  const raw=a.getAttribute('href');
  if(audio.test(raw)||/^audio\//i.test(a.type))offer(raw)
 }
 let budget=200;
 function visit(o,d=0){
  if(!o||typeof o!=='object'||d>6||--budget<0)return;
  if(Array.isArray(o)){for(const item of o.slice(0,40))visit(item,d+1);return}
  if(o.name&&o['@type']==='MusicRecording'&&norm(o.name)!==norm(title))return;
  if(['AudioObject','MusicRecording'].includes(o['@type'])||/^audio\//i.test(o.encodingFormat||''))offer(o.contentUrl);
  offer(o.audio);offer(o.mp3);
  for(const key of ['@graph','mainEntity','audio','encoding','associatedMedia'])visit(o[key],d+1)
 }
 for(const s of Array.from(doc.querySelectorAll('script[type="application/ld+json"],script[type="application/json"]')).slice(0,12)){
  try{visit(JSON.parse(s.textContent))}catch{}
 }
 return output
}
async function crawl(r){
 while(run===r&&r.todo.length&&r.pages<r.max){
  const batch=[];
  while(batch.length<(r.query?(economy6?2:4):2)&&r.todo.length&&r.pages+batch.length<r.max){
   const u=r.todo.shift();if(!u||!allowedSearch(r,u)||r.visited.has(u)||r.depth==="quick"&&r.exact&&r.alternates.has(u))continue;
   r.visited.add(u);batch.push(u)
  }
  await Promise.all(batch.map(async url=>{
   r.pages++;
   if(audio.test(url))return candidate(r,{title:nameOf(url),links:{auto:url}});
   if(!r.query&&r.pages===1&&/\.mp4$/i.test(new URL(url).pathname)){
    r.video=true;
    return candidate(r,{title:nameOf(url).replace(/\.mp4$/i,'')||'Video',artist:'MP4',links:{auto:url}})
   }
   try{
    const html=await rpc(url,false,r);if(run!==r)return;
    const {found,pages,restricted}=routed677(html,url,r,null)||pageTracks(html,url,r.collection?.size?'':r.query);
    r.radar?.page(url,restricted);
    found.forEach(t=>candidate(r,t));

    if(!r.query||r.seeds.has(new URL(url).origin)){
     for(const u of pages)if(!r.visited.has(u)&&!r.queued.has(u)&&r.todo.length<4500){
      r.radar?.queue(u);
      r.queued.add(u);if(r.query&&!/[?&]s=/.test(u))r.todo.unshift(u);else r.todo.push(u)
     }
    }
   }catch(e){
    if(run!==r)return;
    r.errors++;
    if(e.message==='HTTP 451')r.restrictedHost=new URL(url).hostname;
    if(e.message==='HTTP 429')r.todo=r.todo.filter(u=>new URL(u).origin!==new URL(url).origin)
   }
  }));
  if(r.query&&r.pages>=r.max&&r.hits.size<4&&r.errors<r.pages&&r.todo.length)r.max=Math.min(economy6?24:60,r.max+10);
  if(r.query&&r.exact&&r.hits.size>=10&&r.intent?.kind==='song')r.max=r.pages;
  if(r.todo.length&&r.pages<r.max)await sleep(r.query?180:550);
  while(run===r&&r.probes.length>90)await sleep(200)
 }
}
async function discover(r){
 run=r;
 if(r.offline13){await localResults(r);if(run===r)finish(r);return}
 const producers=r.query?stages13(r):crawl(r);
 const local=localResults(r);
 let done=false;
 producers.catch(()=>r.errors++).finally(()=>done=true);
 await Promise.all(Array.from({length:economy6?2:4},async()=>{
  while(run===r&&(!done||r.probes.length||r.todo.length&&r.pages<r.max)){
   if(r.probes.length)await inspect(r,r.probes.shift());
   else if(done&&r.todo.length&&r.pages<r.max&&!r.tail){r.tail=true;try{await (r.query?scan13(r):crawl(r))}finally{r.tail=false}}
   else await sleep(100)
  }
 }));
 await local;
 if(r===run)finish(r)
}


// Normalize only for retrieval. Keep the original display strings and download keys.
function musicText(value){
 return norm(value).replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ی').replace(/ؤ/g,'و').replace(/ئ/g,'ی')
 .replace(/[ـٰ]/g,'').replace(/[۰-۹٠-٩]/g,d=>String(d.charCodeAt(0)&15))
 .replace(/[^\p{L}\p{N}]+/gu,' ').trim()
}
const artistForms=[
 ['همایون شجریان','homayoun shajarian','homayoon shajarian'],['محمدرضا شجریان','mohammad reza shajarian','mohammadreza shajarian'],
 ['سیاوش قمیشی','قمیشی','غمیشی','ghomayshi','ghomeishi','siavash ghomayshi','siavash ghomeishi','siavash ghomishi','siavash ghomeyshi'],
 ['فرهاد','فرهاد مهراد','farhad mehrad','farhad'],['فرزاد فرزین','farzad farzin'],['محسن لرستانی','mohsen lorestani'],
 ['مهستی','mahasti'],['ویگن','vigen'],['عارف','aref'],['حمیرا','homeyra','homayra'],['کوروش یغمایی','kourosh yaghmaei'],
 ['راغب','ragheb'],['حامیم','haamim','hamim'],['بهنام بانی','behnam bani'],['رضا صادقی','reza sadeghi'],
 ['یاس','yas'],['رضا پیشرو','pishro','reza pishro'],['حصین','ho3ein','hosein rap'],['بهرام نورایی','bahram nouraei'],
 ['بیلی آیلیش','بیلی ایلیش','billie eilish'],['تیلور سویفت','تیلور سوییفت','taylor swift'],['ادل','adele'],['ویکند','the weeknd','weeknd'],['امینم','eminem'],['کولدپلی','coldplay'],['اد شیرن','ed sheeran'],
 ['ساسی','ساسی مانکن','sasy','sasi'],['رضا بهرام','reza bahram'],['محسن ابراهیم‌زاده','mohsen ebrahimzadeh'],
 ['مجید حسینی','majid hosseini','majid hoseini'],
 ['رامین مهری','ramin mehri'],
 ['هایده','hayedeh','haydeh'],['معین','moein','moin'],
 ['محسن ابراهیم زاده','محسن ابراهیمزاده','mohsen ebrahimzadeh','mohsen ebrahim zadeh'],
 ['علیرضا قربانی','alireza ghorbani'],['گوگوش','googoosh','gogoosh'],
 ['هیچکس','سروش هیچکس','هیچ کس','سروش هیچ کس','hichkas','hich kas','soroush hichkas','hichkes'],
 ['تتلو','امیر تتلو','amir tataloo','tataloo','amir tatalou','tatalou','amir tatallo','tatallo','امیرتتلو'],
 ['یگانه','محسن یگانه','mohsen yeganeh','mohsen yegane'],
 ['بابک جهانبخش','babak jahanbakhsh','babak jahan bakhsh'],
 ['احسان خواجه امیری','ehsan khajeh amiri','ehsan khaje amiri'],
 ['ابی','ابراهیم حامدی','ebi','ebrahim hamedi'],
 ['سیاوش قمیشی','سیاوش غمیشی','siavash ghomayshi','siavash ghomeishi','siavash ghomishi','siavash ghomayshee','siavash ghomeyshi'],
 ['داریوش','داریوش اقبالی','داریوش اقبال','dariush','daryoush','dariush eghbali','daryoush eghbali','dariush eghbal','daryush'],
 ['چاوشی','محسن چاوشی','محسن چاووشی','mohsen chavoshi','mohsen chavooshi','chavoshi','چاووشی'],
 ['شادمهر','شادمهر عقیلی','shadmehr','shadmehr aghili']
];
const aliases=artistForms.flatMap(group=>group.map(name=>({name:musicText(name),group}))).sort((a,b)=>b.name.length-a.name.length);
const songNoise=new Set('البوم album دانلود اهنگ موزیک از خواننده کیفیت لینک مستقیم download song mp3 music kbps 128 320 upmusics behmusics'.split(' '));
function musicPhrase(s){
 return (' '+musicText(s)+' ').replace(/ (?:به نام|با کیفیت|با صدای|با صدای خواننده|دانلود اهنگ|پخش انلاین) /g,' ').trim()
}
function musicWords(s){
 let text=' '+musicPhrase(s)+' ';
 for(const {name,group} of aliases)if(text.includes(' '+name+' '))text=text.replaceAll(' '+name+' ',' '+group[0]+' ');
 const words=text.trim().split(' ').filter(Boolean);
 const useful=words.filter(w=>!songNoise.has(w)&&!['official','lyrics','kbps','320kbps','128kbps','audio','video','by'].includes(w));
 return [...new Set(useful.length?useful:words)]
}
const sounds={ب:'b',پ:'p',ت:'t',ط:'t',ث:'s',س:'s',ص:'s',ج:'j',چ:'č',ح:'h',ه:'h',خ:'x',د:'d',ذ:'z',ر:'r',ز:'z',ض:'z',ظ:'z',ژ:'ž',ش:'š',غ:'q',ق:'q',ف:'f',ک:'k',گ:'g',ل:'l',م:'m',ن:'n',و:'v',ی:'y',ا:'',ع:''};
function consonants(w){
 return w.replace(/sh/g,'š').replace(/ch/g,'č').replace(/kh/g,'x').replace(/gh/g,'q').replace(/zh/g,'ž').replace(/[aeiou]/g,'').replace(/./g,c=>sounds[c]??c)
}
function similarWord(a,b){
 if(a===b||alternateSpelling.get(a)===b||alternateSpelling.get(b)===a)return true;
 if(/[a-z]/.test(a)!==/[a-z]/.test(b)){
  const key=consonants(a);
  return key.length>=2&&key===consonants(b)
 }
 if(Math.min(a.length,b.length)<4||Math.abs(a.length-b.length)>2||/\d/.test(a+b))return false;
 // Two edits only for longer words sharing their first letter.
 if(a[0]===b[0]&&Math.min(a.length,b.length)>=8&&Math.max(a.length,b.length)<=40){
  let row=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){
   const next=[i];
   for(let j=1;j<=b.length;j++)next.push(Math.min(row[j]+1,next[j-1]+1,row[j-1]+Number(a[i-1]!==b[j-1])));
   row=next;
   if(Math.min(...row)>2)return false
  }
  return row[b.length]<=2
 }
 if(Math.abs(a.length-b.length)>1)return false;
 if(a.length<b.length)[a,b]=[b,a];
 let i=0;
 while(a[i]===b[i])i++;
 return a.slice(i+1)===b.slice(i+(a.length===b.length?1:0))||
  (a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2))
}
function musicRank(words,t){
 if(!words.length)return 0;
 const title=musicWords(t.title),artist=t.artist?musicWords(t.artist):[];
 const main=[...new Set([...title,...artist])];
 const covers=(pool,near)=>{
  const left=pool.slice();
  for(const w of words){
   let i=left.indexOf(w);
   if(i<0&&near)i=left.findIndex(x=>similarWord(w,x)||
     (typeof Finglish!=='undefined'&&Finglish.matches(words,w,x)));
   if(i<0)return false;
   left.splice(i,1)
  }
  return true
 };
 if(!covers(main,false)){
  // Different word boundaries, e.g. نیم‌فاصله and نیمفاصله. Keep uncertain results manual.
  const compact=words.join('');
  if(compact.length>=4&&[main.join(''),[...artist,...title].join(''),title.join('')].includes(compact))return 75;
  const mapped=main.map(w=>/[a-z]/.test(w)?respell(w):w);
  if(words.every(w=>mapped.includes(/[a-z]/.test(w)?respell(w):w)))return words.length===main.length?96:82;
  if(covers(main,true))return 60;
  if(!t.album)return 0;
  const albumWords=musicWords(t.album);
  if(covers([...artist,...albumWords],false)&&albumWords.every(w=>words.includes(w)))return 88;
  return covers([...main,...albumWords],false)?45:0
 }
 if(title.length&&title.every(w=>words.includes(w)))return main.length===words.length?100:94;
 if(artist.length&&words.every(w=>artist.includes(w)))return 80;
 return 70
}
// A small spelling lexicon supplements script-independent matching of returned metadata.
const spellings=Object.entries({عطر:'atre',قاضی:'ghazi',تیر:'tir',هوایی:'havaei',جنگل:'jangal',اسفالت:'asphalt',نوازش:'navazesh',نگاه:'negah',چشم:'cheshm',زندگی:'zendegi',رگ:'rag',خواب:'khab',دنیا:'donya',عاشقی:'asheghi',خاطره:'khatereh',صدای:'sedaye',صدا:'seda',روز:'rooz',آخر:'akhar',بارون:'baroon',دست:'dast',هوا:'hava',بوی:'booye',گندم:'gandom',نقاب:'neghab',شب:'shab',عشق:'eshgh',باران:'baran',دریا:'darya',ایران:'iran',رویا:'roya',سفر:'safar',بهار:'bahar',گل:'gol',مهتاب:'mahtab',تو:'to',من:'man',دل:'del',خدا:'khoda',عاشق:'ashegh',تنها:'tanha',مادر:'madar',پدر:'pedar',علی:'ali',رضا:'reza',محسن:'mohsen',محمد:'mohammad',امیر:'amir',امین:'amin',ابی:'ebi',گوگوش:'googoosh',هایده:'hayedeh',معین:'moein',سیاوش:'siavash',قمیشی:'ghomayshi'});
spellings.push(['گریز','goriz'],['پرنده','parandeh'],['پرنده','parande'],['مهاجر','mohajer'],['میمیرم','mimiram'],['اسفالت','asfalt'],['جزیره','jazireh'],['جزیره','jazire'],['بوی','booye'],['بوی','booyeh'],['گندم','gandom'],['نقاب','neghab'],['دریا','darya'],['ستاره','setareh'],['مسافر','mosafer'],['نوازش','navazesh'],['پاییز','payiz'],['بارون','baroon'],['عشق','eshgh'],['شب','shab']);
const alternateSpelling=new Map([...spellings,...spellings.map(([a,b])=>[b,a])]);
const respell=phrase=>phrase.split(' ').map(w=>alternateSpelling.get(w)||w).join(' ');
function searchVariants(query){
 const text=musicPhrase(query),parts=text.split(' ').filter(w=>!songNoise.has(w));
 const base=parts.join(' ')||text;
 const variants=new Set([query,base]);
 const alias=aliases.find(a=>(' '+base+' ').includes(' '+a.name+' '));
 if(alias){
  const rest=(' '+base+' ').replace(' '+alias.name+' ',' ').trim();
  const group=alias.group;
  for(const name of [group[0],group[1]])variants.add((name+' '+rest).trim());
  const other=group.find(n=>/[a-z]/.test(n));
  const swapped=respell(rest);
  variants.add((/[a-z]/.test(swapped)?other+' '+swapped:group[0]+' '+swapped).trim());
  if(!rest)variants.add(other);
  variants.add((rest+' '+group[0]).trim())
 }else{
  variants.add(respell(base));
  if(parts.length<2)return [...variants].filter(Boolean);
  variants.add(parts.slice(1).concat(parts[0]).join(' '));
  variants.add([parts[parts.length-1],...parts.slice(0,-1)].join(' '));
  if(parts.length>2)variants.add(parts[0]+" "+parts[parts.length-1]);
  const anchor=parts.slice().sort((a,b)=>b.length-a.length)[0];
  if(anchor.length>=4)variants.add(anchor)
 }
 return [...variants].filter(Boolean).slice(0,5)
}

// Treat commands only at the edges. Never remove these words from stored
// metadata, a quoted song title, a URL, or the user's search history.
function musicRequest(raw){
 let s=norm(raw).replace(/[،,؟?!«»"“”–—]/g,' ').replace(/\s+/g,' ').trim();
 const download=/(?:^| )(?:دانلود|داونلود|دانلد|download)(?= |$)/.test(s);
 for(let pass=0;pass<2;pass++){
  s=s.replace(/^(?:(?:لطفا|برام|واسم|میشه|میخوام|می خوام|دنبال|بگرد دنبال|پیدا کن|بگرد|جستجو کن|جست و جو کن|سرچ کن|پخش کن|دانلود کن|دانلود|داونلود|دانلد|please|can you|search for|search|find|play|download|the) )+/,'')
   .replace(/ (?:رو |را )?(?:برام |واسم |برای من )?(?:(?:جستجو|جست و جو|سرچ|پیدا|پخش|دانلود) (?:کن|کنی|بکن)|بگرد|میخوام|می خوام|please|for me)$/,'').trim()
 }
 return {text:s,download:download&&!/(?:^| )(?:دانلود|داونلود|دانلد|download)(?= |$)/.test(s)}
}
const musicPeople=[
 ['آوا','ava'],['علیرضا امین روان','alireza amin ravan','alireza aminravan'],
 ['معین زد','moein z','moein zed','moin z'],
 ['شروین حاجی پور','شروین حاجیپور','shervin hajipour','shervin haji pour'],
 ['امیرعباس گلاب','امیر عباس گلاب','amirabbas golab','amir abbas golab'],
 ['محمد اصفهانی','mohammad esfahani'],['سالار عقیلی','salar aghili'],
 ['ایرج بسطامی','iraj bastami'],['شهرام ناظری','shahram nazeri'],['کیهان کلهر','kayhan kalhor','keyhan kalhor'],
 ['حسین علیزاده','hossein alizadeh'],['علیرضا افتخاری','alireza eftekhari'],
 ['فریدون فروغی','fereydoon foroughi','fereydoun foroughi'],['فرامرز اصلانی','faramarz aslani'],
 ['ستار','sattar','satar'],['لیلا فروهر','leila forouhar','leyla forouhar'],['شهرام شب پره','shahram shabpareh'],

 ['مهدی احمدوند','mehdi ahmadvand'],['مهدی یراحی','mehdi yarrahi','mehdi yarahi'],
 ['مهدی جهانی','mehdi jahani'],['مهدی یغمایی','mehdi yaghmaei'],['علیرضا طلیسچی','alireza talischi','alireza talischy'],
 ['مجید رضوی','majid razavi'],['مهراد جم','mehrad jam'],['رضا ملک زاده','reza malekzadeh'],
 ['احسان دریادل','ehsan daryadel'],
 ['ابی عالی','ebi ali','ebi aali'],['طالب طالع','taleb tale'],
 ['حسین تهی','hossein tohi'],['شایع','shayea','shaye'],
 ['ماکان بند','macan band','makan band'],['پازل بند','puzzle band'],['هوروش بند','hoorosh band','hoorush band'],
 ['رضا یزدانی','reza yazdani'],['روزبه بمانی','roozbeh bemani'],
 ['مهراد هیدن','mehrad hidden'],['علی سورنا','ali sorena'],['شاهین نجفی','shahin najafi'],
 ['سیروان خسروی','sirvan khosravi'],['زانیار خسروی','xaniar khosravi','zaniar khosravi'],
 ['بهروز صفاریان','behrooz saffarian'],['حمید هیراد','hamid hiraad','hamid hirad'],
 ['بنیامین بهادری','benyamin bahadori'],['فرزاد فرخ','farzad farokh'],['سینا درخشنده','sina derakhshande'],
 ['سینا شعبانخانی','sina shabankhani'],['گرشا رضایی','garsha rezaei','garsha rezaee'],
 ['آرون افشار','aron afshar','aaron afshar'],['آرش','arash'],['شکیلا','shakila'],
 ['مایکل جکسون','michael jackson'],['لینکین پارک','linkin park'],['انریکه ایگلسیاس','enrique iglesias'],
 ['سلنا گومز','selena gomez'],['دوا لیپا','dua lipa'],['لیدی گاگا','lady gaga'],['هری استایلز','harry styles'],
 ['هالزی','halsey'],['انیا','enya'],['یانی','yanni'],['هانس زیمر','hans zimmer']
];
// Search-only aliases. Do not silently change existing track IDs or the
// confidence threshold of voice playback by changing musicWords().
const searchNames=[...aliases,...musicPeople.flatMap(group=>group.map(name=>({name:musicText(name),group})))]
 .sort((a,b)=>b.name.length-a.name.length);
const artistNames=new Map();
for(const entry of searchNames)if(!artistNames.has(entry.name))artistNames.set(entry.name,entry.group);
// Identity for retrieval only. Keep the original label, key and source URL.
const artistGenres=new Map();
for(const [style,names] of Object.entries({
 rap:['یاس','هیچکس','حصین','رضا پیشرو','شایع','بهرام نورایی','علی سورنا','مهراد هیدن','حسین تهی'],
 traditional:['محمدرضا شجریان','همایون شجریان','شهرام ناظری','ایرج بسطامی','کیهان کلهر','حسین علیزاده','علیرضا قربانی','سالار عقیلی','علیرضا افتخاری'],
 international:['بیلی آیلیش','تیلور سویفت','ادل','ویکند','امینم','کولدپلی','اد شیرن','مایکل جکسون','لینکین پارک','انریکه ایگلسیاس','سلنا گومز','دوا لیپا','لیدی گاگا','هالزی','انیا','یانی','هانس زیمر'],
 pop:['ابی','داریوش','سیاوش قمیشی','معین','گوگوش','هایده','مهستی','شادمهر','محسن یگانه','معین زد','بابک جهانبخش','بهنام بانی','رضا صادقی','محسن ابراهیم زاده','احسان خواجه امیری','مهدی احمدوند','رضا بهرام','فرزاد فرزین','محسن چاوشی','حامیم','مهراد جم','ماکان بند','پازل بند','سیروان خسروی']
}))for(const name of names)artistGenres.set(artistId(name),style);
function artistId(value){
 const key=musicText(value);
 if(key==='ابی'&&norm(value)==='آبی')return 'آبی';
 return musicText(artistNames.get(key)?.[0]||key)
}
function knownArtist(value){
 return artistNames.has(musicText(value))&&artistId(value)!=='آبی'
}
// Preserve repeated words and word order. Only explicit aliases can merge
// different scripts. Phonetic alternatives have a lower, manual-only grade.
function titleId(value){
 const key=musicText(value);
 if(norm(value)==='آبی')return 'آبی';
 return key.replace(/(^| )((?:ن)?می) (?=[آ-ی]{3,}(?: |$))/g,'$1$2').split(' ')
  .map(w=>/[a-z]/.test(w)?respell(w):w).join(' ')
}
function titleAffinity(a,b){
 if(!a||!b)return 0;
 const x=titleId(a),y=titleId(b);
 if(!x||!y)return 0;
 if(x===y)return 3;
 if(x.length>=4&&x.replaceAll(' ','')===y.replaceAll(' ',''))return 2;
 const left=x.split(' '),right=y.split(' ');
 if(left.length!==right.length||left.length>12||typeof Finglish==='undefined')return 0;
 return left.every((w,i)=>w===right[i]||Finglish.matches(left,w,right[i]))?1:0
}
function recordingVariant(title){
 return /بازخوانی|ضبط مجدد|نسخه جدید|re-?record|new version/i.test(title)?'reissue':typeof edition==='function'?edition(title):'standard'
}
function recordingId(artist,title){
 return JSON.stringify([artistId(artist),titleId(title),recordingVariant(title)])
}
const performerSeparator=/\s+(?:و|با|feat|featuring|ft|x)\s+|\s*[&,،+]\s*/i;
function featuredArtist(artist,name){
 const parts=norm(artist).split(performerSeparator);
 return parts.length>1&&parts.some(v=>artistId(v)===artistId(name))
}
// Album hints are local. Only trust an artist + album pair, and never
// reinterpret an explicitly requested song or a quoted title.
const albumHints=new Map([[artistId('هیچکس'),new Set([titleId('جنگل آسفالت')])]]);
function rememberAlbum(t){
 if(!t?.artist||!t.album||!(t.order>0)||!t.title||titleId(t.album)===titleId(t.title))return;
 const id=artistId(t.artist);
 if(!albumHints.has(id)&&albumHints.size<512)albumHints.set(id,new Set());
 const names=albumHints.get(id);
 if(names?.size<64)names.add(titleId(t.album))
}
function musicOrder(q){
 const s=' '+musicText(q)+' ';
 if(/ (?:قدیمی|نوستالژی|نوستالژیک|دهه|old|classic hits) /.test(s)&&!/ (?:ریمیکس|ریمکس|remix) (?:جدید|new) /.test(s))return 'old';
 if(/ (?:بهترین|محبوب|پرطرفدار|پربازدید|گلچین|popular|best|top) /.test(s))return 'popular';
 if(/ (?:جدیدترین|تازه ترین|تازه|جدید|اخرین|new|latest|newest) /.test(s))return 'newest';
 return ''
}
function artistOnly(s,kind){
 // Require a known complete name when discarding order words or a
 // collection prefix without an explicit request for a singer.
 const bare=s.replace(/^(?:از |by )/,'').trim();
 if(knownArtist(bare))return bare;
 const name=bare.replace(/^(?:(?:جدیدترین|تازه ترین|آخرین|اخرین|محبوب|گلچین|بهترین|جدید|قدیمی|آهنگ|اهنگ|موزیک|ترانه|های|ها|از|آثار|اثار|خواننده|گروه|songs?|by|new|latest|best|old) )+/,'')
  .replace(/ (?:جدید|قدیمی|جدیدترین|جدیداش|new|old|songs?)$/,'').trim();
 if(knownArtist(name))return name;
 if(kind==='artist')return bare.replace(/^(?:جدید|قدیمی|محبوب|جدیدترین) (?:از )?/,'').trim();
 return ''
}
// A style in a collection request describes the tracks, not the artist.
// Only split a complete known artist at an edge, with no unmatched words.
function styledArtist(s){
 const key=musicText(s);
 const known=searchNames.find(a=>key.endsWith(' '+a.name)||key.startsWith(a.name+' '));
 if(!known)return null;
 const first=key.startsWith(known.name+' '),parts=s.split(' '),n=known.name.split(' ').length;
 const artist=parts.splice(first?0:-n,n).join(' ');
 if(musicText(artist)!==known.name)return null;
 const rest=parts.join(' ').replace(/ (?:از|با صدای|از خواننده|by)$/,'');
 const styles=musicStyle(rest);
 return styles.length&&!styles.includes(7)?{artist,styles}:null
}
function spokenMusic(raw){
 if(!raw||raw.length>240||/(:\/\/|www\.|#missing)/i.test(raw))return null;
 const request=musicRequest(raw),order=musicOrder(request.text);
 let s=request.text;
 if(!s||!musicText(s))return null;
 const result=(kind,title,artist)=>({kind,title,artist,text:[title,artist].filter(Boolean).join(' '),download:request.download,order});
 if(genreIndex14(s)>=0)return result('genre',s,'');
 s=s.replace(/^(?:بهترین|محبوب ترین|جدیدترین|تازه ترین|گلچین) (?=[آا]هنگ|موزیک|ترانه)/,'');
 if(/^(یه|یک) (آهنگ|اهنگ|موزیک|ترانه) /.test(s))s=s.slice(s.indexOf(' ')+1);
 const prefix=s.match(/^(فول آلبوم|فول البوم|آلبوم|البوم|album|(?:[آا]هنگ|موزیک|موسیقی|ترانه)(?: ?های| ?ها|ای)|songs by|songs|artist|خواننده|آهنگ|اهنگ|موزیک|موسیقی|ترانه|song|track)(?: |$)/);
 let kind='any';
 if(prefix){
  kind=/^(آلبوم|البوم|album)$/.test(prefix[1])?'album':/های|ای$|ها$|songs|artist|خواننده|فول/.test(prefix[1])?'artist':'song';
  s=s.slice(prefix[0].length).trim()
 }
 if(!s||!musicText(s)||/^(از|by|رو|را|for)$/.test(s))return null;
 if((kind==='artist'||order&&kind!=='album')&&!/[«»"“”]/.test(raw)){
  const collection=styledArtist(s);
  if(collection)return {...result('artist','',collection.artist),styles:collection.styles,text:request.text}
 }
 if(kind==='song'&&/^(?:جدید|قدیمی|new|latest) /.test(s)){
  const rest=s.slice(s.indexOf(' ')+1);
  if(searchNames.some(x=>musicText(rest).startsWith(x.name+' ')))s=rest
 }
 const only=kind!=='album'&&artistOnly(s,kind);
 const reversed=s.match(/^(.+?) (?:به نام|به اسم|با نام|called|titled) (.+)$/);
 const split=s.match(/^(.+) (?:از خواننده|از گروه|از|با صدای|با اجرای|با خوانندگی|by) (.+)$/);
 let title=s,artist='';
 if(only&&knownArtist(only))return result('artist','',only);
 if(reversed){artist=artistOnly(reversed[1],'any')||reversed[1];title=reversed[2]}
 else if(split){
  if(kind!=='album'&&/^(?:جدید|قدیمی|جدیدترین|بهترین|new|latest|old)$/.test(split[1]))return result('artist','',split[2]);
  title=split[1];artist=split[2]
 }
 else if(only)return result('artist','',only);
 else if(/^(از|by) /.test(s))return result('artist','',s.replace(/^(از|by) /,''));
 else{
  // Locate the boundary in the original spelling, including Persian آ.
  const key=musicText(s);
  const known=searchNames.find(a=>key.endsWith(' '+a.name)||key.startsWith(a.name+' '));
  if(known){
   const parts=s.split(' '),n=known.name.split(' ').length;
   const by=parts.splice(key.startsWith(known.name+' ')?0:-n,n).join(' ');
   if(knownArtist(by)){artist=by;title=parts.join(' ')}
  }
 }
 artist=artist.replace(/^(خواننده|artist) /,'').replace(/ (رو|را)$/,'');
 if(artist&&title&&kind==='any'&&!reversed&&!/[«»"“”]/.test(raw)&&albumHints.get(artistId(artist))?.has(titleId(title)))kind='album';
 if(artist&&title&&kind!=='album')kind='song';
 return result(kind,title,artist)
}
function spokenVariants(i){
 const a=i.artist,t=i.title;
 const other=aliases.find(v=>v.name===musicText(a))?.group.find(n=>/[a-z]/.test(n)!==/[a-z]/.test(a))||respell(musicText(a));
 const alt=respell(musicText(t));
 const variants=[i.text];
 if(i.kind==='album')variants.push((/[a-z]/.test(i.text)?'album ':'آلبوم ')+i.text);
 if(a&&t)variants.push(a+' '+t,other+' '+alt,alt+' '+other);
 return [...new Set([...variants,...searchVariants(i.text)])].filter(Boolean).slice(0,5)
}
function intentRank(r,t){
 const i=r.intent;
 if(r.info5?.category>=0&&genreMatch13(r.term,[t.title,t.artist,t.album,t.genre].join(' ')))return 85;
 const artistOK=!i?.artist||artistId(i.artist)===artistId(t.artist);
 // musicWords removes duplicates. Only literal input can prove a change
 // of word order or a missing repetition in an otherwise equivalent title.
 const wanted=i?.title||(!i&&(r.term||r.info5?.q||r.query));
 const actual=i?.kind==='album'?t.album:t.title;
 if(i?.kind==='artist'&&t.artist){
  const guest=!artistOK&&featuredArtist(t.artist,i.artist);
  if(artistOK||guest){
   if(i.styles&&!genreMatch13(i.styles.map(id=>musicStyles[id][0]).join(' '),[t.title,t.album,t.genre].join(' ')))return 72;
   return guest?89:108
  }
  if(knownArtist(i.artist)&&knownArtist(t.artist))return 0
 }
 const grade=wanted&&artistOK?titleAffinity(wanted,actual):0;
 if(grade===3)return i?115:t.artist?94:100;
 if(grade===2)return 91;
 if(grade===1)return i?.artist?88:82;
 const score=musicRank(r.words,t);
 if(!score)return 0;
 if(i?.artist&&t.artist&&!artistOK)return Math.min(score,72);
 if(i?.kind==='album')return Math.min(score,74);
 if(wanted&&actual&&score>=80){
  const a=titleId(wanted).split(' '),b=titleId(actual).split(' ');
  if(a.slice().sort().join(' ')===b.slice().sort().join(' '))return 78;
  if(a.length!==b.length&&a.every(k=>b.includes(k))&&b.every(k=>a.includes(k)))return 73;
  if(norm(wanted)==='آبی'&&norm(actual)!=='آبی')return 70;
  if(i?.artist&&recordingVariant(wanted)!==recordingVariant(actual))return Math.min(82,score)
 }
 return score
}

// Treat a single, named Persian track as one item even if every quality links to
// the same Latin filename. Never apply the page heading to a compilation.
function singleTrackMeta(doc,url){
 const headings=doc.querySelectorAll('h1');
 if(headings.length!==1)return null;
 const heading=musicText(headings[0].textContent);
 const container=headings[0].closest('article')||doc;
 const line=Array.from(container.querySelectorAll('p')).slice(0,12)
  .map(p=>p.textContent.trim().replace(/\s+/g,' '))
  .map(s=>s.match(/^دانلود (?:آهنگ|اهنگ|موزیک) (.{1,75}?) (?:به نام|به اسم) (.{1,110})$/)).find(Boolean);

 const files=new Map();
 for(const node of doc.querySelectorAll('a[href],audio[src],source[src]')){
  const link=cleanURL(node.getAttribute('href')||node.getAttribute('src'),url);
  if(!audio.test(link))continue;
  const stem=norm(nameOf(link));
  if(!stem)return null;
  if(!files.has(link))files.set(link,{stem,labels:new Set()});
  const label=(node.textContent+' '+decode(new URL(link).pathname.split('/').pop())).match(/(?:^|\D)(128|256|320)(?:\D|$)/);
  if(label)files.get(link).labels.add(label[1])
 }
 if(!files.size||new Set([...files.values()].map(item=>item.stem)).size!==1)return null;
 // Prefer explicit names. A second layout puts Latin artist and title in two
 // strong elements under a Persian heading. Verify both against the media name.
 const filename=nameOf(files.keys().next().value).split(/\s+[-–—]\s+/);
 const conflicting=artist=>filename.length>1&&aliases.some(a=>a.name===musicText(filename[0]))&&
  aliases.some(a=>a.name===musicText(artist))&&matchKey(artist)!==matchKey(filename[0]);
 if(line&&!conflicting(line[1])&&heading.includes(musicText(line[1]))&&heading.includes(musicText(line[2])))
  return {artist:line[1],title:line[2],files};
 const stem=musicText(files.values().next().value.stem);
 const latin=Array.from(container.querySelectorAll('p')).slice(0,10)
  .map(p=>Array.from(p.querySelectorAll('strong,b'),n=>n.textContent.trim()))
  .find(a=>a.length===2&&a.every(Boolean)&&musicText(a.join(' '))===stem);
 const description=doc.querySelector('meta[name=description],meta[property="og:description"]')?.content||'';
 const titles=[headings[0].textContent,doc.querySelector('meta[property="og:title"]')?.content,doc.title,description]
  .filter(Boolean).map(s=>norm(s).replace(/^دانلود (?:آهنگ|اهنگ|موزیک|ترانه) (?:جدید )?/,'').split(/ با کیفیت | صوتی | \+ | \|| دانلود /)[0].trim());
 for(const text of titles){
  const known=aliases.find(a=>text.startsWith(a.name+' '));
  if(!known)continue;
  const artist=known.name,title=text.slice(artist.length+1);
  if(!title||title.length>100||conflicting(artist))continue;
  const sameFile=musicRank(musicWords(text),{title:stem})>=60&&musicRank(musicWords(stem),{title:text})>=60;
  const paired=latin&&known.group.includes(norm(latin[0]))&&musicText(description).includes(stem)&&musicText(description).includes(musicText(text));
  if(sameFile||paired)return {artist,title,files,latin}
 }
 if(latin&&musicText(description).includes(stem)&&musicText(description).includes(heading)){
  const words=titles[0].split(' '),n=musicText(latin[0]).split(' ').length;
  if(faScript.test(titles[0])&&words.length===stem.split(' ').length&&words.length>n)
   return {artist:words.slice(0,n).join(' '),title:words.slice(n).join(' '),files,latin}
 }
 return null
}
const zarb='https://4zarb.com',giso='https://gisomusic.com',mokhtalef='https://mokhtalefmusic.com';
const faScript=/[\u0600-\u06ff]/;
// Approximate spellings expand retrieval only. They never qualify a result by themselves.
const roman={ا:'a',آ:'a',ب:'b',پ:'p',ت:'t',ث:'s',ج:'j',چ:'ch',ح:'h',خ:'kh',د:'d',ذ:'z',ر:'r',ز:'z',ژ:'zh',س:'s',ش:'sh',ص:'s',ض:'z',ط:'t',ظ:'z',ع:'a',غ:'gh',ف:'f',ق:'gh',ک:'k',گ:'g',ل:'l',م:'m',ن:'n',و:'o',ه:'h',ی:'i'};
function scriptForm(value,fa){
 return musicText(value).split(' ').map(word=>{
  if(faScript.test(word)===fa)return word;
  if(!fa&&typeof Finglish!=='undefined'&&Finglish.loanword(word))return Finglish.loanword(word);
  if(alternateSpelling.has(word))return alternateSpelling.get(word);
  return fa?word:word.replace(/[\u0600-\u06ff]/g,c=>roman[c]||c)
 }).join(' ')
}
// A small domain translator: protect names and song titles. Translate
// only recognized music phrases, artist requests, and explicit modifiers.
function musicPlan(q,intent,info){
 const category=info?.category??genreIndex14(q);
 const request=info||intent||musicRequest(q);
 const order=info?.order??intent?.order??musicOrder(q);
 const [faOrder,enOrder]=({newest:['جدید','new'],old:['قدیمی','old'],popular:['محبوب','popular']})[order]||['',''];
 const join=(...words)=>words.filter(Boolean).join(' ');
 const terms=new Set();
 const add=(...items)=>items.forEach(x=>{if(x&&x.length<=240&&musicText(x))terms.add(x)});
 const latin=s=>typeof Finglish!=='undefined'?Finglish.expand(s):[];
 let subject,english;
 if(category>=0){
  const ids=musicStyle(q);
  if(!ids.length)ids.push(category);
  const [fa,en,...alts]=musicStyles[category],combo=ids.length>1;
  // Keep the requested chant as the primary term without changing the saved genre ID.
  const nohe=category===5&&/^(نوحه|nohe)$/.test(musicText(q));
  subject=nohe?'نوحه':ids.map(id=>musicStyles[id][0]).join(' ');
  const desc=category===7&&/(?:^| )(?:موزیک|موسیقی|music)(?: |$)/.test(musicText(q))?'music':translateStyle(ids);
  english=join(enOrder,desc);
  const primary=join(subject,faOrder);
  if(!faScript.test(q))add(musicText(q).replace(/^(?:download|play) /,''));
  add(primary,combo?desc:en,subject,english);
  if(nohe)add(fa);
  if(request.download)add('download '+english);
  if(combo)add('موسیقی '+subject,latin(subject)[0]);
  else if(category!==7){
   add(alts.find(x=>faScript.test(x)&&x.includes(' ')),alts.find(x=>/^[a-z]+ /.test(x)));
   if(category<=8||fa.split(' ').length===1)add(latin(fa)[0]);
   if(category===0)add('persian pop');
   if(category===4)add('traditional persian music')
  }else add(join('آهنگ',faOrder,'ایرانی'),join(enOrder,'persian songs'))
 }else if(intent?.kind==='artist'&&intent.artist){
  subject=intent.artist;
  const group=artistNames.get(musicText(subject))||[];
  const fa=faScript.test(subject)?subject:group.find(s=>faScript.test(s))||'';
  const foreign=group.filter(s=>/^[a-z0-9 ]+$/.test(s)).sort((a,b)=>b.split(' ').length-a.split(' ').length);
  const forms=latin(subject);
  const main=foreign.find(s=>s===forms[0])||foreign[0]||forms[0]||(!faScript.test(subject)?subject:'');
  const other=foreign.find(s=>s!==main)||(!foreign.length&&forms.find(s=>s!==main&&!/[-_]/.test(s)));
  english=main;
  if(intent.styles){
   const label=intent.styles.map(id=>musicStyles[id][0]).join(' ');
   const style=translateStyle(intent.styles).replace(/ music$/,'');
   const noun=/(?:remix|performance|soundtrack|karaoke)$/.test(style);
   if(main)english=noun?join(enOrder,main,style):join(enOrder,style,'songs by',main);
   if(fa)add(join(label,faOrder,fa));
   add(english);
   if(request.download&&main)add('download '+english);
   if(fa)add(join('آهنگ های',label,faOrder,fa))
  }
  add(subject,faScript.test(subject)?main:fa,other,fa,main);
  if(main&&request.download&&!intent.styles)add(join('download',enOrder,main,'songs'));
  if(faOrder&&fa)add(join('آهنگ های',faOrder,fa));
  if(fa)add(join('آهنگ های',fa));
  if(main)add(join(enOrder,main,'songs'),main+' music');
  if(fa)add('موزیک '+fa,'آلبوم '+fa);
  if(main?.includes(' '))add(main.replaceAll(' ','-'),main.replaceAll(' ','_'))
 }else return null;
 const variants=[...terms].slice(0,12);
 return {subject,english,variants,pages:[],finglish:[],focused:true}
}
function languagePlan(q,intent,info){
 const i=intent||spokenMusic(q);
 const focused=musicPlan(q,i,info);
 if(focused)return focused;
 const variants=new Set([q]),pages=[];
 const corrected=correctMusic(q);if(corrected!==q)variants.add(corrected);
 const group=i&&artistNames.get(musicText(i.artist));
 const finglish=typeof Finglish!=='undefined'&&genreIndex14(q)<0?Finglish.expand(i?.text||q):[];
 const write=(text,fa)=>{
  if(!fa&&finglish.length&&faScript.test(text)){
   if(text===i.text)return finglish[0];
   return Finglish.expand(text)[0]||scriptForm(text,false)
  }
  return scriptForm(text,fa)
 };
 const artist=fa=>group?.filter(n=>faScript.test(n)===fa).sort((a,b)=>b.split(' ').length-a.split(' ').length)[0]||write(i.artist,fa);
 if(i){
  const pair=fa=>[artist(fa),write(i.title,fa)].filter(Boolean).join(' ');
  const known=faScript.test(q)||group||faScript.test(pair(true));
  if(known){
   const latin=pair(false),persian=pair(true);
   if(faScript.test(q)){variants.add(latin);variants.add(persian)}
   else{variants.add(persian);variants.add(latin)}
   if(finglish.length){
    variants.add(finglish[0]);
    // Include the canonical artist-first spelling as well as title-first.
    if(i.artist&&i.title&&latin!==finglish[0]&&/^[a-z0-9 ]+$/.test(latin)&&latin.length<=240){
     const extra=[' ','-','_'].map(sep=>latin.replaceAll(' ',sep));
     finglish.splice(3,0,...extra);
     finglish.splice(8)
    }
   }
   if(i.artist&&i.title&&i.kind!=='album'){
    const title=faScript.test(i.title)?norm(i.title):scriptForm(i.title,true);
    const add=(base,name,prefix)=>{
     const slug=norm(name+' '+title).replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'');
     if(slug&&slug.length<140&&faScript.test(slug))pages.push(base+'/'+enc(prefix+slug)+'/')
    };
    add(giso,group?.[0]||artist(true),'');
    if(group&&faScript.test(i.artist)&&norm(i.artist)!==norm(group[0]))add(giso,i.artist,'');
    add(mokhtalef,artist(true),'دانلود-آهنگ-')
   }
  }
  if(intent)for(const v of spokenVariants(i))variants.add(v)
 }
 for(const v of searchVariants(q))variants.add(v);
 // Add one natural English command only after a useful title or artist
 // was identified. Keep a clean title in the primary search and ranking.
 const terms=[...variants].filter(x=>/^[a-z0-9 ]+$/.test(x)&&!/^download(?: |$)/.test(x));
 const download=(info?.download||i?.download)&&terms[0]?'download '+terms[0]:'';
 return {pages,finglish,download,variants:[...variants].filter(Boolean).slice(0,nova.depth==="deep"?10:6)}
}
function persianPages(query,intent){return languagePlan(query,intent).pages}
// Parse non-executable JSON only. Keep the same URL validation and audio probe as HTML links.
function recordingArtist(value){
 return [].concat(value||[]).slice(0,8).map(a=>a?.name||a).filter(a=>typeof a==='string').join(' و ')
}
function structuredMusic(doc,url,add){
 let remaining=1200;
 function visit(o,parent={},depth=0){
  if(!o||depth>8||--remaining<0)return;
  if(Array.isArray(o)){for(const item of o)visit(item,parent,depth+1);return}
  if(typeof o!=='object')return;
  const text=x=>typeof x==='string'?x:'';
  const release=o.dateReleased||o.releaseDate||(o['@type']==='MusicRecording'&&o.datePublished);
  const positive=(v,max)=>Number.isSafeInteger(+v)&&+v>0&&+v<=max?+v:0;
  const total=positive(o.numTracks||o.numberOfItems,500)||parent.total;
  const order=positive(o.position||o.trackNumber,500)||parent.order;
  const counters=Array.isArray(o.interactionStatistic)?o.interactionStatistic.slice(0,8):[o.interactionStatistic];
  const plays=counters.find(x=>/^(?:https?:\/\/schema\.org\/)?(?:Listen|Play)Action$/.test(x?.interactionType?.['@type']||x?.interactionType));
  const popularity=positive(plays?.userInteractionCount,1e12)||parent.popularity;
  const names={order,total,popularity,release4:stamp4(release)||parent.release4,future5:Knowledge5.future(release)||parent.future5,date:stamp4(o.datePublished)||parent.date,artist:recordingArtist(o.byArtist)||text(o.artist?.name)||text(o.artist)||text(o.meta?.artist)||parent.artist,
   title:text(o.name)||text(o.title)||parent.title,album:text(o.inAlbum?.name)||text(o.album)||text(o.meta?.album)||parent.album};
  const link=mediaURL([o.contentUrl,o.mp3,o.src,o.file,o.url,o.audio].find(x=>typeof x==='string'&&audio.test(x)),url);
  if(link&&audio.test(link)){
   const raw=nameOf(link),parts=raw.split(/\s+[-–—]\s+/);
   add({...names,artist:names.artist||(parts.length>1?parts[0]:''),title:names.title||parts.at(-1),links:{[parseInt(o.bitrate)||'auto']:link}})
  }
  for(const k of ['@graph','audio','associatedMedia','encoding','track','tracks','itemListElement','item','playlist','sources']){
   if(o[k])visit(o[k],['audio','associatedMedia','encoding','sources'].includes(k)?names:{artist:names.artist,album:names.album||(['track','tracks'].includes(k)?names.title:''),total,order:k==='item'?order:undefined},depth+1)
  }
 }
 for(const s of doc.querySelectorAll('script[type="application/ld+json"],script.wp-playlist-script,script[type="application/json"],[data-playlist]')){
  if(remaining<=0)break;
  try{visit(JSON.parse(s.dataset.playlist||s.textContent))}catch{}
 }
}
function articleNames(el,link,base,cache){
 const post=el.closest('article,.post,.entry-content')||el.ownerDocument;
 if(cache.has(post))return cache.get(post);
 cache.set(post,null);
 const head=post.querySelector('h1,h2,.entry-title')?.textContent.trim();
 if(!head||/جستجو|نتایج|نتايج|search results/i.test(head)||head.length>180)return null;
 const names=spokenMusic(head.replace(/^دانلود\s+(?:آهنگ|اهنگ|موزیک|ترانه)\s+(?:جدید\s+)?/,'').split(/ با کیفیت | با لینک | \+/)[0]);
 if(!names?.title)return null;
 const files=new Set();
 for(const a of post.querySelectorAll('a[href],source[src],audio[src]')){
  const u=mediaURL(a.getAttribute('href')||a.getAttribute('src'),base);
  if(audio.test(u))files.add(norm(nameOf(u)));
  if(files.size>1)return null
 }
 if(files.size!==1||!files.has(norm(nameOf(link))))return null;
 const result={artist:names.artist,title:names.title};
 cache.set(post,result);return result
}
function enqueuePage(r,url,label){
 const link=cleanURL(url);
 if(!link||r.queued.has(link)||r.visited.has(link)||r.todo.length>=160)return;
 const score=pageScore14(r.words,label,new URL(link).pathname);
 if(!score)return;
 r.queued.add(link);r.details5?.add(link);r.todo.unshift(link)
}
async function indexLookup(r){
 const phrase=r.intent?.title||r.term||musicPhrase(r.query);
 const hosts=[...r.seeds].filter(h=>!r.blocked13.has(h)&&!adapter677(r.plan,new URL(h).hostname)&&!r.plan.extractors[new URL(h).hostname]?.search).slice(0,economy6?1:r.depth==='deep'?5:3);
 await parallel(hosts,3,async host=>{
  if(!allowedSearch(r,host)||run!==r||r.satisfied||!phrase)return;
  try{
   const data=await rpc(host+'/wp-json/wp/v2/search?type=post&per_page=12&search='+enc(phrase),false,null,null,r.radar);
   if(run!==r)return;
   for(const hit of JSON.parse(data).slice(0,12)){
    const url=cleanURL(hit?.url);
    if(url&&new URL(url).origin===host)enqueuePage(r,url,String(hit.title||''))
   }
  }catch{} // The public WordPress index is optional.
 })
}

'use strict';
// Only bounded aggregate values for built-in providers are persisted.
// One weighted observation per site per search prevents album/quality inflation.
const qualityKey4='sourceQuality4';
function cleanQuality4(raw){
 const out={};
 for(const h of defaultSites){
  const v=raw?.[h];
  if(!Array.isArray(v)||v.length!==3||!v.every(Number.isFinite))continue;
  const [mean,count,day]=v;
  if(mean>=0&&mean<=1&&count>0&&count<=10&&Number.isInteger(day)&&day>0&&day<=Math.floor(Date.now()/86400000)+1)
   out[h]=[mean,count,day]
 }
 return out
}
// Counts only. No song titles, keywords, links or user-defined hosts here.
function cleanStats5(raw){
 const out={};
 for(const h of defaultSites){
  const v=raw?.[h];
  if(Array.isArray(v)&&v.length===6&&v.every(n=>Number.isSafeInteger(n)&&n>=0&&n<=1e12))out[h]=v
 }
 return out
}
function stats5(){
 if(typeof Store5!=='undefined'&&Store5.has('sourceStats5'))return Store5.read('sourceStats5');
 try{return cleanStats5(JSON.parse(localStorage.getItem('sourceStats5')||'{}'))}catch{return {}}
}
function cleanGenres5(raw){
 const out={};
 for(let i=0;i<6;i++){
  const group=cleanQuality4(raw?.[i]);
  if(Object.keys(group).length)out[i]=group
 }
 return out
}
function genreQuality5(){
 if(typeof Store5!=='undefined'&&Store5.has('sourceGenres5'))return Store5.read('sourceGenres5');
 try{return cleanGenres5(JSON.parse(localStorage.getItem('sourceGenres5')||'{}'))}catch{return {}}
}
function quality4(){
 if(typeof Store5!=='undefined'&&Store5.has(qualityKey4))return Store5.read(qualityKey4);
 try{return cleanQuality4(JSON.parse(localStorage.getItem(qualityKey4)||'{}'))}catch{return {}}
}
function weight4(v,day){return v?v[1]*Math.pow(.5,Math.max(0,day-v[2])/21):0}
function sourceOrder13(hosts,style=-1){
 if(nova.privateMode)return hosts.slice();
 const state=quality4(),day=Math.floor(Date.now()/86400000);
 const scoped=style<0?{}:genreQuality5()[style]||{};
 const scores=new Map(hosts.map((h,i)=>{
  const v=state[h],n=weight4(v,day);
  // Original priority is a tie-breaker and a gradually decaying prior.
  const general=v?(v[0]-.5)*n/(n+2):0;
  const local=scoped[h],weight=weight4(local,day);
  const bonus=local?(general+(local[0]-.5)*weight)/(1+weight):general;
  return [h,(defaultSites.includes(h)?bonus:-1)-i*.0015]
 }));
 return hosts.slice().sort((a,b)=>scores.get(b)-scores.get(a))
}
function observation4(r,host){
 if(!r?.observations||nova.privateMode||r!==run||!r.priority.includes(host))return null;
 if(!r.observations.has(host))r.observations.set(host,{pages:0,errors:0,elapsed:0,failed:0,rank:0});
 return r.observations.get(host)
}
function provider4(t){
 if(t.source==='Internet Archive')return 'archive.org';
 if(t.source?.startsWith('Openverse'))return 'api.openverse.org';
 return canonical8(new URL(t.source?.startsWith('https://')?t.source:t.url).hostname)
}
function observationQuality(o){
 const top=o.listSample;
 const precision=top?.size?[...top.values()].filter(Boolean).length/top.size:1;
 const n=o.recordings?.size??(o.rank>=80?1:0);
 const perPage=Math.min(1,n/Math.max(1,o.pages));
 const distinct=n/Math.max(n,1,(o.valid||0)+(o.duplicates||0));
 const playable=(o.valid||0)/Math.max(1,(o.valid||0)+(o.failed||0));
 return {precision,factor:.46+.28*precision+.12*perPage+.07*distinct+.07*playable}
}
function learn4(r){
 const observations=r.observations;r.observations=null;
 if(!observations?.size||nova.privateMode||r.offline13||Nava.network()==='offline')return;
 // Metadata services get credit only for confirmed recordings.
 const apple=observations.get('itunes.apple.com');
 if(apple&&r.meta?.size)for(const key of r.hits){
  const t=tracks.get(key);
  if(t&&r.meta.get(metaKey(t))?.service==='iTunes'){apple.rank=80;break}
 }
 const day=Math.floor(Date.now()/86400000),state=quality4();
 const style=r.genre14===undefined?-1:genreIndex14(r.query);
 const groups=style<0?{}:genreQuality5();
 const targets=[state],totals=stats5();
 if(style>=0)targets.push(groups[style]||={});
 let changed=false;
 for(const [h,s] of observations){
  if(!defaultSites.includes(h)||s.directoryOnly||s.incident||s.mediaAccessFailed&&!s.rank||!s.pages||(!s.rank&&!s.failed&&!s.errors&&(!r.hits.size||h==='itunes.apple.com')))continue;
  const values=[s.rank?1:0,s.rank?0:1,s.pages,Math.round(s.elapsed),s.valid||0,s.failed];
  totals[h]=values.map((n,i)=>Math.min(1e12,n+(totals[h]?.[i]||0)));
  const speed=1/(1+s.elapsed/s.pages/1600);
  const confidence=s.rank>=94 ? 1 : s.rank>=80 ? 0.85 : s.rank ? 0.55 : 0;
  const success=(.73*confidence+.17*speed+.10*(1-s.errors/s.pages))/(1+Math.min(3,s.failed)*.08);
  const value=s.rank ? success*observationQuality(s).factor : s.failed ? 0.12 : s.errors ? 0.19 : 0.43;
  for(const target of targets){
   const old=target[h],n=Math.min(9,weight4(old,day)*.86);
   const amount=s.rank||s.failed ? 1 : s.errors ? 0.55 : 0.25;
   const mean=((old?.[0]||0)*n+value*amount)/(n+amount);
   target[h]=[+mean.toFixed(5),+(n+amount).toFixed(4),day];
  }
  changed=true
 }
 if(changed)try{
  const data={[qualityKey4]:state,sourceStats5:totals};
  if(style>=0)data.sourceGenres5=groups;
  if(typeof Store5!=='undefined'&&Store5.has(qualityKey4))Store5.saveBatch(data);
  else for(const [key,value] of Object.entries(data))localStorage.setItem(key,JSON.stringify(value))
 }catch{}
}
function phrases13(r){
 const raw=musicText(r.term||r.query),simple=musicWords(r.intent?.artist&&r.intent.title?r.intent.artist+' '+r.intent.title:raw).join(' ');
 const names=r.intent||spokenMusic(raw);
 const corrected=correctMusic(raw);
 const other=r.variants.find(x=>faScript.test(x)!==faScript.test(raw));
 const clean=musicText(raw.replace(/\b(?:official audio|official video|official music video|lyrics|320kbps|128kbps)\b/g,' '));
 const terms=[clean!==raw?clean:'',corrected!==raw?corrected:'',simple,other,names?.title,
 names?.artist&&names.title?names.title+' '+names.artist:'',...r.variants];
 return [...new Set(terms.filter(Boolean).map(musicText))].filter(x=>x&&x!==raw).slice(0,6)
}
// Allocate the first few origins to different forms, then restore the
// canonical search on every enabled host. No request goes outside the
// existing scheduler, consent boundary, or the normal page budget.
function focusSearch(r){
 const hosts=[...r.seeds],count=Math.min(hosts.length,economy6?2:4);
 const forms=r.variants.filter(x=>x!==r.term),queue=[],broad=[],reserve=[],catalogs=[];
 const url=(host,term)=>host+'/?s='+enc(term);
 r.forms13=forms.slice(0,6);
 for(const host of r.priority){
  if(host in directories)catalogs.push('https://'+host+'/');
  else if(r.seeds.has('https://'+host))broad.push(url('https://'+host,r.term))
 }
 const variants=[...new Set([r.variants[0],...forms,r.term].filter(Boolean))];
 if(count){
  for(const [i,term] of variants.entries()){
   const u=url(hosts[i%count],term);
   queue.push(u);
   if(term!==r.term)r.alternates.add(u);
   if(i<3&&count>1&&!economy6)reserve.push(url(hosts[(i+1)%count],term))
  }
 }
 // Keep the requested style and its English terms ahead of artist feeds.
 // Catalog calls are last so a catalog never displaces a site's own search.
 const feeds=seed14(r);
 const front=queue.splice(0,r.info5.download?4:3);
 const ordered=[...front,...feeds,...queue,...broad,...reserve,...catalogs];
 r.todo=[...new Set(ordered)].filter(u=>allowedSearch(r,u));
 r.queued=new Set(r.todo)
}
function plan13(r,finglish=[]){
 const hosts=[...r.seeds],forms=phrases13(r);
 r.forms13=forms;
 const primary=r.todo.slice(),aux=[],early=[];
 // Use one ordinary search in the first batch for the other script. A
 // failed origin is skipped for the rest of the run, including its retries.
 if(hosts.length>=3&&r.info5?.category<0){
  const other=finglish[0]||(!faScript.test(r.term)&&forms.find(x=>faScript.test(x)&&!/[a-z]/i.test(x)));
  const slot=primary.findIndex((u,i)=>i>0&&i<4&&u.includes('/?s='));
  if(other&&slot>=0){
   const url=new URL(primary[slot]).origin+'/?s='+enc(other);
   if(!r.queued.has(url)){
    early.push(primary[slot]);primary[slot]=url;r.queued.add(url);r.alternates.add(url)
   }
  }
 }
 if(!r.intent&&genreIndex14(r.query)<0&&r.seeds.has(giso)&&!r.plan.extractors['gisomusic.com']?.search&&faScript.test(r.query)&&r.words.length>=2&&r.words.length<=7){
  const slug=norm(r.term||r.query).replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'');
  if(slug&&slug.length<140){
   const url=giso+'/'+enc(slug)+'/';
   early.push(url);r.queued.add(url);r.directPages?.add(url)
  }
 }
 if(r.intent?.kind==='song'&&r.intent.artist&&r.intent.title){
  for(const u of r.directPages||[]){
   const origin=new URL(u).origin;
   // Reserve known direct pages even when the learned order changes.
   if(!r.seeds.has(origin))continue;
   early.push(u);
   const fallback=primary.find(v=>v.startsWith(origin+'/?s='));
   if(fallback)early.push(fallback)
  }
  // Title-only search can recover sites whose indexes omit the artist.
  for(const host of hosts.slice(0,3)){
   const u=host+'/?s='+enc(r.intent.title);
   early.push(u);r.queued.add(u)
  }
 }
 // Try both title-first and artist-first forms before a long tail of sites.
 if(r.intent?.artist&&r.intent.title){
  for(const seed of hosts.slice(0,2)){
   const url=seed+'/?s='+enc(r.term);
   early.push(url);r.queued.add(url)
  }
 }
 // Keep separators out of phrases13: its normalizer deliberately turns them
 // into spaces for display. Distribute bounded spelling probes across the
 // first sources. All routes still go through searchUrl, allowedSearch,
 // the normal page budget, per-origin serialization and early stopping.
 if(hosts.length&&r.downloadTerm&&r.downloadTerm.length<=240){
  const u=hosts[0]+'/?s='+enc(r.downloadTerm);
  if(!r.queued.has(u)){early.push(u);r.queued.add(u);r.alternates.add(u)}
 }
 const reserve=[];
 if(hosts.length&&r.info5?.category<0){
  const count=Math.min(hosts.length,economy6?2:3);
  for(const [i,phrase] of finglish.entries()){
   const copies=i<3&&count>1&&!economy6?2:1;
   for(let j=0;j<copies;j++){
    const seed=hosts[(i+j)%count],url=seed+'/?s='+enc(phrase);
    if(r.queued.has(url))continue;
    r.queued.add(url);r.alternates.add(url);
    (j===0?early:reserve).push(url)
   }
  }
 }
 for(const [i,phrase] of forms.entries()){
  const count=i===0?hosts.length:Math.min(hosts.length,i<3?5:2);
  for(const seed of hosts.slice(0,count)){
   const url=seed+'/?s='+enc(phrase);
   if(!r.queued.has(url)){r.queued.add(url);(seed===hosts[0]?early:aux).push(url);r.alternates.add(url)}
  }
 }
 const keyForms=[];
 if(r.intent?.artist&&r.intent.title&&hosts.length){
  // Reserve exact canonical and reversed forms before the breadth pass.
  const a=artistId(r.intent.artist);
  const preferred=[r.term,a+' '+r.intent.title,r.downloadTerm].filter(Boolean);
  for(const [index,phrase] of preferred.entries()){
   const url=hosts[index%Math.min(hosts.length,3)]+'/?s='+enc(phrase);
   keyForms.push(url);r.queued.add(url)
  }
 }
 r.todo=[...new Set([...primary.slice(0,4),...keyForms,...early,...primary.slice(4),...reserve,...aux])]
}
function options13(r){
 if(!r?.query)return '';
 let html='';
 if(r.info5?.mode==='popular'&&r.hits.size&&sort==='new'){
  const counts=r.listens&&[...r.listens.values()].some(m=>m.size>=2);
  html+='<p>'+ (counts?L('محبوبیت بر اساس آمار پخش در هر منبع','Popularity based on play counts within each source'):L('آمار پخش قابل مقایسه نیست. ترتیب بر اساس ارتباط با جست‌وجو است.','Comparable play counts unavailable. Sorted by relevance.'))+'</p>'
 }
 if(r.offline13)html+='<p>'+L('جست‌وجو فقط در آهنگ‌های ذخیره‌شده','Searching saved songs only')+'</p>';
 if(r.local13?.length)html+='<h3 class="sub13">'+L('روی گوشی','On this device')+'</h3><div class="picks9">'+r.local13.slice(0,6).map(t=>row13(t)).join('')+'</div>';
 if(!run&&!r.strong&&!r.offline13){
  const seen=new Set([musicText(r.query)]),unique=[];
  for(const raw of [...r.meta.values()].map(t=>[t.artist,t.title].join(' ')).concat(r.forms13||[])){
   const value=String(raw||'').trim().replace(/\s+/g,' '),key=musicText(value);
   if(!key||seen.has(key))continue;
   seen.add(key);unique.push(value);
   if(unique.length===4)break
  }
  if(unique.length)html+='<h3 class="sub13">'+L('جست‌وجوهای پیشنهادی','Suggested searches')+'</h3><div class="suggest13">'+
   unique.map(x=>btn('discover11','<span>'+icon('search')+'</span><bdi dir="auto">'+esc(x)+'</bdi>'+icon('arrow'),'',x,x)).join('')+'</div>'
 }
 return html
}
function searchLabels(t){
 const parts=String(t.title||'').split(/\s+[-–—]\s+/);
 if(parts.length===2&&(!t.artist||artistId(parts[0])===artistId(t.artist))&&!/^\d+$/.test(parts[0]))
  return {...t,artist:t.artist||parts[0],title:parts[1]};
 return t
}
// A single in-memory index, replaced as a unit after local imports,
// removals or completed downloads. No index of user queries is kept.
let localIndex=null;
function* indexLocal(){
 if(typeof currentJobs!=='function'||typeof tidyFile!=='function'){
  const all=songList(true);return {all}
 }
 const done=currentJobs().filter(j=>j.state==='done');
 const signature=JSON.stringify(done.map(j=>[j.id,j.key,j.title]));
 const rev=Nava.localRevision?.(),raw=rev==null?(Nava.local?.()||'[]'):null;
 if(localIndex&&localIndex.signature===signature&&localIndex.rev===rev&&localIndex.raw===raw)return localIndex;
 const files=JSON.parse(raw??Nava.local?.()??'[]');
 const byKey=new Map();
 for(const j of done)byKey.set(j.key,{id:j.id,title:j.title,key:j.key});
 let n=0;
 for(const t of files){
  byKey.set(t.key,{...tidyFile(t),id:t.id||t.key});
  if(++n%96===0)yield
 }
 const all=[],artists=new Map(),titles=new Map(),loose=[];
 const put=(map,key,t)=>{if(!map.has(key))map.set(key,[]);map.get(key).push(t)};
 for(const row of byKey.values()){
  const t=searchLabels(row);
  all.push(t);
  const a=artistId(t.artist);
  if(a)put(artists,a,t);
  if(!a)loose.push(t);
  if(a&&performerSeparator.test(t.artist))
   for(const name of norm(t.artist).split(performerSeparator))put(artists,artistId(name),t);
  put(titles,titleId(t.title),t);
  if(++n%96===0)yield
 }
 const index={signature,rev,raw,all,artists,titles,loose};
 if(rev==null||rev===Nava.localRevision?.())localIndex=index;
 return index
}
function* localSteps(r){
 const index=yield* indexLocal(),i=r.intent;
 let rows=index.all;
 if(index.artists&&i?.artist&&knownArtist(i.artist)){
  const who=artistId(i.artist),same=index.artists.get(who)||[];
  // Keep untagged files. On a miss try spelling variations once per
  // distinct artist rather than scoring every track in the library.
  const possible=new Set([...same,...index.loose]);
  if(!same.length)for(const [name,group] of index.artists){
   if(similarWord(who,name)||who.split(' ').every(w=>name.split(' ').includes(w)))
    for(const t of group)possible.add(t)
  }
  rows=possible;
 }else if(index.titles&&!i&&r.info5?.category<0){
  const exact=index.titles.get(titleId(r.term||r.query))||[];
  if(exact.length>=6)rows=exact
 }
 const found=[],stats=typeof historyStats==='function'&&!nova.privateMode?historyStats():{};
 let n=0;
 for(const t of rows){
  const score=r.info5?.category>=0&&genreMatch13(r.query,[t.title,t.artist,t.album,t.genre].join(' '))?85:intentRank(r,t);
  if(score)found.push({t,score});
  if(++n%32===0)yield
 }
 return found.sort((a,b)=>b.score-a.score||(Number(stats[b.t.key])||0)-(Number(stats[a.t.key])||0)).slice(0,6).map(x=>x.t)
}
function local13(r,cooperative=false){
 const steps=localSteps(r);
 const advance=()=>{
  const start=Date.now();
  do{
   if(cooperative&&run!==r)return [];
   const step=steps.next();
   if(step.done)return step.value
  }while(!cooperative||Date.now()-start<6);
  return sleep(0).then(advance)
 };
 return advance()
}
async function localResults(r){
 if(!r.query||r.continuing)return;
 try{
  const found=await local13(r,true);
  if(run===r){r.local13=found;r.changed=true}
 }catch{} // A corrupt local record must not terminate online retrieval.
}
// Keep one origin from taking over the entire queue, while prioritizing track pages.
function next13(r,busy){
 if(!r.query)return r.todo.shift();
 for(let i=0;i<r.todo.length;i++){
  if(r.detailPass&&!r.detailPass.has(r.todo[i]))continue;
  const u=new URL(r.todo[i]);
  if(!busy.has(u.origin))return r.todo.splice(i,1)[0];
 }
 return null
}
async function scan13(r){
 const busy=new Set();
 async function worker(){
  while(run===r&&r.pages<r.max&&r.todo.length){
   const url=next13(r,busy);
   if(!url)return;
   if(!allowedSearch(r,url)||r.visited.has(url))continue;
   const origin=new URL(url).origin;
   if(r.blocked13.has(origin))continue;
   if(r.genre14!==undefined&&r.hits.size>=r.genreGoal&&enough5(r)){r.todo.unshift(url);r.max=r.pages;return}
   r.visited.add(url);busy.add(origin);r.pages++;
   const receipt={};
   try{
    const host=new URL(url).hostname;
    if(host in directories){
     if(host==='itunes.apple.com')await metadata(r);
     else await catalog(r,host);
     continue
    }
    if(audio.test(url)){candidate(r,{title:nameOf(url),links:{auto:url}});continue}
    const html=await rpc(url,false,r,receipt);if(run!==r)return;
    const feed=r.feeds14?.has(url),child=r.genreChildren?.has(url);
    const term=child?r.genreChildren.get(url):feed?r.feeds14.get(url):r.collection?.size?'':r.term||r.query;
    const {found,pages,alternate,pageScores,pageDates,restricted,directory}=routed677(html,url,r,receipt)||pageTracks(html,url,term,r.intent,r,receipt);
    r.radar?.page(url,restricted);
    if(directory){r.blocked13.add(origin);continue}
    if(restricted){r.blocked13.add(origin);r.restrictedHost=host;continue}
    if(r.genre14!==undefined){
     for(const t of found)if(!t.date)t.date=r.genreDates.get(url)||0;
     found.sort((a,b)=>newest4(b)-newest4(a));
     pages.sort((a,b)=>(pageDates?.get(b)||0)-(pageDates?.get(a)||0))
    }
    if(alternate&&!r.plan.extractors[host]?.search&&!r.queued.has(alternate)&&!r.formsTried.has(origin)){
     r.formsTried.add(origin);r.queued.add(alternate);r.todo.unshift(alternate)
    }
    if(feed||child){
     for(const t of found.slice(0,40))candidate(r,{...t,genreMatch13:true,cat:[5,10,0,4,3,1,8,0,11][r.genre14]});
    }else found.forEach(t=>candidate(r,t));
    if(child){await sleep(80);continue}
    if(r.seeds.has(origin)){
     // Promote an already queued deep link when the site confirms it. Don't
     // let related posts from one detail page consume the entire search.
     const specific=r.intent?.kind==='song'&&r.intent.artist&&r.intent.title;
     const fresh=pages.filter(x=>!r.visited.has(x)&&(!r.queued.has(x)||
      (specific&&pageScores?.get(x)>=94&&r.todo.includes(x)))).slice(0,12);
     if(specific&&fresh.length)r.todo=r.todo.filter(x=>!fresh.includes(x));
     for(const link of fresh){
      r.queued.add(link);r.details5?.add(link);
      // Carry the artist or curated archive context over one hop only.
      if(feed)r.genreChildren.set(link,term);
      if(r.genreDates&&pageDates?.has(link))r.genreDates.set(link,pageDates.get(link))
     }
     if(feed){
      const firstOrdinary=r.todo.findIndex(u=>!r.feeds14.has(u));
      r.todo.splice(firstOrdinary<0?r.todo.length:firstOrdinary,0,...fresh)
     }
     else{
      const boost=adapter677(r.plan,host)?fresh.slice(0,2):specific?fresh.filter(x=>pageScores?.get(x)>=94).slice(0,2):fresh.slice(0,2);
      if(specific&&!boost.length&&new URL(url).searchParams.has('s')){
       const lead=fresh.find(x=>pageScores?.get(x)===81||pageScores?.get(x)===70);
       if(lead)boost.push(lead)
      }
      r.todo.unshift(...boost);r.todo.push(...fresh.filter(x=>!boost.includes(x)))
     }
    }
    if(!r.continuing&&r.satisfied)r.max=r.pages
   }catch(e){
    if(run!==r)return;
    Knowledge5.refused(r,url,receipt);
    r.errors++;
    if(e.message==='HTTP 451')r.restrictedHost=new URL(url).hostname;
    if(/^(rate:|redirect:|restricted|dns|timeout|HTTP (429|401|403|451|5..))/.test(e.message)||(e.message==='network'&&!r.directPages?.has(url)))r.blocked13.add(origin)
   }finally{busy.delete(origin)}
   await sleep(130);
   while(run===r&&r.probes.length>90)await sleep(150)
  }
 }
 await Promise.all(Array.from({length:economy6?2:4},worker))
}
function enough5(r){
 const kind=r.intent?.kind,mode=r.info5?.mode;
 if(r.satisfied)return true;
 if(mode==='exact'&&kind!=='artist'&&kind!=='album')return false;
 const seen=new Set(),artists=new Set(),positions=new Set();
 let dated=0,comparable=0;
 const threshold=economy6?4:8,now=Math.floor(Date.now()/86400000);
 for(const key of r.hits){
  const t=tracks.get(key),rank=r.ranks?.get(key);
  if(!t||rank<80)continue;
  if(kind==='album'&&(rank!==115||!t.album||!t.order))continue;
  seen.add(key);
  if(t.artist)artists.add(artistId(t.artist));
  if(kind==='album'){positions.add(t.order);continue}
  if(mode==='newest'||mode==='old'){
   const when=Knowledge5.resolve(t,r.plan.public5),age=now-when.day;
   if(when.tier>=2&&age>=0&&(mode==='old'?age>=Math.max(365,r.plan.public5.ageDays):age<=r.plan.public5.ageDays))dated++
  }
 }
 if(kind==='album'){
  // A numbered listing may be a partial page. A consecutive prefix alone
  // is never a declared track count. Conflicting totals require more evidence.
  if(r.albumSizes?.size!==1)return false;
  const [total]=r.albumSizes;
  if(total<2||positions.size!==total||seen.size!==total)return false;
  for(let n=1;n<=total;n++)if(!positions.has(n))return false;
  return true
 }
 if(mode==='popular'){
  for(const rows of r.listens?.values()||[])comparable=Math.max(comparable,[...rows.keys()].filter(k=>seen.has(k)).length);
  return comparable>=threshold&&(kind==='artist'||artists.size>=3)
 }
 if(mode==='old'||mode==='newest')return dated>=threshold&&(kind==='artist'||artists.size>=3);
 // Artist catalogues are open ended. Only stop after a separate stage
 // produced no new recordings, with at least two sources represented.
 return kind==='artist'&&seen.size>=(economy6?6:10)&&r.staleStage&&r.providers?.size>=2
}
async function stages13(r){
 r.genreGoal=r.hits.size+(economy6?20:40);r.formsTried=new Set();r.blocked13=new Set();
 const deep=r.depth==='deep',budget=r.continuing?r.max:
  economy6?(deep?24:19):deep?60:Math.max(28,Math.min(46,r.firstCoverage||r.priority.length+5));
 const stages=r.continuing?[budget]:[economy6?5:8,economy6?12:20,budget];
 for(const max of stages){
  const before=r.hits.size;
  r.max=max;
  await scan13(r);
  if(run!==r||r.satisfied)return;
  r.staleStage=before>0&&r.hits.size===before&&!r.probes.length;
  if(!r.continuing&&enough5(r)){r.max=r.pages;return}
  if(!r.todo.length)break
 }
 if(r.continuing||!r.seeds.size||Nava.network()==='offline')return;
 // Finish a bounded set of already identified detail pages before paying
 // for additional index requests. A leading feed may have only one origin.
 const details=r.todo.filter(u=>r.details5.has(u)&&!r.visited.has(u));
 if(details.length){
  r.detailPass=new Set(details);
  r.max=r.pages+Math.min(details.length,economy6?4:12);
  try{await scan13(r)}finally{r.detailPass=null;r.max=r.pages}
  if(run!==r||enough5(r))return
 }
 // Use optional indices for a missed track or an incomplete collection.
 // Keep untried variants in the queue, without probing them all on a miss.
 if(!deep&&(r.genre14!==undefined||r.intent?.kind==='artist'&&r.strong))return;
 const leads=r.todo.length;
 await indexLookup(r);
 if(run!==r||r.satisfied||enough5(r))return;
 if(deep||r.todo.length>leads||r.todo.slice(0,8).some(u=>r.details5.has(u))){
  r.max=r.pages+(economy6?3:8);
  await scan13(r)
 }
}
// Canonical Persian label, English discovery term, and extra forms. The
// first nine IDs are stable because the app already stores per-style scores.
const musicStyles=[
 ['پاپ','pop','persian pop','موسیقی پاپ'],
 ['ریمیکس','remix','رمیکس','ریمکس','میکس','remixes'],
 ['بی کلام','instrumental','بیکلام','موسیقی بی کلام','instrumental music','بدون کلام','bi kalam','bikalam'],
 ['محلی','folk','فولکلور','folk music','موسیقی محلی'],
 ['سنتی','traditional','موسیقی سنتی','persian traditional music','traditional persian music','traditional music','sonnati','sonati'],
 ['مداحی','maddahi','نوحه','مداحی محرم','نوحه محرم','nohe','madahi'],
 ['رپ','rap','هیپ هاپ','هیپهاپ','hip hop','hiphop','persian rap'],
 ['آهنگ','songs','new songs','old songs','آهنگ ایرانی'],
 ['کلاسیک','classical','classical music','موسیقی کلاسیک'],
 ['راک','rock'],['جاز','jazz'],['بلوز','blues'],['متال','metal'],['الکترونیک','electronic'],
 ['تکنو','techno'],['ترنس','trance'],['هاوس','house'],['لو فای','lofi','لوفای','lo fi'],
 ['پادکست','podcast'],['موسیقی متن','soundtrack','متن فیلم','موسیقی متن فیلم','film score','ost'],
 ['پیانو','piano'],['گیتار','guitar'],['ویولن','violin','ویولون'],['سنتور','santur','santoor'],
 ['آرامش بخش','relaxing','آرامبخش','آرام بخش','برای آرامش','ریلکسیشن','relaxation'],['شاد','happy','شاد ایرانی'],
 ['غمگین','sad','غم انگیز'],['عاشقانه','romantic','love songs'],['ورزشی','workout','برای ورزش','مخصوص ورزش','باشگاهی','برای باشگاه'],
 ['مخصوص خواب','sleep music','برای خواب'],['مخصوص مطالعه','study music','برای مطالعه','مخصوص تمرکز','برای تمرکز'],
 ['مخصوص ماشین','driving music','برای ماشین','ماشینی','برای رانندگی'],['رقص','dance','برای رقص','رقصیدنی'],
 ['مازندرانی','mazandarani','مازنی'],['کردی','kurdish'],['ترکی','turkish'],['عربی','arabic'],
 ['لری','lori'],['گیلکی','gilaki'],['بلوچی','balochi'],['بندری','bandari'],['افغانی','afghan'],
 ['بی کلام پیانو','instrumental piano','پیانو بی کلام','piano instrumental'],
 ['بی کلام گیتار','instrumental guitar','گیتار بی کلام','guitar instrumental'],
 ['بی کلام آرامش بخش','relaxing instrumental','آرامش بخش بی کلام','بی کلام آرامبخش'],
 ['خارجی','international','foreign'],['انگلیسی','english'],['هندی','hindi'],
 ['عروسی','wedding','برای عروسی','مخصوص عروسی'],['تولد','birthday','برای تولد','جشن تولد'],
 ['کودک','kids','کودکانه','برای کودکان'],['بدنسازی','gym','بدن سازی','برای بدنسازی'],
 ['با کلام','vocal','باکلام'],['حماسی','epic'],['سینمایی','cinematic'],['بازی','game soundtrack','متن بازی'],
 ['ساز و آواز','persian vocal'],['آکوستیک','acoustic'],['کارائوکه','karaoke'],['اجرای زنده','live performance','کنسرت','live concert']
];
const styleByName=new Map();
for(const [id,names] of musicStyles.entries()){
 for(const name of names)styleByName.set(musicText(name),id)
}
// Parse a complete sequence of descriptors. An unmatched token may be a
// name or a title, so partial matches never turn into a genre-only query.
function musicStyle(q){
 const raw=musicText(q);
 const direct=styleByName.get(raw);
 if(direct!==undefined)return [direct];
 const text=raw.replace(/^(?:(?:لطفا|دانلود کن|دانلود|داونلود|دانلد|پخش کن|پخش|download|play|please) )+/,'')
  .replace(/ (?:رو |را )?(?:پخش|دانلود|جستجو|پیدا) کن$/,'');
 if(styleByName.has(text))return [styleByName.get(text)];
 const generic=/^(?:(?:اهنگ|موزیک|موسیقی|ترانه)(?:های|ها|ای)?|songs?|music)$/;
 const tokens=text.split(' ');
 const parts=tokens.filter(w=>!generic.test(w)&&!/^(?:ها|های|سبک|جدید|جدیدترین|قدیمی|محبوب|پرطرفدار|پربازدید|تازه|ایرانی|فارسی|بهترین|گلچین|new|latest|old|popular|best|iranian)$/.test(w));
 if(!parts.length&&tokens.some(w=>generic.test(w)))return [7];
 if(!parts.length||parts.length>10)return [];
 const ids=[];
 for(let at=0;at<parts.length;){
  let found=false;
  for(let n=Math.min(4,parts.length-at);n>0;n--){
   const id=styleByName.get(parts.slice(at,at+n).join(' '));
   if(id===undefined||id===7)continue;
   if(!ids.includes(id))ids.push(id);
   at+=n;found=true;break
  }
  if(!found||ids.length>4)return []
 }
 return ids
}
function genreIndex14(q){
 return musicStyle(q)[0]??-1
}
const styleAdjectives=new Set(['sad','happy','romantic','relaxing','instrumental','acoustic','traditional','classical']);
const styleLanguages=new Set(['mazandarani','kurdish','turkish','arabic','lori','gilaki','balochi','bandari','afghan','english','hindi','international']);
function translateStyle(ids){
 const words=ids.map(id=>musicStyles[id][1]);
 const priority=x=>styleLanguages.has(x)?1:styleAdjectives.has(x)?0:x==='remix'?3:2;
 const english=words.sort((a,b)=>priority(a)-priority(b)).join(' ');
 if(english==='traditional')return 'persian traditional music';
 if(/(?:music|songs|remix|maddahi|performance|soundtrack|podcast|karaoke)$/.test(english))return english;
 return english+' music'
}
const stylePatterns=[
 /پاپ|\bpop\b/,/ریمیکس|ریمکس|رمیکس|\bremix(?:es)?\b/,/(?:^| )(?:بی ?کلام|بدون کلام|instrumental|bi ?kalam|karaoke)(?: |$)/,
 /محلی|مازندران|گیلکی|کردی|لری|بلوچی|خراسانی|بختیاری|\bfolk\b/,/سنتی|\b(?:sonn?ati|traditional)\b/,
 /مداح|نوحه|مولودی|روضه|محرم|maddah|nohe/,/رپ|هیپ ?هاپ|\b(?:rap|hip ?hop)\b/,
 /اهنگ|موزیک|موسیقی|song|music|ایرانی/,/کلاسیک|\bclassical\b/
];
function genreMatch13(q,text){
 const ids=musicStyle(q);
 if(!ids.length)return false;
 const key=musicText(text),hay=' '+key+' ';
 return ids.every(id=>stylePatterns[id]?.test(key)||
  musicStyles[id].some(name=>hay.includes(' '+musicText(name)+' ')))
}

// Use actual category archives where available. For broad styles, search representative
// artists and require a matching credit instead of treating arbitrary hits as genre matches.
const feeds14=[
 [['musico.ir','/search/محسن+یگانه','محسن یگانه'],['rozmusic.com','/?s=بهنام+بانی','بهنام بانی'],['musictag.ir','/search/رضا+بهرام','رضا بهرام'],['mytehranmusic.com','/?s=محسن+یگانه','محسن یگانه']],
 [['musicdel.ir','/بی-کلام/'],['musico.ir','/search/بی+کلام','بی کلام']],
 [['musicdel.ir','/مازندرانی/'],['musico.ir','/search/ابی+عالی','ابی عالی'],['musictag.ir','/search/محلی','محلی']],
 [['musico.ir','/search/محمدرضا+شجریان','محمدرضا شجریان'],['rozmusic.com','/?s=همایون+شجریان','همایون شجریان'],['musico.ir','/search/علیرضا+قربانی','علیرضا قربانی']],
 [['musico.ir','/remix/'],['musictag.ir','/remix/'],['musics-fa.com','/remix/']],
 [['musico.ir','/maddahi/'],['musics-fa.com','/madahi/'],['rozmusic.com','/madahi']]
];
function seed14(r){
 const category=r.info5?.category??genreIndex14(r.query);
 if(category<0)return [];
 const i=[0,4,1,2,3,5,6,7,8][category]??category;
 r.genre14=i;r.genreChildren=new Map();r.genreDates=new Map();
 const feeds=new Map();
 const presets=musicStyle(r.term).length>1?[]:feeds14[i]||[];
 for(const [host,path,term] of presets){
  if(!r.seeds.has('https://'+host)||r.plan.extractors[host]?.search)continue;
  const url=new URL('https://'+host+path).href;
  feeds.set(url,term||'');r.queued.add(url)
 }
 // Stay inside the source order computed for this query.
 const priority=u=>r.priority.indexOf(new URL(u).hostname);
 const first=[...feeds.keys()].sort((a,b)=>priority(a)-priority(b));
 r.feeds14=feeds;
 return first
}
