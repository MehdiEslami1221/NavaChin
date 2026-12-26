import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import worker,{estimate,collect,train} from './runtime.js';
import data from './knowledge.json' with {type:'json'};
const sql=new DatabaseSync(':memory:');
sql.exec(readFileSync('schema.sql','utf8'));
const DB={prepare:q=>({bind:(...args)=>({
  run:()=>({meta:sql.prepare(q).run(...args)}),
  first:()=>sql.prepare(q).get(...args),
  all:()=>({results:sql.prepare(q).all(...args)})
})})};
const env={DB,LEARN:'1',GATE:{limit:()=>({success:true})}};
const day=Math.floor(Date.now()/86400000);
const host=data.hosts.find(h=>!data.disabled.includes(h));
const primary={...data,quality:{}};
const key=n=>n.toString(16).padStart(32,'0');
const payload={version:data.version,window:Math.floor(day/14),consent:true,key:key(1),
  items:[{host,hits:12,trials:12}]};
const request=x=>new Request('https://navachin.mehdieslami.ir/v2/sync',{
  method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(x)});
const sync=(x,e=env)=>worker.fetch(request(x),e);
const status=async(x,e)=>(await sync(x,e)).headers.get('X-Report-Status');
assert.deepEqual(await (await sync({version:0},{})).json(),data);
assert.equal((await sync({version:data.version})).status,204);
for(const x of [{consent:false},{query:'test'},{key:'x'},{items:[]},
  {items:payload.items.concat(payload.items)},{items:[{host,hits:20,trials:12}]},
  {items:[{host:'other.test',hits:1,trials:20}]}])
  assert.equal((await sync({...payload,...x})).status,400);
assert.equal(await status({...payload,window:-1}),'refresh');
assert.equal(await status(payload,{...env,GATE:{limit:()=>({success:false})}}),'limited');
assert.equal(await status(payload,{...env,DB:{}}),'retry');
assert.equal(await status(payload),'received');
assert.equal(await status(payload),'duplicate');
for(let i=2;i<=6;i++)assert.equal(await status({...payload,key:key(i),
 items:[{host,hits:i===6?0:12,trials:12}]}),'received');
assert.equal(sql.prepare('SELECT count(*) n FROM observations').get().n,6);
assert(!JSON.stringify(sql.prepare('SELECT * FROM observations').all()).includes(payload.key));
const get=()=>JSON.parse(sql.prepare('SELECT payload FROM suggestions ORDER BY day DESC LIMIT 1').get().payload);
await worker.scheduled(null,env);
assert.deepEqual(get(),{});
await train(DB,primary,day+1);
assert.deepEqual(get()[host],{score:60,count:5,excluded:1,days:1});
const bin=(bin,n,weight=n)=>({host,bin,n,weight});
assert.deepEqual(estimate([bin(0,5),bin(10,5)],primary),{});
assert.deepEqual(estimate([bin(10,4)],primary),{});
assert.equal(estimate([bin(0,9)],primary)[host].score,40);
assert(estimate([bin(7,5,2.5)],primary)[host].score<estimate([bin(7,5)],primary)[host].score);
sql.exec('UPDATE observations SET slot=1000 WHERE slot=6');
assert.equal(await collect({...payload,key:key(7)},request(payload),env,data,day),'limited');
await train(DB,primary,day+16);
assert.deepEqual(get(),{});
assert.equal(sql.prepare('SELECT count(*) n FROM observations').get().n,0);
assert.deepEqual(await (await sync({version:0})).json(),data);
console.log('V2 validation, consent, quota, robust learning, expiration and isolation passed');
