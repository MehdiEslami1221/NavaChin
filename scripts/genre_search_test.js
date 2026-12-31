// Run with Node. The small DOM substitute models only links on synthetic lists and detail pages.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||__dirname+'/../app/src/main/assets/';
const read=n=>fs.readFileSync(root+n+'.js','utf8');
const reader=read('reader'),app=process.argv[2]?read('app'):require('./ui-source.cjs')('app.js'),finder=read('finder');
const slice=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const ctx={URL,atob,assert,console,setTimeout:f=>setImmediate(f),clearTimeout:clearImmediate};
const sources=[read('discovery'),read('finglish-data'),read('finglish'),read('knowledge'),slice(reader,'const defaultSites=','function sourceMenu'),slice(reader,'function manageHosts','const lyricKeys9'),reader.slice(reader.indexOf('function customSource15')),slice(finder,'function matchKey','function featuresScore'),slice(app,'function begin(','function finish(')];
vm.runInNewContext(sources.join('\n')+'\n('+test.toString()+')()',ctx).catch(e=>{console.error(e);process.exitCode=1});
async function test(){
 const elements={},$=selector=>elements[selector]??={querySelector:()=>({})},L=x=>x,num=String,esc=String,mini=()=>'',get=()=>({custom:['www.behmusics.com','my.example.org'],off:[],removed:[]});
 Object.assign(globalThis,{$,L,num,esc,mini,get,nova:{privateMode:true},economy6:false,tracks:new Map(),enrich:()=>{},best:t=>Object.keys(t.links)[0],opt:{depth:20},query:'',site:'',resolveTicket:0,linkedService:()=>false,correctMusic:q=>q,searchBudget:()=>28,songList:()=>[],Nava:{network:()=>'online'},libraryDirty:false,go:()=>{},finish:r=>{globalThis.result=r;run=null},scope:null,result:null,sort:'',DOMParser:class{
  parseFromString(links){
   const doc={querySelector:()=>null,querySelectorAll:s=>s.startsWith('a[href],audio[src],source[src],[data-src]')?links.map(([href,textContent])=>({textContent,ownerDocument:doc,dataset:{},querySelector:()=>null,closest:s=>s==='article,h2,h3'?{}:null,getAttribute:k=>k==='href'?href:''})):[]};
   return doc
  }
 }});
 assert.equal(hostList(readPlan()).length,defaultSites.length+1);
 manageHosts(readPlan());
 const html=$('#hostList').innerHTML;
 assert(html.includes('my.example.org')&&!defaultSites.some(h=>html.includes(h)));
 assert.equal(customSource15('https://musico.ir'),'');
 assert.equal(customSource15('https://my.example.org'),'https://my.example.org');
 for(const q of ['پاپ','آهنگ‌های پاپ','اهنگ های پاپ','پاپ جدید','پاپ ایرانی','اهنگ سنتی','موسیقی سنتی','آهنگ های سنتی','ریمیکس','بی‌کلام','محلی','مداحی'])assert(genreIndex14(q)>=0,q);
 assert.equal(genreIndex14('ریمیکس شب از داریوش'),-1);
 for(const q of ['آهنگ‌های پاپ','آهنگ سنتی','پاپ جدید','موسیقی سنتی']){
  const artist=q.includes('پاپ')?'بهنام بانی':'همایون شجریان';
  let sent=[];
  rpc=async(url,probe)=>{
   const u=new URL(url);
   if(probe)return 'mp3|80000';
   sent.push(url);
   if(u.hostname==='rozmusic.com'){
    if(u.searchParams.get('s')===artist)return Array.from({length:12},(_,i)=>['/post/'+i,artist+' قطعه '+i]);
    if(u.pathname.startsWith('/post/'))return [['/'+artist+' - قطعه '+u.pathname.split('/').pop()+'.mp3','دانلود'],['/دیگری - تست.mp3','دانلود']]
   }
   if(u.hostname==='musico.ir'&&u.pathname.startsWith('/search/')){
    const name=decodeURIComponent(u.pathname.slice(8)).replaceAll('+',' ');
    if(name==='محسن یگانه'||name==='محمدرضا شجریان')return Array.from({length:18},(_,i)=>['/'+name+' - اثری '+i+'.mp3','دانلود'])
   }
   if(u.hostname==='archive.org')return '{"response":{"docs":[]}}';
   if(u.hostname in directories)return '{"results":[]}';
   return []
  };
  tracks.clear();query=q;result=null;begin(true);
  for(let i=0;i<500&&run;i++)await sleep(1);
  assert(result,q);
  console.log(q,result.hits.size,result.errors,result.pages);
  assert.equal(result.hits.size,30);assert.equal(result.errors,0);
  assert(![...tracks.values()].some(t=>t.artist==='دیگری'));
  assert([...result.hits].every(k=>result.ranks.get(k)>=80));
 }
}
