import {dayNow} from './learning.mjs';
import {seed,allowedHost,current,digest,publish,reportV3,validPack} from './management.mjs';
import {pack4,seal} from './signed.mjs';

const modes5=['manual','semi','auto'];
const kinds5=['structure','empty','timeout','dns','restricted','rate','server','redirect','discover','recovered','regression'];
const fields5=['title','artist','cover','published','track'];
const exact5=(x,list)=>!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).every(k=>list.includes(k));
const path5=p=>typeof p==='string'&&/^\/[a-zA-Z0-9_%-][a-zA-Z0-9_/%.-]{0,179}$/.test(p)&&!p.includes('..');
function rules5(r){
 return exact5(r,fields5)&&Object.values(r).every(v=>typeof v==='string'&&
 /^(?:h1|time|[.#][a-zA-Z][\w-]{1,48}|json:(?:name|byArtist|image|datePublished)|meta:(?:og:title|og:image|music:musician|article:published_time)|a\.[\w-]{2,48})$/.test(v));
}
export function valid5(p){
 const cfg=p.profiles??{};
 return modes5.includes(p.mode??'semi')&&[7,14,30,60,90].includes(p.halfLife??30)
 &&exact5(cfg,p.hosts)&&new Set(p.hosts.map(h=>cfg[h]?.id??h)).size===p.hosts.length
 &&Object.values(cfg).every(s=>exact5(s,['id','former','rev','rules','last','search'])&&allowedHost(s.id)&&
 Array.isArray(s.former)&&s.former.length<=10&&s.former.every(allowedHost)&&Number.isSafeInteger(s.rev)&&s.rev>0&&
 rules5(s.rules)&&(!('last' in s)||rules5(s.last))&&(s.search===undefined||s.search===''||typeof s.search==='string'&&/^\/[a-zA-Z0-9_/-]{0,60}\?[a-zA-Z]{1,24}=\{q\}$/.test(s.search)&&!s.search.startsWith('//')));
}
const profile5=(p,h)=>p.profiles?.[h]??{id:h,former:[],rev:1,rules:{}};
export function pack5(state){
 const p=state.pack;
 const profiles=Object.fromEntries(p.hosts.map(h=>{
  const {id,rev,rules,search}=profile5(p,h);
  return [h,{id,rev,rules,...(search?{search}:{})}];
 }));
 return {...pack4(state),schema:5,profiles,ageDays:p.halfLife??30};
}
async function event5(x,req,env,s){
 const {host,kind,candidate='',attempts}=x.event||{};
 if(!exact5(x,['version','consent','window','key','event'])||x.consent!==true||typeof x.key!=='string'||!(/^[a-f0-9]{32}$/).test(x.key)||
 !exact5(x.event,['host','kind','candidate','attempts'])||!kinds5.includes(kind)||!s.pack.hosts.includes(host)||s.pack.disabled.includes(host)||
 !Number.isInteger(attempts)||attempts<3||attempts>1000||
 (['redirect','discover'].includes(kind)?(!allowedHost(candidate)||s.pack.hosts.includes(candidate)):candidate!==''))return 'invalid';
 if(!s.pack.reports)return 'paused';
 const day=dayNow();
 if(x.window!==Math.floor(day/14)||x.version!==s.version)return 'refresh';
 if(env.LEARN!=='1'||!env.GATE)return 'retry';
 if(!(await env.GATE.limit({key:req.headers.get('CF-Connecting-IP')||'unknown'})).success)return 'limited';
 const tag=await digest([day,x.key,host].join('|'));
 const r=await env.DB.prepare(`INSERT OR IGNORE INTO v5_events SELECT ?,?,?,?,?
 WHERE (SELECT count(*) FROM v5_events WHERE day=?)<200`).bind(day,tag,host,kind,candidate,day).run();
 return r.meta.changes?'received':await env.DB.prepare('SELECT 1 FROM v5_events WHERE day=? AND tag=?').bind(day,tag).first()?'duplicate':'limited';
}
// Explicit capability only. Never put path templates in legacy profile.search.
export function sourceRoutes5(pack){
 const routes={};
 const active=h=>pack.hosts.includes(h)&&!pack.disabled.includes(h)&&!pack.profiles?.[h]?.search;
 if(active('navaapp.com'))routes['navaapp.com']={adapter:'nava-v1',search:'/search/{q}?tab=nava',genre:'religious',limit:6};
 if(active('vaezin.com'))routes['vaezin.com']={adapter:'vaezin-v1',detail:'/{slug}/',archive:'/category/homepost/sokhanraniha/',genre:'religious',limit:6};
 return routes;
}
// Four bounded slots: full/delta for each wire format.
const signedSlots5=[];
export async function sync5(x,req,env){
 const fail=status=>Response.json({error:'keep-local'},{status});
 if(!exact5(x,['version','event','consent','window','key','items'])||!Number.isSafeInteger(x.version)||x.version<0)return fail(400);
 const s=await current(env.DB,env.seed);
 if(x.version>s.version)return fail(409);
 let receipt='none';
 if(Object.keys(x).length>1){
  try{receipt='event' in x?await event5(x,req,env,s):await reportV3(x,req,env,s,true)}catch{receipt='retry'}
  if(receipt==='invalid')return fail(400);
 }
 const headers={'Cache-Control':'no-store','X-Report-Status':receipt,'X-Knowledge-Version':String(s.version),'X-Feedback-Window':String(Math.floor(dayNow()/14))};
 if(x.version===s.version)return new Response(null,{status:204,headers});
 const routes=req.headers.get('X-NavaChin-Routes')==='1';
 const slot=(routes?2:0)+(x.version?1:0);
 const last5=signedSlots5[slot];
 const key=x.version+'/'+s.version;
 if(last5?.key===key&&last5.db===env.DB&&last5.sign===env.NC_SIGNING)return Response.json(last5.body,{headers});
 const full=pack5(s);
 if(routes)full.sourceRoutes=sourceRoutes5(s.pack);
 let message=full;
 if(x.version){
  const row=x.version===1?null:await env.DB.prepare('SELECT payload,checksum FROM editions WHERE version=?').bind(x.version).first();
  if(x.version===1||row&&await digest(row.payload)===row.checksum){
   const pack=x.version===1?seed(env.seed):JSON.parse(row.payload);
   if(validPack(pack)){
    const old=pack5({version:x.version,pack});
    const changes=Object.fromEntries(Object.entries(full).filter(([k,v])=>!['version','schema'].includes(k)&&JSON.stringify(v)!==JSON.stringify(old[k])));
    const delta={schema:5,version:s.version,base:x.version,changes};
    if(JSON.stringify(delta).length<JSON.stringify(full).length)message=delta;
   }
  }
 }
 const body=await seal(message,env);
 signedSlots5[slot]={key,body,db:env.DB,sign:env.NC_SIGNING};
 return Response.json(body,{headers});
}

// Only approved hosts and administrator-selected public paths reach this function.
async function inspect5(host,path){
 const url='https://'+host+path;
 const r=await fetch(url,{redirect:'manual',signal:AbortSignal.timeout(3500),headers:{Accept:'text/html'}});
 const status=r.status,backoff=r.headers.has('retry-after');
 if(r.headers.get('cf-mitigated')==='challenge')return {failure:'challenge',status};
 if(r.status>=300&&r.status<400){
  const u=new URL(r.headers.get('location')||url,url);
  return {failure:'redirect',status,candidate:u.protocol==='https:'&&u.hostname!==host&&allowedHost(u.hostname)?u.hostname:''};
 }
 if(r.status!==200||!/^text\/html\b/i.test(r.headers.get('content-type')||''))return {failure:status===200?'nonhtml':'http-'+status,status,backoff};
 const reader=r.body.getReader(), chunks=[];
 let n=0;
 try{while(n<192000){
  const {done,value}=await reader.read();if(done)break;
  const part=value.subarray(0,192000-n);n+=part.length;chunks.push(part);
 }}finally{await reader.cancel()}
 const markers={},links=new Set();
 const add=(k,v)=>{if(v&&typeof v==='string'&&v.trim()&&v.length<=500)(markers[k]??=new Set()).add(v.trim())};
 let json='',listing=false,search=false,track=false,recording=false,articles=0,restricted=false;
 const parser=new HTMLRewriter().on('script[type="application/ld+json"]',{
  element(){json=''},
  text(t){
   if(json.length<24000)json+=t.text;
   if(!t.lastInTextNode)return;
   try{
    const j=JSON.parse(json);
    for(const a of [].concat(j?.['@graph']||j).slice(0,20)){
     if(['ItemList','CollectionPage','MusicPlaylist'].includes(a?.['@type']))listing=true;
     if(a?.['@type']==='SearchResultsPage')search=true;
     if(a?.['@type']!=='MusicRecording')continue;
     recording=true;
     for(const k of ['name','byArtist','image','datePublished'])add('json:'+k,a[k]?.name||a[k]?.url||a[k]);
    }
   }catch{}
  }
 }).on('body',{element(e){
  const cls=(e.getAttribute('class')||'').split(/\s+/);
  search=cls.includes('search-results')||cls.includes('search-no-results');
  listing=listing||cls.some(x=>['archive','category','tag'].includes(x));
  track=cls.includes('single-post');
 }}).on('article',{element(){if(++articles>1)listing=true}})
 .on('input[type=password]',{element(){restricted=true}})
 .on('meta',{element(e){
  const k=e.getAttribute('property');
  if(['og:title','og:image','article:published_time','music:musician'].includes(k))add('meta:'+k,e.getAttribute('content'));
 }}).on('a[href]',{element(e){
  try{
   const u=new URL(e.getAttribute('href'),url);
   if(u.protocol!=='https:')return;
   if(u.hostname!==host){
    if(links.size<4&&allowedHost(u.hostname)&&/music|song|آهنگ/i.test(u.hostname+' '+(e.getAttribute('title')||'')))links.add(u.hostname);
   }else for(const c of (e.getAttribute('class')||'').split(/\s+/))if(/^[\w-]{2,48}$/.test(c)&&/track|song|music/i.test(c))add('a.'+c,u.pathname);
  }catch{}
 }});
 for(const tag of ['h1','time','span','div','img','h2']){
  let keys=[],value='';
  parser.on(tag,{
   element(e){
    keys=[...(tag==='h1'||tag==='time'?[tag]:[]),...(e.getAttribute('class')||'').split(/\s+/).map(c=>'.'+c),'#'+(e.getAttribute('id')||'')].filter(k=>['time','h1'].includes(k)||/^[.#][a-zA-Z][\w-]{1,48}$/.test(k)&&/title|artist|singer|date|cover/i.test(k));
    value=e.getAttribute('datetime')||e.getAttribute('src')||'';
    const own=keys;
    if(tag==='img')own.forEach(k=>add(k,value));
    else e.onEndTag(()=>{if(keys===own)own.forEach(k=>add(k,value));keys=[]});
   },text(t){if(keys.length&&value.length<500&&!value.startsWith('http')&&tag!=='time')value+=t.text}
  });
 }
 await parser.transform(new Response(new Blob(chunks))).arrayBuffer();
 return restricted?{failure:'challenge',status}:{markers,links:[...links],listing,search,track,recording};
}
export function infer5(pages,old){
 const failure=pages.find(p=>p.failure);
 if(failure)return failure;
 const common=Object.keys(pages[0].markers).filter(k=>pages.every(p=>p.markers[k]?.size===1)&&new Set(pages.map(p=>[...p.markers[k]][0])).size>=2);
 const patterns={title:/^json:name$|^meta:og:title$|^[.#].*title|^h1$/i,artist:/byArtist|musician|artist|singer/i,cover:/image|cover/i,published:/date|^time$|published_time/i,track:/^a\./};
 const rules={};
 for(const k of fields5){
  const matches=common.filter(c=>patterns[k].test(c)&&(k==='track'||!c.startsWith('a.')));
  const best=matches.find(c=>c===old[k])||matches.find(c=>c.startsWith('json:'))||matches[0];
  if(best)rules[k]=best;
 }
 const safe=Object.keys(rules).length>0&&Object.entries(rules).every(([k,v])=>({title:'json:name',artist:'json:byArtist',cover:'json:image',published:'json:datePublished'})[k]===v);
 return {rules,safe,missing:Object.keys(old).filter(k=>!common.includes(old[k])),
 links:[...new Set(pages.flatMap(p=>p.links||[]))].slice(0,5)};
}
function set5(p,h,rules){
 const a=profile5(p,h);
 (p.profiles??={})[h]={...a,last:a.rules,rules,rev:a.rev+1};
}
async function probe5(db,s,h,paths,inspect=inspect5){
 const p=s.pack,a=profile5(p,h);
 if(!p.hosts.includes(h)||p.disabled.includes(h)||!Array.isArray(paths)||paths.length!==3||!paths.every(path5)||new Set(paths).size!==3)throw Error('input');
 const result=await reviewPages5(h,paths,a.rules,inspect);
 await db.prepare('INSERT OR REPLACE INTO v5_probes VALUES(?,?,?,?,?)').bind(h,JSON.stringify(paths),dayNow(),s.version,JSON.stringify(result)).run();
 return result;
}
export async function maintain5(db,seed,inspect){
 const day=dayNow();
 await db.prepare('DELETE FROM live_health WHERE day<?').bind(day-13).run();
 await db.prepare('DELETE FROM structure_signals WHERE day<?').bind(day-13).run();
 await db.prepare('DELETE FROM v5_events WHERE day<?').bind(day-13).run();
 const s=await current(db,seed),p=s.pack;
 const active=p.hosts.filter(h=>!p.disabled.includes(h));
 const usage=await db.prepare('SELECT count(*) AS n FROM v5_events WHERE day=?').bind(day).first();
 const reports=await db.prepare('SELECT max(slot) AS n FROM observations WHERE day=?').bind(day).first();
 if(usage.n>=170||reports.n>=850)return;
 const rows=(await db.prepare(`SELECT p.*, count(e.tag) AS alerts FROM v5_probes p LEFT JOIN v5_events e
 ON e.host=p.host AND e.day>=? AND e.kind IN ('structure','regression','empty')
 WHERE p.checked<? AND coalesce(json_extract(p.result,'$.failure'),'') NOT IN ('http-403','http-401','http-429','challenge') AND coalesce(json_extract(p.result,'$.local'),0)=0 AND p.host IN (SELECT value FROM json_each(?)) GROUP BY p.host HAVING alerts>0 OR p.checked<=? ORDER BY p.checked LIMIT 3`).bind(day-2,day,JSON.stringify(active),day-7).all()).results;
 for(const row of rows){
  const h=row.host;
  if(!p.hosts.includes(h)||p.disabled.includes(h)||(!row.alerts&&row.checked>day-7))continue;
  const r=await probe5(db,s,h,JSON.parse(row.paths),inspect);
  const a=profile5(p,h);
  if((p.mode??'semi')==='manual'||r.failure||r.samples.some(o=>o.kind!=='track'))continue;
  const previous=JSON.parse(row.result);
  if(row.base!==s.version)continue;
  // A report only schedules revalidation. Both independent probes must
  // lose a required field and recover every selector of the last parser.
  if(a.last?.title&&previous.missing?.length&&r.missing.length&&
     r.missing.some(k=>['title','artist'].includes(k)&&previous.missing.includes(k))&&
     Object.entries(a.last).every(([k,v])=>r.rules[k]===v&&previous.rules?.[k]===v)){
   (p.profiles??={})[h]={...a,rules:a.last,rev:a.rev+1};delete p.profiles[h].last;
   await publish(db,s.version,p,'protect');return;
  }
  const stable=previous.rules&&JSON.stringify(previous.rules)===JSON.stringify(r.rules)&&row.base===s.version;
  const compatible=Object.keys(a.rules).every(k=>r.rules[k]);
  if(stable&&r.safe&&compatible&&r.rules.title&&r.rules.artist&&
   (p.mode==='auto'||!Object.keys(a.rules).length)&&JSON.stringify(a.rules)!==JSON.stringify(r.rules)){
   set5(p,h,r.rules);
   await publish(db,s.version,p,'repair');return;
  }
 }
}
export async function dashboard5(db,version){
 const day=dayNow();
 const events=(await db.prepare(`SELECT host,kind,candidate,count(*) AS n,max(day) AS recent FROM v5_events WHERE day>=? GROUP BY host,kind,candidate ORDER BY n DESC,recent DESC LIMIT 200`).bind(day-13).all()).results;
 const probes=(await db.prepare('SELECT * FROM v5_probes ORDER BY checked DESC LIMIT 100').all()).results.map(r=>({...r,paths:JSON.parse(r.paths),result:JSON.parse(r.result)}));
 const rejected=(await db.prepare("SELECT host FROM v5_review WHERE status='reject'").all()).results.map(r=>r.host);
 const used=(await db.prepare('SELECT count(*) AS n FROM v5_events WHERE day=?').bind(day).first()).n;
 const health=(await db.prepare(`SELECT host,kind,max(day) AS recent,count(*) AS n
 FROM v5_events WHERE day>=? AND kind NOT IN ('discover','redirect') GROUP BY host,kind ORDER BY recent DESC,n DESC`).bind(day-13).all()).results;
 return {events,probes,rejected,used,health,live:await liveSummary(db,day),patterns:await patternGroups(db,version)};
}
export async function action5(db,s,x){
 const {pack:p,version}=s,h=x.host,c=x.candidate;
 if(x.action==='reject5'&&allowedHost(c)){
  await db.prepare('INSERT OR REPLACE INTO v5_review VALUES(?,?,?)').bind(c,'reject',dayNow()).run();return {ok:true};
 }
 if(!p.hosts.includes(h))throw Error('input');
 const a=profile5(p,h);
 if(x.action==='diagnose5'){
  if(!path5(x.path)||p.disabled.includes(h)||/\.(mp3|wav|flac|mp4|ogg|m4a)$/i.test(x.path))throw Error('input');
  return outcome5(x.path,await inspectOne5(h,x.path,inspect5));
 }
 if(x.action==='pattern5'){
  if(p.disabled.includes(h)||!p.reports||!standardPattern('track',x.rules)||!x.rules.artist)throw Error('input');
  const match=(await patternGroups(db,version)).find(g=>g.host===h&&g.rev===a.rev&&g.kind==='track'&&g.pattern===JSON.stringify(x.rules));
  if(!match||match.votes<3||match.days<2)throw Error('conflict');
  set5(p,h,{...a.rules,...x.rules});
  return publish(db,version,p,'pattern5');
 }
 if(x.action==='stop5'){await db.prepare('DELETE FROM v5_probes WHERE host=?').bind(h).run();return {ok:true}}
 if(x.action==='probe5')return probe5(db,s,h,x.paths);
 if(x.action==='move5'&&allowedHost(c)&&!p.hosts.includes(c)){
  p.hosts[p.hosts.indexOf(h)]=c;
  p.disabled=p.disabled.map(v=>v===h?c:v);
  p.quality=Object.fromEntries(Object.entries(p.quality).map(([k,v])=>[k.split('@')[0]===h?c+k.slice(h.length):k,v]));
  (p.profiles??={})[c]={...a,former:[...a.former,h].slice(-10),rev:a.rev+1};
  delete p.profiles[h];
 }else if(x.action==='back5'&&a.last)set5(p,h,a.last);
 else if(x.action==='apply5'){
  const row=await db.prepare('SELECT * FROM v5_probes WHERE host=?').bind(h).first();
  if(!row||row.base!==version||row.checked<dayNow()-7)throw Error('conflict');
  const r=JSON.parse(row.result);
  if(!r.rules?.title||JSON.stringify(r.rules)!==JSON.stringify(x.rules))throw Error('input');
  set5(p,h,r.rules);
 }else throw Error('input');
 return publish(db,version,p,x.action);
}

// Reports describe only supported, standard metadata observed during ordinary use.
// Never accept page contents, query strings, arbitrary selectors or fetch targets.
const standardFields={
 title:['json:name','meta:og:title','h1'],
 artist:['json:byArtist','meta:music:musician'],
 cover:['json:image','meta:og:image'],
 published:['json:datePublished','meta:article:published_time','time']
};
function standardPattern(kind,rules){
 return ['track','category','remix','search'].includes(kind)&&exact5(rules,Object.keys(standardFields))&&
 !!rules.title&&Object.entries(rules).every(([k,v])=>standardFields[k].includes(v));
}
export async function receivePattern(x,request,env,base){
 const respond=(status,receipt)=>Response.json({receipt},{status,headers:{'Cache-Control':'no-store'}});
 if(!exact5(x,['host','version','rev','window','key','consent','samples','kind','rules'])||
 x.consent!==true||!allowedHost(x.host)||!Number.isSafeInteger(x.version)||x.version<1||
 !Number.isSafeInteger(x.rev)||x.rev<1||!Number.isSafeInteger(x.window)||
 typeof x.key!=='string'||!/^[a-f0-9]{32}$/.test(x.key)||
 !Number.isInteger(x.samples)||x.samples<3||x.samples>1000||!standardPattern(x.kind,x.rules))return respond(400,'invalid');
 if(env.LEARN!=='1'||!env.GATE)return respond(503,'retry');
 if(!(await env.GATE.limit({key:request.headers.get('CF-Connecting-IP')||'unknown'})).success)return respond(429,'limited');
 const day=dayNow(),s=await current(env.DB,base),h=x.host;
 if(!s.pack.reports)return respond(200,'paused');
 if(!s.pack.hosts.includes(h)||s.pack.disabled.includes(h))return respond(400,'invalid');
 if(x.window!==Math.floor(day/14)||x.version!==s.version||x.rev!==profile5(s.pack,h).rev)return respond(409,'refresh');
 const pattern=JSON.stringify(Object.fromEntries(Object.keys(standardFields).filter(k=>x.rules[k]).map(k=>[k,x.rules[k]])));
 const tag=await digest(['structure',day,x.key,h,x.kind].join('|'));
 const r=await env.DB.prepare(`INSERT OR IGNORE INTO structure_signals SELECT ?,?,?,?,?,?,?
 WHERE (SELECT count(*) FROM structure_signals WHERE day=?)<100`).bind(day,tag,h,x.rev,x.version,x.kind,pattern,day).run();
 if(r.meta.changes)return respond(200,'received');
 return await env.DB.prepare('SELECT 1 FROM structure_signals WHERE day=? AND tag=?').bind(day,tag).first()?respond(200,'duplicate'):respond(429,'limited');
}
async function patternGroups(db,version){
 return (await db.prepare(`SELECT host,rev,kind,pattern,count(*) AS votes,count(DISTINCT day) AS days
 FROM structure_signals WHERE day>=? AND base=? GROUP BY host,rev,kind,pattern
 ORDER BY votes DESC,days DESC LIMIT 100`).bind(dayNow()-13,version).all()).results;
}
export function identifyPage(path,page){
 let slug=path;
 try{slug=decodeURIComponent(path)}catch{}
 const parts=slug.toLowerCase().split('/').filter(Boolean);
 if(page.search||/^(search|جستجو|جست‌وجو)$/.test(parts[0]))return 'search';
 if(!page.listing&&(page.markers?.['json:name']||page.recording))return 'track';
 const remix=parts.some(t=>/^(remix|remixes|ریمیکس|ریمکس)$/.test(t));
 if(remix&&(page.listing||parts.length===1||parts.includes('page')||parts.includes('category')))return 'remix';
 if(page.listing||['category','tag','genre','دسته'].includes(parts[0]))return 'category';
 if(page.track||Object.keys(page.markers||{}).some(k=>/artist|singer|musician/i.test(k)))return 'track';
 return 'unknown';
}
async function inspectOne5(h,path,inspect){
 try{return await inspect(h,path)}catch(e){return {failure:e.name==='TimeoutError'?'timeout':'unreachable'}}
}
function outcome5(path,page){
 const kind=identifyPage(path,page);
 return {kind,failure:page.failure||null,status:page.status??(page.failure?null:200),
  evidence:page.failure?'none':page.listing||page.recording||page.track||page.search?'html':'hint',
  fields:Object.keys(page.markers||{}).length};
}
export async function reviewPages5(h,paths,old,inspect=inspect5){
 const samples=[],pages=[];
 let pause=false;
 for(const path of paths){
  const page=pause?{failure:'skipped'}:await inspectOne5(h,path,inspect);
  samples.push(outcome5(path,page));pages.push(page);
  if(['http-401','http-429','challenge'].includes(page.failure)||page.backoff)pause=true;
 }
 const fail=pages.find(x=>x.failure);
 const local=samples.some(o=>['http-403','http-401','challenge'].includes(o.failure));
 const list=samples.some(o=>['category','remix','search'].includes(o.kind));
 const candidate=pages.find(x=>x.candidate)?.candidate;
 if(fail||list)return {samples,local,failure:fail?.failure||'listing',...(candidate?{candidate}:{})};
 return {...infer5(pages,old),samples,local:false};
}

// Separate from ranking and repair evidence. A batch contains counters only.
export async function receiveLive(x,request,env,base){
 const replyLive=(status,receipt)=>Response.json({receipt},{status,headers:{'Cache-Control':'no-store'}});
 const invalid=()=>replyLive(400,'invalid');
 if(!exact5(x,['version','day','key','consent','items'])||x.consent!==true||
 !Number.isSafeInteger(x.version)||x.version<1||!Number.isSafeInteger(x.day)||
 typeof x.key!=='string'||!/^[a-f0-9]{32}$/.test(x.key)||!Array.isArray(x.items)||!x.items.length||x.items.length>12)return invalid();
 const seen=new Set(),items=[];
 for(const item of x.items){
  if(!exact5(item,['host','requests','access','parsed','starts','played']))return invalid();
  const {host,requests,access,parsed,starts,played}=item;
  if(typeof host!=='string'||!allowedHost(host)||seen.has(host)||
   ![requests,access,parsed,starts,played].every(n=>Number.isInteger(n)&&n>=0&&n<=20)||
   access>requests||parsed>access||played>starts||requests+starts===0)return invalid();
  seen.add(host);
  items.push({host,requests,access,parsed,starts,played});
 }
 if(env.LEARN!=='1'||!env.GATE)return replyLive(503,'retry');
 if(!(await env.GATE.limit({key:request.headers.get('CF-Connecting-IP')||'unknown'})).success)return replyLive(429,'limited');
 const day=dayNow(),s=await current(env.DB,base);
 if(!s.pack.reports)return replyLive(200,'paused');
 if(x.day!==day||x.version!==s.version)return replyLive(409,'refresh');
 if(items.some(i=>!s.pack.hosts.includes(i.host)||s.pack.disabled.includes(i.host)))return invalid();
 const tag=await digest(['live',day,x.key].join('|'));
 const r=await env.DB.prepare(`INSERT OR IGNORE INTO live_health SELECT ?,?,?
 WHERE (SELECT count(*) FROM live_health WHERE day=?)<100`).bind(day,tag,JSON.stringify(items),day).run();
 if(r.meta.changes)return replyLive(200,'received');
 return await env.DB.prepare('SELECT 1 FROM live_health WHERE day=? AND tag=?').bind(day,tag).first()?replyLive(200,'duplicate'):replyLive(429,'limited');
}
async function liveSummary(db,day){
 return (await db.prepare(`SELECT json_extract(i.value,'$.host') host,max(l.day) recent,count(*) batches,
 sum(json_extract(i.value,'$.requests')) requests,sum(json_extract(i.value,'$.access')) access,
 sum(json_extract(i.value,'$.parsed')) parsed,sum(json_extract(i.value,'$.starts')) starts,
 sum(json_extract(i.value,'$.played')) played
 FROM live_health l,json_each(l.items) i WHERE l.day BETWEEN ? AND ? GROUP BY host`).bind(day-13,day).all()).results;
}
