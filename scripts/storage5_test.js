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
 URL,TextDecoder,TextEncoder,atob,crypto:globalThis.crypto,performance,assert,console,setTimeout:(f,n)=>n>2000?null:setImmediate(f),clearTimeout:()=>{}
}).catch(e=>{console.error(e);process.exitCode=1});
async function test(){
 const mem=new Map(),noop=()=>{};
 Object.assign(globalThis,{
 coverSkin:x=>x,localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)},
 nova:{privateMode:false},Nava:{network:()=>'online'},economy6:false,cache6:new Map(),get:(k,d)=>JSON.parse(mem.get(k)||'null')??d,
 save:noop,historyList:[],lists:[],fav:new Set(),sources:[],Themes:{clean:()=>({})},opt:{},readNova:()=>({}),positions:{},fxPrefs:{},en:false,voiceLang:'fa-IR',car:false,reactAudio:false,dialog:{close:noop},document:{},reset:noop,draw:noop,publishWidgets:noop,syncScreen:noop,translateNumbers:noop,toast:noop,
 $:()=>({}),num:String,L:a=>a,persist:noop,updateLive:noop,results:noop,tracks:new Map(),scope:new Set(),tab:1,filter:'',artistFilter:'',album:'',mode:'',searchTest:()=>()=>true,extraResults:x=>x,sort:'new',result:null,
 query:'',site:'',resolveTicket:0,linkedService:()=>false,correctMusic:q=>q,searchBudget:()=>28,songList:()=>[],libraryDirty:false,go:noop,best:t=>Object.keys(t.links)[0],enrich:noop,metadata:async()=>{},
 publishWidgets:noop,refreshSaved17:noop,detailsPanel:noop,window:{},location:{href:'https://navachin.invalid/index.html'}});
 const sql=await bundledSQL5();
 console.log('Engine loaded',new sql.Database().exec('select sqlite_version()')[0].values[0][0]);
 const h=defaultSites[3],g=defaultSites[5],day=Math.floor(Date.now()/86400000);
 const song={key:'a',title:'بوی گندم',artist:'داریوش',album:'',links:{auto:'https://example.org/a.mp3?private=1'},release4:Date.UTC(1980,1),cat:5,source:'https://example.org'};
 const legacy={sourceQuality4:{[h]:[.8,2,day]},sourcePlan8:{custom:['novel.example.org'],off:[],removed:[]},fav:['a','b'],playlists:[{name:'سفر',keys:['b','a']},{name:'خالی',keys:[]}],'nova6.cues':{a:31000},history:['test'],sources:['https://example.org/'],tracks:[song]};
 for(const [k,v] of Object.entries(legacy))mem.set(k,JSON.stringify(v));
 let data={},fail=true;
 const disk={load:async()=>({...data}),commit:async bytes=>{if(fail)throw Error('quota');Object.assign(data,bytes)}};
 await assert.rejects(Store5.start(sql,disk),/quota/);
 assert.equal(mem.size,Object.keys(legacy).length);
 fail=false;await Store5.start(sql,disk);
 assert.equal(mem.size,0);
 for(const [k,v] of Object.entries(legacy))assert.deepEqual(Store5.read(k),v,k);
 for(const bytes of Object.values(data))assert.equal(new TextDecoder().decode(bytes.slice(0,15)),'SQLite format 3');
 assert.equal(Store5.lookup({kind:'song',title:'Booye Gandom',artist:'Dariush'})[0],'a');
 const initial=data.music;
 for(let i=0;i<5;i++){
  for(const [q,chosen] of [['پاپ',h],['سنتی',g]])learn4({hits:new Set(['a']),genre14:0,query:q,observations:new Map([
   [chosen,{pages:1,rank:115,failed:0,errors:0,elapsed:100}]
  ])});
 }
 assert.equal(sourceOrder13(defaultSites,0)[0],h);
 assert.equal(sourceOrder13(defaultSites,4)[0],g);
 assert.equal(data.music,initial);assert.equal(Store5.read('sourceStats5')[h][0],5);
 Store5.saveBatch({tracks:[{...song,key:'b',title:'سفر'}]});
 await Store5.start(sql,disk);
 assert.equal(Store5.read('tracks').length,2);
 assert.equal(sourceOrder13(defaultSites,4)[0],g);
 get=(k,f)=>Store5.has(k)?Store5.read(k):f;
 readNova=(k,f)=>get('nova6.'+k,f);
 fav=new Set(get('fav'));lists=get('playlists');sources=get('sources');historyList=get('history');tracks=new Map(get('tracks').map(t=>[t.key,t]));
 opt.depth=100;
 const defaults=SettingsArchive.snapshot();
 assert.equal(defaults.general.showSources,false);
 assert.equal(defaults.player.mini,false);
 opt.showSources=true;
 assert.equal(SettingsArchive.snapshot().general.showSources,true);
 opt.showSources=false;
 const snap=SettingsArchive.snapshot();
 assert.equal(snap.general.showSources,false);
 opt.showSources=true;
 assert.equal(SettingsArchive.entries({general:snap.general}).options.showSources,false);
 const older={...snap.general};delete older.showSources;
 assert.equal(SettingsArchive.entries({general:older}).options.showSources,true);
 const subset=JSON.parse(JSON.stringify({plan:snap.plan,library:snap.library,playlists:snap.playlists,favorites:snap.favorites,marks:snap.marks,sites:snap.sites,history:snap.history}));
 assert(!JSON.stringify(subset).includes('private=1'));
 assert(!JSON.stringify(subset.plan).includes('داریوش'));
 data={};tracks.clear();fav.clear();lists=[];sources=[];historyList=[];
 await Store5.start(sql,disk);
 await SettingsArchive.apply(subset);
 await Store5.start(sql,disk);
 assert.equal(Store5.read('tracks').length,2);
 assert.equal(Store5.read('tracks')[0].release4,song.release4);
 assert.equal(Store5.read('nova6.cues').a,31000);assert.equal(Store5.read('sourceStats5')[g][0],5);
 assert.equal(Store5.read('playlists')[0].keys.join(','),'b,a');
 assert.equal(Store5.read('fav').join(','),'a,b');
 assert.equal(sourceOrder13(defaultSites,4)[0],g);
 assert.equal(sourceOrder13(defaultSites,0)[0],h);
 assert.equal(Store5.read('sourcePlan8').custom[0],'novel.example.org');
 await SettingsArchive.apply({plan:legacy.sourcePlan8});
 assert.equal(sourceOrder13(defaultSites,4)[0],g);
 fail=true;await assert.rejects(Store5.restore({fav:['new']},noop));
 fail=false;assert.equal(Store5.read('fav').join(','),'a,b');
 await assert.rejects(Store5.restore({fav:['new']},()=>{throw Error('photo')}));
 await Store5.start(sql,disk);assert.equal(Store5.read('fav').join(','),'a,b');
 for(const buf of Object.values(data)){
  const db=new sql.Database(buf);assert.equal(db.exec('PRAGMA integrity_check')[0].values[0][0],'ok');db.close()
 }
 console.log('Migration, failure recovery, indexed search, profile-only writes, style priorities, selective backup, restore, reopen, integrity all passed')
}
