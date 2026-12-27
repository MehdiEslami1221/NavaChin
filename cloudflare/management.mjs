import {valid5,dashboard5,action5} from './v5.mjs';
import {signalNames} from './freshness.mjs';
import {dayNow,train,collect,validFeedback} from './learning.mjs';
export const genres=['pop','traditional','rap','religious','classic','remix','international','other'];
const dictionary=[['اهنگ','آهنگ'],['ریمکس','ریمیکس'],['گندوم','گندم']]
const keysOnly=(x,keys)=>x && typeof x==='object' && !Array.isArray(x) &&
 Object.keys(x).every(k=>keys.includes(k));
const domain=/^(?=.{4,120}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/;
const word=/^[\u0621-\u063A\u0641-\u064Aپچژگکیۀآ‌ ]{2,48}$/u;
const retired=['google.com','bing.com','radiojavan.com','spotify.com','music.youtube.com','soundcloud.com','musicbrainz.org','localhost','local','internal','test','invalid','example','home','lan'];
export function allowedHost(h) {
 return typeof h==='string' && domain.test(h) && !retired.some(d=>h===d||h.endsWith('.'+d));
}
export function validPack(p) {
 if(!keysOnly(p,['hosts','disabled','quality','words','automatic','reports','aliases','profiles','mode','halfLife'])) return false;
 const {hosts,disabled,quality,words,automatic,reports}=p;
 const aliases=p.aliases??[];
 if(!Array.isArray(aliases)||aliases.length>100||aliases.some(a=>!Array.isArray(a)||a.length!==2||
  a[0]===a[1]||a.some(w=>typeof w!=='string'||!/^[-a-zA-Z0-9 .‌آ-غف-ی]{2,64}$/u.test(w)||w.trim()!==w))
  ||new Set(aliases.map(a=>a[0].toLowerCase())).size!==aliases.length)return false;
 return JSON.stringify(p).length<84000 && Array.isArray(hosts)&&hosts.length>=1&&hosts.length<=80&&hosts.every(allowedHost)
  && valid5(p) && new Set(hosts).size===hosts.length && Array.isArray(disabled)
  && new Set(disabled).size===disabled.length && disabled.every(h=>hosts.includes(h))
  && disabled.length<hosts.length && typeof automatic==='boolean' && typeof reports==='boolean'
  && Array.isArray(words)&&words.length<=200&&words.every(a=>Array.isArray(a)&&a.length===2
    && a.every(w=>typeof w==='string'&&word.test(w)&&w.trim()===w)&&a[0]!==a[1])
  && new Set(words.map(a=>a[0])).size===words.length
  && keysOnly(quality,hosts.flatMap(h=>[h,...[...genres,...signalNames].map(g=>h+'@'+g)]))
  && Object.values(quality).every(n=>Number.isInteger(n)&&n>=0&&n<=100);
}
export function seed(base){
 return {hosts:base.hosts,disabled:base.disabled,quality:base.quality,words:dictionary,automatic:false,reports:true};
}
export async function digest(text){
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));
 return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
}
async function unpack(row){
 if(row && await digest(row.payload)===row.checksum){
  try{const p=JSON.parse(row.payload); if(validPack(p)) return p;}catch{}
 }
}
const conflict=()=>{throw Error('conflict')};
export async function publish(db,base,p,reason) {
 if(!validPack(p)||new TextEncoder().encode(JSON.stringify(p)).length>115000) throw Error('input');
 const payload=JSON.stringify(p);
 const result=await db.prepare(`INSERT INTO editions(version,created,reason,payload,checksum)
 SELECT ?,unixepoch(),?,?,? WHERE COALESCE((SELECT max(version) FROM editions),1)=?`)
 .bind(base+1,reason,payload,await digest(payload),base).run();
 if(result.meta.changes!==1) conflict();
 return {version:base+1,pack:p};
}
export async function current(db,data){
 const top=await db.prepare('SELECT * FROM editions ORDER BY version DESC LIMIT 1').first();
 if(!top)return {version:1,pack:seed(data)};
 const pack=await unpack(top);
 if(pack)return {version:top.version,pack};
 const rows=await db.prepare('SELECT * FROM editions ORDER BY version DESC LIMIT 4 OFFSET 1').all();
 const copy=await db.prepare('SELECT * FROM daily_backup ORDER BY day DESC LIMIT 1').first();
 for(const row of [...rows.results,copy]){
  const p=await unpack(row);
  if(p)return publish(db,top.version,{...p,automatic:false,...(p.profiles||p.mode?{mode:'manual'}:{})},'recovery');
 }
 return publish(db,top.version,seed(data),'recovery');
}
export function publicPack({version,pack}){
 const {automatic,reports,aliases,profiles,mode,halfLife,...rest}=pack;
 rest.quality=Object.fromEntries(Object.entries(pack.quality).filter(([k])=>!signalNames.includes(k.split('@')[1])));
 return {version,...rest,genres,acceptReports:reports};
}
export function expanded({version,pack}){
 const hosts=pack.hosts.filter(h=>!pack.disabled.includes(h));
 return {version,quality:pack.quality,disabled:[],hosts:hosts.flatMap(h=>[h,...[...genres,...signalNames].map(g=>h+'@'+g)])};
}
export async function reportV3(x,request,env,state,v4=false){
 if(!state.pack.reports)return 'paused';
 if(!Array.isArray(x.items)||!x.items.every(i=>keysOnly(i,v4?['host','genre','metric','hits','trials']:['host','genre','hits','trials'])
  && (!('metric' in i)||(signalNames.includes(i.metric)&&!('genre' in i)))
  && state.pack.hosts.includes(i.host)&&(!('genre' in i)||genres.includes(i.genre))))return 'invalid';
 const clean={...x,items:x.items.map(({host,genre,metric,hits,trials})=>({host:genre||metric?host+'@'+(genre||metric):host,hits,trials}))};
 const d=expanded(state);
 if(!validFeedback(clean,d))return 'invalid';
 try{return await collect(clean,request,env,d);}catch{return 'retry'}
}
async function pending(db,version){
 const row=await db.prepare('SELECT * FROM suggestions ORDER BY day DESC LIMIT 1').first();
 const items=row && row.base===version && row.day>=dayNow()-1?JSON.parse(row.payload):{};
 if(row)for(const d of (await db.prepare('SELECT source FROM decisions WHERE day>=?').bind(row.day-13).all()).results)delete items[d.source];
 return {day:row?.day??null,items};
}
export async function daily(db,data,day=dayNow()){
 const state=await current(db,data), payload=JSON.stringify(state.pack);
 await db.prepare('INSERT OR IGNORE INTO daily_backup(day,version,payload,checksum) VALUES(?,?,?,?)')
  .bind(day,state.version,payload,await digest(payload)).run();
 await db.prepare('DELETE FROM daily_backup WHERE day<?').bind(day-29).run();
 await db.prepare('DELETE FROM decisions WHERE day<?').bind(day-30).run();
 await db.prepare('DELETE FROM editions WHERE version<?').bind(state.version-99).run();
 await train(db,expanded(state),day);
 if(!state.pack.automatic||!state.pack.reports)return;
 const recent=await db.prepare("SELECT version FROM editions WHERE reason='auto' AND created>=? LIMIT 1").bind((day-13)*86400).first();
 if(recent)return;
 const {items}=await pending(db,state.version);
 let changed=0;
 for(const [key,c] of Object.entries(items)){
  const old=state.pack.quality[key]??50;
  if(signalNames.includes(key.split('@')[1]))continue;
  if(c.count<40||c.days<5||c.excluded>c.count*0.05||changed>=5)continue;
  state.pack.quality[key]=old+Math.sign(c.score-old)*3;
  changed++;
 }
 if(changed)await publish(db,state.version,state.pack,'auto');
}
export async function manage(db,data,x){
 const state=await current(db,data);
 const {pack,version}=state;
 if(x.action==='read'){
  const history=(await db.prepare('SELECT version,created,reason FROM editions ORDER BY version DESC LIMIT 100').all()).results;
  const backups=(await db.prepare('SELECT day,version FROM daily_backup ORDER BY day DESC LIMIT 30').all()).results;
  const counts=(await db.prepare('SELECT day,max(slot) n FROM observations WHERE day>=? GROUP BY day').bind(dayNow()-13).all()).results;
  return {...state,v5:await dashboard5(db,version),history,backups,counts,day:dayNow(),genres,...{review:await pending(db,version)}};
 }
 if(x.version!==version)conflict();
 if(typeof x.action==='string'&&x.action.endsWith('5'))return action5(db,state,x);
 if(x.action==='save')return publish(db,version,x.pack,'edit');
 if(x.action==='import'){
  if(!validPack(x.pack)||await digest(JSON.stringify(x.pack))!==x.checksum)throw Error('input');
  return publish(db,version,{...x.pack,automatic:false,...(x.pack.profiles||x.pack.mode?{mode:'manual'}:{})},'import');
 }
 if(x.action==='restore'){
  if(!Number.isSafeInteger(x.id))throw Error('input');
  const p=x.kind==='day'?await unpack(await db.prepare('SELECT * FROM daily_backup WHERE day=?').bind(x.id).first())
    :x.id===1?seed(data):await unpack(await db.prepare('SELECT * FROM editions WHERE version=?').bind(x.id).first());
  if(!p)throw Error('input');
  return publish(db,version,{...p,automatic:false,...(p.profiles||p.mode?{mode:'manual'}:{})},'restore');
 }
 if(x.action==='review'){
  const review=await pending(db,version);
  if(x.day!==review.day)conflict();
  const updates=Object.entries(review.items).filter(([k])=>x.keys?.includes(k));
  if(!updates.length||typeof x.accept!=='boolean'||!Array.isArray(x.keys)||updates.length!==x.keys.length)throw Error('input');
  if(x.accept){
   for(const [k,c] of updates)pack.quality[k]=c.score;
   return publish(db,version,pack,'review');
  }
  await db.prepare('INSERT OR IGNORE INTO decisions(day,source) SELECT ?,value FROM json_each(?)')
    .bind(review.day,JSON.stringify(x.keys)).run();
  return {version};
 }
 throw Error('input');
}
