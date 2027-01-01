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
 return btn('lyrics8','<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2 4h18M2 9h11M2 14h7M15 19v-8l7-3v9"/><ellipse cx="12.5" cy="19" rx="2.5" ry="1.8"/><ellipse cx="19.5" cy="17" rx="2.5" ry="1.8"/></svg>','mini lyrics8','',L('متن آهنگ','Lyrics'))
}
// One notification per playing item, even if tags, panels or timers change.
// Keep an unseen result until the normal player (and its anchor) is visible.
let lyricGuideSeen,lyricNotice={track:'',ready:false,shown:false},lyricNoticeTimer=0;
function dismissLyricNotice(){
 clearTimeout(lyricNoticeTimer);lyricNoticeTimer=0;
 $('#player .lyricNotice')?.remove()
}
function resetLyricNotice(){
 dismissLyricNotice();
 lyricNotice={track:now.key,ready:false,shown:false}
}
function presentLyricNotice(){
 const n=lyricNotice;
 if(document.hidden||car||guardMode||nova.privateMode||!dialog.open||accessDialog.open||
    pane.open||$('#guardPick')||!now.title)return;
 const anchor=$('#player .songHeading .lyrics8');
 if(!anchor||!anchor.isConnected||!anchor.offsetWidth)return;
 const found=n.ready&&!n.shown&&n.track===now.key&&now.key&&lyricAuto();
 // A real match immediately takes priority. The guide grants no lookup permission.
 if(lyricGuideSeen===undefined)lyricGuideSeen=get('lyricGuideSeen',false);
 if(!found&&(lyricGuideSeen||$('#player .lyricNotice')))return;
 dismissLyricNotice();
 const bubble=document.createElement('span');
 bubble.id=found?'lyFound':'lyGuide';bubble.className='lyricNotice';
 bubble.dir=en?'ltr':'rtl';bubble.setAttribute('role','status');
 const label=found?L('متن آهنگ پیدا شد','Lyrics found'):L('برای دیدن متن آهنگ اینجا بزن','Tap here for lyrics');
 const action=btn('lyrics8','<span class="lyFoundCheck">'+icon(found?'check':'note')+'</span><bdi>'+label+'</bdi>','lyFoundAction','',label);
 // The song heading puts the 48px lyrics target in the right column in both languages.
 if(anchor.getBoundingClientRect().top<60)bubble.classList.add('below');
 anchor.after(bubble);
 bubble.innerHTML=action;
 if(found)n.shown=true;
 if(!lyricGuideSeen){lyricGuideSeen=true;save('lyricGuideSeen',true)}
 lyricNoticeTimer=setTimeout(dismissLyricNotice,4200)
}
function lyricsAvailable(){
 if(!lyricAuto()||!now.key||lyricNotice.track!==now.key)return;
 lyricNotice.ready=true;
 if($('#lyLines'))lyricNotice.shown=true;
 presentLyricNotice()
}
function openLines(){
 if(car||guardMode||!$('#player')||accessDialog.open)return;
 dismissLyricNotice();
 syncToken='';syncRows=[];syncIndex=-2;
 accessDialog.innerHTML='<div id="lyHead">'+mini('later','close',L('بستن','Close'))+
  '<div class="lyHeadText"><h2 id="accessHeading">'+L('متن آهنگ','Lyrics')+'</h2>'+
  '<div class="lyMeta"><bdi id="lyName"></bdi><bdi id="lyOrigin"></bdi></div></div>'+
  mini('music','pause',L('پخش یا مکث','Play or pause'),'toggle','lyPlay')+'</div>'+
  '<div id="lyTools" role="group" aria-label="'+L('ابزارهای متن آهنگ','Lyrics tools')+'"></div>'+
  '<small id="lyCredit" role="status"></small><div id="lyLines" tabindex="0"></div>'+
  '<div id="lyShift" hidden></div><small id="lyTime" dir="ltr"></small>';
 accessDialog.showModal();lockPage();syncClocks()
}
function syncLines(ms){
 const area=$('#lyLines');if(!area)return;
 if(car||!now.title||!$('#player')){closeAccess();return}
 const token=lyricSession();
 if(token!==syncToken){
  syncIndex=-2;syncToken=token;syncRows=[];
  $('#lyName').textContent=playingName(now);
  // A late duration or ID3 tag must not discard a link, typed query, or
  // explicit search. Changing the playing track always starts a new session.
  const editing=lyricState&&lyricState.track===now.key&&(
   $('#lyEdit')||$('#lyLink')||$('#lyTitle')&&area.contains(document.activeElement)||
   $('#lyLines [data-v="select:0"]')||$('#lyLines [data-v="cancel:"]')&&lyricJob&&!lyricJob.automatic);
  if(!editing)resolveWords9();
  if(!area.isConnected)return
 }
 const play=$('.lyPlay');
 if(play.dataset.live!==String(!!now.playing)){play.dataset.live=String(!!now.playing);play.innerHTML=icon(now.playing?'pause':'play')}
 $('#lyTime').textContent=digits(clock(ms)+' / '+clock(now.duration));
 ms-=lyricState?.shift||0;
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
const defaultSites=[
 "behmusics.com",
 "www.teh-music.com",
 "gisomusic.com",
 "nakaman-music.ir",
 "musictag.ir",
 "kashoob.com",
 "nicmusic.net",
 "musico.ir",
 "rozmusic.com",
 "musicshah.ir",
 "biamusic.ir",
 "musiceman.net",
 "sevilmusics.com",
 "4zarb.com",
 "itunes.apple.com",
 "pop-music.ir",
 "abanmelody.com",
 "tiarin.ir",
 "mytehranmusic.com",
 "beatmastering.ir",
 "musicdel.ir",
 "bir-music.com",
 "archive.org",
 "nexoramusic.ir",
 "vaezin.com",
 "navaapp.com",
 "ava-music.com",
 "worldofmusic.ir",
 "rapop.ir",
 "yme.ir",
 "api.openverse.org",
 "upmusics.com",
 "musics-fa.com",
 "musics-mehr.com",
 "mokhtalefmusic.com"
];
const directories={'itunes.apple.com':'iTunes','archive.org':'Internet Archive','api.openverse.org':'Openverse'};
const webRoots=defaultSites.filter(h=>!(h in directories));
const retired8=new Set(['google.com','bing.com','radiojavan.com','play.radiojavan.com','spotify.com','open.spotify.com','music.youtube.com','soundcloud.com','musicbrainz.org']);
function host8Key(h){return h.toLowerCase().replace(/^www[.]/,'')}
function canonical8(h){
 const key=host8Key(h);
 return defaultSites.find(x=>host8Key(x)===key)||h
}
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
 const migrate=a=>[...new Set((a||[]).map(h=>canonical8(moved[h]||h)))];
 return Knowledge5.pin({custom:migrate(o.custom).filter(h=>Knowledge5.domain(h)&&!Knowledge5.publicHost(h)),off:migrate(o.off),removed:migrate(o.removed)})
}
function hostList(plan){
 const hosts=new Map();
 for(const h of [...(plan.public5||Knowledge5.pack()).hosts,...plan.custom]){
  const key=host8Key(h);
  if(!hosts.has(key)&&Knowledge5.domain(h)&&!(plan.public5||Knowledge5.pack()).disabled.includes(h)&&!plan.removed.some(x=>host8Key(x)===key))hosts.set(key,h)
 }
 return [...hosts.values()]
}
function sourceOn(plan,h){return Knowledge5.allowed(plan,h)}
function allowedSearch(r,url){
 if(!r?.query||!r.plan)return true;
 try{
  const u=new URL(url);
  return sourceOn(r.plan,u.hostname)&&(u.hostname in directories||r.seeds.has(u.origin))
 }catch{return false}
}
function sourceMenu(){
 return '<details id="pool8"><summary>'+L('سایت‌های من','My sites')+'</summary><small>'+L('اگه سایت خاصی مدنظرته، دامنه‌اش رو اضافه کن تا جست‌وجو اونجا هم انجام بشه.','Add a trusted site to include it in searches.')+'</small><div class="addHost">'+field('host8',L('دامنهٔ سایت','Site domain'))+btn('addHost8',L('افزودن','Add'))+'</div><small id="hostNotice" role="status"></small><div id="hostList"></div></details>'
}
function manageHosts(plan){
 Object.defineProperty(plan,'offers5',{value:new Set(Knowledge5.offers())});
 const box=$('#pool8'),list=$('#hostList'),field8=$('#host8'),notice=$('#hostNotice');
 const render=()=>{
  const hosts=plan.custom;
  const offer=(h,i)=>!Knowledge5.epoch()||nova.privateMode?'':'<div class="hostRow"><label><input type="checkbox" class="markBox" data-offer="'+i+'" '+(plan.offers5.has(h)?'checked':'')+'><small>'+L('اگر منبع عمومی به این سایت لینک داد، اجازه می‌دم فقط دامنه‌اش برای بررسی پیشنهاد بشه.','Allow suggesting just this domain for review if a public source links to it.')+'</small></label></div>';
  list.innerHTML=hosts.map((h,i)=>'<div class="hostRow"><label><input type="checkbox" class="markBox" data-host="'+i+'" '+(sourceOn(plan,h)?'checked':'')+'><bdi dir="ltr">'+esc(directories[h]||h)+(plan.custom.includes(h)?" · "+L("سفارشی","Custom"):"")+'</bdi></label>'+mini('delete8','bins',L('حذف ','Remove ')+h,i)+'</div>'+offer(h,i)).join('');
  box.querySelector('summary').textContent=L('سایت‌های من','My sites')+' · '+num(hosts.filter(h=>sourceOn(plan,h)).length)
 };
 list.onchange=e=>{
  if(e.target.dataset.offer!==undefined){
   const h=plan.custom[+e.target.dataset.offer];
   if(h)plan.offers5[e.target.checked?'add':'delete'](h);
   return
  }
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
    const h=canonical8(safeHost(field8.value));
    if(!Knowledge5.domain(h)||retired8.has(host8Key(h))||!/^([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]+$/.test(h)||(!(h in directories)&&linkedService(new URL('https://'+h)))){notice.textContent=L('دامنهٔ عمومی HTTPS معتبر وارد کن.','Enter a public HTTPS domain.');return}
    if(Knowledge5.publicHost(h)){notice.textContent=L('این منبع در جست‌وجو هست.','Already included in search.');return}
    if(!plan.custom.some(x=>host8Key(x)===host8Key(h))){
     if(plan.custom.length>=20){notice.textContent=L('حداکثر ۲۰ منبع سفارشی','Up to 20 custom sources');return}
     plan.custom.unshift(h)
    }
    plan.off=plan.off.filter(x=>host8Key(x)!==host8Key(h));plan.removed=plan.removed.filter(x=>host8Key(x)!==host8Key(h));
    field8.value='';notice.textContent=L('فعال شد · ','Enabled · ')+h;break
   }
   case 'delete8':{
    const h=plan.custom[+b.dataset.v];if(!h)return;
    plan.offers5.delete(h);plan.custom=plan.custom.filter(x=>x!==h);if(!(h in directories)&&!webRoots.includes(h))plan.removed.push(h);break
   }
   case 'none8':plan.off=[...new Set([...plan.off,...plan.custom])];break;
   case 'all8':plan.off=plan.off.filter(h=>!plan.custom.includes(h));break;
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
function badge9(t,search=false){
 if(!t?.key)return '';
 const id=t.id||(t.key.startsWith('file:')?t.key:jobs.find(j=>j.key===t.key&&j.state==='done')?.id)||'';
 const label=L('متن داخل فایل','Embedded lyrics');
 return '<span class="probe9" aria-hidden="true" data-id="'+esc(id)+'" data-key="'+esc(t.key)+'"></span><span class="flag9'+(search?' textFlag':'')+'" data-key="'+esc(t.key)+'" role="img" aria-label="'+label+'" title="'+label+'" '+(lyricKeys9.has(t.key)?'':'hidden')+'>'+(search?'<bdi dir="ltr">Text</bdi>':'♫≡')+'</span>'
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
 $('#lyOrigin').textContent=source;
 $('#lyCredit').textContent=rows.length?'':L('متن ساده · بدون زمان‌بندی','Plain lyrics · Unsynced');
 if(embedded){
  markLyrics9(now.key);
 }
 return true
}
function fileWords15(){
 const id=now.tags?.timedId;
 if(!id||now.tags?.hasLyrics===false)return '';
 try{const raw=Nava.timedText(id);return lyricText(raw)}catch{return ''}
}
// Treat spelling variants as retrieval hints, never as proof of the recording.
function lyricIdentity(){
 const saved=tracks.get(now.key);
 let title=playingName(now),artist=firstLabel(now.tags?.artist,now.artist,saved?.artist);
 const pair=title.split(/\s+[-–—]\s+/);
 if(!artist&&pair.length===2)[artist,title]=pair;
 return {artist,title,album:firstLabel(now.tags?.album,now.album,saved?.album),duration:now.duration/1000}
}
function lyricVersion(s){
 const value=' '+musicText(s)+' ';
 return [/( remix | ریمیکس | رمیکس )/,/( live | concert | زنده | کنسرت )/,/( acoustic | اکوستیک )/,/( cover | کاور )/,/( instrumental | karaoke | بی کلام )/,/( slowed | sped up | slow | تند | اهسته )/,/( extended | radio edit | edit )/,/( remaster(ed)? | ریمستر )/].map(p=>+p.test(value)).join('')
}
function lyricFingerprint(raw){
 return musicText(raw.replace(/\[[^\]\n]+\]/g,'').replace(/<\d+:\d+[^>]*>/g,''))
}
function lyricAgreement(a,b){
 if(!a||!b)return 0;
 if(a===b)return 1;
 const grams=s=>{const w=s.split(' '),set=new Set();for(let i=2;i<w.length;i++)set.add(w.slice(i-2,i+1).join(' '));return set};
 const x=grams(a),y=grams(b);
 let hits=0;for(const w of x)if(y.has(w))hits++;
 return 2*hits/Math.max(1,x.size+y.size)
}
function lyricSpelling(s,fa){
 const pairs=[['بهت قول میدم','behet ghol midam'],['سکوت','sokoot'],['تقویم مچاله','taghvime mochale'],['بوی گندم','booye gandom'],['تو خوب','to khoob']];
 const pair=pairs.find(x=>x.includes(musicText(s)));
 return pair?pair[fa?0:1]:scriptForm(s,fa)
}
// The saved identity from 633 is still used for old entries. Clean up the
// search terms separately, without renaming tracks or changing library keys.
function lyricTerm(input){
 return cleanLabel(input).replace(/\s*(?:\(\s*)?(?:official (?:music )?(?:video|audio)|lyrics? video|(?:128|192|256|320)\s*kbps|(?:mp3|flac)\s*(?:128|192|256|320)?)\s*\)?\s*$/i,'')
  .replace(/\s+[-–—]\s*(?:128|192|256|320)$/,'').replace(/\s*[-–—|]\s*$/,'').trim()
}
function lyricQuery(){
 const q=lyricIdentity();
 q.artist=lyricTerm(q.artist);
 q.title=lyricTerm(q.title);
 const featured=q.title.replace(/\s*[(（]?(?:feat\.?|ft\.?|featuring)\s+.+?[)）]?$/i,'').trim();
 if(featured&&q.artist&&lyricVersion(featured)===lyricVersion(q.title))q.title=featured;
 const parts=q.title.split(/\s+[-–—]\s+/);
 if(parts.length===2&&q.artist){
  const by=musicText(q.artist),group=artistNames.get(by)||[];
  for(let i=0;i<2;i++)if(musicText(parts[i])===by||group.some(n=>musicText(n)===musicText(parts[i])))q.title=parts[1-i]
 }
 if(/^(?:unknown album|unknown|ناشناس|آلبوم ناشناس)$/i.test(q.album))q.album='';
 return q
}
const lyricSafe=s=>typeof s==='string'&&s.length<=140&&!!musicText(s)&&!/(?:https?:|[\\/<>@]|[\u0000-\u001f])/i.test(s);
function lyricTerms(q){
 const artist=musicText(q.artist),title=musicText(q.title);
 const names=artistNames.get(artist)||[];
 const expand=s=>typeof Finglish==='undefined'?[]:Finglish.expand(s);
 const unique=a=>[...new Set(a.map(musicText).filter(lyricSafe))];
 const main=q.artist.split(/\s+(?:feat\.?|ft\.?|featuring|x|&|و)\s+|[,،;]/i)[0].trim();
 const people=unique([artist,...names,...(artistNames.get(musicText(main))||[]),main,
   ...expand(main),scriptForm(main,!faScript.test(main))]);
 const titles=unique([title,lyricSpelling(title,!faScript.test(title)),...expand(title),
   ...(title==='نقاب'||title==='neghab'||title==='neqab'?['نقاب','neghab','neqab']:[])]);
 const other=(list,value)=>list.filter(s=>faScript.test(s)!==faScript.test(value));
 const forms=other(people,artist),songs=other(titles,title);
 // Prefer a complete artist alias to a surname alone in structured searches.
 const alt=forms.find(n=>n.includes(' '))||forms[0]||artist;
 const name2=forms.find(n=>n!==alt&&n.includes(' '))||alt;
 const title2=songs[0]||title;
 const urls=new Set(),base='https://lrclib.net/api/';
 const fields=(a,t)=>'artist_name='+enc(a)+'&track_name='+enc(t);
 const byName=(a,t)=>{if(a&&t)urls.add(base+'search?'+fields(a,t))};
 const free=(a,t)=>{if(a&&t)urls.add(base+'search?q='+enc(t+' '+a))};
 const seconds=Math.round(q.duration);
 if(q.artist&&lyricSafe(q.album)&&seconds>0&&seconds<=3600){
  urls.add(base+'get?'+fields(q.artist,q.title)+'&album_name='+enc(q.album)+'&duration='+seconds)
 }
 byName(q.artist,q.title);
 if(alt!==artist||title2!==title)byName(alt,title2);
 if(songs[1]||name2!==alt)byName(name2,songs[1]||title2);
 free(names.find(n=>musicText(n)===artist.split(' ').at(-1))||musicText(main),title);
 if(alt!==artist||title2!==title)free(alt.split(' ')[0],title2);
 for(const t of new Set([title,title2,songs[1]].filter(Boolean)))urls.add(base+'search?track_name='+enc(t));
 return {artist,title,people,titles,urls:[...urls].slice(0,8)}
}
function readablePlain(raw){
 if(typeof raw!=='string'||raw.length>32000)return '';
 const text=raw.replace(/^\s*\[(?:ar|al|ti|au|by|re|ve|length|la|offset):.*?\]\s*$/gim,'')
  .replace(/\[\d{1,3}:\d{1,2}(?:[.:]\d+)?\]|<\d{1,3}:\d{1,2}(?:[.:]\d+)?>/g,'')
  .split(/\r\n?|\n/).map(x=>x.trim()).join('\n').replace(/\n{3,}/g,'\n\n').trim();
 return showWords9(text,'',false,true)?text:''
}
function lyricText(raw){
 return showWords9(raw,'',false,true)?raw:readablePlain(raw)
}
const lyricId=value=>/^[1-9]\d{0,14}$/.test(String(value))?String(value):'';
function lyricLinkId(input){
 const text=input.trim().replace(/[۰-۹٠-٩]/g,d=>String(d.charCodeAt(0)&15));
 if(lyricId(text))return text;
 try{
  const u=new URL(text);
  if(u.protocol!=='https:'||!['lrclib.net','www.lrclib.net'].includes(u.host)||u.username||u.password)return '';
  const path=u.hash.startsWith('#/')?u.hash.slice(1):u.pathname;
  const match=path.match(/^\/(?:api\/get|db|lyrics?|tracks?|id|record|share)\/(\d+)(?:[-/][^?]*)?$/i);
  return lyricId(match?.[1]||u.searchParams.get('id')||u.searchParams.get('track_id')||u.searchParams.get('trackId'))
 }catch{return ''}
}
// Use variants to find suggestions. Only an unambiguous exact recording can
// replace the chooser, and timestamps need independent duration evidence.
function rankLyrics(q,items,terms=lyricTerms(q),linked=''){
 const {artist,title,people,titles}=terms,album=musicText(q.album);
 const list=[],fingerprints=new Set();
 const compact=s=>s.replaceAll(' ','');
 const contains=(a,b)=>a.length>=4&&(' '+b+' ').includes(' '+a+' ');
 for(const item of items){
  if(!item||item.instrumental||typeof item.trackName!=='string'||typeof item.artistName!=='string'||
     item.trackName.length>240||item.artistName.length>240)continue;
  const id=lyricId(item.id);
  if(linked&&id!==linked)continue;
  const displayArtist=lyricTerm(item.artistName),displayTitle=lyricTerm(item.trackName);
  const displayAlbum=typeof item.albumName==='string'?cleanLabel(item.albumName.slice(0,200)):'';
  const by=musicText(displayArtist),name=musicText(displayTitle);
  const albumName=musicText(displayAlbum),exact=!!artist&&artist===by&&name===title;
  if(!by||!name)continue;
  const sameArtist=people.some(p=>compact(p)===compact(by));
  const sameTitle=titles.some(t=>compact(t)===compact(name));
  if(!linked){
   if(artist&&!sameArtist&&!people.some(p=>contains(p,by)||contains(by,p)))continue;
   if(!sameTitle&&!(sameArtist&&titles.some(t=>contains(t,name))))continue;
   if(lyricVersion(title)!==lyricVersion(name))continue
  }
  const version=lyricVersion(title+' '+album)===lyricVersion(name+' '+albumName);
  const duration=Number(item.duration);
  const diff=Number.isFinite(duration)&&duration>0&&q.duration>0?Math.abs(duration-q.duration):Infinity;
  const rows=diff<=2&&version&&typeof item.syncedLyrics==='string'?timedLines(item.syncedLyrics,now.duration):[];
  const synced=!!rows.length&&showWords9(item.syncedLyrics,'',false,true);
  const plain=readablePlain(item.plainLyrics);
  const raw=synced?item.syncedLyrics:plain||readablePlain(item.syncedLyrics);
  if(!raw||/(https?:\/\/|www\.|telegram\.me|کانال تلگرام|دانلود اهنگ)/i.test(raw))continue;
  const fp=lyricFingerprint(raw);
  if(!fp)continue;
  const key=id?'id:'+id:JSON.stringify([by,name,albumName,duration,item.source,fp]);
  if(fingerprints.has(key))continue;
  fingerprints.add(key);
  const lines=rows.filter(x=>x.text);
  const timing=lines.length>=4&&lines[0].ms<now.duration*.42&&lines.at(-1).ms>=now.duration*.6;
  const complete=fp.length>=90&&new Set(fp.split(' ')).size>=12;
  const sameAlbum=!!(album&&albumName&&album===albumName);
  const score=(artist===by?25:sameArtist?20:5)+(name===title?25:sameTitle?20:5)+
    (diff<=2?20:diff<=4?14:diff<=7?10:0)+(version?10:0)+(complete?5:0)+(sameAlbum?5:0);
  list.push({id,raw,fp,plain:lyricFingerprint(plain),source:item.source||'LRCLIB',artist:displayArtist,title:displayTitle,
   album:displayAlbum,duration:Number.isFinite(duration)&&duration>0?duration:0,
   score,exact,version,diff,timing,complete,sameAlbum,synced})
 }
 for(const x of list){
  const corroborated=list.some(y=>y.source!==x.source&&y.version&&lyricAgreement(x.fp,y.fp)>=.82);
  if(corroborated)x.score+=15;
  const consistent=!x.synced||!x.plain||lyricAgreement(x.fp,x.plain)>=.75;
  const recording=x.sameAlbum||corroborated||(!album&&x.diff<=1);
  x.auto=!linked&&consistent&&x.exact&&x.diff<=2&&x.version&&x.complete&&recording&&(!x.synced||x.timing)&&
   !list.some(y=>y!==x&&y.exact&&y.diff<=2&&y.version&&lyricAgreement(x.fp,y.fp)<.7)
 }
 list.sort((a,b)=>b.auto-a.auto||b.score-a.score||b.synced-a.synced||a.diff-b.diff);
 return list.filter((x,i)=>!list.slice(0,i).some(y=>y.raw===x.raw&&y.artist===x.artist&&y.album===x.album)).slice(0,3)
}

// One in-memory job for the current player item. It can be adopted by the
// lyrics dialog without sending a second request or saving unopened results.
let lyricJob=null,lyricDelay=0,lyricPlayback='',lyricRetryAt=0;
function lyricAuto(){
 try{return !nova.privateMode&&get('autoLyrics651',false)===true}catch{return false}
}
const lyricSession=()=>JSON.stringify([now.key,now.title,now.artist,now.album,now.tags?.trackTitle,now.tags?.artist,
 now.tags?.album,now.tags?.timedId,Math.round(now.duration||0),nova.privateMode]);
function cancelLyricJob(){
 clearTimeout(lyricDelay);lyricDelay=0;
 const job=lyricJob;
 lyricJob=null;
 if(job?.request){
  const p=pending.get(job.request);
  pending.delete(job.request);p?.no(Error('cancelled'));
  Nava.cancelLyrics?.()
 }
}
function lyricActive(job){
 return lyricJob===job&&job.track===now.key&&job.privateMode===nova.privateMode&&
  (!job.automatic||job.session===lyricSession()&&lyricAuto())
}
function lyricRequest(job,url){
 return new Promise((ok,no)=>{
  if(!lyricActive(job))return no(Error('cancelled'));
  const ms=Math.min(job.deadline-Date.now(),8500);
  if(ms<1)return no(Error('timeout'));
  const id=++seq;job.request=id;
  const timer=setTimeout(()=>{
   if(!pending.delete(id))return;
   job.request=0;Nava.cancelLyrics?.();no(Error('timeout'))
  },ms);
  const done=fn=>value=>{clearTimeout(timer);job.request=0;fn(value)};
  pending.set(id,{lyrics:true,ok:done(ok),no:done(no)});
  try{Nava.request(id,url,'lyrics')}catch(e){pending.delete(id);clearTimeout(timer);job.request=0;no(e)}
 })
}
async function lyricSources(q,job,linked){
 const plan=readPlan(),terms=lyricTerms(q),items=[];
 const rank=()=>rankLyrics({...q,duration:now.duration/1000},items,terms,linked);
 const allowed=url=>sourceOn(plan,new URL(url).hostname);
 const urls=linked?['https://lrclib.net/api/get/'+linked]:terms.urls;
 let issue='',unusable=false;
 for(const url of urls){
  if(!lyricActive(job))return {options:[]};
  if(!allowed(url)){issue='disabled';break}
  if(Date.now()<lyricRetryAt){issue='rate';break}
  try{
   const data=JSON.parse(await lyricRequest(job,url));
   if(!lyricActive(job))return {options:[]};
   const records=Array.isArray(data)?data.slice(0,20):[data];
   for(const record of records)if(record?.trackName)items.push({...record,source:'LRCLIB'});
   if(!records.length)continue;
   const options=rank(),best=options[0];
   unusable=true;
   // An exact useful match need not wait for alternate spellings or web pages.
   if(best&&(linked||best.auto||best.exact&&best.version&&best.diff<=2||best.synced&&best.version&&best.score>=75))
    return {options};
   if(options.length===3&&best.score>=65)break
  }catch(e){
   if(!lyricActive(job))return {options:[]};
   const reason=String(e.message);
   if(reason==='HTTP 404'||reason==='HTTP 400'&&!linked)continue;
   if(reason.startsWith('rate:')||reason==='HTTP 429'){
    lyricRetryAt=reason.startsWith('rate:')?Number(reason.slice(5)):Date.now()+60000;issue='rate'
   }else issue=reason==='timeout'?'timeout':'network';
   break
  }
 }
 if(!linked&&lyricActive(job)){
  const stored=tracks.get(now.key);
  if(stored?.lyrics)items.push({artistName:stored.artist,trackName:stored.title,plainLyrics:stored.lyrics,source:L('منبع آهنگ','Track source')});
  if(!rank().length&&q.artist&&(faScript.test(q.artist+q.title)||artistNames.has(terms.artist))){
   const phrase=q.artist+' '+q.title;
   const pages=persianPages(phrase,{artist:q.artist,title:q.title,kind:'track',text:phrase});
   for(const url of [...new Set(pages)].filter(allowed).slice(0,2)){
    if(!lyricActive(job)||Date.now()>=job.deadline)break;
    try{
     const html=await lyricRequest(job,url);
     if(!lyricActive(job))return {options:[]};
     const doc=new DOMParser().parseFromString(html,'text/html'),meta=singleTrackMeta(doc,url);
     const block=doc.querySelector('[itemprop="lyrics"],.song-lyrics,.lyrics,#lyrics,.lyric,.text-music,.song-text');
     if(!meta||!block)continue;
     block.querySelectorAll('script,style,button,iframe,form,noscript,a').forEach(n=>n.remove());
     block.querySelectorAll('br,p,div,li').forEach(n=>n.after('\n'));
     items.push({artistName:meta.artist,trackName:meta.title,plainLyrics:block.textContent.trim(),source:new URL(url).hostname});
     if(rank().length)break
    }catch{ /* A secondary page cannot replace LRCLIB's error status. */ }
   }
  }
 }
 return {options:rank(),issue:issue||(unusable?'unusable':'missing')}
}
function startLyricJob(q,automatic,linked=''){
 const session=lyricSession(),key=JSON.stringify([q,linked]);
 if(lyricJob?.session===session&&lyricJob.key===key&&
    (!lyricJob.finished||automatic&&(lyricJob.found||Date.now()-lyricJob.finished<60000)))return lyricJob;
 cancelLyricJob();
 const job=lyricJob={session,key,track:now.key,privateMode:nova.privateMode,automatic,request:0,deadline:Date.now()+16000};
 job.result=lyricSources(q,job,linked).catch(()=>({options:[],issue:'network'}))
  .finally(()=>{job.finished=Date.now()});
 if(automatic)job.result.then(result=>{
  if(!lyricActive(job)||!result.options.length)return;
  job.found=true;
  lyricsAvailable()
 });
 return job
}
function lyricCache(){
 try{const rows=get('lyrics633',[]);return Array.isArray(rows)?rows.filter(row=>row&&typeof row.key==='string'):[]}catch{return []}
}
function localLyric(){
 if(!nova.privateMode){
  const legacy=JSON.stringify([now.key,lyricIdentity()]);
  const entry=lyricCache().find(x=>now.key&&x.track===now.key||x.key===legacy);
  const raw=entry&&lyricText(entry.raw);
  if(raw)return {...entry,raw,saved:true};
  const attached=get('deviceLrc',[]).find(x=>x.key===now.key);
  const lrc=attached&&lyricText(attached.raw);
  if(lrc)return {raw:lrc,label:L('متن روی گوشی','Local lyrics')};
  if(lyricId(entry?.id))return {id:entry.id,shift:entry.shift,saved:true}
 }
 const embedded=fileWords15();
 return embedded?{raw:embedded,label:L('داخل فایل','Embedded lyrics')}:null
}
function validLyricQuery(q){
 return lyricSafe(q.title)&&(!q.artist||lyricSafe(q.artist))&&!/^(?:بدون عنوان|untitled|unknown)$/i.test(q.title)
}
function queueLyricLookup(force=false){
 const session=lyricSession(),changed=session!==lyricPlayback;
 if(lyricNotice.track!==now.key||force&&!lyricAuto())resetLyricNotice();
 else if(changed&&!lyricNotice.shown)lyricNotice.ready=false;
 if(!changed&&!force&&(!now.playing||lyricJob||lyricDelay))return;
 if(changed||force){
  lyricPlayback=session;
  if(!force&&lyricJob&&!lyricJob.automatic&&lyricActive(lyricJob)&&$('#lyLines'))return;
  cancelLyricJob()
 }
 if(!now.playing||!now.key||!now.title||!lyricAuto()||$('#lyLines'))return;
 clearTimeout(lyricDelay);
 lyricDelay=setTimeout(()=>{
  lyricDelay=0;
  if(lyricPlayback!==session||session!==lyricSession()||!now.playing||!lyricAuto()||$('#lyLines'))return;
  const local=localLyric();
  if(local?.raw)return lyricsAvailable();
  if(Nava.network()==='offline')return;
  const query=lyricQuery();
  if(validLyricQuery(query)||local?.id)startLyricJob(query,true,local?.id)
 },1250)
}

let lyricState=null;
const lyricButton=(action,label,v='')=>btn('lyAction',label,'lyTool',action+':'+v);
function lyricTool(action,glyph,short,full=short){
 const drawing=glyph==='link'?'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M9 15l6-6m-5-2 2-2a5 5 0 0 1 7 7l-2 2m-3 3-2 2a5 5 0 0 1-7-7l2-2"/></svg>':icon(glyph);
 return btn('lyAction',drawing+'<span>'+short+'</span>','lyTool',action+':',full)
}
function lyricTools(){
 const s=lyricState,tool=$('#lyTools');
 if(!tool||!s)return;
 tool.innerHTML=lyricTool('search','search',L('جست‌وجو','Search'),L('جست‌وجوی متن','Find lyrics'))+
  lyricTool('link','link',L('لینک','Link'),L('لینک LRCLIB','LRCLIB link'))+
  lyricTool('edit',s.raw?'edit':'plus',s.raw?L('ویرایش','Edit'):L('افزودن','Add'),s.raw?L('ویرایش متن','Edit lyrics'):L('افزودن متن','Add lyrics'))+
  (s.options.length?lyricTool('options','list',L('نتایج','Results')):'')+
  (s.saved?lyricTool('reset','bins',L('حذف','Forget'),L('حذف متن ذخیره‌شده','Forget saved lyrics')):'');
 const bar=$('#lyShift');
 bar.hidden=!syncRows.length;
 bar.innerHTML=syncRows.length?lyricButton('early',L('زودتر','Earlier'))+'<bdi dir="ltr">'+digits((s.shift/1000).toFixed(2))+' s</bdi>'+lyricButton('late',L('دیرتر','Later')):''
}
function rememberLyric(){
 const s=lyricState;
 if(!s||nova.privateMode||!now.key||s.track!==now.key)return;
 try{
  const cache=lyricCache().filter(row=>row.track!==s.track&&row.key!==s.key);
  if(s.raw)cache.unshift({key:s.key,track:s.track,id:s.id,raw:s.raw,label:s.label,shift:s.shift});
  // Reserve room for explicit edits. Evict old downloaded bodies before
  // dropping their small LRCLIB identifier, so they can be obtained again.
  const data=cache.slice(0,100);
  let length=JSON.stringify(data).length;
  for(let i=data.length-1;i>0&&length>600000;i--){
   const row=data[i];
   if(row.track&&row.id&&row.raw){length-=JSON.stringify(row.raw).length-2;row.raw=''}
  }
  while(data.length>1&&JSON.stringify(data).length>600000)data.pop();
  localStorage.setItem('lyrics633',JSON.stringify(data));
  s.saved=!!s.raw
 }catch{toast(L('ذخیرهٔ متن ممکن نشد','Could not save lyrics'))}
}
function lyricPanel(html,status=''){
 stopWords9();syncRows=[];syncIndex=-2;
 const area=$('#lyLines');
 area.className='lyForm';area.innerHTML=html;area.scrollTop=0;
 $('#lyOrigin').textContent='';
 $('#lyCredit').textContent=status;
 lyricTools()
}
function renderLyric(raw,label,shift=0,persist=false,id=''){
 stopWords9();
 if(!showWords9(raw,label))return false;
 Object.assign(lyricState,{raw,label,shift,id:lyricId(id)});
 $('#lyLines').scrollTop=0;
 if(persist)rememberLyric();
 lyricTools();syncClocks();return true
}
function lyricSearchForm(q=lyricQuery(),status=''){
 const saved=lyricState.id;
 lyricPanel(field('lyTitle',L('نام آهنگ','Song title'),q.title)+field('lyArtist',L('خواننده (اختیاری)','Artist (optional)'),q.artist)+
  '<small>'+L('عنوان و نام خواننده برای جست‌وجو به منابع مرتبط فرستاده می‌شه. نام آلبوم و مدت آهنگ به تشخیص نسخه در LRCLIB کمک می‌کنن.','Search sends the title and artist to relevant sites. Album and duration help LRCLIB identify the recording.')+'</small>'+
  lyricButton('go',icon('search')+L('جست‌وجوی متن','Find lyrics'))+
  (saved?lyricButton('reload',L('دریافت دوباره از LRCLIB','Reload from LRCLIB')):'')+
  (!nova.privateMode&&!lyricAuto()?lyricButton('enable',L('فعال کردن جست‌وجوی خودکار هنگام پخش','Enable automatic lookup during playback')):'')+
  (lyricState.raw?lyricButton('back',L('بازگشت','Back')):''),status||L('نام آهنگ رو بررسی کن','Check the song title'))
}
function lyricLinkForm(status='',value=''){
 lyricPanel(field('lyLink',L('لینک یا شناسهٔ عددی LRCLIB','LRCLIB link or numeric ID'),value)+
  '<small>'+L('لینک یک نسخه یا شناسه‌اش رو وارد کن. فقط شناسه به LRCLIB فرستاده می‌شه. قبل از ذخیره، نسخه رو بررسی کن.','Enter a recording link or its ID. Only the ID goes to LRCLIB. Check the recording before saving.')+'</small>'+
  lyricButton('load',L('بررسی نسخه','Review recording'))+lyricButton('back',L('بازگشت','Back')),
  status||L('اتصال به LRCLIB','Connect to LRCLIB'));
 $('#lyLink').dir='ltr'
}
function lyricOptions(){
 const s=lyricState;
 lyricPanel(s.options.map((x,i)=>lyricButton('select','<bdi>'+esc([x.artist,x.title].filter(Boolean).join(' · '))+'</bdi><small>'+
  esc([x.source,x.album,x.duration?digits(clock(x.duration*1000)):'',x.synced?L('زمان‌دار','Synced'):L('ساده','Plain'),
   !x.version?L('نسخهٔ متفاوت','Different version'):x.diff>2&&Number.isFinite(x.diff)?L('مدت متفاوت','Different length'):''].filter(Boolean).join(' · '))+
  '</small><bdi>'+esc(x.raw.replace(/\[.*?\]/g,'').trim().slice(0,82))+'</bdi>',i)).join('')+
  lyricButton('back',L('بازگشت','Back')),L('نسخهٔ درست رو انتخاب کن','Choose the correct version'))
}
function lyricIssue(reason){
 switch(reason){
  case 'rate':return L('LRCLIB موقتاً تعداد درخواست‌ها رو محدود کرده. کمی بعد دوباره تلاش کن.','LRCLIB is limiting requests. Try again later.');
  case 'disabled':return L('منبع LRCLIB غیرفعاله.','LRCLIB is disabled.');
  case 'timeout':return L('پاسخ LRCLIB طول کشید. دوباره تلاش کن.','LRCLIB timed out. Try again.');
  case 'network':return L('ارتباط با LRCLIB برقرار نشد.','Could not reach LRCLIB.');
  case 'unusable':return L('نتیجه پیدا شد ولی متن مناسب این نسخه نبود.','Results were found, but none had usable lyrics for this recording.');
  default:return L('نتیجه‌ای پیدا نشد. املای دیگه یا فقط عنوان رو امتحان کن.','No match. Try another spelling or just the title.')
 }
}
async function findLyrics(automatic=false,linked='',restore=false){
 const s=lyricState,original=lyricQuery();
 if(!automatic&&!linked&&!$('#lyTitle'))return;
 const query=automatic||linked?original:{...original,artist:lyricTerm($('#lyArtist').value),title:lyricTerm($('#lyTitle').value)};
 const originalNames=original.artist===query.artist&&original.title===query.title;
 if(!originalNames)query.album='';
 const fail=message=>linked&&!restore?lyricLinkForm(message,linked):lyricSearchForm(query,message);
 if(!linked&&!validLyricQuery(query))return fail(L('نام آهنگ رو بدون لینک وارد کن.','Enter a song title without a link.'));
 const ready=automatic&&lyricJob?.found&&lyricActive(lyricJob)&&lyricJob.key===JSON.stringify([query,linked]);
 if(!ready&&Nava.network()==='offline')return fail(L('اتصال اینترنت رو بررسی کن','Check your connection'));
 s.options=[];
 lyricPanel(lyricButton('cancel',L('انصراف','Cancel')),L('در حال بررسی نسخه‌ها…','Checking recordings…'));
 const token=generation9,job=startLyricJob(query,automatic,linked);
 const result=await job.result;
 if(generation9!==token||s!==lyricState||!$('#lyLines')||!lyricActive(job))return;
 s.options=result.options;
 const best=s.options[0];
 if(!best)return fail(lyricIssue(result.issue));
 if(!s.raw&&(best.auto&&originalNames&&job.session===lyricSession()||restore&&best.id===linked)){
  if(renderLyric(best.raw,best.source,restore?s.shift:0,true,best.id))return
 }
 lyricOptions()
}
function lyricAction(value){
 const s=lyricState;if(!s||!$('#lyLines'))return;
 const [action,index]=value.split(':');
 if(['search','link','edit','cancel','forget'].includes(action))cancelLyricJob();
 if(action==='search')return lyricSearchForm();
 if(action==='link')return lyricLinkForm('',s.id);
 if(action==='load'){
  const id=lyricLinkId($('#lyLink')?.value||'');
  if(!id){$('#lyCredit').textContent=L('لینک مستقیم LRCLIB یا شناسهٔ عددی رو وارد کن.','Enter a direct LRCLIB link or numeric ID.');return}
  return findLyrics(false,id)
 }
 if(action==='reload'&&s.id)return findLyrics(false,s.id);
 if(action==='enable'&&!nova.privateMode){
  if(save('autoLyrics651',true)){toast(L('جست‌وجوی خودکار متن فعال شد','Automatic lyrics lookup enabled'));return findLyrics()}
 }
 if(action==='go')return findLyrics();
 if(action==='options')return lyricOptions();
 if(action==='select'){
  const option=s.options[+index];if(option)renderLyric(option.raw,option.source,0,true,option.id)
 }
 if(action==='early'||action==='late'){
  s.shift=Math.min(30000,Math.max(-30000,s.shift+(action==='early'?-250:250)));
  rememberLyric();lyricTools();syncIndex=-2;
  for(const node of document.querySelectorAll('#lyLines [aria-current]'))node.removeAttribute('aria-current');
  syncClocks()
 }
 if(action==='edit'){
  lyricPanel('<textarea dir="auto" id="lyEdit" maxlength="32000" aria-label="'+L('متن آهنگ','Lyrics')+'"></textarea><div class="row">'+
   lyricButton('save',L('ذخیره','Save'))+lyricButton('back',L('انصراف','Cancel'))+'</div>',L('متن ساده یا زمان‌دار LRC رو وارد کن','Enter plain text or timed LRC'));
  $('#lyEdit').value=s.raw
 }
 if(action==='save'&&$('#lyEdit')){
  const raw=$('#lyEdit').value.trim();
  if(!showWords9(raw,'',false,true)){$('#lyCredit').textContent=L('متن ناقص یا زمان‌بندی نامعتبره','Incomplete lyrics or invalid timing');return}
  s.options=[];renderLyric(raw,L('متن من','My lyrics'),s.shift,true)
 }
 if(action==='reset')lyricPanel(lyricButton('forget',L('حذف از این گوشی','Delete from this phone'))+lyricButton('back',L('بازگشت','Back')));
 if(action==='forget'){s.raw='';rememberLyric();resolveWords9(false)}
 if(action==='back'||action==='cancel')s.raw?renderLyric(s.raw,s.label,s.shift,false,s.id):lyricSearchForm()
}
function resolveWords9(allowAuto=true){
 const key=JSON.stringify([now.key,lyricIdentity()]);
 const local=localLyric();
 if(local?.raw||lyricNotice.ready)lyricNotice.shown=true;
 const s=lyricState={key,track:now.key,raw:'',label:'',options:[],shift:Number(local?.shift)||0,saved:!!local?.saved,id:lyricId(local?.id)};
 if(local?.raw&&renderLyric(local.raw,local.label,s.shift,false,s.id))return;
 if(allowAuto&&lyricAuto()&&now.key)return findLyrics(true,s.id,!!s.id);
 lyricSearchForm()
}
function customSource15(raw){
 if(!raw)return '';
 try{
  const host=new URL(raw).hostname;
  return readPlan().custom.some(h=>host8Key(host)===host8Key(h)||host.endsWith('.'+host8Key(h)))?raw:''
 }catch{return ''}
}
