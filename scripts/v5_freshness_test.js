'use strict';
// Fixture equivalence with freshness-test.mjs. Never use a wall clock for the reference day.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||__dirname+'/../app/src/main/assets/';
const files=['discovery','reader','knowledge'];
const read=n=>fs.readFileSync(root+n+'.js','utf8');
const lib=[read('discovery'),read('reader').split('const defaultSites=')[1].split('function sourceMenu')[0],read('knowledge')];
lib[1]='const defaultSites='+lib[1];
const base=JSON.parse(fs.readFileSync(root+'knowledge-base.json'));
class Clock extends Date{static now(){return Date.UTC(2026,2,21,12)}}
vm.runInNewContext(lib.join('\n')+'\n('+test.toString()+')()',{
 Date:Clock,assert,base,URL,console,nova:{privateMode:false},get:()=>[],save:()=>{},matchKey:x=>x
});
function test(){
 const today=stamp4('2026-03-21');
 assert.equal(stamp4('۱۴۰۵/۰۱/۰۱'),today);
 assert.equal(stamp4('١٤٠٥/٠١/٠١'),today);
 for(const d of ['1404/12/30','2026-02-29','2026-13-05','2027','جدید','','2026-03-22'])assert.equal(stamp4(d),0);
 assert(Knowledge5.future('۱۴۰۵/۰۱/۰۲'));assert(!Knowledge5.future('۲۰۲۶/۰۲/۲۹'));
 const evidence=(kind,date,origin='a')=>({kind,date:stamp4(date),origin});
 const row=(key,kind,date,match=90)=>({key,match,evidence5:[evidence(kind,date)]});
 const old=row('original','official','1990-04-04',100);
 old.title='آهنگ جدید پاپ با کیفیت ۳۲۰';
 for(const key of ['page','upload','modified','title','bitrate'])old.evidence5.push(evidence(key,'2026-03-21'));
 const fresh=row('fresh','catalog','2026-03-21'),remix=row('remix','recording','2026-03-20'),weak=row('page','page','2026-03-21');
 const conflict=row('conflict','recording','2026-03-21');conflict.evidence5.push(evidence('recording','2005-04-03','b'));
 const future={key:'future',future5:true,match:100};
 const all=[old,fresh,remix,weak,conflict,future];
 const r={plan:{public5:base},ranks:new Map(all.map(t=>[t.key,t.match])),info5:{style:'pop'}};
 function list(mode){return Knowledge5.rank(all,r,mode).map(t=>t.key).join(',')}
 assert.equal(list('newest'),'fresh,remix,original,conflict,page');
 assert.equal(list('old').split(',')[0],'original');
 assert.equal(Knowledge5.resolve(conflict).confidence,35);
 assert.equal(Knowledge5.resolve(weak).day,null);
 fresh.evidence5.push(evidence('catalog','2026-03-21'));assert.equal(Knowledge5.resolve(fresh).tier,2);
 fresh.evidence5.push(evidence('recording','2026-03-21','b'));assert.equal(Knowledge5.resolve(fresh).tier,3);
 const replay=row('replay','recording','2026-03-21');
 replay.evidence5.push({...evidence('archive','1998-03-22'),sameRecording:true});
 assert.equal(Knowledge5.resolve(replay).tier,1);
 for(const query of ['داریوش بوی گندم','داریوش بوی گندوم','Dariush Booye Gandom','بی علی بی خدایی']){
  const a=Knowledge5.analyze(query);
  const title=query.startsWith('بی')?'بی علی بی خدایی':'بوی گندم';
  const exact={words:musicWords(a.q),intent:a.intent};
  const correct=intentRank(exact,{artist:query.startsWith('بی')?'گروه':'داریوش',title});
  assert.equal(a.mode,'exact');assert(correct>=94);
  assert(correct>intentRank(exact,{artist:'دیگری',title:'آهنگ جدید'}))
 }
 console.log('Both calendars, time conflicts, edition separation, unknown dates, same-origin dedup, future and exact matches passed');
}
