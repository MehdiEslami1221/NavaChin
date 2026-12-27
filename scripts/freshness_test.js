// Node regression tests. No network, Android device, or user data needed.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||__dirname+'/../app/src/main/assets/';
const read=n=>fs.readFileSync(root+n+'.js','utf8');
const app=read('app'),reader=read('reader');
const part=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const code=[read('discovery'),read('knowledge'),part(reader,'const defaultSites=','function sourceMenu'),part(app,'function visible()','function updateLive()'),
 part(app,'function begin(','function submit('),part(read('finder'),'function matchKey','function featuresScore'),
 read('backup').replace('return {export(){choose','return {snapshot,entries,apply,export(){choose')];
vm.runInNewContext(code.join('\n')+'\n('+test.toString()+')()',{
 URL,assert,console,setTimeout:(f,n)=>n>2000?null:setImmediate(f),clearTimeout:()=>{}
}).catch(e=>{console.error(e);process.exitCode=1});
async function test(){
 const mem=new Map(),noop=()=>{};
 Object.assign(globalThis,{
 coverSkin:x=>x,localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)},
 nova:{privateMode:false},Nava:{network:()=>'online'},economy6:false,cache6:new Map(),get:(k,d)=>JSON.parse(mem.get(k)||'null')??d,
 save:noop,historyList:[],lists:[],fav:new Set(),sources:[],Themes:{clean:()=>({})},opt:{},readNova:()=>({}),positions:{},fxPrefs:{},en:false,voiceLang:'fa-IR',car:false,reactAudio:false,dialog:{close:noop},document:{},reset:noop,draw:noop,publishWidgets:noop,syncScreen:noop,translateNumbers:noop,toast:noop,
 $:()=>({}),num:String,L:a=>a,persist:noop,updateLive:noop,results:noop,tracks:new Map(),scope:new Set(),tab:1,filter:'',artistFilter:'',album:'',mode:'',searchTest:()=>()=>true,extraResults:x=>x,sort:'new',result:null,
 query:'',site:'',resolveTicket:0,linkedService:()=>false,correctMusic:q=>q,searchBudget:()=>28,songList:()=>[],libraryDirty:false,go:noop,best:t=>Object.keys(t.links)[0],enrich:noop,metadata:async()=>{},
 DOMParser:class{
 parseFromString(links){
 const card=when=>({querySelector:s=>s.startsWith('time')?{getAttribute:()=>when}:null});
 const doc={querySelector:()=>null,querySelectorAll:s=>s.startsWith('a[href],audio[src],source[src],[data-src]')?links.map(([href,textContent,when])=>({textContent,ownerDocument:doc,dataset:{},querySelector:()=>null,closest:s=>s==='article,h2,h3'?{}:s.startsWith('article,.post,')&&when?card(when):null,getAttribute:k=>k==='href'?href:''})):[]};
 return doc
 }
 }});
 assert.equal(stamp4('۱۴۰۳/۰۱/۰۱'),Date.UTC(2024,2,20));
 assert.equal(stamp4('۱ فروردین ۱۴۰۳'),Date.UTC(2024,2,20));
 assert.equal(stamp4('2025-02-29'),0);
 assert.equal(stamp4('2099-01-01'),0);
 assert.equal(newest4({date:Date.UTC(2025,1),release4:Date.UTC(1988,1)}),Date.UTC(1988,1));
 const dates=['2022-10-13','۱۴۰۳/۰۱/۰۱','','2025-01-01','2024-12-01'];
 for(let i=0;i<6;i++){
  result={genre14:i,ranks:new Map()};tracks.clear();scope.clear();
  dates.forEach((v,k)=>{scope.add(k);tracks.set(k,{key:String(k),date:stamp4(v)});result.ranks.set(String(k),115-k)});
  assert.equal(visible().map(t=>t.key).join(','),'3,4,1,0,2')
 }
 const h=defaultSites[8],first=defaultSites[0],hosts=hostList(readPlan());
 assert.equal(sourceOrder13(hosts)[0],first);
 const seen=[];
 Nava.request=(id,url,probe)=>{
  const u=new URL(url);seen.push(u.hostname);
  if(probe)return answer(id,'mp3|80000','');
  const data=u.hostname===h&&u.searchParams.get('s')==='بهنام بانی'?dates.map((v,k)=>['/بهنام بانی - قطعه '+k+'.mp3','دانلود',v]):
   u.hostname==='archive.org'?'{"response":{"docs":[]}}':u.hostname==='api.openverse.org'?'{"results":[]}':u.pathname.startsWith('/wp-json')?'[]':[];
  answer(id,data,'')
 };
 query='پاپ جدید';result=null;begin(true);
 for(let i=0;i<500&&run;i++)await sleep(1);
 assert(result);assert.equal(result.errors,0);assert.equal(result.hits.size,5);
 assert.equal(visible().map(t=>t.title.slice(-1)).join(''),'01234'/* Page dates alone cannot prove freshness. */);
 assert.equal(sourceOrder13(hosts)[0],h);
 assert.equal(quality4()[h][1],1);
 const archived=JSON.parse(JSON.stringify(SettingsArchive.snapshot().plan));
 assert(archived.quality4[h]);assert(!JSON.stringify(archived).includes('بهنام'));
 mem.clear();SettingsArchive.apply({plan:archived});
 assert.equal(sourceOrder13(hosts)[0],h);
 SettingsArchive.apply({plan:{custom:[],off:[],removed:[]}});
 assert.equal(sourceOrder13(hosts)[0],h);
 const before=mem.get(qualityKey4);
 // The scheduling decision survives restore and uses real host order.
 seen.length=0;query='داریوش بوی گندم';economy6=true;begin(true);
 for(let i=0;i<500&&run;i++)await sleep(1);
 assert.equal(seen[0],h);assert(seen.includes('gisomusic.com'));
 assert.equal(mem.get(qualityKey4),before);
 economy6=false;
 nova.privateMode=true;assert.equal(sourceOrder13(hosts)[0],first);
 learn4({observations:new Map([[h,{pages:1,rank:0,failed:1,errors:0,elapsed:100}]])});
 assert.equal(mem.get(qualityKey4),before);nova.privateMode=false;
 assert.equal(Object.keys(cleanQuality4({'bad.example':[1,1,1],[h]:[42,1,1]})).length,0);
 for(let i=0;i<6;i++)learn4({hits:new Set(['x']),observations:new Map([
  [first,{pages:1,rank:115,failed:0,errors:0,elapsed:100}],
  [h,{pages:1,rank:0,failed:1,errors:1,elapsed:4400}]
 ])});
 assert.equal(sourceOrder13(hosts)[0],first);
 mem.clear();
 learn4({hits:new Set(['x']),observations:new Map([
  [first,{pages:1,rank:115,failed:0,errors:0,elapsed:9000}],
  [h,{pages:1,rank:115,failed:0,errors:0,elapsed:50}]
 ])});
 assert.equal(sourceOrder13(hosts)[0],h);
 console.log('Six genres, mixed dates, per-card extraction, source promotion, backup/restore, private mode and recovery passed');
}
