'use strict';
// Local fixtures only. No WebView, external service, songs or user data.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=name=>fs.readFileSync(__dirname+'/../app/src/main/assets/'+name+'.js','utf8');
const app=require('./ui-source.cjs')('app.js');
function part(first,next){
 const a=app.indexOf(first),b=app.indexOf(next,a);
 assert(a>=0&&b>a);return app.slice(a,b)
}
const context={URL,console,assert,atob,queueMicrotask,setTimeout,clearTimeout,document:{documentElement:{}},
 IntersectionObserver:class{},MutationObserver:class{observe(){}},window:{addEventListener(){}},
 cancelAnimationFrame(){},get:(key,f=[])=>f,L:s=>s,$:()=>null,tracks:new Map(),nova:{privateMode:false},
 now:{key:'fixture',title:'Entry',artist:'Test Group',album:'Box',duration:180000}};
const code=['discovery','finglish-data','finglish','finder','reader','knowledge'].map(read);
code.push(part('function cleanLabel(','let selectPhone='),part('function clean15(','function download15('));
vm.runInNewContext(code.join('\n')+'\n('+verify.toString()+')()',context)
 .catch(e=>{console.error(e);process.exitCode=1});
async function verify(){
 for(const [input,expected] of [
  ["Delgir UpMusic", "Delgir"],
  ["Erfan Tahmasbi UpMusic", "Erfan Tahmasbi"],
  ["Siavash Ghomeyshi @", "Siavash Ghomeyshi"],
  ["Mohsen Chavoshi @", "Mohsen Chavoshi"],
  ["Siavash Ghomeyshi .Com", "Siavash Ghomeyshi"],
  ["Title @MusicViral .Com", "Title"],
  ["Delgir (Live) [UpMusics.com]", "Delgir (Live)"],
  ["Title - @music_feed", "Title"],
  ["آهنگ | آپ موزیک", "آهنگ"],
  ["خواننده @ نمونه", "خواننده نمونه"],
  ["Singer [www.example.ir]", "Singer"],
  ["Title • https://example.net/post/10", "Title"],
  ["Song (Remix) - UpMusic.mp3", "Song (Remix)"],
  ["AC/DC", "AC/DC"],
  ["Music for Two", "Music for Two"],
  ["R.E.M.", "R.E.M."],
  ["Live at Home", "Live at Home"],
  ["UpMusic", ""]
 ])assert.equal(cleanLabel(input),expected,input);
 const original=now;
 now={...original,tags:{trackTitle:'Delgir UpMusic',artist:'Erfan Tahmasbi UpMusic',album:'MusicViral.ir'}};
 assert.equal(playingName(now),'Delgir');
 const clean=lyricQuery();
 assert.equal(clean.artist,'Erfan Tahmasbi');
 assert.equal(clean.album,original.album);
 assert(validLyricQuery(clean));
 assert(lyricTerms(clean).urls.every(url=>!/upmusic|musicviral/i.test(url)));
 assert.equal(now.tags.artist,'Erfan Tahmasbi UpMusic');
 now={...original,tags:{trackTitle:'Ashegh',artist:'Siavash Ghomeyshi @'}};
 assert.equal(lyricQuery().artist,'Siavash Ghomeyshi');
 assert(validLyricQuery(lyricQuery()));
 now={...original,tags:{trackTitle:'[MusicViral.ir]',artist:'UpMusic'}};
 assert.equal(lyricQuery().artist,original.artist);
 assert.equal(playingName(now),original.title);
 now=original;
 const q=lyricQuery(),fa={...q,title:'نقاب',artist:'سیاوش قمیشی',album:''};
 const plain=Array.from({length:6},(_,i)=>'Sample row '+i+' with text for recording agreement check '+String.fromCharCode(i+65)).join('\n');
 const timed=plain.split('\n').map((s,i)=>'[0'+(i>>1)+':'+(i%2?'30':'00')+'.00]'+s).join('\n');
 const item={id:991,artistName:q.artist,trackName:q.title,albumName:q.album,duration:180,syncedLyrics:timed};
 assert(rankLyrics(q,[item])[0].auto);
 for(const duration of [0,185,203]){
  const [hit]=rankLyrics(q,[{...item,duration}]);
  assert(!hit.synced&&!hit.auto&&hit.raw===plain)
 }
 assert.equal(rankLyrics({...q,duration:0},[item])[0].raw,plain);
 assert.equal(rankLyrics(q,[{...item,syncedLyrics:timed.replace('02:30','09:30')}])[0].raw,plain);
 for(const change of [{instrumental:true},{trackName:'Entry (Live)'},{artistName:'Wrong'}])
  assert.equal(rankLyrics(q,[{...item,...change}]).length,0);
 assert.equal(rankLyrics({...q,artist:''},[item])[0].auto,false);
 assert.equal(rankLyrics({...q,artist:'شروین حاجی‌پور'},[{...item,artistName:'Shervin Hajipour'}]).length,1);
 const urls=lyricTerms(fa).urls;
 assert(urls.some(u=>u.includes('q='))&&urls.some(u=>u.includes('search?track_name=')));
 assert(urls.some(u=>u.includes('neghab'))&&urls.some(u=>u.includes('neqab')));
 assert.equal(lyricLinkId('https://lrclib.net/api/get/۹۹۱'),'991');
 for(const url of ['https://lrclib.net.fake.org/db/991','https://user@lrclib.net/db/991','http://lrclib.net/db/991','0','-1'])
  assert.equal(lyricLinkId(url),'');
 assert(!rankLyrics(q,[item],lyricTerms(q),'991')[0].auto);
 const calls=[];
 globalThis.Nava={network:()=>'online',request:(id,url,kind)=>{
  calls.push(url);assert.equal(kind,'lyrics');
  queueMicrotask(()=>answer(id,JSON.stringify(url.includes('search?track_name=')?[item]:[]),''))
 }};
 const result=await startLyricJob(q,false).result;
 assert.equal(result.options[0]?.id,'991');assert(calls.length>1&&calls.length<=8);
 assert(calls[0].includes('api/get?'));
 const held=[];
 Nava.request=id=>held.push(id);
 const job=startLyricJob(q,false,'991');
 run={};stopSearch();
 assert(pending.has(held[0]));
 cancelLyricJob();
 assert(!pending.has(held[0]));
 answer(held[0],JSON.stringify(item),'');
 assert.equal((await job.result).options.length,0);
 assert(!lyricAuto());
 globalThis.get=(k,f=[])=>k==='autoLyrics651'?true:f;
 assert(lyricAuto());nova.privateMode=true;assert(!lyricAuto());
 console.log('Verified lyrics candidates, lookup order, recording links, cancellation and private mode')
}
