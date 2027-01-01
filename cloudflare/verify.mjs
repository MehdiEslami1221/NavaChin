import {derive} from './credential.mjs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import data from './knowledge.json' with {type:'json'};
const post=(v,body,extra={})=>fetch('https://navachin.mehdieslami.ir/'+v+'/sync',{
  method:'POST',headers:{...extra,'Content-Type':'application/json','X-NavaChin-Probe':'deployment',...(v==='v5'?{'X-NavaChin-Update':'1'}:{})},body:JSON.stringify(body),
  redirect:'error',signal:AbortSignal.timeout(8000)});
for(const v of ['v1','v2']) {
  const full=await post(v,{version:0});
  assert.equal(full.status,200);
  assert.deepEqual(await full.json(),data);
  const same=await post(v,{version:data.version});
  assert.equal(same.status,204);
  if(v==='v2'){
    assert.equal(same.headers.get('X-Source-Model'),'source-mean-v1');
    assert(Number(same.headers.get('X-Feedback-Window'))>0);
    assert.equal((await post(v,{version:data.version,consent:false})).status,400);
  }
  console.log(v,'live sync OK',data.hosts.length);
}
const root='https://navachin.mehdieslami.ir/admin';
const page=await fetch(root,{redirect:'error'});
assert.equal(page.status,200);
const html=await page.text();
const font=html.match(/data:font\/ttf;base64,([A-Za-z0-9+/=]+)/)?.[1];
assert(font,'Font missing');
assert.equal(createHash('sha256').update(Buffer.from(font,'base64')).digest('hex'),'b5c30b514fd30a7386bc831a782816a994aa19781de3aaf9b8bcb15f5dd3e144');
const salt=html.match(/const salt='([0-9a-f]{32})'/)?.[1];
assert(salt,'Deployment not ready');
const request=(route,body,cookie='')=>fetch(root+'/'+route,{method:'POST',redirect:'error',headers:{
 Origin:new URL(root).origin,'Content-Type':'application/json',Cookie:cookie
},body:JSON.stringify(body)});
assert.equal((await request('api',{action:'read'})).status,401);
const v3=await post('v3',{version:0});
assert.equal(v3.status,200);
const pack=await v3.json();
assert(pack.hosts.length && pack.words.length>=0);
assert.equal((await post('v3',{version:pack.version})).status,204);
assert.equal((await post('v3',{version:pack.version,consent:false})).status,400);
const proof=await derive(process.env.NAVACHIN_ADMIN_KEY||'',salt);
const login=await request('login',{proof,remember:true});
assert.equal(login.status,200);
const cookie=login.headers.get('set-cookie')?.split(';')[0];
assert(cookie,'Cookie missing');
try{
 const r=await request('api',{action:'read'},cookie);
 assert.equal(r.status,200);
 const s=await r.json();
 assert.deepEqual(s.pack.hosts,pack.hosts);
 assert.equal(s.version,pack.version);
 const stats=await request('api',{action:'traffic'},cookie);
 assert.equal(stats.status,200);
 assert(Array.isArray((await stats.json()).days));
 assert(html.includes('اتصال اپلیکیشن'));
 assert(html.includes('به‌روزرسانی برنامه'));
 const updates=await request('api',{action:'updateRead'},cookie);
 assert.equal(updates.status,200);
 const stateUpdate=await updates.json();
 if(stateUpdate.checked)console.log('Update candidate imported',stateUpdate.candidate.latest);
 else {
  const discovered=await request('api',{action:'updateCheck'},cookie);
  if(discovered.ok)console.log('Update candidate imported', (await discovered.json()).candidate.latest);
  else {const result=await discovered.json();console.warn('Automatic release import pending',discovered.status,result.reason||result.error||'unknown')}
 }
 console.log('Verified private V5 traffic dashboard');
}finally{
 assert.equal((await request('logout',{},cookie)).status,200);
}
assert.equal((await request('api',{action:'read'},cookie)).status,401);
console.log('Verified exact IRANSansX, authenticated admin read, revoked session and v3 sync');
const publicBytes=Buffer.from((await import('./public-key.json',{with:{type:'json'}})).default.spki,'base64');
assert(publicBytes.length,'Missing public pin');
const pinned=await crypto.subtle.importKey('spki',publicBytes,{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
const latest=await post('v4',{version:0});
assert.equal(latest.status,200);
const envelope=await latest.json();
assert.equal(envelope.kid,createHash('sha256').update(publicBytes).digest('hex').slice(0,16));
const message=Buffer.from(envelope.payload,'base64');
assert(await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},pinned,Buffer.from(envelope.signature,'base64'),message));
const content=JSON.parse(message);
assert.equal(content.schema,4);
assert.deepEqual(content.hosts,pack.hosts);
assert.equal((await post('v4',{version:content.version})).status,204);
assert.equal((await post('v4',{version:content.version+1})).status,409);
assert.equal((await post('v4',{version:content.version,query:'not-accepted'})).status,400);
console.log('Verified live v4 signature, versions, privacy and source count',content.hosts.length);

const {execFileSync}=await import('node:child_process');
const lines=[envelope.kid,envelope.algorithm,envelope.payload,envelope.signature].join('\n')+'\n';
console.log(execFileSync('java',['handoff/VerifyPack.java'],{input:lines,encoding:'utf8'}));

const five=await post('v5',{version:0});
assert.equal(five.status,200);
const signed5=await five.json();
const wire5=Buffer.from(signed5.payload,'base64');
assert.equal(signed5.kid,envelope.kid);
assert.equal(signed5.algorithm,'ES256');
assert(await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},pinned,Buffer.from(signed5.signature,'base64'),wire5));
const full5=JSON.parse(wire5);
assert(!('sourceRoutes' in full5));
const routed=await post('v5',{version:0},{'X-NavaChin-Routes':'1'});
assert.equal(routed.status,200);
const extended=await routed.json();
const wireRoutes=Buffer.from(extended.payload,'base64');
assert(await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},pinned,Buffer.from(extended.signature,'base64'),wireRoutes));
const {sourceRoutes,...plain}=JSON.parse(wireRoutes);
assert.deepEqual(plain,full5);
assert(sourceRoutes);
for(const [host,adapter] of [['navaapp.com','nava-v1'],['vaezin.com','vaezin-v1']]){
 if(!full5.hosts.includes(host)){
  if((await import('node:fs')).readFileSync('deploy-request.txt','utf8').trim()==='Nava and Vaezin routes v1')assert.fail('Missing '+host);
  continue;
 }
 if(full5.disabled.includes(host)||full5.profiles[host].search)assert(!sourceRoutes[host]);
 else assert.equal(sourceRoutes[host].adapter,adapter);
}
console.log('Verified signed source routes',Object.keys(sourceRoutes));
assert.equal(full5.schema,5);
assert.deepEqual(full5.hosts,pack.hosts);
assert.equal(Object.keys(full5.profiles).length,pack.hosts.length);
const same5=await post('v5',{version:full5.version});
assert.equal(same5.status,204);
for(const res of [five,same5]){
 const h=JSON.parse(res.headers.get('X-NavaChin-Update'));
 assert.equal(h.kid,envelope.kid);
 assert.equal(h.algorithm,'ES256');
 const raw=Buffer.from(h.payload,'base64');
 assert(await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},pinned,Buffer.from(h.signature,'base64'),raw));
 const m=JSON.parse(raw);
 assert.equal(m.type,'navachin.android.update');
 assert.equal(m.packageName,'ir.mehdieslami.navachin');
 assert.equal(m.schema,1);
}
console.log('Verified signed Android policy on V5 200 and 204');
assert.equal((await post('v5',{version:full5.version+1})).status,409);
assert.equal((await post('v5',{version:full5.version,query:'invalid'})).status,400);
assert(html.includes('خودترمیمی'));
assert(html.includes('categoryPanel')&&html.includes('محدودیت دسترسی سرور'));
assert(html.includes('liveHealth5')&&html.includes('دسترسی زنده'));
const badLive=await fetch('https://navachin.mehdieslami.ir/v5/live',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}',redirect:'error'});
assert.equal(badLive.status,400);
assert.equal((await badLive.json()).receipt,'invalid');
console.log('Verified live health endpoint and panel');
const badPattern=await fetch('https://navachin.mehdieslami.ir/v5/structure',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}',redirect:'error'});
assert.equal(badPattern.status,400);
assert.equal((await badPattern.json()).receipt,'invalid');
console.log('Verified structural route rejects empty reports and panel includes diagnostics');
assert(html.includes('function fitSectionList()')&&!html.includes('body:has(#sectionList'));
assert(html.includes('menuShade')&&html.includes('scrollbar-width:none')&&html.includes('--menu-surface'));
assert(html.includes('-webkit-tap-highlight-color:transparent')&&html.includes('function setExpanded(open)'));
assert(html.includes('role="switch"')&&html.includes('--focus:#8da3c8'));
assert(html.includes('function installChoices(')&&html.includes('choiceSheet'));
assert(html.includes('id="sectionList"')&&html.includes('ncAppearance')&&html.includes('data-scheme=dark'));
assert(html.includes('id="sectionPick"')&&html.includes('function guidePanel()')&&html.includes('function sampleStatus()'));
execFileSync('java',['handoff/VerifyPack.java'],{input:[signed5.kid,signed5.algorithm,signed5.payload,signed5.signature].join('\n')+'\n',encoding:'utf8'});
console.log('Java verified live V5 and rejected mutated payload');
console.log('Verified V5 signature, profiles, version guards and panel',full5.version,full5.hosts.length);
const androidResponse=await fetch('https://navachin.mehdieslami.ir/v1/android/update',{redirect:'error',signal:AbortSignal.timeout(8000)});
assert.equal(androidResponse.status,200);
const androidEnvelope=await androidResponse.json();
const androidBytes=Buffer.from(androidEnvelope.payload,'base64');
assert.equal(androidEnvelope.kid,envelope.kid);
assert.equal(androidEnvelope.algorithm,'ES256');
assert(await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},pinned,Buffer.from(androidEnvelope.signature,'base64'),androidBytes));
const androidMessage=JSON.parse(androidBytes);
assert.equal(androidMessage.type,'navachin.android.update');
assert.equal(androidMessage.packageName,'ir.mehdieslami.navachin');
assert.equal(androidMessage.schema,1);
assert.equal(androidMessage.expires-androidMessage.issued,86400);
if(androidMessage.revision===0)assert.equal(androidMessage.policy,null);
console.log('Verified signed Android update policy',androidMessage.revision,androidMessage.policy?'active':'off');

for(const [path,mime] of [['/share','text/html'],['/.well-known/assetlinks.json','application/json']]){
  const r=await fetch('https://navachin.mehdieslami.ir'+path,{redirect:'error',signal:AbortSignal.timeout(8000)});
  assert.equal(r.status,200);
  assert.ok(r.headers.get('content-type')?.startsWith(mime));
  const content=await r.text();
  if(path==='/share'){
    assert.ok(content.includes('intent://navachin.mehdieslami.ir/share?d='));
    assert.ok(content.includes('font-src data:')&&content.includes('1.9 IRANSansX,'));
    assert.ok(content.includes('data:font/ttf;base64,'+font),'Missing or mismatched IRANSansX on share page');
    console.log('Verified live share font matches the supplied IRANSansX');
  }
  else assert.deepEqual(JSON.parse(content),JSON.parse((await import('node:fs')).readFileSync(new URL('./public'+path,import.meta.url),'utf8')));
  console.log('Verified live static asset',path,mime);
}
