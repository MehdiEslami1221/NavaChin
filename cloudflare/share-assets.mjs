import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';

// Serve these two exact paths before the sync Worker. All misses still reach the original routes.
export async function uploadShare(call,script,workers){
  const files=new Map(),manifest={};
  for(const [path,type] of [['/share','text/html; charset=utf-8'],['/.well-known/assetlinks.json','application/json']]){
    let data=readFileSync(new URL('./public'+path,import.meta.url));
    if(path==='/share'){
      // Reuse the panel font at deploy time. No standalone font or extra request.
      const font=readFileSync(process.env.PANEL_FONT||new URL('../upload/IRANSansX-Regular.ttf',import.meta.url));
      if(createHash('sha256').update(font).digest('hex')!=='b5c30b514fd30a7386bc831a782816a994aa19781de3aaf9b8bcb15f5dd3e144')
        throw Error('Unexpected IRANSansX font');
      data=Buffer.from(data.toString('utf8').replace('FONT_BYTES',font.toString('base64')));
    }
    const hash=createHash('sha256').update(type).update(data).digest('hex').slice(0,32);
    files.set(hash,{type,data});
    manifest[path]={hash,size:data.length};
  }
  const session=await call(script+'/assets-upload-session','POST',{manifest});
  if(!session.jwt||!Array.isArray(session.buckets))throw Error('Missing asset session');
  let jwt=session.buckets.length?null:session.jwt;
  for(const bucket of session.buckets){
    const body=new FormData();
    for(const hash of bucket){
      const {data,type}=files.get(hash);
      body.set(hash,new Blob([data.toString('base64')],{type}),hash);
    }
    const result=await call(workers+'/assets/upload?base64=true','POST',body,session.jwt);
    if(result?.jwt)jwt=result.jwt;
  }
  if(!jwt)throw Error('Missing asset completion token');
  return {jwt,config:{html_handling:'none',not_found_handling:'none',run_worker_first:false}};
}
