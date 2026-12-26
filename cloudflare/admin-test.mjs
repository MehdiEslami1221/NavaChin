import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import worker,{digest,dayNow,daily,current,validPack} from './worker.js';
import data from './knowledge.json' with {type:'json'};
const sql=new DatabaseSync(':memory:');
sql.exec(readFileSync('schema.sql','utf8'));
const DB={prepare:q=>({bind:(...args)=>({
  run:()=>({meta:sql.prepare(q).run(...args)}),
  first:()=>sql.prepare(q).get(...args),
  all:()=>({results:sql.prepare(q).all(...args)})
}),first:()=>sql.prepare(q).get(),all:()=>({results:sql.prepare(q).all()})})};
const gate={limit:()=>({success:true})};
const env={DB,LEARN:'1',ADMIN_MODE:'1',AUTH:gate,GATE:gate,ADMIN_HASH:await digest('local-simulation')};
const call=(body,path='/admin/api',key='local-simulation')=>worker.fetch(new Request('https://localhost'+path,{
 method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify(body)}),env);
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
