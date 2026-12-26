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
let last5;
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
 const key=x.version+'/'+s.version;
 if(last5?.key===key&&last5.db===env.DB&&last5.sign===env.NC_SIGNING)return Response.json(last5.body,{headers});
 const full=pack5(s);
 let message=full;
 if(x.version){
  const row=await env.DB.prepare('SELECT payload,checksum FROM editions WHERE version=?').bind(x.version).first();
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
 last5={key,body,db:env.DB,sign:env.NC_SIGNING};
 return Response.json(body,{headers});
}

// Only approved hosts and administrator-selected public paths reach this function.
async function inspect5(host,path){
 const url='https://'+host+path;
 const r=await fetch(url,{redirect:'manual',signal:AbortSignal.timeout(3500),headers:{Accept:'text/html'}});
 if(r.status>=300&&r.status<400){
  const u=new URL(r.headers.get('location')||url,url);
  return {failure:'redirect',candidate:u.protocol==='https:'&&u.hostname!==host&&allowedHost(u.hostname)?u.hostname:''};
 }
 if(r.status!==200||!/^text\/html\b/i.test(r.headers.get('content-type')||''))return {failure:'http-'+r.status};
 const reader=r.body.getReader(), chunks=[];
 let n=0;
 try{while(n<192000){
  const {done,value}=await reader.read();if(done)break;
  const part=value.subarray(0,192000-n);n+=part.length;chunks.push(part);
 }}finally{await reader.cancel()}
 const markers={},links=new Set();
 const add=(k,v)=>{if(v&&typeof v==='string'&&v.trim()&&v.length<=500)(markers[k]??=new Set()).add(v.trim())};
 let json='';
 const parser=new HTMLRewriter().on('script[type="application/ld+json"]',{
  element(){json=''},
  text(t){
   if(json.length<24000)json+=t.text;
   if(!t.lastInTextNode)return;
   try{
    const j=JSON.parse(json);
    for(const a of [].concat(j?.['@graph']||j).slice(0,20)){
     if(a?.['@type']!=='MusicRecording')continue;
     for(const k of ['name','byArtist','image','datePublished'])add('json:'+k,a[k]?.name||a[k]?.url||a[k]);
    }
   }catch{}
  }
 }).on('meta',{element(e){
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
 return {markers,links:[...links]};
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
 const pages=[];
 for(const path of paths){
  try{pages.push(await inspect(h,path))}catch{pages.push({failure:'unreachable'})}
  if(pages.at(-1).failure)break;
 }
 const result=infer5(pages,a.rules);
 await db.prepare('INSERT OR REPLACE INTO v5_probes VALUES(?,?,?,?,?)').bind(h,JSON.stringify(paths),dayNow(),s.version,JSON.stringify(result)).run();
 return result;
}
export async function maintain5(db,seed,inspect){
 const day=dayNow();
 await db.prepare('DELETE FROM v5_events WHERE day<?').bind(day-13).run();
 const s=await current(db,seed),p=s.pack;
 const active=p.hosts.filter(h=>!p.disabled.includes(h));
 const usage=await db.prepare('SELECT count(*) AS n FROM v5_events WHERE day=?').bind(day).first();
 const reports=await db.prepare('SELECT max(slot) AS n FROM observations WHERE day=?').bind(day).first();
 if(usage.n>=170||reports.n>=850)return;
 const rows=(await db.prepare(`SELECT p.*, count(e.tag) AS alerts FROM v5_probes p LEFT JOIN v5_events e
 ON e.host=p.host AND e.day>=? AND e.kind IN ('structure','regression','empty')
 WHERE p.checked<? AND p.host IN (SELECT value FROM json_each(?)) GROUP BY p.host HAVING alerts>0 OR p.checked<=? ORDER BY p.checked LIMIT 3`).bind(day-2,day,JSON.stringify(active),day-7).all()).results;
 for(const row of rows){
  const h=row.host;
  if(!p.hosts.includes(h)||p.disabled.includes(h)||(!row.alerts&&row.checked>day-7))continue;
  const r=await probe5(db,s,h,JSON.parse(row.paths),inspect);
  const a=profile5(p,h);
  if((p.mode??'semi')==='manual'||r.failure)continue;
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
export async function dashboard5(db){
 const day=dayNow();
 const events=(await db.prepare(`SELECT host,kind,candidate,count(*) AS n,max(day) AS recent FROM v5_events WHERE day>=? GROUP BY host,kind,candidate ORDER BY n DESC,recent DESC LIMIT 200`).bind(day-13).all()).results;
 const probes=(await db.prepare('SELECT * FROM v5_probes ORDER BY checked DESC LIMIT 100').all()).results.map(r=>({...r,paths:JSON.parse(r.paths),result:JSON.parse(r.result)}));
 const rejected=(await db.prepare("SELECT host FROM v5_review WHERE status='reject'").all()).results.map(r=>r.host);
 const used=(await db.prepare('SELECT count(*) AS n FROM v5_events WHERE day=?').bind(day).first()).n;
 const health=(await db.prepare(`SELECT host,kind,max(day) AS recent,count(*) AS n
 FROM v5_events WHERE day>=? AND kind NOT IN ('discover','redirect') GROUP BY host,kind ORDER BY recent DESC,n DESC`).bind(day-13).all()).results;
 return {events,probes,rejected,used,health};
}
export async function action5(db,s,x){
 const {pack:p,version}=s,h=x.host,c=x.candidate;
 if(x.action==='reject5'&&allowedHost(c)){
  await db.prepare('INSERT OR REPLACE INTO v5_review VALUES(?,?,?)').bind(c,'reject',dayNow()).run();return {ok:true};
 }
 if(!p.hosts.includes(h))throw Error('input');
 const a=profile5(p,h);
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
