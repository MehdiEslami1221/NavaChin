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
