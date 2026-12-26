import {derive} from './credential.mjs';
import {createServer} from 'node:http';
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
const env={DB,LEARN:"1",ADMIN_MODE:"1",AUTH:gate,GATE:gate,ADMIN_SALT:'local-test',ADMIN_HASH:await digest(await derive('local-simulation','local-test'))};
createServer(async(req,res)=>{
 const parts=[];for await(const chunk of req)parts.push(chunk);
 const r=await worker.fetch(new Request('http://127.0.0.1:8392'+req.url,{headers:req.headers,method:req.method,body:parts.length?Buffer.concat(parts):undefined}),env);
 res.writeHead(r.status,Object.fromEntries(r.headers));res.end(await r.text());
}).listen(8392,'127.0.0.1');
