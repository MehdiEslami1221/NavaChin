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
 const labels=[/مداح|نوحه|مولودی|روضه|maddah|nohe/i,/مازند|مازرون|mazan/i,/ریمیکس|remix/i,/سنتی|traditional/i,/پاپ|\bpop\b/i,/کردی|kurd/i,/ترکی|turk/i,/رپ|\brap\b|hip hop/i,/راک|\brock\b/i,/بی کلام|instrumental/i,/کلاسیک|classical/i];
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

function pageTracks(html,url,query=''){
 const words=query?musicWords(query):[];
 const doc=new DOMParser().parseFromString(html,'text/html');
 const pages=[],next=[],found=[],used=new Set();
 const meta=singleTrackMeta(doc,url);
 const block=doc.querySelector('[itemprop="lyrics"],.song-lyrics,.lyrics,#lyrics');
 let lyrics='';
 if(block&&doc.querySelectorAll('h1').length===1){
  const copy=block.cloneNode(true);
  copy.querySelectorAll('script,style,button,iframe,form,noscript').forEach(x=>x.remove());
  copy.querySelectorAll('br,p,div,li').forEach(x=>x.after('\n'));
  const text=copy.textContent.trim();
  if(text.length<=12000)lyrics=text
 }
 const lyricHit=!!(query&&words.length>=3&&lyrics&&musicText(lyrics).includes(musicText(query)));
 const origin=new URL(url).origin;
 const date=Date.parse(doc.querySelector('[property="article:published_time"]')?.content||doc.querySelector('time[datetime]')?.getAttribute('datetime'))||0;
 const hint=Array.from(doc.querySelectorAll('a[rel="category tag"],.post-categories,.breadcrumb')).map(e=>e.textContent).join(' ').slice(0,200);
 const addRow=(row)=>{
  const links={};
  for(const [q,raw] of Object.entries(row.links)){
   if(!raw)continue;
   const u=mediaURL(raw,url);
   if(u&&!used.has(u)){links[q]=u}
  }
  if(!Object.keys(links).length)return;
  const text=[row.title,row.artist,row.album,...Object.values(links).map(nameOf)].join(' ');
  if(query&&!musicRank(words,row)&&!lyricHit&&!genreMatch13(query,text+' '+hint))return;
  if(query&&genreMatch13(query,text+' '+hint))row.genreMatch13=true;
  if(lyrics){row.lyrics=lyrics;row.lyricHit=lyricHit}
  Object.values(links).forEach(u=>used.add(u));found.push({...row,links,cat:genre(text+' '+hint+' '+(row.extra||'')),date:row.date||0,source:origin})
 };
 const albumTracks=numberedAlbum(doc,url);
 if(albumTracks.length){
  albumTracks.forEach(addRow);
  return {found,pages:[]}
 }
 const bm=r=>{
  if(!r?.t)return;
  addRow({title:r.t,artist:r.a||'',date:cleanURL(r.url,url)===url?date:0,links:{128:r.src128,320:r.src320}})
 };
 for(const el of doc.querySelectorAll('[data-bm-playtrack]'))try{bm(JSON.parse(el.dataset.bmPlaytrack))}catch{}
 try{JSON.parse(doc.querySelector('#bm-player-data').textContent).queue.forEach(bm)}catch{}
 structuredMusic(doc,url,addRow);
 for(const el of doc.querySelectorAll('[data-track-url],[data-music],[data-song],[data-mpp-first-track]')){
  let file=el.dataset.trackUrl||el.dataset.music||el.dataset.song;
  if(el.dataset.mppFirstTrack)try{file=JSON.parse(el.dataset.mppFirstTrack).audio_url}catch{continue}
  const link=mediaURL(file,url);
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
  addRow({...row,links:{[quality]:link}})
 }
 const articleCache=new WeakMap();
 for(const el of doc.querySelectorAll('a[href],audio[src],source[src],[data-src],[data-audio],[data-url],[data-mp3],[data-file],[data-download],meta[property="og:audio"],meta[property="og:audio:url"],link[rel=next]')){
  const values=[el.dataset.mp3,el.dataset.audio,el.dataset.file,el.dataset.download,el.dataset.src,el.dataset.url,el.getAttribute('content'),el.getAttribute('href'),el.getAttribute('src')].filter(Boolean);
  const link=mediaURL(values.find(x=>audio.test(x))||values[0],url);
  if(!link||used.has(link))continue;
  const label=(el.textContent+' '+(el.getAttribute('aria-label')||'')+' '+(el.title||'')+' '+(el.querySelector('img')?.alt||'')).trim().slice(0,160);
  if(audio.test(link)){
   if(meta?.files.has(link)){
    const labels=meta.files.get(link).labels;
    const quality=labels.size===1?[...labels][0]:'auto';
    const alternate=meta.latin&&{artist:meta.latin[0],title:meta.latin[1]};
    const names=query&&alternate&&!musicRank(words,meta)&&musicRank(words,alternate)?alternate:meta;
    addRow({title:names.title,artist:names.artist,extra:label,date,links:{[quality]:link}});
    continue
   }
   const raw=nameOf(link),parts=raw.split(/\s+-\s+/);
   let artist=parts.length>1?parts.shift():'';
   const q=(decode(link)+' '+label).match(/(?:^|\D)(128|256|320)(?:\D|$)/)?.[1]||'auto';
   let title=parts.join(' - ')||raw||label;
   const identified=articleNames(el,link,url,articleCache);
   if(identified&&query&&musicRank(words,identified)>musicRank(words,{artist,title})){
    title=identified.title;artist=identified.artist
   }
   if(query&&!artist&&title===raw&&/^(?:enc|track|audio|song|file)?[\s\d-]+$/i.test(raw)){
    const article=el.closest('article')||doc;
    const heading=article.querySelector('h1,h2,h3')?.textContent.trim().slice(0,150);
    if(musicRank(words,{title:label}))title=label;
    else if(heading&&article.querySelectorAll('a[href*=".mp3"],audio[src],source[src]').length===1)title=heading
   }
   addRow({title,artist,extra:label,date,links:{[q]:link}});
   continue
  }
  const u=new URL(link);
  if(u.origin!==origin||url===link||/\.(png|jpe?g|pdf|zip|webp|mp4|svg|gif|js|css)$|\/(wp-admin|login|logout|feed)\b/i.test(u.pathname))continue;
  if(el.rel==='next'||/بعدی|^next|\/page\/\d+|[?&](paged?|pageno)=\d+/i.test(label+u.pathname+u.search)){
   if(!query||u.search.includes('s='))next.push(link)
  }else if((!query||musicRank(words,{title:label+' '+decode(u.pathname)})||genreMatch13(query,label+' '+decode(u.pathname)))&&(el.closest('article,h2,h3')||el.rel==='bookmark'||/دانلود|آهنگ|مداح|موزیک|music|song|album|track|آلبوم|\/post\//i.test(label+u.pathname))){
   pages.push(link)
  }
 }
 if(lyrics&&new Set(found.map(t=>t.title)).size!==1)for(const t of found){delete t.lyrics;delete t.lyricHit}
 return {found,pages:[...new Set([...pages,...next])]}
}
const pending=new Map();let seq=0,run=null;
function rpc(url,probe=false){
 const use=!nova.privateMode&&run?.query&&url.length<1500;
 const k=(probe?'p':'m')+url,c=use&&cache6.get(k);
 if(c&&c.until>Date.now())return Promise.resolve(c.value);
 return new Promise((ok,no)=>{const id=++seq;
 const timer=setTimeout(()=>{if(pending.delete(id))no(Error('timeout'))},run?.query?20500:45000);
 pending.set(id,{ok:value=>{
  clearTimeout(timer);
  if(use&&!nova.privateMode&&value&&value.length<=48000){
   if(cache6.size>=24)cache6.delete(cache6.keys().next().value);
   cache6.set(k,{value,until:Date.now()+(probe?30000:90000)})
  }
  ok(value)
 },no:e=>{clearTimeout(timer);no(e)}});Nava.request(id,url,probe?'probe':'')})
}
function answer(id,v,e){
 const t=pending.get(id);pending.delete(id);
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
 const key=norm([artist,title].join(' '));
 if(!key)return;
 const lyricHit=!!(r.query&&t.lyrics&&r.words.length>=3&&musicText(t.lyrics).includes(musicText(r.query)));
 const rank=r.query?intentRank(r,{title,artist,album})||(t.genreMatch13?85:0)||(lyricHit?76:r.collection?.size&&(r.collection.has(matchKey(title))||r.collection.has(matchKey(artist+' '+title)))?90:0):0;
 if(r.query&&!rank)return;
 for(const [q,raw] of Object.entries(t.links)){
  const url=cleanURL(raw);
  if(!url||r.exclude?.has(url)||r.urls.has(url))continue;
  if(r.genre14!==undefined&&(r.urls.size>=48||r.probes.some(p=>p.key===key)||r.hits.has(key)))continue;
  if(r.query&&r.plan&&!sourceOn(r.plan,new URL(url).hostname))continue;
  r.urls.add(url);
  r.probes.push({key,rank,lyrics:t.lyrics,lyricHit,title,artist,album,order:t.order,fallback:cleanURL(t.fallbacks?.[q]||''),source:t.source||new URL(url).origin,date:t.date||0,cat:t.cat||genre([artist,title,album].join(' ')),q,url})
 }
}
async function inspect(r,t){
 if(r!==run||r.hiddenKeys?.has(t.key))return;
 try{
  let checked;
  try{checked=await rpc(t.url,true)}
  catch(e){
   if(!t.fallback||run!==r||r.hiddenKeys?.has(t.key))throw e;
   t.url=t.fallback;checked=await rpc(t.url,true)
  }
  const [ext,size,lyricTag]=checked.split('|');
  if(run!==r||!ext||r.hiddenKeys?.has(t.key))return;
  libraryDirty=true;
  let row=tracks.get(t.key);
  if(!row){
   row={key:t.key,title:t.title,artist:t.artist,album:t.album,source:t.source,date:t.date,cat:t.cat,links:{},sizes:{}};
   tracks.set(t.key,row);r.fresh++
  }
  if(lyricTag==='lyrics')markLyrics9(t.key);
  if(t.lyrics)row.lyrics=t.lyrics;
  if(r.query)enrich(r,row);
  if(t.order!=null){row.order=t.order;row.album=t.album}
  if(t.date&&!row.date)row.date=t.date;
  if(!row.cat)row.cat=t.cat;
  if(r.query){const host=new URL(t.url).origin;(r.goodHosts||(r.goodHosts=new Set())).add(host)}
  if(row.links[t.q]&&row.links[t.q]!==t.url){
   row.mirrors=row.mirrors||{};
   row.mirrors[t.q]=[...new Set([row.links[t.q],...(row.mirrors[t.q]||[])])].filter(u=>u!==t.url).slice(0,2)
  }
  row.links[t.q]=t.url;row.sizes[t.q]=Number(size);row.ext=ext;
  if(r.query){record13(t.source?.startsWith("https://")?t.source:t.url,true);r.ranks.set(t.key,Math.max(t.rank,r.ranks.get(t.key)||0));if(t.rank>=80)r.strong=true;if(t.rank>=100)r.exact=true}
  r.hits.add(t.key);r.changed=true;
  if(r.autoSong)widgetHit(r,row)
 }catch(e){r.dead++;if(e.message==='network'||e.message==='HTTP 403'||e.message==='HTTP 451')r.errors++}
}
async function catalog(r){
 const q=r.query;
 const providers=[
  async()=>{
   const data=JSON.parse(await rpc('https://api.openverse.org/v1/audio/?q='+enc(q)+'&page_size=40'));
   for(const a of data.results)if(!a.mature&&a.url)candidate(r,{title:a.title,artist:a.creator,album:a.album?.name,source:'Openverse · '+a.license,links:{auto:a.url}})
  },
  async()=>{
   const term=q.replace(/["\\]/g,' ');
   const expr='mediatype:audio AND '+musicText(term).split(' ').slice(0,10).map(w=>'(creator:"'+w+'" OR title:"'+w+'")').join(' AND ')+' AND licenseurl:*';
   const data=JSON.parse(await rpc('https://archive.org/advancedsearch.php?q='+enc(expr)+'&fl%5B%5D=identifier&sort%5B%5D=date%20desc&rows=18&output=json'));
   await parallel(data.response.docs,2,async doc=>{
    if(run!==r)return;
    try{
     const code=enc(doc.identifier);
     const {metadata:m,files}=JSON.parse(await rpc('https://archive.org/metadata/'+code));
     if(!/^https?:\/\/(www\.)?creativecommons\.org\/(licenses\/by|publicdomain\/)/i.test(String(m.licenseurl))||String(m['access-restricted-item'])==='true')return;
     for(const f of files)if(!f.private&&audio.test(f.name)&&!f.name.includes('../')){
      const url='https://archive.org/download/'+code+'/'+f.name.split('/').map(enc).join('/');
      candidate(r,{title:f.title||nameOf(url),artist:m.creator,album:m.title,date:Date.parse(m.date),cat:genre(m.subject),source:'Internet Archive',links:{auto:url}})
     }
    }catch{r.errors++}
   })
  },
  async()=>{
   for(const phrase of r.variants.slice(0,4)){
    if(run!==r||(r.depth==="quick"&&r.exact&&phrase!==r.variants[1]))return;
    try{
     const html=await rpc('https://www.bing.com/search?format=rss&q='+enc(phrase+' mp3'));
     if(run!==r)return;
     const xml=new DOMParser().parseFromString(html,'application/xml');
     if(!xml.querySelector('rss'))throw Error();
     for(const item of Array.from(xml.querySelectorAll('item link')).slice(0,8)){
      const url=cleanURL(item.textContent);
      if(url&&allowedSearch(r,url)&&!linkedService(new URL(url))&&!r.queued.has(url)&&musicRank(r.words,{title:item.parentElement.textContent+' '+decode(url)})){
       r.queued.add(url);r.todo.unshift(url)
      }
     }
    }catch(e){r.errors++;if(e.message==='HTTP 429'||e.message==='network')break}
    if(r.variants.length>1&&run===r)await sleep(350)
   }
  }
 ];
 providers.push(async()=>{
  const html=await rpc('https://www.google.com/search?num=10&q='+enc(r.query+' mp3'));
  if(run!==r)return;
  const doc=new DOMParser().parseFromString(html,'text/html');
  let count=0;
  for(const a of doc.querySelectorAll('a[href]')){
   try{
    let u=new URL(a.getAttribute('href'),'https://www.google.com');
    if(u.hostname==='www.google.com'&&u.pathname==='/url')u=new URL(u.searchParams.get('q')||u.searchParams.get('url'));
    const url=cleanURL(u.href);
    if(!url||/(^|\.)google\./.test(u.hostname)||linkedService(u)||!allowedSearch(r,url)||r.queued.has(url))continue;
    if(!musicRank(r.words,{title:a.textContent+' '+decode(url)}))continue;
    r.queued.add(url);r.todo.unshift(url);if(++count===8)break
   }catch{}
  }
  if(!count&&/recaptcha|unusual traffic|consent.google/i.test(html))r.errors++
 });
 const names=['api.openverse.org','archive.org','www.bing.com','www.google.com'];
 await Promise.all(providers.map((f,i)=>sourceOn(r.plan,names[i])?f().catch(()=>r.errors++):null))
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
    const html=await rpc(url);if(run!==r)return;
    const {found,pages}=pageTracks(html,url,r.collection?.size?'':r.query);
    found.forEach(t=>candidate(r,t));

    if(!r.query||r.seeds.has(new URL(url).origin)){
     for(const u of pages)if(!r.visited.has(u)&&!r.queued.has(u)&&r.todo.length<4500){r.queued.add(u);if(r.query&&!/[?&]s=/.test(u))r.todo.unshift(u);else r.todo.push(u)}
    }
   }catch(e){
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
 if(r.offline13){await sleep(0);if(run===r)finish(r);return}
 const producers=Promise.all([r.query&&r.genre14===undefined&&!r.continuing?metadata(r).catch(()=>{}):null,r.query&&r.genre14===undefined&&!r.continuing?catalog(r):null,(async()=>{
  if(r.query)await stages13(r);else await crawl(r)
 })()]);
 let done=false;
 producers.catch(()=>r.errors++).finally(()=>done=true);
 await Promise.all(Array.from({length:economy6?2:4},async()=>{
  while(run===r&&(!done||r.probes.length||r.todo.length&&r.pages<r.max)){
   if(r.probes.length)await inspect(r,r.probes.shift());
   else if(done&&r.todo.length&&r.pages<r.max&&!r.tail){r.tail=true;try{await (r.query?scan13(r):crawl(r))}finally{r.tail=false}}
   else await sleep(100)
  }
 }));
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
 if(Math.min(a.length,b.length)<4||Math.abs(a.length-b.length)>1||/\d/.test(a+b))return false;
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
   if(i<0&&near)i=left.findIndex(x=>similarWord(w,x));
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
spellings.push(['جزیره','jazireh'],['جزیره','jazire'],['بوی','booye'],['بوی','booyeh'],['گندم','gandom'],['نقاب','neghab'],['دریا','darya'],['ستاره','setareh'],['مسافر','mosafer'],['نوازش','navazesh'],['پاییز','payiz'],['بارون','baroon'],['عشق','eshgh'],['شب','shab']);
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

// Keep title and artist boundaries for ranking. Only send the music terms to providers.
function spokenMusic(raw){
 if(!raw||raw.length>240||/(:\/\/|www\.|#missing)/i.test(raw))return null;
 let s=norm(raw).replace(/[،,؟?!«»"“”–—]/g,' ').replace(/\s+/g,' ').trim();
 const strip=()=>{
  s=s.replace(/^(?:(?:لطفا|لطفاً|برام|واسم|میشه|میخوام|می خوام|یه|یک|دنبال|بگرد دنبال|پیدا کن|بگرد|جستجو کن|جست و جو کن|سرچ کن|پخش کن|please|can you|search for|search|find|play|the) )+/,'')
   .replace(/ (?:رو |را )?(?:برام |واسم |برای من )?(?:(?:جستجو|جست و جو|سرچ|پیدا|پخش) (?:کن|کنی|بکن)|بگرد|میخوام|می خوام|please|for me)$/,'').trim()
 };
 strip();strip();
 const prefix=s.match(/^(آلبوم|البوم|album|آهنگ های جدید|آهنگ های|اهنگ های|آهنگای|اهنگای|آهنگها|اهنگها|songs by|songs|artist|خواننده|آهنگ|اهنگ|موزیک|ترانه|song|track)(?: |$)/);
 let kind='any';
 if(prefix){
  kind=/^(آلبوم|البوم|album)$/.test(prefix[1])?'album':/های|ای$|ها$|songs|artist|خواننده/.test(prefix[1])?'artist':'song';
  s=s.slice(prefix[0].length).trim()
 }
 if(!s||!musicText(s)||/^(از|by|رو|را|for)$/.test(s))return null;
 let title=s,artist='';
 const reversed=s.match(/^(.+?) (?:به نام|به اسم|با نام|called|titled) (.+)$/);
 const split=s.match(/^(.+) (?:از خواننده|از گروه|از|با صدای|با اجرای|با خوانندگی|by) (.+)$/);
 if(reversed){artist=reversed[1];title=reversed[2]}
 else if(split){title=split[1];artist=split[2]}
 else if(kind==='artist'){artist=s.replace(/^(از|by) /,'');title=''}
 else if(/^(از|by) /.test(s)){artist=s.replace(/^(از|by) /,'');title='';kind='artist'}
 else{
  const known=aliases.find(a=>s.endsWith(' '+a.name)||s.startsWith(a.name+' '));
  if(known){artist=known.name;title=s.startsWith(artist+' ')?s.slice(artist.length+1):s.slice(0,-artist.length-1)}
 }
 artist=artist.replace(/^(خواننده|artist) /,'').replace(/ (رو|را)$/,'');
 if(kind==='any'&&artist&&title)kind='song';
 const text=[title,artist].filter(Boolean).join(' ');
 if(!musicText(text))return null;
 return {kind,title,artist,text}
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
 const score=musicRank(r.words,t),i=r.intent;
 if(!i)return score;
 const canonical=value=>musicWords(value).map(w=>/[a-z]/.test(w)?respell(w):w).join(' ');
 const exact=(a,b)=>a&&b&&canonical(a)===canonical(b);
 const artistOK=!i.artist||exact(i.artist,t.artist);
 const match=i.kind==='album'?t.album:t.title;
 if(artistOK&&exact(i.title,match))return 115;
 if(i.kind==='artist'&&exact(i.artist,t.artist))return 108;
 if(!score)return 0;
 if(i.kind==='album'&&!exact(i.title,t.album))return Math.min(score,74);
 if(i.artist&&t.artist&&!artistOK)return Math.min(score,72);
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
 if(line&&heading.includes(musicText(line[1]))&&heading.includes(musicText(line[2])))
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
  if(!title||title.length>100)continue;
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
  if(alternateSpelling.has(word))return alternateSpelling.get(word);
  return fa?word:word.replace(/[\u0600-\u06ff]/g,c=>roman[c]||c)
 }).join(' ')
}
function languagePlan(q,intent){
 const i=intent||spokenMusic(q);
 const variants=new Set([q]),pages=[];
 const corrected=correctMusic(q);if(corrected!==q)variants.add(corrected);
 const group=i&&aliases.find(a=>a.name===musicText(i.artist))?.group;
 const artist=fa=>group?.filter(n=>faScript.test(n)===fa).sort((a,b)=>b.split(' ').length-a.split(' ').length)[0]||scriptForm(i.artist,fa);
 if(i){
  const pair=fa=>[artist(fa),scriptForm(i.title,fa)].filter(Boolean).join(' ');
  const known=faScript.test(q)||group||faScript.test(pair(true));
  if(known){
   variants.add(pair(!faScript.test(q)));variants.add(pair(faScript.test(q)));
   if(i.artist&&i.title&&i.kind!=='album'){
    const title=faScript.test(i.title)?norm(i.title):scriptForm(i.title,true);
    const add=(base,name,prefix)=>{
     const slug=norm(name+' '+title).replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'');
     if(slug&&slug.length<140&&faScript.test(slug))pages.push(base+'/'+enc(prefix+slug)+'/')
    };
    add(giso,group?.[0]||artist(true),'');
    add(mokhtalef,artist(true),'دانلود-آهنگ-')
   }
  }
  if(intent)for(const v of spokenVariants(i))variants.add(v)
 }
 for(const v of searchVariants(q))variants.add(v);
 return {pages,variants:[...variants].filter(Boolean).slice(0,nova.depth==="deep"?10:6)}
}
function persianPages(query,intent){return languagePlan(query,intent).pages}
// Parse non-executable JSON only. Keep the same URL validation and audio probe as HTML links.
function structuredMusic(doc,url,add){
 let remaining=1200;
 function visit(o,parent={},depth=0){
  if(!o||depth>8||--remaining<0)return;
  if(Array.isArray(o)){for(const item of o)visit(item,parent,depth+1);return}
  if(typeof o!=='object')return;
  const text=x=>typeof x==='string'?x:'';
  const names={artist:text(o.byArtist?.name)||text(o.artist?.name)||text(o.artist)||text(o.meta?.artist)||parent.artist,
   title:text(o.name)||text(o.title)||parent.title,album:text(o.inAlbum?.name)||text(o.album)||text(o.meta?.album)||parent.album};
  const link=mediaURL([o.contentUrl,o.mp3,o.src,o.file,o.url,o.audio].find(x=>typeof x==='string'&&audio.test(x)),url);
  if(link&&audio.test(link)){
   const raw=nameOf(link),parts=raw.split(/\s+-\s+/);
   add({...names,artist:names.artist||(parts.length>1?parts[0]:''),title:names.title||parts.at(-1),links:{[parseInt(o.bitrate)||'auto']:link}})
  }
  for(const k of ['@graph','audio','associatedMedia','encoding','track','tracks','itemListElement','item','playlist','sources']){
   if(o[k])visit(o[k],['audio','associatedMedia','encoding','sources'].includes(k)?names:{artist:names.artist,album:names.album||(k==='track'?names.title:'')},depth+1)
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
 const score=musicRank(r.words,{title:label+' '+decode(new URL(link).pathname)});
 if(!score)return;
 r.queued.add(link);r.todo.unshift(link)
}
async function indexLookup(r){
 const phrase=r.intent?.title||musicPhrase(r.query);
 const hosts=[...r.seeds].filter(h=>!r.blocked13.has(h)).slice(0,economy6?2:5);
 await parallel(hosts,3,async host=>{
  if(!allowedSearch(r,host)||run!==r||(r.exact&&r.depth!=="deep")||!phrase)return;
  try{
   const data=await rpc(host+'/wp-json/wp/v2/search?type=post&per_page=12&search='+enc(phrase));
   if(run!==r)return;
   for(const hit of JSON.parse(data).slice(0,12)){
    const url=cleanURL(hit?.url);
    if(url&&new URL(url).origin===host)enqueuePage(r,url,String(hit.title||''))
   }
  }catch{} // The public WordPress index is optional.
 })
}

'use strict';
// Per-session statistics contain only hostnames and aggregate outcomes.
const health13=new Map();
function sourceOrder13(origins){
 if(nova.privateMode)return origins;
 const score=u=>{const h=health13.get(u);return h?Math.min(5,h.good)-Math.min(4,h.bad):0};
 return origins.sort((a,b)=>score(b)-score(a))
}
function record13(url,good){
 if(nova.privateMode)return;
 const host=new URL(url).origin;
 if(health13.size>=100&&!health13.has(host))health13.delete(health13.keys().next().value);
 const s=health13.get(host)||{good:0,bad:0};
 if(good){s.good++;s.bad=0}else s.bad++;
 health13.set(host,s)
}
function phrases13(r){
 const raw=musicText(r.query),simple=musicWords(raw).join(' ');
 const names=r.intent||spokenMusic(raw);
 const corrected=correctMusic(raw);
 const other=r.variants.find(x=>faScript.test(x)!==faScript.test(raw));
 const clean=musicText(raw.replace(/\b(?:official audio|official video|official music video|lyrics|320kbps|128kbps)\b/g,' '));
 const terms=[clean!==raw?clean:'',corrected!==raw?corrected:'',other,simple,names?.title,
 names?.artist&&names.title?names.title+' '+names.artist:'',...r.variants];
 return [...new Set(terms.filter(Boolean).map(musicText))].filter(x=>x&&x!==raw).slice(0,6)
}
function plan13(r){
 const hosts=[...r.seeds],forms=phrases13(r);
 r.forms13=forms;
 const primary=r.todo.slice(),aux=[];
 for(const [i,phrase] of forms.entries()){
  const count=i===0?hosts.length:Math.min(hosts.length,i<3?5:2);
  for(const seed of hosts.slice(0,count)){
   const url=seed+'/?s='+enc(phrase);
   if(!r.queued.has(url)){r.queued.add(url);aux.push(url);r.alternates.add(url)}
  }
 }
 r.todo=[...new Set([...primary.slice(0,4),...aux.slice(0,2),...primary.slice(4),...aux.slice(2)])]
}
function options13(r){
 if(!r?.query)return '';
 let html='';
 if(r.offline13)html+='<p>'+L('جست‌وجو فقط در آهنگ‌های ذخیره‌شده','Searching saved songs only')+'</p>';
 if(r.local13?.length)html+='<h3 class="sub13">'+L('روی گوشی','On this device')+'</h3><div class="picks9">'+r.local13.slice(0,6).map(t=>row13(t)).join('')+'</div>';
 if(!run&&!r.strong&&!r.offline13){
  const hints=[...r.meta.values()].map(t=>[t.artist,t.title].join(' ')).concat(r.forms13||[]);
  const unique=[...new Set(hints)].filter(x=>musicText(x)!==musicText(r.query)).slice(0,4);
  if(unique.length)html+='<h3 class="sub13">'+L('جست‌وجوی پیشنهادی','Try another search')+'</h3><div class="suggest13">'+unique.map(x=>btn('discover11',icon('search')+esc(x),'',x)).join('')+'</div>'
 }
 return html
}
function local13(r){
 const found=[];
 for(const t of songList(true)){
  const score=intentRank(r,t)||(genreMatch13(r.query,[t.title,t.artist,t.album,t.genre].join(' '))?80:0);
  if(score)found.push({t,score})
 }
 return found.sort((a,b)=>b.score-a.score).slice(0,6).map(x=>x.t)
}
// Keep one origin from taking over the entire queue, while prioritizing track pages.
function next13(r,busy){
 if(!r.query)return r.todo.shift();
 let second=-1;
 for(let i=0;i<r.todo.length;i++){
  const u=new URL(r.todo[i]);
  if(!busy.has(u.origin))return r.todo.splice(i,1)[0];
  if(second<0)second=i
 }
 return second<0?null:r.todo.splice(second,1)[0]
}
async function scan13(r){
 const busy=new Set();
 async function worker(){
  while(run===r&&r.pages<r.max&&r.todo.length){
   const url=next13(r,busy);
   if(!url||!allowedSearch(r,url)||r.visited.has(url))continue;
   const origin=new URL(url).origin;
   if(r.blocked13.has(origin))continue;
   if(r.genre14!==undefined&&r.hits.size>=10){r.max=r.pages;return}
   r.visited.add(url);busy.add(origin);r.pages++;
   try{
    if(audio.test(url)){candidate(r,{title:nameOf(url),links:{auto:url}});continue}
    const html=await rpc(url);if(run!==r)return;
    const feed=r.feeds14?.has(url),term=feed?r.feeds14.get(url):r.collection?.size?'':r.query;
    const {found,pages}=pageTracks(html,url,term);
    if(feed){
     for(const t of found.slice(0,14))candidate(r,{...t,genreMatch13:true,cat:[5,10,0,4,3,1][r.genre14]});
    }else found.forEach(t=>candidate(r,t));
    if(feed&&found.length)continue;
    if(r.seeds.has(origin)){
     const fresh=pages.filter(x=>!r.queued.has(x)&&!r.visited.has(x)).slice(0,12);
     for(const link of fresh)r.queued.add(link);
     r.todo.splice(0,0,...fresh.slice(0,2));r.todo.push(...fresh.slice(2))
    }
    if(r.exact&&r.hits.size>=2&&r.intent?.kind==='song'&&r.pages>=r.seeds.size+3)r.max=r.pages;
    if(!r.strong&&r.pages>=r.max-1&&r.todo.length&&r.pages>r.errors)r.max=Math.min(r.limit13,r.max+6);
    if(r.exact&&r.hits.size>=6&&r.intent?.kind==='song')r.max=r.pages
   }catch(e){
    if(run!==r)return;
    r.errors++;record13(url,false);
    if(e.message==='HTTP 451')r.restrictedHost=new URL(url).hostname;
    if(e.message==='HTTP 429'||e.message==='HTTP 403'||e.message==='network')r.blocked13.add(origin)
   }finally{busy.delete(origin)}
   await sleep(130);
   while(run===r&&r.probes.length>90)await sleep(150)
  }
 }
 await Promise.all(Array.from({length:economy6?2:4},worker))
}
async function stages13(r){
 r.blocked13=new Set();r.limit13=economy6?22:42;
 await scan13(r);
 if(run!==r||r.genre14!==undefined&&r.hits.size||r.exact||r.continuing||!r.seeds.size||Nava.network()==='offline')return;
 // Reserve an independent page budget even when the primary search exhausted its quota.
 await indexLookup(r);
 if(run!==r||r.exact)return;
 r.max=Math.max(r.pages+ (economy6?4:10),r.max);
 await scan13(r)
}
const genres13=[
 [/^(پاپ جدید|persian pop)$/i,/پاپ|\bpop\b/i],
 [/^(ریمیکس|remix)$/i,/ریمیکس|رمیکس|remix/i],
 [/^(موسیقی بی کلام|instrumental)$/i,/بی کلام|instrumental|piano/i],
 [/^(اهنگ محلی|folk)$/i,/محلی|مازندران|گیلکی|کردی|لری|بلوچی|خراسانی|بختیاری|folk/i],
 [/^(موسیقی سنتی|classical)$/i,/سنتی|کلاسیک|classical|traditional/i],
 [/^(مداحی|maddahi)$/i,/مداح|نوحه|مولودی|روضه|maddah|nohe/i]
];
function genreMatch13(q,text){
 const g=genres13.find(x=>x[0].test(musicText(q)));
 return !!g&&g[1].test(musicText(text))
}

// Use actual category archives where available. For broad styles, search representative
// artists and require a matching credit instead of treating arbitrary hits as genre matches.
const feeds14=[
 [['musico.ir','/search/محسن+یگانه','محسن یگانه'],['rozmusic.com','/?s=بهنام+بانی','بهنام بانی'],['musictag.ir','/search/رضا+بهرام','رضا بهرام'],['mytehranmusic.com','/?s=محسن+یگانه','محسن یگانه']],
 [['nex1music.com','/instrumental-music/'],['musicdel.ir','/بی-کلام/'],['musico.ir','/search/بی+کلام','بی کلام']],
 [['musicdel.ir','/مازندرانی/'],['musico.ir','/search/ابی+عالی','ابی عالی'],['musictag.ir','/search/محلی','محلی']],
 [['musico.ir','/search/محمدرضا+شجریان','محمدرضا شجریان'],['rozmusic.com','/?s=همایون+شجریان','همایون شجریان'],['musico.ir','/search/علیرضا+قربانی','علیرضا قربانی']],
 [['musico.ir','/remix/'],['musictag.ir','/remix/'],['musics-fa.com','/remix/']],
 [['musico.ir','/maddahi/'],['musics-fa.com','/madahi/'],['rozmusic.com','/madahi']]
];
function seed14(r){
 const i=[0,4,1,2,3,5][genres13.findIndex(([re])=>re.test(musicText(r.query)))];
 if(i===undefined)return;
 r.genre14=i;
 const feeds=new Map();
 for(const [host,path,term] of feeds14[i]){
  if(!r.seeds.has('https://'+host))continue;
  const url=new URL('https://'+host+path).href;
  feeds.set(url,term||'');r.queued.add(url)
 }
 r.feeds14=feeds;
 r.todo=[...new Set([...feeds.keys(),...r.todo])];
}
