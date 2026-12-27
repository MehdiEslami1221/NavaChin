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
function openLines(){
 if(car||guardMode||!$('#player')||accessDialog.open)return;
 syncToken='';syncRows=[];syncIndex=-2;
 accessDialog.innerHTML='<div class="row">'+mini('later','close',L('بستن','Close'))+'<h2 class="fill" id="accessHeading">'+L('متن آهنگ','Lyrics')+'</h2>'+mini('music','pause',L('پخش یا مکث','Play or pause'),'toggle','lyPlay')+'</div><bdi id="lyName"></bdi><small id="lyCredit" role="status"></small><div id="lyTools"></div><div id="lyLines" tabindex="0"></div><div id="lyShift" hidden></div><small id="lyTime" dir="ltr"></small>';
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
// Treat spelling variants as retrieval hints, never as proof of the recording.
function lyricIdentity(){
 const saved=tracks.get(now.key);
 let title=playingName(now),artist=cleanLabel(now.tags?.artist||now.artist||saved?.artist);
 if(/^(unknown( artist)?|ناشناس|خواننده ناشناس)$/i.test(artist))artist='';
 const pair=title.split(/\s+[-–—]\s+/);
 if(!artist&&pair.length===2)[artist,title]=pair;
 return {artist,title,album:cleanLabel(now.tags?.album||now.album||saved?.album),duration:now.duration/1000}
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
function rankLyrics(q,items){
 const artist=musicText(q.artist),title=musicText(q.title),album=musicText(q.album);
 if(!artist||!title)return [];
 const group=aliases.find(a=>a.name===artist)?.group;
 const list=[];
 for(const item of items){
  if(!item||item.instrumental||typeof item.trackName!=='string'||typeof item.artistName!=='string')continue;
  const by=musicText(item.artistName),name=musicText(item.trackName);
  const albumName=musicText(item.albumName),exact=artist===by&&name===title;
  if(!by||!name||by!==artist&&!group?.some(x=>musicText(x)===by))continue;
  if(name!==title&&name!==lyricSpelling(title,!faScript.test(title))&&title!==lyricSpelling(name,!faScript.test(name)))continue;
  if(lyricVersion(title)!==lyricVersion(name))continue;
  const version=lyricVersion(title+' '+album)===lyricVersion(name+' '+albumName);
  const diff=item.duration>0&&q.duration>0?Math.abs(Number(item.duration)-q.duration):Infinity;
  if(Number.isFinite(diff)&&diff>7)continue;
  const valid=s=>typeof s==='string'&&showWords9(s,'',false,true);
  const synced=diff<=2&&version&&valid(item.syncedLyrics)&&timedLines(item.syncedLyrics,now.duration).length>0;
  const raw=synced?item.syncedLyrics:item.plainLyrics;
  if(!valid(raw))continue;
  const fp=lyricFingerprint(raw);
  if(!fp||/(https?:\/\/|www\.|telegram\.me|کانال تلگرام|دانلود اهنگ)/i.test(raw))continue;
  const lines=timedLines(raw,now.duration).filter(x=>x.text);
  const timing=lines.length>=4&&lines[0].ms<now.duration*.42&&lines.at(-1).ms>=now.duration*.6;
  const complete=fp.length>=90&&new Set(fp.split(' ')).size>=12;
  const sameAlbum=!!(album&&albumName&&album===albumName);
  const score=(artist===by?25:20)+(name===title?25:20)+(diff<=2?20:diff<=4?14:diff<=7?10:0)+(version?10:0)+(complete?5:0);
  list.push({raw,fp,plain:typeof item.plainLyrics==='string'?lyricFingerprint(item.plainLyrics):'',source:item.source||'LRCLIB',artist:item.artistName,title:item.trackName,album:item.albumName||'',duration:item.duration,score,exact,version,diff,timing,complete,sameAlbum,synced})
 }
 for(const x of list){
  const corroborated=list.some(y=>y.source!==x.source&&y.version&&lyricAgreement(x.fp,y.fp)>=.82);
  // A verified recording (matching album, close duration and usable timing)
  // can qualify without a second publisher. Duplicates never count as two sources.
  x.score+=corroborated?15:x.sameAlbum&&x.timing&&x.diff<=1?5:0;
  const consistent=!x.synced||!x.plain||lyricAgreement(x.fp,x.plain)>=.75;
  x.auto=consistent&&x.score>=90&&x.exact&&x.diff<=2&&x.version&&x.complete&&(!x.synced||x.timing)&&
    (corroborated||x.sameAlbum)&&!list.some(y=>y!==x&&y.exact&&y.diff<=2&&y.version&&lyricAgreement(x.fp,y.fp)<.7)
 }
 list.sort((a,b)=>b.auto-a.auto||b.score-a.score||b.synced-a.synced||a.diff-b.diff);
 return list.filter((x,i)=>x.score>=70&&!list.slice(0,i).some(y=>y.score>=70&&y.raw===x.raw)).slice(0,6)
}
async function lyricSources(q,token){
 const plan=readPlan(),requests=[],all=[];
 const permitted=url=>sourceOn(plan,new URL(url).hostname);
 const group=aliases.find(a=>a.name===musicText(q.artist))?.group;
 const fa=!faScript.test(q.artist+' '+q.title);
 const alt=group?.find(x=>faScript.test(x)===fa)||scriptForm(q.artist,fa);
 const pairs=[[q.artist,q.title],[alt,lyricSpelling(q.title,fa)]];
 const seen=new Set();
 for(const [artist,title] of pairs){
  const key=musicText(artist+' '+title);
  if(!key||seen.has(key))continue;
  seen.add(key);
  const url='https://lrclib.net/api/search?artist_name='+enc(artist)+'&track_name='+enc(title);
  if(permitted(url))requests.push(async()=>{
   const data=JSON.parse(await rpc(url));
   if(Array.isArray(data))for(const item of data.slice(0,25))all.push({...item,source:'LRCLIB'})
  })
 }
 const stored=tracks.get(now.key);
 if(stored?.lyrics)all.push({artistName:stored.artist,trackName:stored.title,plainLyrics:stored.lyrics,source:L('منبع آهنگ','Track source')});
 if(faScript.test(q.artist+q.title)||group){
  const pages=persianPages(q.artist+' '+q.title,{artist:q.artist,title:q.title,kind:'track',text:q.artist+' '+q.title});
  for(const url of [...new Set(pages)].filter(permitted).slice(0,2))requests.push(async()=>{
   const html=await rpc(url);
   if(token!==generation9)return;
   const doc=new DOMParser().parseFromString(html,'text/html');
   const meta=singleTrackMeta(doc,url);
   if(!meta)return;
   const block=doc.querySelector('[itemprop="lyrics"],.song-lyrics,.lyrics,#lyrics,.lyric,.text-music,.song-text');
   if(!block)return;
   block.querySelectorAll('script,style,button,iframe,form,noscript,a').forEach(n=>n.remove());
   block.querySelectorAll('br,p,div,li').forEach(n=>n.after('\n'));
   all.push({artistName:meta.artist,trackName:meta.title,plainLyrics:block.textContent.trim(),source:new URL(url).hostname})
  })
 }
 let timer;
 const done=await Promise.race([Promise.allSettled(requests.map(fn=>fn())),new Promise(ok=>timer=setTimeout(()=>ok(null),14500))]);
 clearTimeout(timer);
 return {items:all.slice(),failed:!done||done.every(x=>x.status==='rejected')}
}
let lyricState=null;
const lyricButton=(action,label,v='')=>btn('lyAction',label,'lyTool',action+':'+v);
function lyricTools(){
 const s=lyricState;
 const tool=$('#lyTools');
 if(!tool||!s)return;
 tool.innerHTML=lyricButton('search',L('جست‌وجوی متن','Find lyrics'))+
  lyricButton('edit',s.raw?L('ویرایش','Edit'):L('افزودن متن','Add lyrics'))+
  (s.options.length?lyricButton('options',L('نتایج','Results')):'')+
  (s.saved?lyricButton('reset',L('حذف ذخیره','Forget')):'');
 const bar=$('#lyShift');
 bar.hidden=!syncRows.length;
 bar.innerHTML=syncRows.length?lyricButton('early',L('زودتر','Earlier'))+'<bdi dir="ltr">'+digits((s.shift/1000).toFixed(2))+' s</bdi>'+lyricButton('late',L('دیرتر','Later')):''
}
function rememberLyric(){
 const s=lyricState;
 if(!s||nova.privateMode)return;
 try{
  const cache=get('lyrics633',[]).filter(row=>row.key!==s.key);
  if(s.raw)cache.unshift({key:s.key,raw:s.raw,label:s.label,shift:s.shift});
  // Bound storage without changing the app's library or playback history.
  const data=cache.slice(0,100);
  while(JSON.stringify(data).length>600000)data.pop();
  localStorage.setItem('lyrics633',JSON.stringify(data));
  s.saved=!!s.raw
 }catch{toast(L('ذخیرهٔ متن ممکن نشد','Could not save lyrics'))}
}
function lyricPanel(html,status=''){
 stopWords9();syncRows=[];syncIndex=-2;
 const area=$('#lyLines');
 area.className='lyForm';area.innerHTML=html;area.scrollTop=0;
 $('#lyCredit').textContent=status;
 lyricTools()
}
function renderLyric(raw,label,shift=0,persist=false){
 stopWords9();
 if(!showWords9(raw,label))return false;
 Object.assign(lyricState,{raw,label,shift});
 $('#lyLines').scrollTop=0;
 if(persist)rememberLyric();
 lyricTools();syncClocks();return true
}
function lyricSearchForm(){
 const q=lyricIdentity();
 lyricPanel(field('lyArtist',L('خواننده','Artist'),q.artist)+field('lyTitle',L('نام آهنگ','Song title'),q.title)+
  '<small>'+L('با جست‌وجو، فقط نام آهنگ و خواننده به LRCLIB و منابع موسیقی مرتبط فرستاده می‌شه.','Search sends the title and artist to LRCLIB and relevant music sites.')+'</small>'+
  lyricButton('go',L('جست‌وجو','Search'))+(lyricState.raw?lyricButton('back',L('بازگشت','Back')):''),L('نام و خواننده رو بررسی کن','Check the title and artist'))
}
function lyricOptions(){
 const s=lyricState;
 lyricPanel(s.options.map((x,i)=>lyricButton('select','<bdi>'+esc(x.artist+' · '+x.title)+'</bdi><small>'+
  esc([x.source,x.album,x.duration?digits(clock(x.duration*1000)):'',x.synced?L('زمان‌دار','Synced'):L('ساده','Plain')].filter(Boolean).join(' · '))+
  '</small><bdi>'+esc(x.raw.replace(/\[.*?\]/g,'').trim().slice(0,82))+'</bdi>',i)).join('')+
  (s.raw?lyricButton('back',L('بازگشت','Back')):''),L('نسخهٔ درست رو انتخاب کن','Choose the correct version'))
}
async function findLyrics(){
 const s=lyricState;
 if(!$('#lyArtist'))return;
 const query={...lyricIdentity(),artist:$('#lyArtist').value.trim(),title:$('#lyTitle').value.trim()};
 if([query.artist,query.title].some(v=>!musicText(v)||v.length>140||/https?:|[\\/]|@/i.test(v))){
  $('#lyCredit').textContent=L('نام آهنگ و خواننده رو وارد کن','Enter a title and an artist');return
 }
 if(Nava.network()==='offline'){$('#lyCredit').textContent=L('اتصال اینترنت رو بررسی کن','Check your connection');return}
 s.options=[];
 lyricPanel(lyricButton('back',L('انصراف','Cancel')),L('در حال بررسی نسخه‌ها…','Checking recordings…'));
 const token=generation9;
 try{
  const result=await lyricSources(query,token);
  if(generation9!==token||s!==lyricState||!$('#lyLines'))return;
  s.options=rankLyrics(query,result.items);
  const best=s.options[0],original=lyricIdentity();
  if(best?.auto&&!s.raw&&!result.failed&&query.artist===original.artist&&query.title===original.title){
   renderLyric(best.raw,best.source,0,true);return
  }
  if(best){lyricOptions();return}
  if(!result.failed){
   lyricSearchForm();$('#lyCredit').textContent=L('متن قابل‌اعتماد پیدا نشد. نام‌ها رو بررسی کن.','No reliable match. Check the names.');return
  }
 }catch{}
 if(generation9===token&&s===lyricState&&$('#lyLines')){
  lyricSearchForm();$('#lyCredit').textContent=L('دسترسی به منابع ممکن نشد','Could not reach lyrics providers')
 }
}
function lyricAction(value){
 const s=lyricState;if(!s||!$('#lyLines'))return;
 const [action,index]=value.split(':');
 if(action==='search')return lyricSearchForm();
 if(action==='go')return findLyrics();
 if(action==='options')return lyricOptions();
 if(action==='select'){
  const option=s.options[+index];if(option)renderLyric(option.raw,option.source,0,true)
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
 if(action==='reset')lyricPanel(lyricButton('forget',L('حذف از این گوشی','Delete from this phone'))+lyricButton('back',L('انصراف','Cancel')),L('متن ذخیره‌شده حذف بشه؟','Forget saved lyrics?'));
 if(action==='forget'){s.raw='';rememberLyric();resolveWords9()}
 if(action==='back')s.raw?renderLyric(s.raw,s.label,s.shift):lyricSearchForm()
}
function resolveWords9(){
 const key=JSON.stringify([now.key,lyricIdentity()]);
 lyricState={key,raw:'',label:'',options:[],shift:0,saved:false};
 const cached=!nova.privateMode&&get('lyrics633',[]).find(x=>x.key===key);
 if(cached&&renderLyric(cached.raw,cached.label,cached.shift)){lyricState.saved=true;lyricTools();return}
 const localText=!nova.privateMode&&get('deviceLrc',[]).find(x=>x.key===now.key);
 if(localText&&renderLyric(localText.raw,L('متن روی گوشی','Local lyrics')))return;
 const embedded=fileWords15();
 if(embedded&&renderLyric(embedded,L('داخل فایل','Embedded lyrics')))return;
 lyricSearchForm()
}
function customSource15(raw){
 if(!raw)return '';
 try{
  const host=new URL(raw).hostname;
  return readPlan().custom.some(h=>host8Key(host)===host8Key(h)||host.endsWith('.'+host8Key(h)))?raw:''
 }catch{return ''}
}
