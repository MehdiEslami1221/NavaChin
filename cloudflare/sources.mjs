// One release migration, using the same validation, checksum and CAS as admin edits.
import {digest,seed,validPack,publish} from './runtime.js';
import base from './knowledge.json' with {type:'json'};
export async function registerSources(query){
 const [top]= (await query('SELECT version,payload,checksum FROM editions ORDER BY version DESC LIMIT 1')).results;
 if(top && await digest(top.payload)!==top.checksum)throw Error('Invalid edition checksum');
 const p=top?JSON.parse(top.payload):structuredClone(seed(base));
 if(!validPack(p))throw Error('Invalid current edition');
 const before=p.hosts.length;
 for(const h of ['navaapp.com','vaezin.com']){
  if(p.hosts.includes(h))continue;
  if(Object.values(p.profiles||{}).some(s=>s.id===h||s.former.includes(h))||p.hosts.includes('www.'+h))
   throw Error('Review existing source alias: '+h);
  p.hosts.push(h);
 }
 if(before===p.hosts.length)return;
 const db={prepare:sql=>({bind:(...params)=>({run:()=>query(sql,params)})})};
 const next=await publish(db,top?.version??1,p,'nava-vaezin-v1');
 console.log('Registered sources in edition',next.version);
}
