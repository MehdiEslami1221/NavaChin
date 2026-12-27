// Run with Node. The small DOM substitute models only links on synthetic lists and detail pages.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||__dirname+'/../app/src/main/assets/';
const read=n=>fs.readFileSync(root+n+'.js','utf8');
const reader=read('reader'),app=read('app'),finder=read('finder');
const slice=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const ctx={URL,atob,assert,console,setTimeout:f=>setImmediate(f),clearTimeout:clearImmediate};
const sources=[read('discovery'),read('finglish-data'),read('finglish'),read('knowledge'),slice(reader,'const defaultSites=','function sourceMenu'),slice(reader,'function manageHosts','const lyricKeys9'),reader.slice(reader.indexOf('function customSource15')),slice(finder,'function matchKey','function featuresScore'),slice(app,'function begin(','function finish(')];
vm.runInNewContext(sources.join('\n')+'\n('+test.toString()+')()',ctx).catch(e=>{console.error(e);process.exitCode=1});
async function test(){
 const elements={},$=selector=>elements[selector]??={querySelector:()=>({})},L=x=>x,num=String,esc=String,mini=()=>'',get=()=>({custom:[],off:[],removed:[]});
 Object.assign(globalThis,{$,L,num,esc,mini,get,nova:{privateMode:true},economy6:false,tracks:new Map(),enrich:()=>{},best:t=>Object.keys(t.links)[0],opt:{depth:20},query:'',site:'',resolveTicket:0,linkedService:()=>false,correctMusic:q=>q,searchBudget:()=>28,songList:()=>[],Nava:{network:()=>'online'},libraryDirty:false,go:()=>{},finish:r=>{globalThis.result=r;run=null},scope:null,result:null,sort:'',DOMParser:class{
  parseFromString(links){
   const doc={title:links.heading||'',querySelector:()=>null,querySelectorAll:s=>{
    if(s==='h1'&&links.heading)return [{textContent:links.heading,closest:()=>doc}];
    if(s==='p'&&links.line)return [{textContent:links.line,querySelectorAll:()=>[]}];
    if(!s.startsWith('a[href],audio[src],source[src]'))return [];
    return links.map(([href,textContent])=>({textContent,ownerDocument:doc,dataset:{},querySelector:()=>null,
     closest:s=>s==='article,h2,h3'?{}:null,getAttribute:k=>k==='href'?href:''}))
   }};
   return doc
  }
 },metadata:async()=>{}});
 const page='https://gisomusic.com/داریوش-بوی-گندم/';
 const file='https://dl.gisomusic.com/Music/1403/02/26/Dariush%20-%20Booye%20Gandom.mp3';
 function box(url=file){
  return Object.assign([[url,'دانلود با کیفیت 320'],[url,'دانلود با کیفیت 128']],{
   heading:'دانلود آهنگ داریوش بوی گندم',line:'دانلود آهنگ داریوش به نام بوی گندم'})
 }
 async function search(q,eco,provide,fail=false){
  const calls=[],checks=[];
  rpc=async(url,probe)=>{
   if(probe){checks.push(url);if(fail)throw Error('format');return 'mp3|80000'}
   calls.push(decodeURI(url));
   if(url.includes('wp-json'))return '[]';
   if(url.includes('archive.org'))return '{"response":{"docs":[]}}';
   if(url.includes('openverse.org'))return '{"results":[]}';
   return provide(decodeURI(url))||[]
  };
  tracks.clear();economy6=eco;query=q;result=null;begin(true);
  for(let i=0;i<1000&&run;i++)await sleep(1);
  assert(result,q);
  return {calls,checks,hits:[...result.hits].map(k=>tracks.get(k)),scores:[...result.ranks.values()]}
 }
 for(const eco of [true,false]){
  for(const q of ['داریوش بوی گندم','بوی گندم از داریوش','Dariush - Booye Gandom','داریوش اقبالی بوی گندم']){
   const {calls,hits,checks,scores}=await search(q,eco,u=>u===page?box():[]);
   console.log(q,eco?'eco':'normal',calls.indexOf(page)+1,hits.length,scores);
   assert(calls.indexOf(page)>=0&&calls.indexOf(page)<4);
   assert.equal(hits.length,1);assert.equal(hits[0].title,'بوی گندم');assert.equal(hits[0].artist,'داریوش');
   assert.deepEqual(checks,[file]);assert.equal(scores[0],115)
  }
 }
 const exact=await search('نقاب از سیاوش قمیشی',true,u=>u==='https://gisomusic.com/سیاوش-قمیشی-نقاب/'?[['/Siavash Ghomayshi - Neghab.mp3','']]:[]);
 assert.equal(exact.hits.length,1);
 const fallback=await search('داریوش بوی گندم',true,u=>{
  if(u===page)throw Error('HTTP 404');
  if(u.startsWith('https://gisomusic.com/?s='))return [['/post/77','بوی گندم']];
  if(u.endsWith('/post/77'))return box()
 });
 assert.equal(fallback.hits.length,1);
 const crowded=await search('داریوش بوی گندم',true,u=>{
  if(u.startsWith('https://behmusics.com/?s='))return [...Array.from({length:20},(_,i)=>['/post/'+i,'داریوش بوی گندم ریمیکس '+i]),['/post/target','دانلود آهنگ داریوش بوی گندم']];
  if(u.endsWith('/post/target'))return [['/Dariush - Booye Gandom.mp3','']]
 });
 assert.equal(crowded.hits.length,1);
 const bad=await search('داریوش بوی گندم',true,u=>u===page?box('https://dl.gisomusic.com/Ebi - Booye Gandom.mp3'):[]);
 assert.equal(bad.hits.length,0);
 const dead=await search('داریوش بوی گندم',true,u=>u===page?box():[],true);
 assert.equal(dead.hits.length,0);
 const combo=await search('داریوش بوی گندم',true,u=>u===page?box():u.startsWith('https://behmusics.com/?s=')?[['/Dariush - Booye Gandom.mp3','']]:[]);
 assert.equal(combo.hits.length,1);
 console.log('Direct pages, aliases, title fallback, crowded listings, wrong artist, invalid audio and duplicate sources passed')
}
