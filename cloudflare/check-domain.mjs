import {resolve4,resolve6,resolveNs} from 'node:dns/promises';
const zone='mehdieslami.ir', host='navachin.'+zone;
for (const [label,fn,arg] of [['NS',resolveNs,zone],['A',resolve4,host],['AAAA',resolve6,host]]) {
  console.log('CHECK',label,await fn(arg).catch(e=>e.code));
}
async function get(path) {
  const response=await fetch('https://api.cloudflare.com/client/v4/'+path,{
    headers:{Authorization:'Bearer '+process.env.CLOUDFLARE_API_TOKEN},redirect:'error'
  });
  const result=await response.json();
  if (!result.success) throw Error('Status '+response.status);
  return result.result;
}
const [z]=await get('zones?name='+zone);
console.log('CHECK zone',z.status,z.name_servers);
const domains=await get('accounts/'+z.account.id+'/workers/domains?hostname='+host);
for (const d of domains.filter(d=>d.hostname===host)) console.log('CHECK attached',d.hostname,d.service,d.environment,d.enabled);
const records=await get('zones/'+z.id+'/dns_records?name='+host);
console.log('CHECK DNS',records.map(r=>[r.type,r.proxied]));
