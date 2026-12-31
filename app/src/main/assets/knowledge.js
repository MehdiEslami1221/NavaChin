'use strict';
// Signed public snapshots come exclusively from the native verifier. Search plans
// pin a snapshot so an update cannot mix two versions in the same observation.
const Knowledge5=(()=>{
 const dayMs=86400000,genres=['pop','traditional','rap','religious','classic','remix','international','other'];
 const metrics=['dateTrust','timely','playable','fast','unique','structured','relevant'];
 const rules={weights:[35,25,15,10,5,5,5],verified:['official','catalog','recording'],weak:['page','archive','url','firstSeen'],agreementDays:1};
 const localKey='sourceLearning5',days=()=>Math.floor(Date.now()/dayMs);
 const profile=(p,h)=>p?.profiles?.[h];
 const domain=h=>typeof h==='string'&&/^(?=.{4,120}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/.test(h)
  &&!/(^|\.)(local|localhost|home|lan|arpa|internal|onion|example|invalid|test|navachin\.mehdieslami\.ir)$/.test(h)
  &&![...retired8].some(s=>h===s||h.endsWith('.'+s));
 const fallback=()=>({version:0,hosts:defaultSites,profiles:Object.fromEntries(defaultSites.map(h=>[h,{id:h,rev:1,rules:{}}])),
  disabled:[],words:[['اهنگ','آهنگ'],['ریمکس','ریمیکس'],['گندوم','گندم']],aliases:[],quality:{},metrics:{},dateRules:rules,ageDays:30,acceptReports:false});
 let state={version:0,consent:false},active,learning,request=0,serial=0,started=false;
 const pack=()=>active||=fallback();
 const calls=new Map();
 function records(){
  if(!learning){
   learning={};
   const saved=get(localKey,[]);
   for(const text of Array.isArray(saved)?saved.slice(0,200):[]){
    try{const row=JSON.parse(text);if(domain(row.id))learning[row.id]=row}catch{}
   }
  }
  return learning
 }
 function persistLocal(){
  const rows=Object.values(records());
  if(rows.length>200){
   const keep=new Set(Object.values(pack().profiles).map(p=>p.id));
   for(const r of rows.filter(r=>!keep.has(r.id)).sort((a,b)=>a.at-b.at).slice(0,rows.length-200))delete learning[r.id]
  }
  save(localKey,Object.values(learning).map(x=>JSON.stringify(x)))
 }
 function pin(plan){
  Object.defineProperty(plan,'public5',{value:pack()});return plan
 }
 function publicHost(h,p=pack()){
  const key=host8Key(h);
  return [...defaultSites,...p.hosts,...Object.values(p.profiles).map(v=>v.id)].some(s=>host8Key(s)===key)
 }
 function allowed(plan,h){
  if(!domain(h))return false;
  const p=plan.public5||pack(),s=profile(p,h),k=host8Key(h);
  if(p.disabled.some(x=>k===host8Key(x)||k.endsWith('.'+host8Key(x))))return false;
  if(!s&&publicHost(h,p)&&!p.hosts.some(x=>host8Key(x)===k))return false;
  if(s&&(s.id in directories||h in directories)&&s.id!==h)return false;
  return ![...plan.off,...plan.removed].some(x=>[k,host8Key(s?.id||h)].some(t=>t===host8Key(x)||t.endsWith('.'+host8Key(x))))
 }
 // Per-site permission is local and excluded from portable backups.
 function offers(){
  if(!state.consent||nova.privateMode)return [];
  try{
   const a=JSON.parse(localStorage.getItem('nc5.offers')||'[]');
   if(Array.isArray(a))return a.filter(domain).slice(0,20)
  }catch{}
  return []
 }
 function updateOffers(plan){
  const next=plan?.custom.filter(h=>plan.offers5?.has(h)&&allowed(plan,h))||[];
  try{
   if(next.length&&state.consent&&!nova.privateMode)localStorage.setItem('nc5.offers',JSON.stringify(next));
   else localStorage.removeItem('nc5.offers')
  }catch{}
  consentEpoch++;
  if(state.live||state.structure)restrictions();
  Nava.knowledge?.(++serial,'forgetCandidates','')
 }
 function candidateOK(h,plan){
  if(!domain(h)||publicHost(h,plan.public5)||linkedService(new URL('https://'+h)))return false;
  const key=host8Key(h),matches=s=>key===host8Key(s)||key.endsWith('.'+host8Key(s));
  if([...plan.removed,...plan.off].some(matches))return false;
  return !plan.custom.some(matches)||plan.custom.includes(h)&&offers().includes(h)
 }
 function corrected(raw,p=pack()){
  let text=' '+norm(raw)+' ';
  for(const [a,b] of [...p.words,...p.aliases].sort((a,b)=>b[0].length-a[0].length))
   text=text.replaceAll(' '+norm(a)+' ',' '+norm(b)+' ').slice(0,482);
  return text.trim()
 }
 function analyze(raw,input,p=pack()){
  const original=corrected(raw,p);
  const parsed=input||spokenMusic(original);
  const category=parsed?.kind==='genre'?genreIndex14(parsed.text):genreIndex14(original);
  const intent=category<0&&parsed&&parsed.kind!=='genre'&&(parsed.kind!=='any'||parsed.artist)?parsed:null;
  const order=parsed?.order||musicOrder(original);
  const download=!!parsed?.download;
  const q=parsed?.text||original;
  const precise=!!intent?.artist&&!!intent.title&&intent.kind==='song';
  const mode=precise?'exact':order||(category>=0?'newest':'exact');
  const style=category>=0?(['pop','remix','other','other','traditional','religious','rap','other','classic'][category]||'other'):
   (/رپ|\brap\b/i.test(q)?'rap':/نوحه|مداح|محرم|روضه|سخنران|حاج آقا|حاج اقا|حجت الاسلام/.test(q)?'religious':/ریمیکس|remix/i.test(q)?'remix':
    /سنتی|traditional/i.test(q)?'traditional':/کلاسیک|classical/i.test(q)?'classic':/پاپ|\bpop\b/i.test(q)?'pop':!faScript.test(q)?'international':'other');
  const artistStyle=intent?.artist&&typeof artistGenres!=='undefined'?artistGenres.get(artistId(intent.artist)):'';
  const inferred=(style==='other'||style==='international')&&artistStyle?artistStyle:style;
  return {q,category,style:inferred,mode,intent,download,order}
 }
 function average(record,prior=50){
  if(!record?.n)return prior;
  const n=Math.min(60,record.n)*Math.pow(.5,Math.max(0,days()-record.day)/42);
  return (record.mean*n+prior*8)/(n+8)
 }
 function add(group,name,value){
  const old=group[name],n=old?Math.min(59,old.n*Math.pow(.5,Math.max(0,days()-old.day)/42)):0;
  // Incremental mean keeps a run of perfect observations exactly at 100
  // even when the decayed sample count has a fractional part.
  const prior=old?.mean||0,mean=prior+(value-prior)/(n+1);
  group[name]={n:n+1,day:days(),mean:Math.min(100,Math.max(0,mean))}
 }
 function order(plan,info){
  const p=plan.public5,stats=records(),legacy=quality4(),styles=info.category<0?{}:genreQuality5()[info.category]||{};
  function score(h,i){
   const spec=profile(p,h),id=spec?.id||h;
   const local=nova.privateMode?null:stats[id],migrated=styles[id]||legacy[id];
   const known=!nova.privateMode&&migrated?50+(migrated[0]*100-50)*weight4(migrated,days())/(weight4(migrated,days())+5):50;
   const general=average(local?.history,p.quality[h]??known);
   const fit=average(local?.styles?.[info.style],p.quality[h+'@'+info.style]??general);
   const quality=metrics.reduce((v,k)=>v+average(local?.metrics?.[k],p.metrics[h]?.[k]??50),0)/metrics.length;
   const health=local?.host===h?average(local.health):50;
   return .28*general+.36*fit+.20*quality+.10*health+.06*average(local?.extraction)-i*.06-(spec?0:8)
  }
  return hostList(plan).filter(h=>{
   const row=stats[profile(p,h)?.id||h];
   if(!allowed(plan,h))return false;
   if(!row||row.host!==h)return true;
   if(row.version===p.version&&row.directoryUntil>Date.now())return false;
   return !row.next||row.next<=Date.now()
  }).map((h,i)=>[h,score(h,i)]).sort((a,b)=>b[1]-a[1]).map(a=>a[0])
 }
 function select(plan){
  const patterns={};
  for(const [h,spec] of Object.entries(plan.public5.profiles)){
   if(h in directories)continue;
   const local=records()[spec.id];
   patterns[h]=local?.badRev===spec.rev&&local.host===h?(local.previous||{}):spec
  }
  Object.defineProperty(plan,'extractors',{value:patterns});
  Object.defineProperty(plan,'routes5',{value:new Set()})
 }
 function searchUrl(plan,raw){
  const u=new URL(raw),pattern=plan.extractors[u.hostname]?.search;
  if(!pattern||u.pathname!=='/'||!u.searchParams.has('s'))return raw;
  const target=new URL(pattern.replace('{q}',enc(u.searchParams.get('s'))),u.origin);
  if(target.origin!==u.origin)return raw;
  plan.routes5.add(target.href);
  return target.href
 }
 // Classify the document already being parsed. A page title by itself is not
 // evidence of either a recording or a list. No links are opened by this code.
 function pageType(url,r){
  const u=new URL(url),parts=decode(u.pathname).toLowerCase().split('/').filter(Boolean);
  const explicitSearch=/^(search|جستجو|جست‌وجو)$/.test(parts[0])||u.searchParams.has('s');
  const search=explicitSearch||r?.plan?.routes5?.has(url);
  const remix=parts.some(t=>/^(remix|remixes|ریمیکس|ریمکس)$/.test(t));
  const category=/^(category|tag|genre|دسته|page|artist|artists|album)$/.test(parts[0]);
  return {search,explicitSearch,remix,category,root:remix&&parts.length===1,
   expected:!search&&!category&&!(remix&&(parts.length===1||parts.includes('page')))&&
    !!(r?.directPages?.has(url)||r?.details5?.has(url)||r?.genreChildren?.has(url)||/^(post|song|track|music)$/.test(parts[0]))}
 }
 function identify(doc,url,r){
  const hint=pageType(url,r);
  let search=!!doc.body?.matches('.search-results,.search-no-results'),list=!!doc.body?.matches('.archive,.category,.tag'),record=null,n=0;
  for(const s of Array.from(doc.querySelectorAll('script[type="application/ld+json"]')).slice(0,12)){
   if(s.textContent.length>96000)continue;
   try{
    const j=JSON.parse(s.textContent);
    for(const a of [].concat(j?.['@graph']||j).slice(0,48)){
     if(['ItemList','CollectionPage','MusicPlaylist'].includes(a?.['@type']))list=true;
     if(a?.['@type']==='SearchResultsPage')search=true;
     if(a?.['@type']==='MusicRecording'){n++;record=a}
    }
   }catch{}
  }
  const articles=doc.querySelectorAll('article').length;
  list=list||articles>1||n>1;
  const media=!!doc.querySelector('audio,[itemprop="lyrics"],[data-bm-playtrack],a[href*=".mp3"],meta[property="og:audio"]');
  const named=!!doc.querySelector('meta[property="music:musician"],meta[property="og:type"][content="music.song"]');
  const single=!!doc.body?.matches('.single-post,.single-track');
  const track=!search&&!hint.explicitSearch&&!list&&!hint.root&&!hint.category&&
   (n===1||!hint.search&&(single||named||media&&hint.expected||media&&doc.querySelectorAll('h1').length===1));
  let kind='';
  if(search||hint.search&&!track)kind='search';
  else if(track)kind='track';
  else if(list||hint.root||hint.category)kind=hint.remix?'remix':'category';
  return {kind,record:track&&n===1?record:null,listing:!!kind&&!track,detail:track&&!!(n||media||named||single),expected:hint.expected}
 }
 function label(value){
  return typeof value==='string'&&value.length<=155&&/[a-zA-Zآ-ی\u00c0-\u024f]/.test(value)&&
   !/[<>]|https?:|@|captcha|access denied|^unknown$|^undefined$|^null$|^ناشناس$/i.test(value)&&!!norm(value)
 }
 function realTitle(value){
  return label(value)&&!/^((دانلود )?(آهنگ|اهنگ|موزیک|ریمیکس|ریمکس|پخش|جدید)( جدید)?|جستجو|search|download|play|music|song|track)$/i.test(norm(value))
 }
 // Candidate rules are evaluated in shadow. They never enter plan.extractors.
 function proposal(doc,url,page,items,spec){
  const {kind,record}=page;
  if(!kind)return null;
  const track=kind==='track';
  const choices=track?{title:['json:name','meta:og:title','h1'],artist:['json:byArtist','meta:music:musician'],
   cover:['json:image','meta:og:image'],published:['json:datePublished','meta:article:published_time','time']}:
   {title:['meta:og:title','h1']};
  const old=track?spec.rules:{},rules={},values={};
  const assigned=extract(doc,url,spec,record);
  for(const [field,methods] of Object.entries(choices)){
   for(const method of methods){
    if(method.startsWith('json:')&&!record)continue;
    if(method.startsWith('meta:')&&doc.querySelectorAll('meta[property="'+method.slice(5)+'"]').length!==1)continue;
    const value=extract(doc,url,{rules:{[field]:method}},record)[field];
    if(!value||field==='title'&&!(track?realTitle(value):label(value))||field==='artist'&&!label(value))continue;
    values[field]=value;rules[field]=method;break
   }
  }
  if(!rules.title)return null;
  let identity;
  if(track){
   if(!rules.artist||!realTitle(values.title)||matchKey(values.title)===matchKey(values.artist))return null;
   // An h1 or OG heading has to agree with independent track metadata.
   const confirmed=items.some(t=>t.title&&t.artist&&matchKey(t.title)===matchKey(values.title)&&matchKey(t.artist)===matchKey(values.artist));
   if(!confirmed&&!(rules.title==='json:name'&&rules.artist==='json:byArtist'))return null;
   if(items.some(t=>t.artist&&realTitle(t.title)&&matchKey(t.artist)!==matchKey(values.artist)&&
       matchKey(t.title)!==matchKey(values.title)))return null;
   if(!Object.keys(rules).some(k=>!old[k]||!assigned[k]||(['title','artist'].includes(k)&&matchKey(assigned[k])!==matchKey(values[k]))))return null;
   // Do not replace a proven selector with an equivalent standard field.
   for(const k of Object.keys(rules))if(old[k]&&assigned[k]&&assigned[k]===values[k]){
    if(choices[k].includes(old[k]))rules[k]=old[k];
    else if(k==='cover'||k==='published')delete rules[k]
   }
   identity=norm(values.artist)+'|'+norm(values.title)
  }else{
   const links=new Set(items.map(t=>norm(t.title)).filter(Boolean));
   for(const el of Array.from(doc.querySelectorAll('article a[href],h2 a[href],h3 a[href],a[rel="bookmark"]')).slice(0,32)){
    const link=cleanURL(el.getAttribute('href'),url);
    if(link&&new URL(link).origin===new URL(url).origin&&link!==url&&!audio.test(link)&&realTitle(el.textContent.trim())&&
       (el.closest('article')?.querySelector('audio,[itemprop="byArtist"],a[href*=".mp3"]')||
        /آهنگ|مداح|موزیک|ریمیکس|song|track|music|\/post\//i.test(el.textContent+' '+decode(new URL(link).pathname))))
     links.add(norm(el.textContent))
   }
   if(links.size<2)return null;
   identity=[...links].sort().slice(0,12).join('|')
  }
  return {kind,rules,rev:spec.rev||1,identity}
 }
 async function fingerprint(text){
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));
  return [...new Uint8Array(bytes,0,16)].map(b=>b.toString(16).padStart(2,'0')).join('')
 }
 function signaturePath(url){
  const u=new URL(url);
  // Ignore tracking parameters, fragment, quality, trailing slash and search text.
  const path=decode(u.pathname).replace(/\/+$/,'');
  const keys=['p','id','page','paged','offset'].filter(k=>/^\d{1,12}$/.test(u.searchParams.get(k)||''));
  return path+'|'+keys.map(k=>k+'='+u.searchParams.get(k)).join('&')
 }
 function signalAllowed(r,h){
  const p=r?.plan?.public5;
  return !!(r?.query&&r===run&&r.observations&&r.consent5===consentEpoch&&state.consent&&(state.live||state.structure)&&
   !nova.privateMode&&p?.acceptReports&&p.version>0&&p.version===state.version&&profile(p,h)&&
   allowed(r.plan,h)&&r.priority.includes(h)&&Nava.network()!=='offline')
 }
 // Only a tagged, uncached native reply can reach either observation path.
 function note(r,url,receipt,doc,page,items=[],outcome){
  try{
   if(!receipt?.type||receipt.used)return;
   receipt.used=true;
   const h=new URL(url).hostname;
   if(!signalAllowed(r,h))return;
   const spec=profile(r.plan.public5,h),base={host:h,version:state.version,day:days()};
   const send=data=>Nava.knowledge?.(++serial,'page5',JSON.stringify({...base,...data}));
   if(state.live&&Number.isInteger(outcome))send({outcome});
   if(!state.structure||!doc||!page?.kind||receipt.type!=='html'||!globalThis.crypto?.subtle)return;
   const candidate=proposal(doc,url,page,items,spec);
   if(!candidate)return;
   const {identity,...sample}=candidate;
   // Only digests cross the local bridge. They never enter the packet or a backup.
   const route=signaturePath(url);
   // Distinguish different result sets on one query endpoint without hashing user text.
   const pageKey=sample.kind==='search'&&new URL(url).search?route+'|'+identity:route;
   Promise.all([fingerprint(h+'|'+pageKey),fingerprint(h+'|'+identity)]).then(([page,value])=>{
    if(r.consent5===consentEpoch&&state.structure&&state.consent&&!nova.privateMode&&
       state.version===base.version&&days()===base.day&&!r.cancelled5)send({sample:{...sample,page,value}})
   }).catch(()=>{})
  }catch{} // Diagnostics cannot suppress a search result.
 }
 function refused(r,url,receipt,api=false){
  if(receipt?.type==='http'&&(api||pageType(url,r).expected))note(r,url,receipt,null,null,[],0)
 }
 function playbackSource(t,s){
  if(!t||s.id||!s.url||!state.consent||!state.live||nova.privateMode||!pack().acceptReports)return {};
  const q=Object.keys(t.links||{}).find(k=>t.links[k]===s.url);
  if(!q)return {};
  const source=t.origins?.[q]||t.source;
  if(!source)return {};
  try{
   const h=source==='Internet Archive'?'archive.org':source.startsWith('Openverse')?'api.openverse.org':new URL(source).hostname;
   if(profile(pack(),h)&&!pack().disabled.includes(h))return {sourceHost5:h}
  }catch{}
  return {}
 }
 const selector=/^(h1|time|[.#][a-zA-Z][\w-]{1,48}|a\.[\w-]{2,48})$/;
 function extract(doc,url,pattern,record){
  const out={},base=new URL(url);
  for(const [field,method] of Object.entries(pattern?.rules||{})){
   let value='';
   if(/^json:(name|byArtist|image|datePublished)$/.test(method)){
    const o=record?.[method.slice(5)];value=method==='json:byArtist'?recordingArtist(o):o?.name||o?.url||o
   }else if(/^meta:(og:title|og:image|music:musician|article:published_time)$/.test(method)){
    value=doc.querySelector('meta[property="'+method.slice(5)+'"]')?.content
   }else if(selector.test(method)){
    const nodes=method.startsWith('a.')?Array.from(doc.querySelectorAll('a[href]')).filter(a=>a.classList.contains(method.slice(2))):Array.from(doc.querySelectorAll(method));
    if(field==='track'){
     const list=nodes.slice(0,32).map(el=>cleanURL(el.getAttribute('href')||'',url)).filter(href=>href&&href!==url&&new URL(href).origin===base.origin&&!audio.test(href));
     if(list.length)out.track=[...new Set(list)];
     continue
    }
    const el=nodes.length===1&&nodes[0];
    if(el&&!['IFRAME','STYLE','SCRIPT','NOSCRIPT','FORM','INPUT'].includes(el.tagName))value=el.getAttribute('datetime')||el.getAttribute('src')||el.textContent
   }
   if(typeof value!=='string'||!value.trim()||value.length>500)continue;
   value=value.trim();
   if(field==='cover'){
    const cover=cleanURL(value,url);if(cover&&new URL(cover).origin===base.origin)out.cover=cover
   }else if(field==='published'){
    if(method==='json:datePublished'&&future(value))out.future=true;
    const date=stamp4(value);if(date){out.published=date;out.recording=method==='json:datePublished'}
   }else if(['title','artist'].includes(field)&&!/[<>]|https?:\/\//i.test(value)&&!/^\d+$/.test(value))out[field]=value.slice(0,155)
  }
  return out
 }
 function inspect(doc,url,r){
  const host=new URL(url).hostname,spec=r?.plan?.extractors?.[host],sample=r&&observation4(r,host);
  // A file host may serve an index for every query. Never crawl that tree.
  if(r?.query&&/^index of \//i.test((doc.title||'').trim())&&/^index of \//i.test(doc.querySelector('h1')?.textContent.trim()||'')&&
     doc.querySelector('pre a[href],table a[href]')&&!doc.querySelector('form[role="search"],article')){
   if(sample&&(new URL(url).pathname==='/'||r.plan?.routes5?.has(url)))sample.directoryOnly=true;
   return {directory:true}
  }

  // An optional, explicitly hidden account dialog can coexist with public results.
  const login=Array.from(doc.querySelectorAll('input[type="password"]')).some(el=>!el.closest('[hidden],[aria-hidden="true"],dialog:not([open])'));
  const restricted=login||!!doc.querySelector('.g-recaptcha,.h-captcha,.cf-turnstile,#challenge-form,#cf-challenge-running,iframe[src*="captcha"],iframe[src*="challenges.cloudflare.com"]')||/captcha|access denied|just a moment|sign in|log ?in|ورود به حساب|محدودیت منطقه|دسترسی غیرمجاز/i.test(doc.title||'');
  if(restricted){if(sample)sample.incident='restricted';return {restricted:true}}
  const page=identify(doc,url,r),record=page.record;
  const basic=record?extract(doc,url,{rules:{title:'json:name',artist:'json:byArtist',published:'json:datePublished',cover:'json:image'}},record):{};
  const values=extract(doc,url,spec,record);
  const detail=page.detail;
  let selected=values;
  if(spec&&sample){
   const fields=detail?Object.keys(spec.rules||{}).filter(k=>k!=='track'):
    spec.rules?.track&&doc.querySelectorAll('article a[href],h2 a[href]').length>=2?['track']:[];
   if(fields.length){
    const good=fields.every(k=>values[k])&&(!values.title||!basic.title||matchKey(values.title)===matchKey(basic.title));
    if(good)sample.goodPattern=true;
    else{
     sample.badPattern=true;
     const local=records()[spec.id];
     selected=extract(doc,url,local?.good?.rev!==spec.rev?local?.good:local?.previous,record)
    }
   }
   if(spec.search&&r.plan.routes5?.has(url)&&(detail||values.track?.length))sample.goodRoute=true;
   if(r.plan.public5.acceptReports&&state.consent&&!nova.privateMode){
    let count=0;
    for(const link of doc.querySelectorAll('a[href]')){
     if(++count>160)break;
     const raw=cleanURL(link.getAttribute('href'),url);
     if(!raw||audio.test(raw))continue;
     const u=new URL(raw);
     if(u.protocol!=='https:'||u.port||!candidateOK(u.hostname,r.plan))continue;
     if(/music|song|آهنگ/i.test(u.hostname+' '+(link.getAttribute('title')||''))){sample.suggestion=u.hostname;break}
    }
   }
  }
  return {detail,page,values:{...basic,...selected},tracks:selected.track||[],sample}
 }
 function failure(r,host,error){
  const o=observation4(r,host);if(!o)return;
  const text=String(error.message),kind=/^rate:|HTTP 429/.test(text)?'rate':text==='dns'?'dns':text==='timeout'?'timeout':
    /^HTTP (401|403|451)|^restricted/.test(text)?'restricted':/^HTTP 5\d\d/.test(text)?'server':text.startsWith('redirect:')?'redirect':'';
  if(kind){
   o.incident=kind;
   if(kind==='rate')o.retry=Math.max(o.retry||0,Number(text.split(':')[1])||0);
   if(kind==='redirect')o.candidate=text.slice(9)
  }
 }
 function learn(r){
  if(!r.observations?.size||nova.privateMode||r.offline13||Nava.network()==='offline')return;
  const p=r.plan.public5,stats=records(),now=Date.now(),reports=[];
  let changed=false;
  for(const [h,o] of r.observations){
   if(!o.pages)continue;
   const spec=profile(p,h),id=spec?.id||h;
   if(!spec&&!r.plan.custom.includes(h))continue;
   const old=stats[id]||{};
   if((old.version||0)>p.version&&p.version>0)continue;
   const a=stats[id]={...old,id,host:h,at:now,version:p.version};
   changed=true;
   if(old.version!==p.version||old.host!==h)delete a.directoryUntil;
   if(o.directoryOnly&&!o.rank&&!o.incident){a.directoryUntil=now+dayMs;continue}
   if(old.host!==h){a.fail=0;a.next=0;delete a.health;delete a.badRev}
   if(old.version!==p.version){a.misses=0;a.recover=0;a.fail=0}
   const ok=o.rank>0,confirmed=!!o.detailHits||ok,row={host:h};
   a.ms=Math.round(a.ms?(.8*a.ms+.2*o.elapsed/o.pages):o.elapsed/o.pages);
   a.pages=Math.min(1e9,(a.pages||0)+o.pages);
   const broken=!!o.incident;
   if(broken){
    a.fail=Math.min(1000,(a.fail||0)+1);a.failures=Math.min(1e9,(a.failures||0)+1);
    a.next=Math.max(o.retry||0,now+[15,60,360,1440,4320,10080][Math.min(5,a.fail-1)]*60000);
    a.recover=0;a.lastIssue=o.incident;
    add(a,'health',0);row.kind=o.incident;
    if(row.kind==='redirect'){
     if(candidateOK(o.candidate,r.plan))row.candidate=o.candidate;
     else delete row.kind
    }
   }else if(o.pages>o.errors||o.badRoute){
    if(o.pages>o.errors)add(a,'health',100);
    if(a.fail)a.recover=3;
    a.fail=0;a.next=0;
    if(confirmed&&a.recover>0){row.kind='recovered';a.recover--}
    if(spec&&o.badRoute&&!o.goodRoute&&!o.goodPattern&&!ok)o.badPattern=true;
    if(spec&&(o.goodPattern||o.goodRoute&&!Object.keys(spec.rules).length)&&!o.badPattern&&ok&&spec.rev!==a.badRev){
     if(a.good?.rev!==spec.rev){a.previous=a.good||{};a.good=spec}
     a.misses=0
    }else if(spec&&o.badPattern&&!o.goodPattern&&spec.rev!==a.badRev){
     a.misses=(a.misses||0)+1;row.kind='regression';
     if(a.misses>=3){
      a.badRev=spec.rev;
      if(a.good?.rev!==spec.rev)a.previous=a.good||{};
      a.good=a.previous||{};a.misses=0
     }
    }else if(o.suspect&&!o.detailHits&&!ok)row.kind='structure';
    else if(!ok&&a.success>=4&&r.hits.size>=3&&o.resultsPage&&!o.candidates&&!o.irrelevant)row.kind='empty';
    if(!row.kind&&o.suggestion&&r.hits.size<4){row.kind='discover';row.candidate=o.suggestion}
    if((!o.mediaAccessFailed||confirmed)&&(o.suspect||confirmed||o.badPattern))add(a,'extraction',o.badPattern||!confirmed?0:100);
    if(ok||o.failed||o.irrelevant||o.suspect){
     if(ok){a.success=Math.min(1e9,(a.success||0)+1);a.last=now}
     else a.miss=Math.min(1e9,(a.miss||0)+1);
     a.duplicates=Math.min(1e9,(a.duplicates||0)+(o.duplicates||0));
     a.irrelevant=Math.min(1e9,(a.irrelevant||0)+(o.irrelevant||0));
     const {precision,factor}=observationQuality(o);
     const values={fast:a.ms<1800,relevant:o.rank>=80&&precision>=.5,structured:!!o.structured,unique:ok&&(o.duplicates||0)<(o.valid||0)};
     if(o.valid||o.failed)values.playable=!!o.valid;
     if(ok){values.dateTrust=!!o.trusted;if(o.trusted)values.timely=o.recent===true}
     const available=Object.keys(values);
     for(const k of available)add(a.metrics||={},k,k==='relevant'&&o.rank>=80?precision*100:values[k]?100:0);
     const credit=(.65*Math.min(100,o.rank)+.35*100*available.filter(k=>values[k]).length/available.length)*(ok?factor:1);
     add(a,'history',credit);add(a.styles||={},r.info5.style,credit);
     if(h!=='itunes.apple.com'){
      row.genre=r.info5.style;row.hit=ok&&o.rank>=80;
      const offset=Array.from(id).reduce((n,c)=>n+c.charCodeAt(0),Math.floor(days()/14));
      row.metric=available[offset%available.length];row.value=values[row.metric]
     }
    }
   }
   if(spec&&(row.genre||row.kind))reports.push(row)
  }
  if(changed)persistLocal();
  if(reports.length&&state.consent&&p.acceptReports&&p.version===state.version&&r.consent5===consentEpoch)
   Nava.knowledge?.(++serial,'observe',JSON.stringify({version:p.version,rows:reports.slice(0,80)}))
 }
 let lastPlayed='';
 function played(s){
  if(!s.title||s.local){lastPlayed='';return}
  if(!s.playing||s.key===lastPlayed)return;
  lastPlayed=s.key;
  if(nova.privateMode)return;
  const t=tracks.get(s.key);if(!t?.source)return;
  try{
   const q=s.url&&Object.keys(t.links||{}).find(key=>t.links[key]===s.url);
   if(s.url&&!q)return;
   const host=provider4({source:t.origins?.[q]||t.source,url:s.url});
   const id=profile(pack(),host)?.id||host,a=records()[id];
   if(!a||a.host!==host)return;
   add(a.metrics||={},'playable',100);a.plays=Math.min(1e9,(a.plays||0)+1);persistLocal()
  }catch{}
 }
 // Only credit a completed transfer when its active host can be tied to
 // the verified URL of the selected quality. Unknown mirrors get no credit.
 function downloaded(j){
  if(nova.privateMode||!j.downloadHost||j.state!=='done')return;
  try{
   const t=tracks.get(j.key),url=t?.links?.[j.quality];
   if(!url||new URL(url).hostname!==j.downloadHost)return;
   const host=provider4({source:t.origins?.[j.quality]||t.source,url});
   const a=records()[profile(pack(),host)?.id||host];
   if(!a||a.host!==host)return;
   add(a.metrics||={},'playable',100);persistLocal()
  }catch{}
 }
 function evidence(row,t,source){
  const host=provider4(t),id=profile(source,host)?.id||host;
  const list=row.evidence5||=[];
  function append(kind,date){
   if(!date||!domain(id)||list.some(e=>e.kind===kind&&id===e.origin&&e.date===date))return;
   if(list.length<24)list.push({kind,date,origin:id})
  }
  append('recording',t.release4);
  const weak=host==='archive.org'?'archive':'page';
  append(weak,t.date);
  if(t.date&&t.url&&Object.values(row.links||{}).includes(t.url)){
   const proof=list.find(e=>e.kind===weak&&e.origin===id&&e.date===t.date);
   if(proof)proof.sameRecording=true
  }
 }
 function resolve(t,p=pack()){
  const d=p.dateRules||rules,all=(t.evidence5||[]).slice(0,24);
  if(t.release4&&!all.some(e=>e.date===t.release4&&d.verified.includes(e.kind)))all.push({date:t.release4,origin:'original',kind:t.catalog?'catalog':'recording'});
  const valid=all.filter(e=>e.origin&&stamp4(e.date)).map(e=>({...e,day:Math.floor(stamp4(e.date)/dayMs)}));
  const strong=valid.filter(e=>d.verified.includes(e.kind)).sort((a,b)=>a.day-b.day);
  if(!strong.length)return {tier:t.future5?-1:0,day:null,confidence:0};
  const first=strong[0],day=first.day;
  const conflict=strong.at(-1).day-day>d.agreementDays||valid.some(e=>e.sameRecording&&d.weak.includes(e.kind)&&['page','archive'].includes(e.kind)&&e.day<day-1);
  if(conflict)return {tier:1,day,confidence:35};
  const official=strong.some(e=>e.day===day&&e.kind==='official');
  const corroborated=new Set(strong.filter(e=>e.day-day<=d.agreementDays).map(e=>e.origin)).size>1;
  if(official||corroborated)return {tier:3,day,confidence:official?100:95};
  return {tier:2,day,confidence:first.kind==='catalog'?85:70}
 }
 function future(value){
  return typeof value==='string'&&stamp4(value,true)>Date.now()
 }
 function rank(a,r,mode){
  const p=r.plan?.public5||pack(),weights=p.dateRules?.weights||rules.weights;
  const items=a.map(t=>{
   const when=resolve(t,p),match=r.ranks.get(t.key)||0;
   let h='';try{h=provider4(t)}catch{}
   const id=profile(p,h)?.id||h,rec=nova.privateMode?null:records()[id];
   const fit=average(rec?.styles?.[r.info5?.style],p.quality[h+'@'+r.info5?.style]??50);
   const trust=average(rec?.history,p.quality[h]??50);
   const age=when.day===null?0:100/(1+(days()-when.day)/p.ageDays);
   const features=[age,match,when.confidence,fit,trust,100,t.artist&&t.title?100:50];
   const score=weights.reduce((v,w,i)=>v+w*Math.min(100,features[i]),0)/100;
   return {t,when,score,match,lane:Math.min(2,when.tier)}
  }).filter(x=>x.lane>=0);
  const tie=(x,y)=>y.match-x.match||x.t.key.localeCompare(y.t.key);
  items.sort((x,y)=>mode==='old'?(y.lane>=2)-(x.lane>=2)||(x.when.day??Infinity)-(y.when.day??Infinity)||tie(x,y):
   y.lane-x.lane||(y.when.day??-Infinity)-(x.when.day??-Infinity)||y.score-x.score||tie(x,y));
  if(r.genre14!==undefined){
   const repeats=new Map();
   for(const item of items){
    const key=[item.lane,item.when.day,musicText(item.t.artist)].join('|');
    item.repeat=repeats.get(key)||0;if(item.t.artist)repeats.set(key,item.repeat+1)
   }
   items.sort((a,b)=>a.lane===b.lane&&a.when.day===b.when.day?a.repeat-b.repeat:0)
  }
  return items.map(x=>x.t)
 }
 function popular(rows,r){
  // Rank only against the same source. Page order and missing statistics
  // must never be treated as evidence of popularity.
  const values=new Map(),keys=new Set(rows.map(t=>t.key));
  for(const counts of r.listens?.values()||[]){
   const list=[...counts].filter(([key])=>keys.has(key)).sort((a,b)=>a[1]-b[1]);
   if(list.length<2)continue;
   let start=0;
   for(let i=0;i<list.length;i++){
    if(i&&list[i][1]!==list[i-1][1])start=i;
    const k=list[i][0],v=values.get(k)||[0,0];
    v[0]+=start/(list.length-1);v[1]++;values.set(k,v)
   }
  }
  const score=t=>{const v=values.get(t.key);return v?v[0]/v[1]:-1};
  return rows.sort((a,b)=>score(b)-score(a)||(r.ranks.get(b.key)||0)-(r.ranks.get(a.key)||0)||a.key.localeCompare(b.key))
 }
 function cached(r){
  const allowedHosts=new Set(hostList(r.plan));
  for(const t of tracks.values()){
   if(!t?.links||!t.title||r.hits.size>=100)continue;
   let host;try{host=provider4(t)}catch{continue}
   if(!allowedHosts.has(host)||!allowed(r.plan,host))continue;
   const score=genreMatch13(r.query,[t.title,t.artist,t.album,cat(t)].join(' '))?85:intentRank(r,t);
   if(score){r.hits.add(t.key);r.ranks.set(t.key,score)}
  }
 }
 function portable(input,local=false){
  if(!Array.isArray(input)||input.length>200)throw Error('learning');
  const seen=new Set(),number=(x,high=1e12)=>{
   if(!Number.isFinite(x)||x<0||x>high)throw Error('range');
   return x
  };
  function mean(v){
   if(!v)return undefined;
   // Local clocks can be corrected backwards. Normalize the exported copy
   // only. Imported files still have to pass all range checks.
   const score=local&&v.mean>100&&v.mean<100+1e-10?100:v.mean;
   const day=local?Math.min(days(),v.day):v.day;
   return {mean:number(score,100),n:number(v.n,61),day:number(day,days()+1)}
  }
  return input.map(a=>{
   if(!domain(a.id)||seen.has(a.id))throw Error('source');
   seen.add(a.id);
   const item={id:a.id,history:mean(a.history),extraction:mean(a.extraction),metrics:{},styles:{}};
   for(const k of ['success','miss','ms','pages','last','duplicates','irrelevant','plays','failures'])if(Object.prototype.hasOwnProperty.call(a,k))item[k]=number(a[k],1e14);
   for(const k of genres)if(a.styles?.[k])item.styles[k]=mean(a.styles[k]);
   for(const k of metrics)if(a.metrics?.[k])item.metrics[k]=mean(a.metrics[k]);
   return item
  })
 }
 function backup(){return {learning:portable(Object.values(records()),true),chain:[]}}
 function restore(value){
  if(!Array.isArray(value.chain)||value.chain.length>4)throw Error('chain');
  const combined={...records()};
  for(const a of portable(value.learning))combined[a.id]={...combined[a.id],...a};
  return Object.values(combined).slice(-200).map(a=>JSON.stringify(a))
 }
 function transfer(op,chain=[]){
  if(!Nava.knowledge){
   if(chain.length)return Promise.reject(Error('verification'));
   return Promise.resolve({chain:[]})
  }
  return new Promise((ok,no)=>{
   const id=++serial;
   const timer=setTimeout(()=>{calls.delete(id);no(Error('timeout'))},18000);
   calls.set(id,res=>{clearTimeout(timer);calls.delete(id);res.ok?ok(res):no(Error('invalid'))});
   Nava.knowledge(id,op,JSON.stringify(chain))
  })
 }
 let consentEpoch=1,waiting=false,pendingSearch;
 function localReady(){
  waiting=false;const task=pendingSearch;pendingSearch=null;
  if(task)task()
 }
 function defer(task){
  if(!waiting)return false;
  pendingSearch=task;return true
 }
 function message(e){
  if(typeof e.data!=='string'||!e.data.startsWith('nc5:')||e.source&&e.source!==window)return;
  const header=/^nc5:(state|transfer):(\d+):/.exec(e.data);
  if(!header)return;
  let data;
  try{data=JSON.parse(e.data.slice(header[0].length))}catch{return}
  const id=+header[2];
  if(header[1]==='transfer'){calls.get(id)?.(data);return}
  if(id!==request)return;
  if(data.pack&&data.version>=state.version){
   if(active&&state.version!==data.version)cache6.clear();
   active={...data.pack,version:data.version};
   delete data.pack
  }
  const previous=state;
  if(['consent','live','structure','version'].some(key=>key in data&&data[key]!==previous[key]))consentEpoch++;
  state={...state,...data};update();
  if(state.consent&&(state.live||state.structure)&&(!previous.consent||previous.version!==state.version||
     previous.live!==state.live||previous.structure!==state.structure))restrictions();
  if(waiting)localReady()
 }
 function boot(){
  if(started||!Nava.knowledge)return;
  started=true;window.addEventListener('message',message);
  waiting=true;setTimeout(localReady,1500);
  Nava.knowledge(request=++serial,'boot','')
 }
 function sync(){
  if(state.busy||!Nava.knowledge)return;
  state.busy=true;update();Nava.knowledge(request=++serial,'manual','')
 }
 function restrictions(){
  const p=pack(),plan=readPlan();
  const ids=p.hosts.filter(h=>!allowed(plan,h)).map(h=>profile(p,h).id);
  Nava.knowledge?.(++serial,'blocked5',JSON.stringify({ids}))
 }
 function optSignal(name,value){
  if(!['structure','live'].includes(name)||value&&(!state.consent||nova.privateMode||!pack().acceptReports))return;
  consentEpoch++;state[name]=value;
  Nava.knowledge?.(++serial,name,value?'yes':'no');
  if(value)restrictions();
  update()
 }
 function consent(value){
  consentEpoch++;
  if(!value){state.live=state.structure=false;updateOffers(null)}
  state.consent=value;Nava.knowledge?.(++serial,'consent',value?'yes':'no');update()
 }
 function settings(){
  return section(L('دانش و یادگیری جست‌وجو','Search knowledge & learning'),
   prefLink('syncKnowledge','refresh',L('همگام‌سازی دانش','Sync knowledge'),'', '<span id="knowledgeStatus" role="status" aria-live="polite"></span>')+
   pref('note',L('یادگیری روی گوشی','On-device learning'),'','<span id="knowledgeLocal"></span>')+
   check('contribute5','globe',L('مشارکت در بهبود جست‌وجو','Help improve search'),state.consent,
    L('فقط آمار کلی منابع، خطاهای تکراری و پیشنهاد دامنه به نواچین می‌رسه. متن جست‌وجو فرستاده نمی‌شه. پیشنهاد سایت شخصی اجازهٔ جداگانه می‌خواد. با خاموش کردن، گزارش‌های در انتظار پاک می‌شن.',
     'Share aggregate source statistics, repeated problems and domain suggestions with NavaChin. Search terms are excluded. Personal domains need separate permission. Turning this off clears pending reports.'))+
   check('structure5','refresh',L('کمک به تشخیص تغییر قالب سایت‌ها','Help detect site layout changes'),state.structure,
    L('با روشن بودن مشارکت، بعد از بررسی چند صفحه فقط دامنه و نام نشانگرهای قالب رو می‌فرستیم. متن و آدرس صفحه فرستاده نمی‌شن.',
     'With participation on, share the domain and layout markers after several matching pages. No page text or addresses.'))+
   check('live5','note',L('گزارش روزانهٔ سلامت منابع','Daily source health reports'),state.live,
    L('با روشن بودن مشارکت، تعداد تلاش‌ها و موفقیت‌های دسترسی، تشخیص آهنگ و پخش آنلاین هر سایت فرستاده می‌شه. نام آهنگ ارسال نمی‌شه.',
     'With participation on, share daily counts of attempts and successes for access, track detection and streaming per site. No track names.')),'aqua')
 }
 function update(){
  const status=document.getElementById('knowledgeStatus');
  if(!status)return;
  const privateMode=nova.privateMode||document.getElementById('privateMode')?.checked;
  const opt=document.getElementById('contribute5');
  opt.checked=!!state.consent;opt.disabled=!Nava.knowledge||!!privateMode&&!state.consent;
  for(const name of ['structure','live']){
   const toggle=document.getElementById(name+'5');
   toggle.checked=!!state[name];
   toggle.disabled=!Nava.knowledge||!state.consent||(!state[name]&&(!!privateMode||!pack().acceptReports||!state.version))
  }
  const button=status.closest('button');
  button.disabled=!!state.busy||!Nava.knowledge;button.setAttribute('aria-busy',String(!!state.busy));
  const last=state.last?new Date(state.last).toLocaleString(en?'en-GB':'fa-IR',{month:'short',day:'numeric',year:'numeric',hour:'2-digit',minute:'2-digit'}):L('هنوز انجام نشده','Not yet');
  const errors={
   offline:['اینترنت قطع است. بعداً دوباره امتحان کن.','Offline. Try again when connected.'],
   rate:['کمی صبر کن و دوباره امتحان کن.','Please wait before trying again.'],
   ahead:['نسخهٔ گوشی جلوتر است.','Your copy is newer.'],
   invalid:['اصالت بسته تأیید نشد.','Could not verify the update.'],
   request:['به‌روزرسانی با این نسخه ممکن نیست.','This update is incompatible.'],
   damaged:['از آخرین نسخهٔ سالم استفاده می‌شود.','Using the last healthy copy.'],
   timeout:['پاسخ به‌موقع نرسید.','The request timed out.'],
   storage:['ذخیره انجام نشد. فضای گوشی را بررسی کن.','Could not save. Check free space.'],
   server:['سرویس فعلاً در دسترس نیست. جست‌وجو ادامه دارد.','Service unavailable. Search still works.']
  };
  const brief=state.busy?L('در حال همگام‌سازی…','Syncing…'):state.error?L(...(errors[state.error]||errors.server)):
   state.restored?L('بازیابی شد. برای بررسی تازگی همگام کن.','Restored. Sync to check for updates.'):
   state.last?L('در آخرین بررسی به‌روز بود','Up to date at last check'):L('آمادهٔ بررسی','Ready to check');
  status.textContent=brief+'\n'+L('آخرین همگام‌سازی موفق ','Last successful sync ')+last;
  document.getElementById('knowledgeLocal').textContent=(privateMode?L('یادگیری و ارسال در حالت خصوصی متوقف‌اند','Learning and sharing paused in private mode'):L('فعال','On'))+
   ' · '+(state.version?L('دانش ذخیره‌شده، نسخهٔ ','Saved knowledge, version ')+num(state.version):L('دانش همراه برنامه','Built-in knowledge'))+'\n'+
   L('برای دریافت اصلاحات تازه همگام کن. جست‌وجو مستقیم از گوشی انجام می‌شه.','Sync to get new fixes. Searches run directly from your phone.')
 }
 return {boot,defer,sync,consent,optSignal,playbackSource,note,refused,realTitle,offers,updateOffers,settings,update,pack,domain,pin,publicHost,allowed,analyze,order,select,searchUrl,inspect,failure,learn,played,downloaded,evidence,resolve,rank,future,popular,cached,corrected,
  transfer,backup,restore,reset:()=>{learning=null},epoch:()=>state.consent?consentEpoch:0}
})();
