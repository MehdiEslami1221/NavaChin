// Treat received links like untrusted search results. Never import IDs or HTML from a message.
let trackLinkSequence=0;
function publicTrackUrl(raw){
 if(typeof raw!=='string'||raw.length>3000||/[\\#\s]/.test(raw))return '';
 try{
  const url=new URL(raw);
  if(!cleanURL(raw)||!Knowledge5.domain(url.hostname))return '';
  // Do not forward session credentials or signed download URLs in a public link.
  for(const name of url.searchParams.keys()){
   if(/token|auth|cookie|secret|password|signature|session|api[-_]?key|^sig$|^x-amz-|^x-goog-/i.test(name))return ''
  }
  return url.href
 }catch{return ''}
}
function onlineShareUrl(t){
 if(!t?.key||t.id||/^(file|view):/.test(t.key)||!t.links)return '';
 return publicTrackUrl(t.links[best(t)])
}
function trackLinkLabel(s){
 return typeof s==='string'?s.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim().slice(0,160).trimEnd():''
}
function sendOnlineTrack(t){
 const url=onlineShareUrl(t);
 if(!url||currentJobs().some(j=>j.key===t.key&&j.state==='done')||
    !Nava.shareTrack?.(trackLinkLabel(clean15(t.title))||L('بدون عنوان','Untitled'),trackLinkLabel(clean15(t.artist)),url,en)){
  toast(L('ارسال این آهنگ ممکن نیست.','This track cannot be shared.'))
 }
}
async function openTrackLink(json,sequence){
 const invalid=()=>toast(L('لینک آهنگ معتبر نیست.','Invalid track link.'));
 let data;
 try{data=JSON.parse(json)}catch{return invalid()}
 if(!Array.isArray(data)||data.length!==3||!data.every(x=>typeof x==='string'))return invalid();
 const title=trackLinkLabel(data[0]),artist=trackLinkLabel(data[1]),url=publicTrackUrl(data[2]);
 if(!title||!url||title.length!==data[0].length||artist.length!==data[1].length)return invalid();
 // A warm Activity can receive its intent just before WebView becomes visible.
 if(document.hidden){
  const expires=Date.now()+10000;
  document.addEventListener('visibilitychange',()=>{
   if(!document.hidden&&!guardMode&&sequence===trackLinkSequence&&Date.now()<expires)openTrackLink(json,sequence)
  },{once:true});
  return
 }
 if(Nava.network()==='offline')return toast(L('به اینترنت وصل شو و دوباره روی لینک بزن.','Connect to the internet and reopen the link.'));
 toast(L('در حال بررسی آهنگ…','Checking track…'));
 let check;
 try{check=await rpc(url,true)}catch{}
 if(sequence!==trackLinkSequence||guardMode||document.hidden)return;
 if(!/^(mp3|flac|ogg|wav|m4a)\|/.test(check||'')){
  toast(L('آهنگ در دسترس نیست. اتصال یا لینک رو بررسی کن.','Track unavailable. Check your connection or the link.'));return
 }
 const match=[...tracks.values()].find(t=>Object.values(t.links||{}).includes(url));
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(url));
 if(sequence!==trackLinkSequence||guardMode||document.hidden)return;
 const key=match?.key||'shared:'+Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');
 if(pane.open)hidePane();
 if(accessDialog.open)closeAccess();
 dismissNotice();
 launchList([{key,title:[artist,title].filter(Boolean).join(' – '),artist,url}],0,true)
}
