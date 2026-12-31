function begin(isSearch,more=false,intent=null,skipExisting6=false,voiceQuery=null){
 ++resolveTicket;
 const ticket5=resolveTicket;
 if(isSearch&&!more&&Knowledge5.defer(()=>{if(resolveTicket===ticket5)begin(true,false,intent,skipExisting6,voiceQuery)}))return;
 let raw=(isSearch?query:site).trim().slice(0,isSearch?480:2048),direct=null;
 if(!more){
  let link;
  try{link=new URL(raw.includes('://')?raw:'https://'+raw)}catch{}
  if(link&&linkedService(link)){
   if(link.origin===rjBase)direct=rjArtist(link.href);
   const term=publicQuery(link);
   if(!term)return resolveTitle(link);
   isSearch=true;raw=query=term;intent=null
  }
  if(isSearch&&/^https:\/\//i.test(raw)){site=raw;isSearch=false}
 }
 const sourcePlan=more?result.plan:readPlan();
 if(!more)Knowledge5.select(sourcePlan);
 const info5=more?result.info5:isSearch?Knowledge5.analyze(raw,intent,sourcePlan.public5):null;
 const priority4=more?result.priority:isSearch?Knowledge5.order(sourcePlan,info5):[];
 const q=isSearch?raw:'';
 let seeds=[],todo=[],plan=null;
 if(more){todo=result.todo.slice();seeds=[...result.seeds]}
 else if(isSearch){
  if(!musicText(q))return toast(L('یه اسم وارد کن','Enter a name'));
  if(!nova.privateMode){historyList=[q,...historyList.filter(s=>s!==q)].slice(0,12);save('history',historyList)}
  intent=info5.intent;
  const term=intent?.text||info5.q;
  plan=languagePlan(term,intent,info5);
  const rawFallback=!plan.focused&&!info5.download&&norm(q)!==norm(term);
  if(rawFallback)plan.variants.unshift(q);
  const hosts=priority4.filter(h=>sourceOn(sourcePlan,h));
  seeds=hosts.filter(h=>!(h in directories)).map(h=>'https://'+h);
  // An album index can omit the artist or use a different stage name.
  // Search by the album title, then verify both fields in intentRank.
  const primary=intent?.kind==='album'&&intent.title?intent.title:
   intent?.artist&&intent.title?[intent.artist,intent.title].join(' '):term;
  // For a known URL layout use the likely song page in the host's own
  // priority slot. Keep site search available even if that page is absent.
  const paths=plan.pages.filter(u=>seeds.includes(new URL(u).origin)&&!sourcePlan.extractors[new URL(u).hostname]?.search);
  const first=new Map();
  for(const path of paths)if(!first.has(new URL(path).hostname))first.set(new URL(path).hostname,path);
  const search=h=>'https://'+h+(h in directories?'/':'/?s='+enc(primary));
  const jobs=hosts.map(h=>first.get(h)||search(h));
  plan.directPages=new Set(paths);
  todo=[...new Set([...jobs.slice(0,4),...hosts.slice(0,4).filter(h=>first.has(h)).map(search),
   ...jobs.slice(4),...paths,...hosts.filter(h=>first.has(h)).map(search),
   ...(rawFallback?seeds.slice(0,3).map(s=>s+'/?s='+enc(q)):[])])]
 }else{
  if(!site)return siteWarning(L('اول آدرس سایت یا فایل رو وارد کن.','Enter a site or file address first.'));
  const url=/[\u202a-\u202e\u2066-\u2069]/.test(site)?'':cleanURL(site.includes('://')?site:'https://'+site);
  if(!url||!new URL(url).hostname.includes('.'))return siteWarning(L('آدرس معتبر وارد کن. لینک باید با HTTPS باز بشه.','Enter a valid address that supports HTTPS.'));
  site=url;todo=[url];
  if(!nova.privateMode&&!/\.mp4$/i.test(new URL(url).pathname)){sources=[url,...sources.filter(s=>s!==url)].slice(0,30);save('sources',sources)}
 }
 if(run)stopSearch();
 const r={query:more?result.query:q,tab:isSearch?1:2,todo,continuing:more,seeds:new Set(seeds),pages:0,errors:0,dead:0,fresh:0,urls:new Set(),depth:nova.depth,max:isSearch?searchBudget(nova.depth):opt.depth,probes:more?result.probes.slice():[],visited:more?result.visited:new Set(),queued:new Set(todo),hits:more?result.hits:new Set()};
 if(more){
  r.albumSizes=result.albumSizes;r.listens=result.listens;r.providers=result.providers;
  r.verified5=result.verified5;r.confirmed5=result.confirmed5;
  r.routeWords677=result.routeWords677;r.vaezTerm=result.vaezTerm;r.routeStats677=result.routeStats677
 }
 r.directPages=more?result.directPages:plan?.directPages;
 r.details5=more?result.details5:new Set();
 r.plan=sourcePlan;r.info5=info5;r.consent5=Knowledge5.epoch();r.todo=r.todo.filter(u=>allowedSearch(r,u));
 r.meta=more?result.meta:new Map();r.hints=new Set();r.expanded=0;r.direct=direct;r.collection=new Set();
 r.hiddenKeys=more?result.hiddenKeys:new Set();
 r.ranks=more?result.ranks:new Map();
 r.intent=more?result.intent:intent;
 const genreIndex=info5?.category??-1;
 if(genreIndex>=0)r.intent=null;
 r.term=more?result.term:plan?.subject||r.intent?.text||info5?.q||r.query;
 r.english=more?result.english:plan?.english;
 r.downloadTerm=more?result.downloadTerm:plan?.download;
 r.priority=priority4;
 r.observations=isSearch&&!nova.privateMode?new Map():null;
 r.latest=r.intent?.kind==='artist'&&/جدید|تازه|latest/i.test(r.query);
 r.proofs=more?result.proofs:new Map();r.identities=more?result.identities:new Map();
 r.words=musicWords(r.term);r.variants=more?result.variants:plan?.variants||searchVariants(r.query);
 r.alternates=more?result.alternates:new Set();
 r.strong=more&&result.strong;r.exact=more&&result.exact;
 if(isSearch){
  r.local13=more?result.local13:[];
  if(!more){
   if(plan.focused)focusSearch(r);
   else plan13(r,plan.finglish);
   sort='new';
   r.todo=[...new Set(r.todo.map(u=>Knowledge5.searchUrl(r.plan,u)))];
   plan677(r);spreadRequests(r);
   r.queued=new Set(r.todo);
   if(!economy6)r.max=Math.max(r.max,Math.min(42,r.priority.length+8))
  }else{r.forms13=result.forms13;r.feeds14=result.feeds14;r.genre14=result.genre14;r.genreChildren=result.genreChildren;r.genreDates=result.genreDates}
  if(Nava.network()==='offline'||!priority4.length){r.todo=[];r.probes=[];r.offline13=true;Knowledge5.cached(r)}
  else if(voiceQuery===q&&genreIndex<0&&(!r.intent||r.intent.kind==='song'))r.autoSong=true
 }
 r.radar=new SearchActivity(r,more?result.radar:null);
 run=r;
 if(q&&r.genre14===undefined&&!r.offline13&&!more&&!skipExisting6&&!sourcePlan.off.length&&!sourcePlan.removed.length){
  const eligible=t=>t?.source?.startsWith('https://')&&seeds.includes('https://'+safeHost(t.source));
  const indexed=typeof Store5==='undefined'?[]:Store5.lookup(r.intent).map(k=>tracks.get(k)).filter(eligible);
  // Online discovery still runs even for a cached exact match.
  for(const t of indexed.length?indexed:tracks.values())if(eligible(t))candidate(r,t);
  r.probes.sort((a,b)=>b.rank-a.rank)
 }
 scope=r.hits;result=null;discover(r);go(r.tab)
}
function finish(r,stopped=false){
 if(stopped?run||result||!r.cancelled5:run!==r)return;
 const chosen=r.autoSong&&!stopped?widgetChoice(r):null;
 r.radar.seal(r);
 if(r.query)Knowledge5.learn(r);
 learn4(r);
 $('#novaStatus').textContent=(stopped?L('جستجو متوقف شد · ','Stopped · '):'')+
  num(r.hits.size)+L(' آهنگ پیدا شد',' tracks found')+
  (r.local13?.length?' · '+num(r.local13.length)+L(' روی گوشی',' on device'):'');
 
 result=r;run=null;persist();updateLive();
 if(r.autoSong&&!chosen)toast(L('آهنگ را از بین نتیجه‌ها انتخاب کن.','Choose a track from the results.'));
 if(chosen){
  r.autoSong=false;
  launchList([{key:chosen.key,title:[chosen.artist,chosen.title].filter(Boolean).join(' – '),url:chosen.links[best(chosen)]}],0,false,true)
 }
 if(tab===r.tab||tab===4)results(true)
}
