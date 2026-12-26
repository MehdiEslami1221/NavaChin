import assert from 'node:assert/strict';
import data from './knowledge.json' with {type:'json'};
const post=(v,body)=>fetch('https://navachin.mehdieslami.ir/'+v+'/sync',{
  method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),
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
assert((await page.text()).includes('مدیریت نواچین'));
const readAdmin=key=>fetch(root+'/api',{method:'POST',redirect:'error',headers:{
 'Content-Type':'application/json',...(key?{Authorization:'Bearer '+key}:{})
},body:JSON.stringify({action:'read'})});
const candidate=process.env.NAVACHIN_ADMIN_KEY?.trim();
  const key=candidate && /^[!-~]{32,160}$/.test(candidate)?candidate:null;
assert.equal((await readAdmin()).status,key?401:503);
const v3=await post('v3',{version:0});
assert.equal(v3.status,200);
const pack=await v3.json();
assert(pack.hosts.length && pack.words.length>=0);
assert.equal((await post('v3',{version:pack.version})).status,204);
assert.equal((await post('v3',{version:pack.version,consent:false})).status,400);
if(key){
 const r=await readAdmin(key);
 assert.equal(r.status,200);
 const s=await r.json();
 assert.deepEqual(s.pack.hosts,pack.hosts);
 assert.equal(s.version,pack.version);
 console.log('Verified private admin read, anonymous denial and v3 sync');
}
