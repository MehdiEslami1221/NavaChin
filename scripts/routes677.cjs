'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const root=fs.existsSync('app/src/main/assets/discovery.js')?'app/src/main/assets/':'';
const d=fs.readFileSync(root+'discovery.js','utf8');
const test=()=>{
 const full='فرق بین خجالت و حیا',sp='حاج آقا عالی',root='https://vaezin.com/',category=root+'category/homepost/sokhanraniha/ali/',url=root+encodeURIComponent(full.replaceAll(' ','-'))+'/';
 const n='https://navaapp.com/',entry=n+'nava/abc',hosts=['vaezin.com','navaapp.com'];
 const a=(u,t)=>({textContent:t,getAttribute:k=>k==='href'?u:null,closest:()=>null});
 const fixture=(links,title='',media=[],name='')=>({title:name,querySelectorAll:s=>s==='a[href]'?links:s.startsWith('audio[')?media:[],querySelector:()=>({textContent:title})});
 const list=fixture([a(url,full),a(url,full),a(category,sp)]);
 const detail=fixture([a(category,sp),a('http://dll.vaezin.com/up/test.mp3','دانلود این سخنرانی')],full);
 const mk=q=>({query:q,words:musicWords(q),info5:{q,category:-1,style:'religious'},seeds:new Set([root.slice(0,-1),n.slice(0,-1)]),priority:hosts,todo:[root+'?s=x',n+'?s=x'],queued:new Set(),plan:{routes5:new Set(),extractors:{},public5:{}}});
 const read=(doc,u,r)=>routed677(doc,u,r,{});
 let r=mk(full);plan677(r);assert(r.todo.includes(url));assert(!r.todo.some(u=>u.includes('?s=')));
 assert.deepEqual(read(list,root,r).pages,[url]);
 const hit=read(detail,url,r).found[0];assert.equal(hit.artist,sp);assert.equal(hit.title,full);assert.equal(hit.links.auto,'https://dll.vaezin.com/up/test.mp3');
 assert(intentRank(r,hit)>=90);
 r=mk(sp);plan677(r);assert(read(list,root,r).pages.includes(category));assert.deepEqual(read(list,category,r).pages,[url]);assert.equal(read(detail,url,r).found.length,1);
 assert.equal(vaezinPlan('https://example.com/a'),null);
 for(const q of ['من علی را دوست دارم','خیلی پریشونم عزیزم']){
  r=mk(q);plan677(r);
  const target=n+'search/'+encodeURIComponent(q)+'?tab=nava';
  assert(r.todo.includes(target));
  assert.deepEqual(read(fixture([a(entry,q),a(entry,q),a('https://example.org/nava/1',q)]),target,r).pages,[entry]);
  const detail=fixture([],q,[{getAttribute:k=>k==='src'?'/demo-stream':null}],'«'+q+'» «نمونه»');
  const song=read(detail,entry,r).found[0];assert.equal(song.links.auto,n+'demo-stream');assert(intentRank(r,song)>=90)
 }
 r=mk(full);r.seeds.delete('https://vaezin.com');r.todo=[];plan677(r);assert(!r.todo.includes(url));
 assert.equal(adapter677({public5:{sourceRoutes:{}}},'vaezin.com'),'');
 assert.equal(adapter677({public5:{sourceRoutes:{'vaezin.com':{adapter:'vaezin-v1'}}}},'vaezin.com'),'vaezin-v1');
 assert.equal(adapter677({extractors:{'vaezin.com':{search:'/?q={q}'}}},'vaezin.com'),'');
 console.log('677 route selection, title, speaker, origin limits, ranking and media fixtures passed');
};
new Function('assert','DOMParser','Knowledge5','sourceOn','economy6',d+'\n;('+test.toString()+')()')(assert,class {parseFromString(doc){return doc}},{inspect:()=>({}),note:()=>{}},()=>true,false);
