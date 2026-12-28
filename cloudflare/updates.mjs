import {seal} from './signed.mjs';

const updatePackage='ir.mehdieslami.navachin';
const updateNow=()=>Math.floor(Date.now()/1000);
const buildOK=n=>Number.isSafeInteger(n)&&n>0&&n<=2100000000;
const releaseName=/^\d{1,4}\.\d{1,4}\.\d{1,4}$/;
function updateValidate(v){
 const plain=(s,n)=>typeof s==='string'&&s.trim()&&s.length<=n&&!/[\x00-\x08\x0b-\x1f\x7f\u202a-\u202e\u2066-\u2069]/.test(s);
 if(!v||!buildOK(v.latest)||typeof v.name!=='string'||!releaseName.test(v.name)||
    !Number.isInteger(v.minimum)||v.minimum<0||v.minimum>v.latest||
    !plain(v.title,96)||!plain(v.notes,2000)||!Number.isInteger(v.remindHours)||
    v.remindHours<1||v.remindHours>720)throw Error('input');
 const {latest,name,minimum,title,notes,remindHours}=v;
 return {latest,name,minimum,title:title.trim(),notes:notes.trim(),remindHours};
}
async function updateHead(db){
 const row=await db.prepare('SELECT * FROM update_history ORDER BY revision DESC LIMIT 1').first();
 return row?{revision:row.revision,active:JSON.parse(row.active),draft:JSON.parse(row.draft)}:
  {revision:0,active:null,draft:null};
}
async function githubUpdate(get){
 const repo='MehdiEslami1221/NavaChin';
 let stage='api-network';
 const options=(accept,redirect='manual')=>({headers:{Accept:accept,'User-Agent':'NavaChin-Update-Manager'},redirect,signal:AbortSignal.timeout(4000)});
 try{
  const res=await get('https://api.github.com/repos/'+repo+'/releases/latest',options('application/vnd.github+json'));
  stage='api-'+res.status;
  if(res.ok)return await res.json();
 }catch{ /* The public release permalink also resolves the latest stable tag. */ }
 const origin='https://github.com/'+repo+'/releases/';
 const page=await get(origin+'latest',options('text/html','manual'));
 stage+='-page-'+page.status;
 const location=page.headers.get('Location')||'';
 if(![301,302,303,307,308].includes(page.status)||!location.startsWith(origin+'tag/'))throw Error(stage);
 const tag=location.slice((origin+'tag/').length);
 if(!/^v\d{1,4}\.\d{1,4}\.\d{1,4}-build\d{1,10}$/.test(tag))throw Error('release');
 const notes=await get('https://raw.githubusercontent.com/'+repo+'/'+tag+'/docs/releases/'+tag+'.md',options('text/plain'));
 if(!notes.ok)throw Error(stage+'-notes-'+notes.status);
 return {tag_name:tag,draft:false,prerelease:false,body:await notes.text()};
}
export async function updateCheck(db,get=(url,options)=>fetch(url,options)){
 const r=await githubUpdate(get);
 const m=/^v(\d{1,4}\.\d{1,4}\.\d{1,4})-build(\d+)$/.exec(r.tag_name);
 if(!m||r.draft!==false||r.prerelease!==false||!buildOK(Number(m[2])))throw Error('release');
 const notes=String(r.body||'').replace(/\r/g,'').split('\n')
  .filter(line=>!/^\s*(#|!\[|\x60\x60\x60)/.test(line)).join('\n')
  .replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/\*\*/g,'').trim().slice(0,2000);
 const candidate={name:m[1],latest:Number(m[2]),minimum:0,remindHours:24,
  title:'نسخهٔ جدید نواچین منتشر شد',notes};
 await db.prepare('INSERT OR REPLACE INTO update_candidate (id,checked,candidate) VALUES (1,?,?)')
  .bind(updateNow(),JSON.stringify(candidate)).run();
}
export async function updateAdmin(db,x){
 if(x.action==='updateCheck')await updateCheck(db);
 let s=await updateHead(db);
 if(!['updateRead','updateCheck'].includes(x.action)){
  if(s.revision!==x.revision)throw Error('conflict');
  let {active,draft}=s;
  switch(x.action){
   case 'updateSave': draft=updateValidate(x.policy);break;
   case 'updatePublish':
    if(!draft||x.bazaarBuild!==draft.latest||(draft.minimum>0&&x.confirmMinimum!==draft.minimum))throw Error('input');
    active=updateValidate(draft);draft=null;break;
   case 'updateOff': active=null;break;
   case 'updateRestore': {
    const row=await db.prepare('SELECT active FROM update_history WHERE revision=?').bind(x.restore).first();
    if(!row)throw Error('input');
    draft=updateValidate(JSON.parse(row.active));break;
   }
   default:throw Error('input');
  }
  // Serialize competing editors in one D1 statement. The public revision also advances on draft saves.
  const next=s.revision+1;
  const r=await db.prepare('INSERT INTO update_history SELECT ?,?,?,?,? WHERE COALESCE((SELECT MAX(revision) FROM update_history),0)=?')
   .bind(next,updateNow(),x.action,JSON.stringify(active),draft?JSON.stringify(draft):null,s.revision).run();
  if(r.meta.changes!==1)throw Error('conflict');
  s={revision:next,active,draft};
  if(next>50)await db.prepare('DELETE FROM update_history WHERE revision<=?').bind(next-50).run();
 }
 const source=await db.prepare('SELECT * FROM update_candidate WHERE id=1').first();
 const log=await db.prepare('SELECT revision,created,action,active FROM update_history ORDER BY revision DESC LIMIT 50').all();
 return {...s,checked:source?.checked||0,candidate:source?JSON.parse(source.candidate):null,
  history:log.results.filter(t=>t.action!=='updateSave'&&t.action!=='updateRestore').slice(0,10)
  .map(t=>({revision:t.revision,created:t.created,name:JSON.parse(t.active)?.name||null}))};
}
export async function updatePublic(env){
 const {active,revision}=await updateHead(env.DB);
 const issued=Math.floor(updateNow()/60)*60;
 const message={type:'navachin.android.update',schema:1,packageName:updatePackage,revision,
  issued,expires:issued+86400,policy:active?updateValidate(active):null};
 return Response.json(await seal(message,env),{headers:{'Cache-Control':'no-store'}});
}
