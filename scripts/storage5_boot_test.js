// Browser-style boot with a deterministic in-memory IndexedDB transaction adapter.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||__dirname+'/../app/src/main/assets/';
const read=n=>fs.readFileSync(root+n+'.js','utf8');
const r=read('reader'),f=read('finder');
const src=[read('discovery'),read('knowledge'),r.slice(r.indexOf('const defaultSites='),r.indexOf('function sourceMenu')),f.slice(f.indexOf('function matchKey'),f.indexOf('function featuresScore')),read('backup')].join('\n');
const images=new Map(),legacy=new Map([['fav','["A"]']]);
const disk={transaction(name,mode){
 const changes=new Map();
 const tx={objectStore:()=>({get:k=>({result:images.get(k)}),put:(v,k)=>changes.set(k,v.slice())}),abort:()=>{tx.failed=true}};
 setImmediate(()=>{if(tx.failed)tx.onabort();else{for(const [k,v]of changes)images.set(k,v);tx.oncomplete()}});
 return tx
}};
async function launch(){
 let ready;
 const loaded=new Promise(ok=>ready=ok);
 const ctx=vm.createContext({console,URL,TextDecoder,TextEncoder,atob,crypto:globalThis.crypto,performance,setTimeout,clearTimeout,window:{},
 document:{currentScript:{src:'https://navachin.invalid/backup.js'},createElement:()=>({}),body:{appendChild:ready}},
 localStorage:{getItem:k=>legacy.get(k)??null,removeItem:k=>legacy.delete(k)},
 indexedDB:{open:()=>{const req={result:disk};setImmediate(()=>req.onsuccess());return req}}},
 {codeGeneration:{strings:false,wasm:true}});
 vm.runInContext(src,ctx);
 const tag=await loaded;assert.equal(tag.src,'app.js');assert.equal(tag.onload,undefined,'fallback must not run');
 const store=vm.runInContext('Store5',ctx);
 assert.equal(store.read('fav')[0],'A');return store
}
(async()=>{
 const db=await launch();
 assert.equal(legacy.size,0);
 const items=Array.from({length:2000},(_,i)=>({key:String(i),title:'قطعه '+i,artist:'کیان',links:{auto:'https://example.org/'+i+'.mp3'}}));
 db.saveBatch({tracks:items});
 await new Promise(setImmediate);
 const original=images.get('music');
 db.saveBatch({history:['recent']});
 await new Promise(setImmediate);
 assert.equal(images.get('music'),original);
 const after=await launch();
 assert.equal(after.read('tracks').length,items.length);
 const start=performance.now();
 for(let i=0;i<100;i++)assert.equal(after.lookup({title:'قطعه '+i,artist:'کیان',kind:'song'})[0],String(i));
 console.log('Boot, migration, atomic images, second boot and 100 indexed queries on 2,000 rows passed in',Math.round(performance.now()-start),'ms (lookups)');
 if(process.env.TEST_SQL_DIR)for(const [name,bytes] of images)fs.writeFileSync(process.env.TEST_SQL_DIR+'/'+name+'.sqlite',bytes)
})().catch(e=>{console.error(e);process.exitCode=1});
