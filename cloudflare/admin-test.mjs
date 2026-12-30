import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import worker,{digest,dayNow,daily,current,validPack} from './runtime.js';
import data from './knowledge.json' with {type:'json'};
const sql=new DatabaseSync(':memory:');
sql.exec(readFileSync('schema.sql','utf8'));
const DB={prepare:q=>({bind:(...args)=>({
  run:()=>({meta:sql.prepare(q).run(...args)}),
  first:()=>sql.prepare(q).get(...args),
  all:()=>({results:sql.prepare(q).all(...args)})
}),first:()=>sql.prepare(q).get(),all:()=>({results:sql.prepare(q).all()})})};
const gate={limit:()=>({success:true})};
const proof='a'.repeat(64);
const env={ADMIN_SALT:'unit-test',DB,LEARN:'1',ADMIN_MODE:'1',AUTH:gate,GATE:gate,ADMIN_HASH:await digest(proof)};
let cookie='';
const call=(body,path='/admin/api',value=cookie)=>worker.fetch(new Request('https://localhost'+path,{
 method:'POST',headers:{Origin:'https://localhost',Cookie:value,'Content-Type':'application/json'},body:JSON.stringify(body)}),env);
const login=remember=>call({proof,remember},'/admin/login');
const saved=await login(true);
assert.match(saved.headers.get('Set-Cookie'),/HttpOnly; SameSite=Strict; Max-Age=2592000/);
cookie=saved.headers.get('Set-Cookie').split(';')[0];
assert.equal((await call({action:'read'})).status,200);
await call({},'/admin/logout');
assert.equal((await call({action:'read'})).status,401);
const tmp=await login(false);
assert(!tmp.headers.get('Set-Cookie').includes('Max-Age'));
cookie=tmp.headers.get('Set-Cookie').split(';')[0];
sql.exec("UPDATE admin_sessions SET expires=0");
assert.equal((await call({action:'read'})).status,401);
cookie=(await login(false)).headers.get('Set-Cookie').split(';')[0];
const read=async()=>await (await call({action:'read'})).json();
assert.equal((await call({action:'read'},'/admin/api','wrong')).status,401);
const s=await read();
assert.equal(s.version,1);assert(validPack(s.pack));
const sync=x=>call(x,'/v3/sync');
assert.equal((await sync({version:1})).status,204);
assert.equal((await sync({version:0})).status,200);
const edit={action:'save',version:1,pack:{...s.pack,automatic:true}};
assert.equal((await call({...edit,pack:{...s.pack,hosts:['127.0.0.1']}})).status,400);
assert.equal((await call(edit)).status,200);
assert.equal((await call(edit)).status,409);
const day=dayNow(),host=s.pack.hosts[0], k=host+'@pop';
const input={version:2,consent:true,window:Math.floor(day/14),key:'a'.repeat(32),items:[{host,genre:'pop',trials:40,hits:36}]};
assert.equal((await sync({...input,query:'text'})).status,400);
assert.equal((await sync(input)).headers.get('X-Report-Status'),'received');
for(let i=0;i<50;i++)sql.prepare('INSERT INTO observations VALUES(?,?,?,?)').run('demo'+i,day-1-i%5,i+1,JSON.stringify([[k,9],[host,8]]));
await daily(DB,data);
const after=await read();
assert.equal(after.version,3);assert.equal(after.pack.quality[k],53);
assert.equal(after.backups.length,1);
await daily(DB,data);
const r=await read();
assert.equal(r.version,3);
assert.equal(r.review.items[k].count,50);
assert.equal((await call({action:'review',keys:[host],accept:false,version:3,day})).status,200);
assert.equal((await read()).review.items[host],undefined);
assert.equal((await call({action:'review',keys:[k],accept:true,version:3,day})).status,200);
assert.equal((await read()).version,4);
assert.equal((await call({action:'restore',kind:'day',id:day,version:4})).status,200);
assert.deepEqual((await read()).pack,s.pack);
sql.exec("UPDATE editions SET payload='broken' WHERE version=5");
assert.equal((await current(DB,data)).version,6);
assert.equal((await call({action:'import',version:6,pack:s.pack,checksum:'oops'})).status,400);
assert.equal((await call({action:'import',version:6,pack:s.pack,checksum:await digest(JSON.stringify(s.pack))})).status,200);
assert.equal((await read()).version,7);
console.log('Admin authentication, v3, genre scores, automatic limits, moderation, backup and recovery passed');
const edited=await read();
const disabled={...edited.pack,reports:false};
assert.equal((await call({action:'save',version:7,pack:disabled})).status,200);
assert.equal((await sync(input)).headers.get('X-Report-Status'),'paused');
assert.equal((await sync({version:0})).status,200);
assert.equal((await call({action:'save',version:8,pack:s.pack})).status,200);
for(const [i,minimum] of [[700,24],[850,48],[950,1001]]){
 sql.exec('DELETE FROM observations');
 sql.prepare('INSERT INTO observations VALUES(?,?,?,?)').run('quota',day,i,'[]');
 const submit=async trials=>(await sync({...input,version:9,items:[{host,trials,hits:1}]})).headers.get('X-Report-Status');
 assert.equal(await submit(minimum-1),'limited');
 if(i<950)assert.equal(await submit(minimum),'received');
}
console.log('Budget tiers and pause verified');
const pair=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);
env.NC_SIGNING=JSON.stringify({kid:'test',privateKey:await crypto.subtle.exportKey('jwk',pair.privateKey)});
const v4=body=>call(body,'/v4/sync');
const nextPack={...s.pack,aliases:[['Dariush','داریوش']],quality:{[host+'@dateTrust']:70}};
assert.equal((await call({action:'save',version:9,pack:nextPack})).status,200);
const signed=await (await v4({version:0})).json();
const content=Buffer.from(signed.payload,'base64');
const valid=bytes=>crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},pair.publicKey,Buffer.from(signed.signature,'base64'),bytes);
assert(await valid(content));
assert(!await valid(content.subarray(1)));
assert.equal(JSON.parse(content).metrics[host].dateTrust,70);
assert.deepEqual((await (await sync({version:0})).json()).quality,{});
assert.equal((await v4({version:10})).status,204);
assert.equal((await v4({version:11})).status,409);
sql.exec('DELETE FROM observations');
const report={...input,version:10,items:[{host,metric:'dateTrust',trials:15,hits:4}]};
assert.equal((await v4({...report,query:'text'})).status,400);
assert.equal((await v4({...report,items:[{...report.items[0],genre:'pop'}]})).status,400);
assert.equal((await v4(report)).headers.get('X-Report-Status'),'received');
assert.equal((await v4(report)).headers.get('X-Report-Status'),'duplicate');
assert.equal((await sync(report)).status,400);
assert.equal((await call({action:'revoke'})).status,200);
console.log('Signed v4, wire compatibility, temporal metrics and revocation checked');

const {infer5,maintain5}=await import('./runtime.js');
const v5=body=>call(body,'/v5/sync');
const full5=await (await v5({version:0})).json();
const bytes5=Buffer.from(full5.payload,'base64');
assert(await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},pair.publicKey,Buffer.from(full5.signature,'base64'),bytes5));
const decoded5=JSON.parse(bytes5);
assert.equal(decoded5.schema,5);
assert.equal(decoded5.profiles[host].id,host);
assert.equal((await v5({version:10})).status,204);
assert.equal((await v5({version:11})).status,409);
const incident={version:10,key:'e'.repeat(32),consent:true,window:Math.floor(dayNow()/14),event:{host,kind:'structure',attempts:4}};
assert.equal((await v5({...incident,query:'x'})).status,400);
assert.equal((await v5({...incident,event:{...incident.event,kind:'redirect',candidate:'127.0.0.1'}})).status,400);
for(const expected of ['received','duplicate'])assert.equal((await v5(incident)).headers.get('X-Report-Status'),expected);
assert.equal((await read()).v5.used,1);
const fixture=i=>({markers:{'json:name':new Set(['song'+i]),'json:byArtist':new Set(['artist'+i])}});
const inferred=infer5([1,2,3].map(fixture),{title:'h1'});
assert.deepEqual(inferred.missing,['title']);
assert(inferred.safe);
assert.equal((await call({action:'probe5',host,paths:['//a','/b','/c'],version:10})).status,400);
sql.prepare('INSERT INTO v5_probes VALUES(?,?,?,?,?)').run(host,'["/a","/b","/c"]',dayNow()-8,10,JSON.stringify(inferred));
await maintain5(DB,data,(_,path)=>fixture(path));
const repaired=await read();
assert.equal(repaired.pack.profiles[host].rules.title,'json:name');
assert.equal((await call({action:'move5',host,candidate:'newsource.ir',version:11})).status,200);
const delta=JSON.parse(Buffer.from((await (await v5({version:11})).json()).payload,'base64'));
assert.equal(delta.base,11);
assert.equal(delta.changes.profiles['newsource.ir'].id,host);
assert.equal(delta.changes.metrics['newsource.ir'].dateTrust,70);
assert.equal((await call({action:'restore',kind:'restore',id:11,version:12})).status,200);
assert.equal((await read()).pack.mode,'manual');
assert.equal((await call({action:'back5',host,version:13})).status,200);
assert.deepEqual((await read()).pack.profiles[host].rules,{});
assert.equal((await call({action:'save',version:14,pack:{...repaired.pack,profiles:{[host]:{...repaired.pack.profiles[host],rules:{title:'javascript:alert()'}}}}})).status,400);
assert(!('profiles' in JSON.parse(Buffer.from((await (await v4({version:0})).json()).payload,'base64'))));
console.log('Verified V5 signatures, incident limits, parser recovery, domain identity, deltas and rollback');

assert.equal((await read()).v5.health[0].kind,'structure');
sql.prepare('UPDATE v5_probes SET checked=?').run(dayNow()-8);
for(let i=0;i<170;i++)sql.prepare('INSERT INTO v5_events VALUES(?,?,?,?,?)').run(dayNow(),'cap'+i,host,'timeout','');
let attempted=false;
await maintain5(DB,data,()=>{attempted=true;return fixture(1)});
assert(!attempted);
console.log('Verified V5 scheduled inspection budget and health panel');

const {trafficStats,noteSync}=await import('./runtime.js');
assert.equal((await call({action:'traffic'},'/admin/api','')).status,401);
const usage=async()=>await (await call({action:'traffic'})).json();
assert((await usage()).days.length);
const prior=(await usage()).days[0];
assert.equal((await call({action:'watchStart'})).status,200);
for(const version of [0,14,15]){
 const response=await v5({version});
 assert.equal(response.status,version===14?204:version===15?409:200);
 if(version===0)assert((await response.json()).signature);
}
assert.equal((await v5({version:14,query:'SENSITIVE'})).status,400);
const stats=await usage(),todayRow=stats.days[0];
assert.equal(todayRow.sent,prior.sent+1);
assert.equal(todayRow.unchanged,prior.unchanged+1);
assert.equal(todayRow.failed,prior.failed+2);
assert(todayRow.bytes>prior.bytes);
assert.equal(stats.recent.length,4);
assert(stats.recent.some(e=>e.status===204&&e.requested===14&&e.served===14&&e.bytes===0));
assert(!JSON.stringify(stats).includes('SENSITIVE'));
assert.equal((await trafficStats(DB,'traffic',stats.expires+1)).recent.length,0);
await call({action:'watchStop'});
assert.equal((await usage()).expires,0);
assert.deepEqual((await usage()).recent,[]);
sql.exec('DROP TABLE sync_usage');
assert.equal((await v5({version:14})).status,204);
console.log('Verified private V5 usage, delivery isolation, traffic counts, watch expiry and stop');

const {reviewPages5,identifyPage}=await import('./runtime.js');
const examples=['سهیل-غنی-پور-سراب','آه-من-الفراق-مرتضی-باب','دانلود-ریمیکس-ماهان-خادمی-آنا-جان'].map(t=>'/'+encodeURIComponent(t)+'/');
const failureReport=await reviewPages5(host,examples,{},(_,path)=>path===examples[0]?{failure:'http-403',status:403}:{...fixture(path),recording:true});
assert(failureReport.local);
assert.deepEqual(failureReport.samples.map(x=>x.status),[403,200,200]);
assert.equal(failureReport.rules,undefined);
assert(!JSON.stringify(failureReport).includes('song'));
let attempts5=0;
const rateReport=await reviewPages5(host,examples,{},()=>{attempts5++;return {failure:'http-429',status:429}});
assert.equal(attempts5,1);
assert.equal(rateReport.samples[2].failure,'skipped');
assert.equal(identifyPage('/remix/',{}),'remix');
assert.equal(identifyPage('/search/pop/',{}),'search');
assert.equal(identifyPage('/category/pop/',{}),'category');
assert.equal(identifyPage(examples[2],{track:true}),'track');
assert.equal((await reviewPages5(host,['/remix/','/a','/b'],{},(_,x)=>x==='/remix/'?{listing:true,markers:{}}:fixture(x))).failure,'listing');
const actualFetch=globalThis.fetch;
let seen5=[];
try{
 globalThis.fetch=async url=>{seen5.push(url);return new Response(null,{status:403})};
 const snap=await read();
 const tried=await (await call({action:'probe5',host,paths:examples,version:14})).json();
 assert.equal(tried.samples.length,3);
 assert.deepEqual(seen5,examples.map(path=>'https://'+host+path));
 assert.deepEqual((await read()).pack,snap.pack);
 assert.equal((await (await call({action:'diagnose5',host,path:'/remix/',version:14})).json()).kind,'remix');
 assert.equal((await read()).v5.probes.find(x=>x.host===host).paths.length,3);
}finally{globalThis.fetch=actualFetch}
const signal={host,version:14,rev:(await read()).pack.profiles[host].rev,kind:'track',rules:{title:'json:name',artist:'json:byArtist'},samples:3,key:'1'.repeat(32),consent:true,window:Math.floor(dayNow()/14)};
const sendPattern=x=>call(x,'/v5/structure','');
for(const change of [{consent:false},{query:'private'},{rules:{title:'javascript:alert()'}},{samples:1},{kind:'other'},{rules:{title:'h1',url:'x'}}])assert.equal((await sendPattern({...signal,...change})).status,400);
assert.equal((await sendPattern({...signal,rev:100})).status,409);
for(const receipt of ['received','duplicate'])assert.equal((await (await sendPattern(signal)).json()).receipt,receipt);
const confirmSignal={action:'pattern5',host,version:14,rules:signal.rules};
assert.equal((await call(confirmSignal)).status,409);
for(const k of ['2','3'])assert.equal((await sendPattern({...signal,key:k.repeat(32)})).status,200);
assert.equal((await call(confirmSignal)).status,409);
sql.prepare('UPDATE structure_signals SET day=? WHERE tag=(SELECT min(tag) FROM structure_signals)').run(dayNow()-1);
assert.equal((await read()).v5.patterns[0].votes,3);
assert.equal((await call(confirmSignal)).status,200);
assert.equal((await read()).pack.profiles[host].rules.title,'json:name');
assert.equal((await read()).v5.patterns.length,0);
console.log('Verified per-page 403 handling, listing isolation, 429 stop, consent and manual structural approval');

const liveItem={host,requests:5,access:4,parsed:3,starts:2,played:1};
const liveBody={version:15,day:dayNow(),key:signal.key,consent:true,items:[liveItem]};
const livePost=change=>call({...liveBody,...change},'/v5/live','');
const beforeLive=await read();
for(const change of [{consent:false},{query:'x'},{items:[]},{items:[liveItem,liveItem]},
 ...[{host:'unknown.invalid'},{url:'x'},{access:6},{parsed:5},{played:3},{starts:-1},{requests:21},{access:null}].map(c=>({items:[{...liveItem,...c}]}))])
 assert.equal((await livePost(change)).status,400);
for(const c of [{day:dayNow()-1},{version:14}])assert.equal((await livePost(c)).status,409);
for(const receipt of ['received','duplicate'])assert.equal((await (await livePost({})).json()).receipt,receipt);
assert.equal((await livePost({key:'b'.repeat(32),items:[{...liveItem,requests:0,access:0,parsed:0}]})).status,200);
const afterLive=await read();
assert.deepEqual(afterLive.v5.live,[{...liveItem,starts:4,played:2,recent:dayNow(),batches:2}]);
assert.deepEqual(beforeLive.pack,afterLive.pack);
sql.exec('UPDATE live_health SET day=day-14');
assert.deepEqual((await read()).v5.live,[]);
console.log('Verified live counters, consent, expiry, isolation and duplicates');

// Local test database and mocked GitHub responses. Never post a sample to production.
{
 const {updateCheck}=await import('./updates.mjs');
 const release={tag_name:'v6.0.14-build647',draft:false,prerelease:false,body:'## Changes\n- first'};
 const latest=async()=>Response.json(release);
 const publicRequest=()=>worker.fetch(new Request('https://localhost/v1/android/update'),env);
 async function policy(){
  const response=await publicRequest();
  assert.equal(response.status,200);
  const a=await response.json(),bytes=Buffer.from(a.payload,'base64');
  assert(await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},pair.publicKey,Buffer.from(a.signature,'base64'),bytes));
  const msg=JSON.parse(bytes);
  assert.equal(msg.type,'navachin.android.update');
  assert.equal(msg.expires-msg.issued,86400);
  assert(!('draft' in msg));
  const syncUpdate=version=>worker.fetch(new Request('https://localhost/v5/sync',{
   method:'POST',headers:{'Content-Type':'application/json','X-NavaChin-Update':'1','X-NavaChin-Probe':'deployment'},
   body:JSON.stringify({version})}),env);
  const full=await syncUpdate(0);
  assert.equal(full.status,200);
  const same=await syncUpdate(Number(full.headers.get('X-Knowledge-Version')));
  assert.equal(same.status,204);
  assert.equal(await same.text(),'');
  for(const res of [full,same]){
   const h=JSON.parse(res.headers.get('X-NavaChin-Update'));
   const raw=Buffer.from(h.payload,'base64');
   assert(await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},pair.publicKey,Buffer.from(h.signature,'base64'),raw));
   const delivered=JSON.parse(raw);
   assert.equal(delivered.revision,msg.revision);
   assert.deepEqual(delivered.policy,msg.policy);
  }
  assert.equal((await v5({version:0})).headers.has('X-NavaChin-Update'),false);
  assert.equal((await syncUpdate(-1)).headers.has('X-NavaChin-Update'),false);
  return msg.policy;
 }
 assert.equal((await call({action:'updateRead'},'/admin/api','')).status,401);
 assert.equal(await policy(),null);
 await updateCheck(DB,latest);
 await updateCheck(DB,async url=>{
  if(url.startsWith('https://api.github.com/'))return new Response('',{status:403});
  if(url.startsWith('https://github.com/'))return Response.redirect('https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.0.14-build647');
  assert.equal(url,'https://raw.githubusercontent.com/MehdiEslami1221/NavaChin/v6.0.14-build647/docs/releases/v6.0.14-build647.md');
  return new Response(release.body);
 });
 await assert.rejects(updateCheck(DB,async()=>Response.redirect('https://example.org/v9.0.0-build999')));
 await assert.rejects(updateCheck(DB,async()=>Response.json({...release,prerelease:true})));
 const adminUpdate=async(action,extra={},status=200)=>{
  const response=await call({action,...extra});
  assert.equal(response.status,status,action);
  return response.json();
 };
 const {candidate}=await adminUpdate('updateRead');
 assert.equal(candidate.latest,647);
 assert.equal(candidate.notes,'- first');
 await adminUpdate('updateSave',{revision:0,policy:{...candidate,minimum:648}},400);
 let s=await adminUpdate('updateSave',{revision:0,policy:candidate});
 assert.equal(await policy(),null);
 await adminUpdate('updatePublish',{revision:1},400);
 s=await adminUpdate('updatePublish',{revision:1,bazaarBuild:647});
 assert.equal((await policy()).minimum,0);
 for(const minimum of [645,647]){
  s=await adminUpdate('updateSave',{revision:s.revision,policy:{...candidate,minimum}});
  await adminUpdate('updatePublish',{revision:s.revision,bazaarBuild:647},400);
  s=await adminUpdate('updatePublish',{revision:s.revision,bazaarBuild:647,confirmMinimum:minimum});
  assert.equal((await policy()).minimum,minimum);
 }
 await adminUpdate('updateOff',{revision:1},409);
 await updateCheck(DB,latest);
 assert.equal((await policy()).minimum,647);
 const restore=s.revision;
 s=await adminUpdate('updateOff',{revision:s.revision});
 s=await adminUpdate('updateRestore',{revision:s.revision,restore});
 assert.equal(await policy(),null);
 assert.equal(s.draft.minimum,647);
 console.log('Verified signed Android updates, GitHub discovery, soft/mixed/hard, confirmation, conflicts and stop');
}

{
 const {registerSources}=await import('./sources.mjs');
 const {sourceRoutes5}=await import('./runtime.js');
 const query=(statement,params=[])=>statement.startsWith('SELECT')?
  {results:sql.prepare(statement).all(...params)}:{meta:sql.prepare(statement).run(...params)};
 const before=await current(DB,data);
 await registerSources(query);
 const after=await current(DB,data);
 assert.deepEqual(after.pack,{...before.pack,hosts:[...new Set([...before.pack.hosts,'navaapp.com','vaezin.com'])]});
 await registerSources(query);
 assert.deepEqual(await current(DB,data),after);
 const old=await (await v5({version:0})).json();
 const extended=await worker.fetch(new Request('https://localhost/v5/sync',{method:'POST',
  headers:{'Content-Type':'application/json','X-NavaChin-Routes':'1'},body:'{"version":0}'}),env);
 assert.equal(extended.status,200);
 const signed=await extended.json(),raw=Buffer.from(signed.payload,'base64');
 assert(await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},pair.publicKey,Buffer.from(signed.signature,'base64'),raw));
 const {sourceRoutes,...normal}=JSON.parse(raw);
 assert.deepEqual(normal,JSON.parse(Buffer.from(old.payload,'base64')));
 assert.equal(sourceRoutes['navaapp.com'].search,'/search/{q}?tab=nava');
 assert.equal(sourceRoutes['vaezin.com'].detail,'/{slug}/');
 assert.equal(sourceRoutes5({...after.pack,disabled:['vaezin.com']})['vaezin.com'],undefined);
 assert.equal(sourceRoutes5({...after.pack,profiles:{'navaapp.com':{search:'/?s={q}'}}})['navaapp.com'],undefined);
 assert.deepEqual(await (await v5({version:0})).json(),old);
 const routeRequest=version=>worker.fetch(new Request('https://localhost/v5/sync',{method:'POST',
  headers:{'Content-Type':'application/json','X-NavaChin-Routes':'1'},body:JSON.stringify({version})}),env);
 const delta=JSON.parse(Buffer.from((await (await routeRequest(before.version-1)).json()).payload,'base64'));
 assert.deepEqual((delta.changes||delta).sourceRoutes,sourceRoutes);
 assert.equal((await routeRequest(after.version)).status,204);
 assert.deepEqual(await (await routeRequest(0)).json(),signed);
 await assert.rejects(registerSources(()=>({results:[{payload:'{}',checksum:'bad'}]})),/checksum/);
 console.log('Verified source registration, data preservation, signed opt-in routes and legacy cache isolation');
}
