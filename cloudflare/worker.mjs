import {updateAdmin,updateCheck,updatePublic} from './updates.mjs';
import {trafficStats,noteSync} from './traffic.mjs';
import {sync5,maintain5,receivePattern,receiveLive} from './v5.mjs';
import {signed4} from './signed.mjs';
import data from './knowledge.json' with {type:'json'};
import {validFeedback,collect,train} from './learning.mjs';
import {current,manage,daily,digest,publicPack,reportV3} from './management.mjs';
import {panel} from './page.mjs';
const body = JSON.stringify(data);
const hosts = new Set(data.hosts);
const fields = (x, allowed) => x && typeof x === 'object' && !Array.isArray(x)
  && Object.keys(x).every(k => allowed.includes(k));
function reportOK(items) {
  return Array.isArray(items) && items.length > 0 && items.length <= 8
    && items.every(i => fields(i,['host','score','samples']) && hosts.has(i.host)
      && !data.disabled.includes(i.host) && Number.isInteger(i.score)
      && i.score >= 0 && i.score <= 100 && Number.isInteger(i.samples)
      && i.samples >= 8 && i.samples <= 1000
      && Math.abs(i.score - (data.quality[i.host] ?? 50)) >= 15)
    && new Set(items.map(i => i.host)).size === items.length;
}
async function parse(request,size=4096) {
  const reader = request.body?.getReader();
  if (!reader) throw Error();
  const buf = new Uint8Array(size);
  let length = 0;
  while (true) {
    const {value,done} = await reader.read();
    if (done) break;
    if (length + value.length > buf.length) {
      await reader.cancel();
      throw Error();
    }
    buf.set(value,length);
    length += value.length;
  }
  return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(buf.subarray(0,length)));
}
const reply = (status, error) => Response.json({error},{status});
async function admin(request,env,url){
 const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',
  'Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'};
 if(request.method==='GET' && url.pathname==='/admin'){
  const nonce=crypto.randomUUID();
  return new Response(panel.replace('NONCE_VALUE',nonce).replace('PUBLIC_SALT',env.ADMIN_SALT||''),{headers:{...headers,
   'Content-Type':'text/html;charset=utf-8','Content-Security-Policy':"default-src 'none'; script-src 'nonce-"+nonce+"'; style-src 'unsafe-inline'; font-src data: blob:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"}});
 }
 if(request.method!=='POST'||!['/admin/api','/admin/login','/admin/logout'].includes(url.pathname))return reply(404,'path');
 if(request.headers.get('Origin')!==url.origin || request.headers.get('Content-Type')!=='application/json')return reply(403,'origin');
 if(!env.ADMIN_HASH||!env.ADMIN_SALT)return reply(503,'locked');
 const name='__Host-nc_session';
 const cookie=(val,ttl)=>name+'='+val+'; Path=/; Secure; HttpOnly; SameSite=Strict'+(ttl===null?'':'; Max-Age='+ttl);
 const token=(request.headers.get('Cookie')||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(name+'='))?.slice(name.length+1);
 const id=token && /^[a-f0-9]{64}$/.test(token)?await digest(token):null;
 const now=Math.floor(Date.now()/1000);
 const db=env.DB;
 if(url.pathname==='/admin/logout'){
  if(id)await db.prepare('DELETE FROM admin_sessions WHERE token=?').bind(id).run();
  return Response.json({ok:true},{headers:{...headers,'Set-Cookie':cookie('',0)}});
 }
 if(url.pathname==='/admin/login'){
  const limit=await env.AUTH.limit({key:request.headers.get('CF-Connecting-IP')||'none'});
  if(!limit.success)return reply(429,'denied');
  let login;
  try{login=await parse(request,512)}catch{return reply(400,'input')}
  if(typeof login?.proof!=='string'||!/^[a-f0-9]{64}$/.test(login.proof)||await digest(login.proof)!==env.ADMIN_HASH)return reply(401,'denied');
  const stay=login.remember===true,ttl=stay?2592000:900;
  const raw=Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('');
  await db.prepare('DELETE FROM admin_sessions WHERE expires<=? OR generation<>? OR token=?').bind(now,env.ADMIN_SALT,id||'').run();
  await db.prepare('INSERT INTO admin_sessions VALUES(?,?,?,?)').bind(await digest(raw),env.ADMIN_SALT,now+ttl,Number(stay)).run();
  return Response.json({ok:true},{headers:{...headers,'Set-Cookie':cookie(raw,stay?ttl:null)}});
 }
 if(!id)return reply(401,'denied');
 const session=await db.prepare('SELECT * FROM admin_sessions WHERE token=? AND generation=? AND expires>?').bind(id,env.ADMIN_SALT,now).first();
 if(!session)return reply(401,'expired');
 if(!session.persistent)await db.prepare('UPDATE admin_sessions SET expires=? WHERE token=?').bind(now+900,id).run();
 headers['X-Persistent']=String(session.persistent);
 let x;
 try{x=await parse(request,131072)}catch{return reply(400,'input')}
 try{
  if(typeof x?.action==='string'&&x.action.startsWith('update')){
   try{return Response.json(await updateAdmin(db,x),{headers})}
   catch(e){
    if(x.action!=='updateCheck')throw e;
    const reason=/^(api-(network|[0-9]{3})-page-[0-9]{3}(-notes-[0-9]{3})?|release)$/.test(e.message)?e.message:'unavailable';
    return Response.json({reason},{status:503,headers});
   }
  }
  if(['traffic','watchStart','watchStop'].includes(x.action)){
   return Response.json(await trafficStats(db,x.action),{headers});
  }
  if(x.action==='revoke'){
   await db.prepare('DELETE FROM admin_sessions WHERE token<>?').bind(id).run();
   return Response.json({ok:true},{headers});
  }
  const value=await manage(env.DB,data,x);
  if(x.action==='read')value.sessions=(await db.prepare('SELECT expires,persistent,token=? AS own FROM admin_sessions WHERE generation=? AND expires>? ORDER BY expires DESC LIMIT 50').bind(id,env.ADMIN_SALT,now).all()).results;
  return Response.json(value,{headers});
 }
 catch(e){return reply(e.message==='conflict'?409:e.message==='input'?400:503,'failed')}
}
export default {
  async fetch(request,env,ctx){
    const info={};
    const url=new URL(request.url);
    const track=url.pathname==='/v5/sync'&&!url.search&&request.method==='POST'&&request.headers.get('X-NavaChin-Probe')!=='deployment';
    const response=await handleRequest(request,env,info);
    // Opt-in only. Keep the signed knowledge body and 204 semantics intact.
    if(url.pathname==='/v5/sync' && response.ok && request.headers.get('X-NavaChin-Update')==='1'){
      try{
        const wire=await (await updatePublic(env)).text();
        if(wire.length<=16384)response.headers.set('X-NavaChin-Update',wire);
      }catch{ /* Missing update data must never break knowledge sync. */ }
    }
    if(track&&env.DB){
      const recorded=noteSync(env.DB,info,response).catch(()=>console.warn('Sync metrics unavailable'));
      if(ctx?.waitUntil)ctx.waitUntil(recorded);else await recorded;
    }
    return response;
  },
  async scheduled(_event, env) {
    try{
    if(env.DB)await env.DB.prepare('DELETE FROM sync_usage WHERE day<?').bind(Math.floor((Date.now()+12600000)/86400000)-29).run();
    if(env.DB)await env.DB.prepare("UPDATE sync_usage SET recent='[]' WHERE recent!='[]' AND NOT EXISTS(SELECT 1 FROM sync_watch WHERE expires>?)").bind(Date.now()).run();
    }catch{console.warn('Metrics cleanup unavailable')}
    if(env.UPDATE_DISCOVERY==='1'){
      try{await updateCheck(env.DB)}catch{console.warn('Release check unavailable')}
    }
    return runScheduled(_event,env);
  }
};
async function handleRequest(request,env,info){
    const url = new URL(request.url);
    if(!url.search && (url.pathname==='/admin'||url.pathname.startsWith('/admin/')))return admin(request,env,url);
    if(!url.search&&url.pathname==='/v1/android/update'){
      if(request.method!=='GET')return reply(405,'GET');
      try{return await updatePublic(env)}catch{return reply(503,'retry')}
    }
    const v4=url.pathname==='/v4/sync';
    const v3=v4||url.pathname==='/v3/sync';
    const v5=url.pathname==='/v5/sync';
    const v2=v5||v3||url.pathname==='/v2/sync';
    const structure=url.pathname==='/v5/structure';
    const live=url.pathname==='/v5/live';
    if ((!live&&!structure&&!v2 && url.pathname !== '/v1/sync') || url.search) return reply(404,'path');
    if (request.method !== 'POST') return reply(405,'POST');
    if (request.headers.get('content-type')?.split(';')[0] !== 'application/json')
      return reply(415,'json');
    let input;
    try { input = await parse(request); } catch { return reply(400,'body'); }
    if(live){try{return await receiveLive(input,request,env,data)}catch{return reply(503,'retry')}}
    if(structure){try{return await receivePattern(input,request,env,data)}catch{return reply(503,'retry')}}
    if(v5){info.version=input?.version;try{return await sync5(input,request,{...env,seed:data})}catch{return reply(503,'keep-local')}}
    if (!fields(input,v2?['version','consent','window','key','items']:['version','batch','reports']) || !Number.isSafeInteger(input.version)
        || input.version < 0) return reply(400,'version');
    let receipt = 'none';
    if(v3){
      let state;
      try{state=await current(env.DB,data)}catch{return reply(503,'keep-local')}
      if(Object.keys(input).length>1)receipt=await reportV3(input,request,env,state,v4);
      if(receipt==='invalid')return reply(400,'feedback');
      const headers={'Cache-Control':'no-store','X-Report-Status':receipt,
       'X-Knowledge-Version':String(state.version),'X-Source-Model':v4?'source-mean-v4':'source-mean-v3',
       'X-Feedback-Window':String(Math.floor(Date.now()/1209600000))};
      if(v4){
        if(!env.NC_SIGNING)return reply(503,'keep-local');
        if(input.version>state.version)return reply(409,'keep-local');
        if(input.version===state.version)return new Response(null,{status:204,headers});
        try{return Response.json(await signed4(state,env),{headers})}catch{return reply(503,'keep-local')}
      }
      return input.version>=state.version?new Response(null,{status:204,headers}):
        Response.json(publicPack(state),{headers});
    }
    if (v2 && Object.keys(input).length>1) {
      if (!validFeedback(input,data)) return reply(400,'feedback');
      try {
        if(env.ADMIN_MODE==='1' && !(await current(env.DB,data)).pack.reports)receipt='paused';
        else receipt=await collect(input,request,env,data);
      }
      catch { receipt='retry'; }
    } else if ('reports' in input || 'batch' in input) {
      if (typeof input.batch !== 'string' || !/^[a-f0-9]{32}$/.test(input.batch)
          || !reportOK(input.reports)) return reply(400,'reports');
      receipt = 'retry';
      if (env.ACCEPT_REPORTS === '1' && input.version === data.version) {
        try {
          const saved = await env.DB.prepare(
            'INSERT INTO reports(batch,day,payload) VALUES(?,?,?) ON CONFLICT(batch) DO NOTHING'
          ).bind(input.batch,Math.floor(Date.now()/86400000),JSON.stringify(input.reports)).run();
          if (saved.success) receipt = 'received';
        } catch { /* Leave the batch on the device. Downloads still work. */ }
      }
    }
    const headers = {'Cache-Control':'no-store','X-Report-Status':receipt,
      'X-Knowledge-Version':String(data.version),'Content-Type':'application/json'};
    if(v2) {
      headers['X-Feedback-Window']=String(Math.floor(Date.now()/1209600000));
      headers['X-Source-Model']='source-mean-v1';
    }
    return input.version >= data.version ? new Response(null,{status:204,headers})
      : new Response(body,{headers});
  }
async function runScheduled(_event,env){
    if(env.ADMIN_SALT)await env.DB.prepare('DELETE FROM admin_sessions WHERE expires<=? OR generation<>?').bind(Math.floor(Date.now()/1000),env.ADMIN_SALT).run();
    if(env.ADMIN_MODE==="1" && env.LEARN==="1") {await daily(env.DB,data);await maintain5(env.DB,data)}
    else if(env.LEARN==="1") await train(env.DB,data);
    if (env.DB) await env.DB.prepare('DELETE FROM reports WHERE day < ?')
      .bind(Math.floor(Date.now()/86400000)-30).run();
  }
