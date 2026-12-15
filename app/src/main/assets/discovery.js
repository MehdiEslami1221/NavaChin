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
function pageTracks(html,url,query=''){
 const doc=new DOMParser().parseFromString(html,'text/html');
 const pages=[],next=[],found=[],used=new Set();
 const origin=new URL(url).origin;
 const date=Date.parse(doc.querySelector('[property="article:published_time"]')?.content||doc.querySelector('time[datetime]')?.getAttribute('datetime'))||0;
 const hint=Array.from(doc.querySelectorAll('a[rel="category tag"],.post-categories,.breadcrumb')).map(e=>e.textContent).join(' ').slice(0,200);
 const addRow=(row)=>{
  const links={};
  for(const [q,raw] of Object.entries(row.links)){
   if(!raw)continue;
   const u=cleanURL(raw,url);
   if(u&&!used.has(u)){links[q]=u;used.add(u)}
  }
  if(!Object.keys(links).length)return;
  const text=[row.title,row.artist,row.album,...Object.values(links).map(nameOf)].join(' ');
  if(query&&!matches(query,text))return;
  found.push({...row,links,cat:genre(text+' '+hint+' '+(row.extra||'')),date:row.date||0,source:origin})
 };
 const bm=r=>{
  if(!r?.t)return;
  addRow({title:r.t,artist:r.a||'',date:cleanURL(r.url,url)===url?date:0,links:{128:r.src128,320:r.src320}})
 };
 for(const el of doc.querySelectorAll('[data-bm-playtrack]'))try{bm(JSON.parse(el.dataset.bmPlaytrack))}catch{}
 try{JSON.parse(doc.querySelector('#bm-player-data').textContent).queue.forEach(bm)}catch{}
 for(const el of doc.querySelectorAll('script[type="application/ld+json"]')){
  try{
   const data=JSON.parse(el.textContent);
   for(const r of [].concat(data['@graph']||data)){
    const o=r.audio||r;
    if(o.contentUrl&&audio.test(o.contentUrl))addRow({title:r.name||o.name||nameOf(cleanURL(o.contentUrl,url)),artist:r.byArtist?.name||'',album:r.inAlbum?.name||'',extra:r.genre,date,links:{[parseInt(o.bitrate)||'auto']:o.contentUrl}})
   }
  }catch{}
 }
 for(const el of doc.querySelectorAll('a[href],audio[src],source[src],[data-src],[data-audio],[data-url],link[rel=next]')){
  const link=cleanURL(el.getAttribute('href')||el.getAttribute('src')||el.dataset.src||el.dataset.audio||el.dataset.url,url);
  if(!link||used.has(link))continue;
  const label=(el.textContent+' '+(el.getAttribute('aria-label')||'')).trim().slice(0,160);
  if(audio.test(link)){
   const raw=nameOf(link),parts=raw.split(/\s+-\s+/);
   const artist=parts.length>1?parts.shift():'';
   const q=(decode(link)+' '+label).match(/(?:^|\D)(128|256|320)(?:\D|$)/)?.[1]||'auto';
   addRow({title:parts.join(' - ')||label||raw,artist,extra:label,date,links:{[q]:link}});
   continue
  }
  const u=new URL(link);
  if(u.origin!==origin||url===link||/\.(png|jpe?g|pdf|zip|webp|mp4|svg|gif|js|css)$|\/(wp-admin|login|logout|feed)\b/i.test(u.pathname))continue;
  if(el.rel==='next'||/بعدی|^next|\/page\/\d+|[?&](paged?|pageno)=\d+/i.test(label+u.pathname+u.search)){
   if(!query||u.search.includes('s='))next.push(link)
  }else if((!query||matches(query,label+' '+decode(u.pathname)))&&(el.closest('article,h2,h3')||el.rel==='bookmark'||/دانلود|آهنگ|مداح|موزیک|music|song|album|track|آلبوم|\/post\//i.test(label+u.pathname))){
   pages.push(link)
  }
 }
 return {found,pages:[...new Set([...pages,...next])]}
}
const pending=new Map();let seq=0,run=null;
function rpc(url,probe=false){
 return new Promise((ok,no)=>{const id=++seq;pending.set(id,{ok,no});Nava.request(id,url,probe?'probe':'')})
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
 for(const [q,raw] of Object.entries(t.links)){
  const url=cleanURL(raw);
  if(!url||r.urls.has(url))continue;
  r.urls.add(url);
  r.probes.push({key,title,artist,album,source:t.source||new URL(url).origin,date:t.date||0,cat:t.cat||genre([artist,title,album].join(' ')),q,url})
 }
}
async function inspect(r,t){
 if(r!==run)return;
 try{
  const [ext,size]=(await rpc(t.url,true)).split('|');
  if(run!==r||!ext)return;
  libraryDirty=true;
  let row=tracks.get(t.key);
  if(!row){
   row={key:t.key,title:t.title,artist:t.artist,album:t.album,source:t.source,date:t.date,cat:t.cat,links:{},sizes:{}};
   tracks.set(t.key,row);r.fresh++
  }
  if(t.date&&!row.date)row.date=t.date;
  if(!row.cat)row.cat=t.cat;
  row.links[t.q]=t.url;row.sizes[t.q]=Number(size);row.ext=ext;
  r.hits.add(t.key);r.changed=true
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
   const expr='mediatype:audio AND (creator:"'+term+'" OR title:"'+term+'") AND licenseurl:*';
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
   const html=await rpc('https://www.bing.com/search?format=rss&q='+enc('"'+q+'" mp3 download'));
   const xml=new DOMParser().parseFromString(html,'application/xml');
   if(!xml.querySelector('rss'))throw Error();
   for(const item of Array.from(xml.querySelectorAll('item link')).slice(0,10)){
    const url=cleanURL(item.textContent);
    if(url&&matches(q,item.parentElement.textContent+' '+decode(url)))r.todo.push(url)
   }
  }
 ];
 await Promise.all(providers.map(f=>f().catch(()=>r.errors++)))
}
async function crawl(r){
 while(run===r&&r.todo.length&&r.pages<r.max){
  const batch=[];
  while(batch.length<2&&r.todo.length&&r.pages+batch.length<r.max){
   const u=r.todo.shift();if(!u||r.visited.has(u))continue;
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
    const {found,pages}=pageTracks(html,url,r.query);
    found.forEach(t=>candidate(r,t));
    if(!r.query||r.seeds.has(new URL(url).origin)){
     for(const u of pages)if(!r.visited.has(u)&&!r.queued.has(u)&&r.todo.length<4500){r.queued.add(u);r.todo.push(u)}
    }
   }catch(e){
    r.errors++;
    if(e.message==='HTTP 429')r.todo=r.todo.filter(u=>new URL(u).origin!==new URL(url).origin)
   }
  }));
  if(r.todo.length)await sleep(550);
  while(run===r&&r.probes.length>90)await sleep(200)
 }
}
async function discover(r){
 run=r;
 const producers=Promise.all([r.query&&!r.continuing?catalog(r):null,(async()=>{
  await crawl(r)
 })()]);
 let done=false;
 producers.finally(()=>done=true);
 await Promise.all(Array.from({length:4},async()=>{
  while(run===r&&(!done||r.probes.length||r.todo.length&&r.pages<r.max)){
   if(r.probes.length)await inspect(r,r.probes.shift());
   else if(done&&r.todo.length&&r.pages<r.max&&!r.tail){r.tail=true;await crawl(r);r.tail=false}
   else await sleep(100)
  }
 }));
 if(r===run)finish(r)
}

