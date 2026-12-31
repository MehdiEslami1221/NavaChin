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
const d={fajr:300*60000,rise:375*60000,set:1080*60000,maghrib:1096*60000};
for(const [minute,scene] of [[10,'najaf'],[185,'sahar'],[300,'dawn'],[400,'day'],[1020,'dusk'],[1081,'dusk'],[1096,'iftar'],[1141,'najaf']]){
 assert.equal(R.phase(d,minute*60000),scene);
}
assert.equal(R.clean({ramadanScene:'invalid'}).ramadanScene,'auto');
assert.equal(R.clean({ramadanCity:'invalid',ramadanShift:4}).ramadanCity,'tehran');
context.window.Nava={ramadanPlaces:()=>JSON.stringify([['tehran','تهران','Tehran'],['bojnord','بجنورد','Bojnord']])};
assert.equal(R.clean({ramadanCity:'bojnord'}).ramadanCity,'bojnord');
assert.equal(R.clean({ramadanTimes:'true'}).ramadanTimes,false);
assert.equal(R.clean({ramadanScene:'qadr'}).ramadanScene,'qadr');
console.log('Ramadan occasions, sky, preferences passed');
