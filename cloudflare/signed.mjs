import {signalNames,dateRules} from './freshness.mjs';
import {publicPack} from './management.mjs';
const utf8=new TextEncoder();
function base64(bytes){
 let s='';
 for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));
 return btoa(s);
}
export function pack4(state){
 const pack=publicPack(state);
 const metrics={};
 for(const [k,n] of Object.entries(state.pack.quality)){
  const [host,label]=k.split('@');
  if(signalNames.includes(label))(metrics[host]??={})[label]=n;
 }
 return {...pack,schema:4,metrics,aliases:state.pack.aliases||[],dateRules};
}
let cachedPair,cachedSignature;
export async function signed4(state,env){
 if(!env.NC_SIGNING)throw Error('Signing unavailable');
 const pair=cachedPair??=JSON.parse(env.NC_SIGNING);
 const bytes=utf8.encode(JSON.stringify(pack4(state)));
 if(bytes.length>196608)throw Error('Package too large');
 const payload=base64(bytes);
 if(cachedSignature?.payload===payload)return cachedSignature;
 const privateKey=await crypto.subtle.importKey('jwk',pair.privateKey,{name:'ECDSA',namedCurve:'P-256'},false,['sign']);
 const sig=await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},privateKey,bytes);
 cachedSignature={kid:pair.kid,algorithm:'ES256',payload,signature:base64(new Uint8Array(sig))};
 return cachedSignature;
}
