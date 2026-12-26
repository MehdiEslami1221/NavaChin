import {derive} from './credential.mjs';
import {generateKeyPairSync,createHash,randomBytes} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
const zoneName='mehdieslami.ir', hostname='navachin.'+zoneName;
const name='navachin-sync', dbName='navachin-feedback';
const read=file=>readFileSync(new URL(file,import.meta.url),'utf8');

async function api(path,method='GET',payload) {
  const token=process.env.CLOUDFLARE_API_TOKEN;
  if (!token) throw Error('Missing CLOUDFLARE_API_TOKEN');
  const headers={Authorization:'Bearer '+token};
  const form=payload instanceof FormData;
  if (payload && !form) headers['Content-Type']='application/json';
  const response=await fetch('https://api.cloudflare.com/client/v4'+path,{
    headers,method,redirect:'error',signal:AbortSignal.timeout(45000),
    body:form?payload:JSON.stringify(payload)
  });
  const result=await response.json().catch(()=>null);
  if (!response.ok || !result?.success)
    throw Error(method+' '+path.replace(/[a-f0-9]{32}/g,'…')+' HTTP '+response.status+' code '+result?.errors?.[0]?.code);
  return result.result;
}

export async function deploy(call=api) {
  const zones=await call('/zones?name='+zoneName);
  const zone=zones.find(z=>z.name===zoneName && z.status==='active');
  if (zones.length!==1 || !zone?.account?.id) throw Error('Need one active zone with account access');
  const root='/accounts/'+zone.account.id, workers=root+'/workers';
  const domains=workers+'/domains', script=workers+'/scripts/'+name;
  const attached=(await call(domains+'?hostname='+hostname)).find(d=>d.hostname===hostname);
  if (attached && (attached.service!==name || attached.zone_id!==zone.id))
    throw Error('Domain already in use');
  if (!attached && (await call('/zones/'+zone.id+'/dns_records?name='+hostname)).length)
    throw Error('Existing DNS entry. No records changed.');
  const existing=(await call(workers+'/scripts')).find(s=>s.id===name);
  if (existing && !existing.tags?.includes('navachin-sync-v1'))
    throw Error('Unmanaged Worker. Stopping.');
  const base=root+'/d1/database';
  let db=(await call(base+'?name='+dbName)).find(d=>d.name===dbName);
  if (!db) db=await call(base,'POST',{name:dbName});
  if (!db?.uuid) throw Error('No D1 ID');
  for (const sql of read('schema.sql').split(';').map(s=>s.trim()).filter(Boolean)) {
    const rows=await call(base+'/'+db.uuid+'/query','POST',{sql});
    if (!rows[0]?.success) throw Error('Schema setup failed');
  }
  const form=new FormData();
  const salt=randomBytes(16).toString('hex');
  const key=call===api ? await derive(process.env.NAVACHIN_ADMIN_KEY||'',salt) : 'fixture';
  const secrets=existing?await call(script+'/secrets'):[];
  let signing={name:'NC_SIGNING',type:'inherit'};
  if(!secrets.some(s=>s.name==='NC_SIGNING')){
    if(process.env.EXPECTED_KID)throw Error('Missing signing key, do not rotate silently');
    const {publicKey,privateKey}=generateKeyPairSync('ec',{namedCurve:'prime256v1'});
    const spki=publicKey.export({format:'der',type:'spki'});
    const kid=createHash('sha256').update(spki).digest('hex').slice(0,16);
    console.log('PUBLIC_SPKI',spki.toString('base64'),'KID',kid);
    signing={name:'NC_SIGNING',type:'secret_text',text:JSON.stringify({kid,privateKey:privateKey.export({format:'jwk'})})};
    if(call===api)await import('node:fs').then(fs=>fs.appendFileSync(process.env.GITHUB_ENV,'VERIFY_SPKI='+spki.toString('base64')+'\n'));
  }
  const metadata={main_module:'worker.js',compatibility_date:'2026-01-01',
    tags:['navachin-sync-v1'],bindings:[{type:'d1',name:'DB',id:db.uuid},
    signing,{type:'ratelimit',name:'GATE',namespace_id:'6392461',simple:{limit:6,period:60}},
    {type:'ratelimit',name:'AUTH',namespace_id:'6392462',simple:{limit:8,period:60}},
    {type:'plain_text',name:'ADMIN_SALT',text:salt},
    {type:'plain_text',name:'ADMIN_MODE',text:'1'},
    ...(key?[{type:'secret_text',name:'ADMIN_HASH',text:createHash('sha256').update(key).digest('hex')}]:[]),
    {type:'plain_text',name:'LEARN',text:'1'},
    {type:'plain_text',name:'ACCEPT_REPORTS',text:'0'}]};
  form.set('metadata',new Blob([JSON.stringify(metadata)],{type:'application/json'}),'metadata.json');
  form.set('worker.js',new Blob([read('runtime.js')],{type:'application/javascript+module'}),'worker.js');
  await call(script,'PUT',form);
  await call(script+'/subdomain','POST',{enabled:false,previews_enabled:false});
  await call(script+'/schedules','PUT',[{cron:'17 2 * * *'}]);
  const schedule=await call(script+'/schedules');
  if(!schedule.schedules?.some?.(s=>s.cron==='17 2 * * *') &&
     !schedule.some?.(s=>s.cron==='17 2 * * *')) throw Error('Schedule not confirmed');
  const check=await call(base+'/'+db.uuid+'/query','POST',{
    sql:"SELECT name FROM sqlite_master WHERE type='table' AND name IN ('observations','suggestions','editions','daily_backup','decisions','admin_sessions')"
  });
  if(check[0]?.results?.length!==6) throw Error('Learning tables unavailable');
  console.log('Verified D1 learning tables and cron');
  if (!attached) await call(domains,'PUT',{hostname,zone_id:zone.id,service:name,environment:'production'});
  console.log('Worker uploaded and D1 bound. V2 learning enabled. Checking HTTPS next.');
}
if (import.meta.url===pathToFileURL(process.argv[1]).href) await deploy();
