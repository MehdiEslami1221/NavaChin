const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const src=fs.readFileSync((process.argv[2]||'app/src/main/assets/')+'nova.js','utf8');
let pulses=0,hold;
const noop=()=>{},key={setAttribute:noop,focus:noop,classList:{add:noop,remove:noop}},note={remove:noop};
const ctx={Nava:{lockFeedback:()=>pulses++},document:{addEventListener:noop,querySelector:()=>key},window:{addEventListener:noop},
 dialog:{dataset:{},querySelectorAll:()=>[],insertAdjacentHTML:noop},$:s=>s==='.guardKey'?key:s==='#guardNote'?note:null,
 now:{title:'test'},L:x=>x,syncScreen:noop,setTimeout:(fn,n)=>{if(n===2000)hold=fn;return n},clearTimeout:n=>{if(n===2000)hold=null}};
vm.runInNewContext(src.slice(src.indexOf('let guardMode'),src.indexOf('for(const type of',src.indexOf('function guardEvents'))),ctx);
const event=type=>ctx.guardEvents({type,isPrimary:true,target:{closest:s=>s==='.guardKey'?key:null},stopImmediatePropagation:noop});
ctx.releaseGuard();assert.equal(pulses,0);
ctx.setGuard('full');assert.equal(pulses,1);
event('click');assert.equal(pulses,1);event('click');assert.equal(pulses,2);
ctx.setGuard('stay');assert.equal(pulses,3);
event('pointerdown');event('pointercancel');assert.equal(hold,null);assert.equal(pulses,3);
event('pointerdown');hold();event('click');assert.equal(pulses,4);
console.log('Full lock, double tap, stay lock, cancellation and hold passed');
