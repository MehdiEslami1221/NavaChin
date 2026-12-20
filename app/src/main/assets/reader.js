'use strict';
// Prefer embedded synchronized text. Keep the association with the current native playback token.
function timedLines(raw,duration){
 if(!raw||raw.length>32000||raw.includes('\ufffd')||!(duration>0))return [];
 const lines=[];let offset=0;
 for(let line of raw.split(/\r\n?|\n/)){
  line=line.trim();if(!line)continue;
  if(/^\[(ar|al|ti|au|by|re|ve|length|la):.*\]$/i.test(line))continue;
  const shift=line.match(/^\[offset:([+-]?\d+)\]$/i);
  if(shift){offset=Number(shift[1]);continue}
  const stamps=[];
  let m;
  while((m=line.match(/^\[(\d{1,3}):([0-5]\d)(?:[.:](\d{1,3}))?\]/))){
   stamps.push((Number(m[1])*60+Number(m[2]))*1000+Number((m[3]||'').padEnd(3,'0')));
   line=line.slice(m[0].length).trim()
  }
  if(!stamps.length||line.length>500||/<\d+:\d+/.test(line))return [];
  for(const ms of stamps)lines.push({ms,text:line});
  if(lines.length>900)return []
 }
 lines.sort((a,b)=>a.ms-b.ms);
 for(let i=0;i<lines.length;i++){
  const t=lines[i];t.ms-=offset;
  if(t.ms<0||t.ms>duration||(i&&t.ms<=lines[i-1].ms))return []
 }
 return lines.filter(t=>t.text).length>=2?lines:[]
}
let syncRows=[],syncIndex=-2,syncToken='';
function lyricsButton(){
 return btn('lyrics8','<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 5h16M4 10h8M4 15h5M17 17V9l4-1"/><ellipse cx="14.5" cy="18" rx="2.5" ry="2"/></svg>','mini lyrics8','',L('متن آهنگ','Lyrics'))
}
function openLines(){
 if(!fileWords15()||car||guardMode||!$('#player')||accessDialog.open)return;
 syncToken='';syncRows=[];syncIndex=-2;
 accessDialog.innerHTML='<div class="row">'+mini('later','close',L('بستن','Close'))+'<h2 class="fill" id="accessHeading">'+L('متن آهنگ','Lyrics')+'</h2>'+mini('music','pause',L('پخش یا مکث','Play or pause'),'toggle','lyPlay')+'</div><bdi id="lyName"></bdi><small id="lyCredit" role="status"></small><div id="lyLines" tabindex="0"></div><small id="lyTime" dir="ltr"></small>';
 accessDialog.showModal();lockPage();syncClocks()
}
function syncLines(ms){
 const area=$('#lyLines');if(!area)return;
 if(car||!now.title||!$('#player')){closeAccess();return}
 const id=now.tags?.timedId||'';
 const token=JSON.stringify([id,now.key,now.duration,now.title,now.tags?.trackTitle,now.artist]);
 if(token!==syncToken){
  syncIndex=-2;syncToken=token;syncRows=[];
  $('#lyName').textContent=playingName(now);
  resolveWords9(id);if(!area.isConnected)return
 }
 const play=$('.lyPlay');
 if(play.dataset.live!==String(!!now.playing)){play.dataset.live=String(!!now.playing);play.innerHTML=icon(now.playing?'pause':'play')}
 $('#lyTime').textContent=digits(clock(ms)+' / '+clock(now.duration));
 let l=0,h=syncRows.length;
 while(l<h){const mid=(l+h)>>1;if(syncRows[mid].ms<=ms)l=mid+1;else h=mid}
 const i=ms>=now.duration?-1:l-1;
 if(i===syncIndex)return;
 const instant=nova.calm||matchMedia('(prefers-reduced-motion: reduce)').matches;
 area.classList.toggle('still10',instant);
 cancelAnimationFrame(scroll10);
 area.children[syncIndex]?.removeAttribute('aria-current');syncIndex=i;
 const el=area.children[i];if(!el||el.hidden)return;
 el.setAttribute('aria-current','true');
 const y=el.getBoundingClientRect().top-area.getBoundingClientRect().top+area.scrollTop-(area.clientHeight-el.offsetHeight)/2;
 const start=area.scrollTop,delta=y-start;
 if(instant||Math.abs(delta)>area.clientHeight*2){area.scrollTop=y;return}
 const begin=performance.now();
 function glide(time){
  const t=Math.max(0,Math.min(1,(time-begin)/480));
  area.scrollTop=start+delta*t*t*(3-2*t);
  if(t<1)scroll10=requestAnimationFrame(glide)
 }
 scroll10=requestAnimationFrame(glide)
}
const webRoots=['musico.ir','rozmusic.com','musictag.ir','mytehranmusic.com','musics-fa.com','bir-music.com','nex1music.com','musicdel.ir','upmusics.com','4zarb.com','musics-mehr.com','musiceman.net'];
const directories={'www.google.com':'Google','www.bing.com':'Bing','api.openverse.org':'Openverse','archive.org':'Internet Archive','play.radiojavan.com':'Radio Javan','itunes.apple.com':'iTunes','musicbrainz.org':'MusicBrainz','open.spotify.com':'Spotify','music.youtube.com':'YouTube Music','soundcloud.com':'SoundCloud'};
const indexedHosts=['open.spotify.com','music.youtube.com','soundcloud.com','play.radiojavan.com'];
function safeHost(raw){
 const s=String(raw||'').trim();
 try{
  const url=new URL(s.includes('://')?s:'https://'+s);
  const h=url.hostname.toLowerCase().replace(/\.$/,'');
  if(!cleanURL(url.href)||!h.includes('.')||/^[\d.]+$|\.local$|\.localhost$|\.internal$/.test(h)||h.length>180)return '';
  return h==="google.com"?"www.google.com":h
 }catch{return ''}
}
function readPlan(){
 const o=get('sourcePlan8',{});
 const moved={'music-fa.com':'musics-fa.com','nex1music.ir':'nex1music.com','musicmehr.com':'musics-mehr.com'};
 const migrate=a=>[...new Set((a||[]).map(h=>moved[h]||h))];
 return {custom:migrate(o.custom),off:migrate(o.off),removed:migrate(o.removed)}
}
function hostList(plan){
 return [...new Set([...plan.custom,...webRoots,...Object.keys(directories)])].filter(h=>!plan.removed.includes(h))
}
function sourceOn(plan,h){return !plan.off.includes(h)&&!plan.removed.includes(h)}
function allowedSearch(r,url){
 if(!r?.query||!r.plan)return true;
 try{
  const h=new URL(url).hostname;
  if(!sourceOn(r.plan,h))return false;
  if(h in directories||r.seeds.has('https://'+h))return true;
  return (sourceOn(r.plan,'www.bing.com')||sourceOn(r.plan,'www.google.com'))&&!webRoots.includes(h)&&!r.plan.custom.includes(h)
 }catch{return false}
}
function sourceMenu(){
 return '<details id="pool8"><summary>'+L('سایت‌های من','My sites')+'</summary><small>'+L('اگه سایت خاصی مدنظرته، دامنه‌اش رو اضافه کن تا جست‌وجو اونجا هم انجام بشه.','Add a trusted site to include it in searches.')+'</small><div class="addHost">'+field('host8',L('دامنهٔ سایت','Site domain'))+btn('addHost8',L('افزودن','Add'))+'</div><small id="hostNotice" role="status"></small><div id="hostList"></div></details>'
}
function manageHosts(plan){
 const box=$('#pool8'),list=$('#hostList'),field8=$('#host8'),notice=$('#hostNotice');
 const render=()=>{
  const hosts=plan.custom;
  list.innerHTML=hosts.map((h,i)=>'<div class="hostRow"><label><input type="checkbox" class="markBox" data-host="'+i+'" '+(sourceOn(plan,h)?'checked':'')+'><bdi dir="ltr">'+esc(directories[h]||h)+(plan.custom.includes(h)?" · "+L("سفارشی","Custom"):"")+'</bdi></label>'+mini('delete8','bins',L('حذف ','Remove ')+h,i)+'</div>').join('');
  box.querySelector('summary').textContent=L('سایت‌های من','My sites')+' · '+num(hosts.filter(h=>sourceOn(plan,h)).length)
 };
 list.onchange=e=>{
  const h=plan.custom[+e.target.dataset.host];if(!h)return;
  plan.off=plan.off.filter(x=>x!==h);if(!e.target.checked)plan.off.push(h);
  box.querySelector('summary').textContent=L('سایت‌های من','My sites')+' · '+num(plan.custom.filter(x=>sourceOn(plan,x)).length)
 };
 field8.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();box.querySelector('[data-a=addHost8]').click()}};
 box.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  notice.textContent='';
  switch(b.dataset.a){
   case 'addHost8':{
    const h=safeHost(field8.value);
    if(!h||!/^([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]+$/.test(h)||(!(h in directories)&&linkedService(new URL('https://'+h)))){notice.textContent=L('دامنهٔ عمومی HTTPS معتبر وارد کن.','Enter a public HTTPS domain.');return}
    if(!plan.custom.includes(h)){
     if(plan.custom.length>=20){notice.textContent=L('حداکثر ۲۰ منبع سفارشی','Up to 20 custom sources');return}
     plan.custom.unshift(h)
    }
    plan.off=plan.off.filter(x=>x!==h);plan.removed=plan.removed.filter(x=>x!==h);
    field8.value='';notice.textContent=L('فعال شد · ','Enabled · ')+h;break
   }
   case 'delete8':{
    const h=plan.custom[+b.dataset.v];if(!h)return;
    plan.custom=plan.custom.filter(x=>x!==h);if(!(h in directories)&&!webRoots.includes(h))plan.removed.push(h);break
   }
   case 'none8':plan.off=plan.custom;break;
   case 'all8':plan.off=[];break;
   case 'restore8':plan.removed=[];plan.off=[];break;
   default:return
  }
  render()
 };render()
}

const lyricKeys9=new Set(),checked9=new Set();
function markLyrics9(key){
 if(!key||lyricKeys9.has(key))return;
 lyricKeys9.add(key);
 for(const b of document.querySelectorAll('.flag9'))if(b.dataset.key===key)b.hidden=false
}
const look9=new IntersectionObserver(entries=>{
 for(const {target:b,isIntersecting} of entries){
  if(!isIntersecting)continue;
  look9.unobserve(b);
  const {key,id}=b.dataset;
  if(lyricKeys9.has(key)){b.nextElementSibling.hidden=false;continue}
  if(!id||checked9.has(id))continue;
  checked9.add(id);Nava.lyricLabel?.(key,id)
 }
});
function badge9(t){
 if(!t?.key)return '';
 const id=t.id||(t.key.startsWith('file:')?t.key:jobs.find(j=>j.key===t.key&&j.state==='done')?.id)||'';
 const label=L('متن داخل فایل','Embedded lyrics');
 return '<span class="probe9" aria-hidden="true" data-id="'+esc(id)+'" data-key="'+esc(t.key)+'"></span><span class="flag9" data-key="'+esc(t.key)+'" role="img" aria-label="'+label+'" title="'+label+'" '+(lyricKeys9.has(t.key)?'':'hidden')+'>♫≡</span>'
}
new MutationObserver(records=>{
 for(const r of records){
  for(const n of r.removedNodes)if(n.nodeType===1)for(const b of n.querySelectorAll('.probe9'))look9.unobserve(b);
  for(const n of r.addedNodes)if(n.nodeType===1){
  for(const b of n.querySelectorAll('.probe9[data-id]:not([data-id=""])'))look9.observe(b)
  }
 }
}).observe(document.documentElement,{childList:true,subtree:true});

let generation9=0,scroll10=0;
function stopWords9(){
 generation9++;cancelAnimationFrame(scroll10)
}
function showWords9(raw,source,embedded=false,test=false){
 const area=$('#lyLines');
 if((!area&&!test)||typeof raw!=='string'||raw.length>32000||raw.includes('\ufffd'))return false;
 const junk=/^(?:[a-z]{2,3}\s*[|:]\s*(?:desc(?:ription)?|lyrics?)|desc|unknown|no lyrics|instrumental|www\.\S+|https?:\/\/\S+|@\S+)$/i;
 raw=raw.replace(/[\u0000\ufeff]/g,'').split(/\r\n?|\n/).map(x=>x.trim()).filter(x=>!junk.test(x)).join('\n').trim();
 const rows=timedLines(raw,now.duration);
 if(!rows.length&&/^\s*\[\d+:\d+/m.test(raw))return false;
 const lines=(rows.length?rows.map(r=>r.text):raw.split('\n')).filter(x=>/\p{L}/u.test(x)&&!junk.test(x)&&!/^\[.*\]$/.test(x));
 const letters=lines.join('').match(/\p{L}/gu)?.length||0;
 if(lines.length<2||letters<4)return false;
 if(now.duration>=60000&&(lines.length<4||letters<45||new Set(lines.map(norm)).size<3))return false;
 if(now.duration>=120000&&rows.length&&rows.filter(r=>r.text).at(-1).ms<now.duration*.35)return false;
 if(test)return true;
 syncRows=rows;syncIndex=-2;
 if(rows.length){
  area.innerHTML=rows.map((r,i)=>r.text?btn('lyJump','<bdi dir="auto">'+esc(r.text)+'</bdi>','lyLine',i):'<span hidden></span>').join('');
  area.className='hasLines'
 }else{
  area.className='plain9';area.textContent=raw
 }
 const credit=$('#lyCredit');
 credit.textContent=source+(rows.length?'':L(' · بدون زمان‌بندی',' · Unsynced'));
 if(embedded){
  markLyrics9(now.key);
 }
 return true
}
function fileWords15(){
 const id=now.tags?.timedId;
 if(!id||now.tags?.hasLyrics===false)return '';
 try{const raw=Nava.timedText(id);return showWords9(raw,'',false,true)?raw:''}catch{return ''}
}
function resolveWords9(){
 const raw=fileWords15();
 if(!raw||!showWords9(raw,L('داخل فایل','Embedded lyrics'),true)){closeAccess();return}
}
function customSource15(raw){
 if(!raw)return '';
 try{
  const host=new URL(raw).hostname;
  return [...readPlan().custom,...sources.map(x=>safeHost(x))].some(h=>h&&(host===h||host.endsWith('.'+h)))?raw:''
 }catch{return ''}
}
