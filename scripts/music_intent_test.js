'use strict';
// Exercise the production planner and the URLs delivered to the Android bridge.
// All responses are local empty documents. No outside network, audio or user data.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||__dirname+'/../app/src/main/assets/';
const read=name=>name==='app'&&!process.argv[2]?require('./ui-source.cjs')('app.js'):fs.readFileSync(root+name+'.js','utf8');
function part(name,start,end){
 const src=read(name),a=src.indexOf(start),b=end?src.indexOf(end,a):src.length;
 assert(a>=0&&b>a,start);return src.slice(a,b)
}
const context={
 URL,atob,assert,console,bundled:JSON.parse(fs.readFileSync(root+'knowledge-base.json','utf8')),
 setTimeout:(fn,delay)=>delay>1000?null:setImmediate(fn),clearTimeout:clearImmediate
};
const modules=[read('discovery'),read('finglish-data'),read('finglish'),
 part('nova','const readNova','function refreshPower6'),part('nova','function searchBudget','function novaAppearance'),
 part('nova','const rjBase='),read('finder'),part('reader','const defaultSites=','function sourceMenu'),
 part('reader','function customSource15'),read('knowledge'),part('app','function begin(','function finish('),
 part('app','function heardMusic(','function heardLabel('),part('app','function voiceMatches(','function widgetVoiceResult(')];
vm.runInNewContext(modules.join('\n')+'\n('+test.toString()+')()',context).catch(e=>{console.error(e);process.exitCode=1});
async function test(){
 let receiver,offline=false,n=bundled.hosts.length;
 const writes=[],calls=[],ops=[];
 const doc={title:'',body:{textContent:'',matches:()=>false},querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null};
 Object.assign(globalThis,{
  window:{addEventListener:(event,fn)=>{if(event==='message')receiver=fn}},document:doc,
  DOMParser:class{parseFromString(){return doc}},webListening:false,tab:1,
  get:(k,f=[])=>k==='sourcePlan8'?{off:bundled.hosts.slice(n)}:f,save:k=>writes.push(k),
  historyList:[],site:'',query:'',scope:null,result:null,sort:'',tracks:new Map(),songList:()=>[],go:()=>{},
  finish:r=>{globalThis.result=r;run=null},L:x=>x,$:()=>null,
  Nava:{network:()=>offline?'offline':'online',
   knowledge:(id,op)=>{
    ops.push(op);
    if(op==='boot')setTimeout(()=>receiver({data:'nc5:state:'+id+':'+JSON.stringify({
      version:0,pack:bundled,last:0,consent:false,busy:false})}),5)
   },
   request:(id,url,probe)=>{
    assert(!probe);
    const u=new URL(url),q=['s','term','search','q'].map(k=>u.searchParams.get(k)).find(Boolean);
    calls.push({url,host:u.hostname,q:q||decodeURIComponent(u.pathname).replaceAll('+',' ')});
    let body='<html><body></body></html>';
    if(u.hostname==='itunes.apple.com'||u.hostname==='api.openverse.org')body='{"results":[]}';
    if(u.hostname==='archive.org')body='{"response":{"docs":[]}}';
    if(u.pathname.startsWith('/wp-json/'))body='[]';
    setTimeout(()=>answer(id,body,'',body.startsWith('<')?'html':'json'),4)
   }
  }
 });
 const reader=makePinglishReader;let assisted=0;
 makePinglishReader=()=>{assisted++;return reader()};
 assert.deepEqual(Finglish.expand('دانلود'),['download']);
 assert.equal(assisted,0);
 assert(Finglish.expand('دلنوازک').includes('delnavazk'));
 assert.equal(assisted,1);makePinglishReader=reader;
 Knowledge5.boot();await sleep(5);
 assert.equal(Knowledge5.pack().schema,5);
 async function search(raw,{voice=false,eco=false,count=bundled.hosts.length,privateMode=false,airplane=false}={}){
  calls.length=writes.length=0;cache6.clear();nextApple=0;result=null;
  economy6=eco;n=count;nova.privateMode=privateMode;offline=airplane;
  if(voice)heardMusic(raw);else{query=raw;begin(true)}
  for(let i=0;i<500&&run;i++)await sleep(1);
  assert(result&&!pending.size&&result.errors===0,raw);
  assert.deepEqual(ops,['boot']);
  assert(calls.every(c=>bundled.hosts.slice(0,n).includes(c.host)));
  assert.equal(new Set(calls.map(c=>c.url)).size,calls.length);
  if(!voice)assert.equal(result.query,raw);
  if(privateMode)assert(!writes.includes('history'));
  if(offline)assert.equal(calls.length,0);
  assert(result.pages<=(eco?28:60));
  return calls.map(c=>c.q)
 }
 for(const [term,category] of [['پاپ',0],['بی کلام',2],['محلی',3],['سنتی',4],['ریمیکس',1],['نوحه',5]]){
  const sent=await search(term);
  assert.equal(result.info5.category,category,term);
  assert.equal(result.term,term);
  assert.equal(result.variants[0],term);
  assert(sent[0]===term||sent[0]==='/search/'+term,[term,sent[0]]);
  if(term==='نوحه')assert(result.variants.includes('مداحی'))
 }
 const cases=[
  ['دانلود اهنگ های معین','معین','moein','moin','download moein songs'],
  ['دانلود پاپ جدید','پاپ جدید','pop','new pop music','download new pop music'],
  ['دانلود آهنگ های سنتی','سنتی','traditional','persian traditional music','download persian traditional music'],
  ['دانلود موسیقی بی‌کلام','بی کلام','instrumental','instrumental music','download instrumental music']
 ];
 const junk=/danlo|danlou|(?:^| )(?:jdid|snti|klam|ahng)(?: |$)|معین های|معین دانلود|^های سنتی$|^سنتی های$|^موسیقی کلام$|^جدید$|^دانلود/;
 for(const [q,...expected] of cases){
  const first=await search(q);
  assert.deepEqual(first.slice(0,4),expected);
  assert(!first.some(term=>junk.test(term)),q);
  if(q.endsWith('معین')){
   assert.equal(result.intent.kind,'artist');assert.equal(result.intent.title,'');
   assert(first.includes('آلبوم معین')&&first.includes('آهنگ های معین'));
   assert(!calls.some(c=>c.q.startsWith('/')&&!['vaezin.com','navaapp.com'].includes(c.host)))
  }
  console.log(q,first.slice(0,4).join(' | '),calls.length);
  for(const settings of [{voice:true},{eco:true,count:1,privateMode:true}]){
   const terms=await search(q,settings);
   for(const s of expected)assert(terms.includes(s),[q,s,terms]);
   assert(!terms.some(s=>junk.test(s)))
  }
 }
 for(const s of ['آهنگ‌های معین','دَانْلُود اهنگهاي معین','دانلود آهنگهای معین','دانلود آهنگای معین',
 'دانلود موزیک های جدید از معین','لطفاً آهنگ های معین رو برام دانلود کن','جدیدترین آهنگ معین','دانلود آهنگ جدید از خواننده معین']){
  const i=Knowledge5.analyze(s).intent;
  assert(i?.kind==='artist'&&i.artist==='معین'&&!i.title,s)
 }
 for(const [q,expected] of [
  ['دانلود موسیقی','download music'],['دانلود آهنگای جدید','download new songs'],
  ['دانلود آهنگ برای آرامش','download relaxing music'],
  ['دانلود آهنگ های شاد معین','download happy songs by moein'],
  ['دانلود آهنگ های شاد از معین زد','download happy songs by moein z'],
  ['دانلود آهنگ عاشقانه جدید معین','download new romantic songs by moein'],
  ['موسیقی برای ورزش','workout music'],['دانلود آهنگ های همایون شجریان','homayoun shajarian'],
  ['دانلود آهنگ های معین زد','moein z'],['دانلود آهنگ های مهدی احمدوند','mehdi ahmadvand'],
  ['پاپ شاد جدید','new happy pop music'],['دانلود آهنگ محلی مازندرانی','mazandarani folk music'],
  ['موسیقی بی‌کلام پیانو','instrumental piano'],['موسیقی برای مطالعه','study music'],
  ['دانلود آهنگ نقاب از قمیشی','download siavash ghomayshi neghab'],
  ['دانلود آهنگ شاد برای عروسی','happy wedding music'],['دانلود ریمیکس جدید شاد','new happy remix']
 ])assert((await search(q)).includes(expected),q);
 const styled=Knowledge5.analyze('دانلود آهنگ های شاد از معین').intent;
 assert(styled?.kind==='artist'&&styled.artist==='معین'&&styled.styles.length===1);
 const filtered={intent:styled,words:musicWords(styled.artist)};
 assert(intentRank(filtered,{artist:'Moein',title:'Happy song'})>intentRank(filtered,{artist:'معین',title:'دیگر'}));
 assert.equal(intentRank(filtered,{artist:'دیگری',title:'آهنگ شاد'}),0);
 assert((await search('دانلود آهنگ های شاد معین',{voice:true})).includes('download happy songs by moein'));
 assert.equal(Knowledge5.analyze('دانلود آهنگ معین به نام شاد').intent.title,'شاد');
 assert((await search('دانلود آهنگ معین به نام شاد')).includes('download moein shad'));
 assert.equal(Knowledge5.analyze('آهنگ های قدیمی داریوش').mode,'old');
 assert.equal(Knowledge5.analyze('آهنگ های محبوب معین').mode,'popular');
 assert.equal(Knowledge5.analyze('دانلود آهنگ جدید معین به نام شب').intent.title,'شب');
 assert.equal(Knowledge5.analyze('آلبوم نقاب از سیاوش قمیشی').intent.kind,'album');
 assert.equal(Knowledge5.analyze('ریمیکس شب از داریوش').category,-1);
 assert.equal(Knowledge5.analyze('آهنگ شب از داریوش').intent.artist,'داریوش');
 assert.equal(Knowledge5.analyze('بی علی بی خدایی').category,-1);
 assert.equal(genreIndex14('پاپ شاد از کیان'),-1);
 assert.equal(genreIndex14('آهنگ بی کلام از معین'),-1);
 assert(genreMatch13('سنتی','Traditional Persian music'));
 assert(genreMatch13('بی کلام','Piano Instrumental'));
 assert(!genreMatch13('پاپ شاد','pop sad'));
 assert.equal(spokenMusic('https://example.org/song'),null);
 assert.deepEqual(Finglish.expand('دانلود'),['download']);
 for(const [q,word] of [['موزیک','music'],['لایو','live'],['دی جی','dj'],['کاور','cover'],['پلی لیست','playlist'],['گیتار','guitar'],['ریمکس','remix']])assert.equal(Finglish.expand(q)[0],word);
 assert.equal(Finglish.expand('دانلود آهنگ های معین')[0],'download ahang haye moein');
 assert.equal(Finglish.expand('آهنگ موسیقی ۱۴۰۵ ReMix')[0],'ahang moosighi 1405 remix');
 assert.equal(Finglish.expand('پ'.repeat(241)).length,0);
 assert.equal(Finglish.expand('گل '.repeat(33)).length,0);
 const forms=Finglish.expand('شخصیت حضرت زینب');
 assert(forms.length<=8&&forms.includes('shakhsiat-hazrat-zeynab')&&forms.includes('shakhsiat_hazrat_zeynab'));
 assert.equal(voiceMatches('شخصیت حضرت زینب',[{title:'Shakhsiat_Hazrat_Zeynab'}]).length,0);
 await search('دانلود آهنگ های معین',{airplane:true});
 console.log('Typed, voice, eco, private, offline, aliases, composition, pronunciation and limits passed')
}
