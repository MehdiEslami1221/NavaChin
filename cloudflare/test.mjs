import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import worker from './worker.mjs';
import data from './knowledge.json' with {type:'json'};
const sql = new DatabaseSync(':memory:');
const read = path => readFileSync(new URL(path,import.meta.url),'utf8');
sql.exec(read('schema.sql'));
sql.exec(read('schema.sql'));
const env = {ACCEPT_REPORTS:'1',DB:{prepare:q=>({bind:(...args)=>({run(){
  sql.prepare(q).run(...args);
  return {success:true};
}})})}};
const sync = (x,config=env) => worker.fetch(new Request('https://navachin.mehdieslami.ir/v1/sync',
  {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(x)}),config);
const {hosts,disabled,quality,version} = data;
assert.equal(new Set(hosts).size,34);
assert(hosts.every(h=>/^[a-z0-9.-]+$/.test(h)));
assert(disabled.every(h=>hosts.includes(h)));
assert(Object.entries(quality).every(([h,n])=>hosts.includes(h)&&Number.isInteger(n)&&n>=0&&n<=100));
assert(Number.isSafeInteger(version)&&version>0);
assert.deepEqual(await (await sync({version:0},{})).json(),data);
assert.equal((await sync({version})).status,204);
assert.equal((await sync({version:version+1})).status,204);
const batch={version,batch:'a'.repeat(32),reports:[{host:hosts.find(h=>!disabled.includes(h)),score:100,samples:12}]};
if(quality[batch.reports[0].host]>85) batch.reports[0].score=0;
for(const bad of [{version,query:'private'},{...batch,reports:[{...batch.reports[0],host:'other.net'}]},
 {...batch,batch:'invalid'}, {...batch,reports:[...batch.reports,...batch.reports]}, {version,x:'a'.repeat(5000)}])
  assert.equal((await sync(bad)).status,400);
const receipt=async config=>(await sync(batch,config)).headers.get('X-Report-Status');
assert.equal(await receipt({}),'retry');
assert.equal(await receipt({ACCEPT_REPORTS:'1'}),'retry');
assert.equal(await receipt(env),'received');
assert.equal(await receipt(env),'received');
assert.equal(sql.prepare('SELECT count(*) n FROM reports').get().n,1);
for(const c of 'bcde') await sync({...batch,batch:c.repeat(32)});
assert.equal(sql.prepare(read('review.sql')).get().batches,5);
sql.exec('UPDATE reports SET day=1');
await worker.scheduled(null,env);
assert.equal(sql.prepare('SELECT count(*) n FROM reports').get().n,0);
console.log('Sync, validation, deduplication, review and expiry passed');
