'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const context={window:{},document:{documentElement:{},addEventListener(){}}};
vm.runInNewContext(fs.readFileSync(__dirname+'/../app/src/main/assets/ramadan.js','utf8'),context);
const R=context.window.Ramadan;
for(const [date,night,want] of [[830,true,''],[901,false,'first'],[915,false,'hasan'],[918,false,''],
 [919,true,'kufa'],[919,false,'mourning'],[920,true,'mourning'],[921,true,'ali'],[921,false,'mourning'],
 [923,true,'qadr'],[923,false,''],[1001,true,'eid'],[1002,true,'']]){
 assert.equal(R.occasion({date,night}),want);
}
for(const [hour,scene] of [[0,'najaf'],[4,'sahar'],[6,'dawn'],[8,'day'],[17,'dusk'],[18,'iftar'],[20,'najaf']]){
 assert.equal(R.phase(hour),scene)
}
assert.equal(R.clean({ramadanScene:'invalid'}).ramadanScene,'auto');
const legacy={ramadanCity:'bojnord',ramadanShift:2,ramadanTimes:true,ramadanScene:'iftar'};
assert.deepEqual(Object.keys(R.clean(legacy)),['ramadanScene']);
assert.equal(R.read(legacy).scene,'iftar');
assert.equal(R.read({ramadanScene:'qadr'}).scene,'qadr');
const lunar=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn',{day:'numeric',month:'numeric'});
let count=0;
for(let d=new Date(2026,0,1,12);d.getFullYear()<2032;d.setDate(d.getDate()+1)){
 const parts=lunar.formatToParts(d);
 if(+parts.find(p=>p.type==='month').value!==9)continue;
 const date=+parts.find(p=>p.type==='day').value;
 const want={19:'kufa',21:'ali',23:'qadr'}[date];
 if(!want)continue;
 const evening=new Date(d);evening.setDate(d.getDate()-1);evening.setHours(18);
 assert.equal(R.read({},evening).scene,want);
 const night=new Date(d);night.setHours(2);
 assert.equal(R.read({},night).scene,want);
 assert.equal(R.read({},d).scene,date===23?'day':'mourning');
 count++
}
assert(count>=18);
for(const key of ['ramadanPlaces','ramadanInfo','ramadanSet','ramadanAllowed']){
 assert(!fs.readFileSync(__dirname+'/../app/src/main/assets/ramadan.js','utf8').includes(key))
}
console.log('Visual theme, legacy preferences and '+count+' Ramadan nights passed');
