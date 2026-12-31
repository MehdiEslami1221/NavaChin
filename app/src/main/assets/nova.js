'use strict';
// Private, device-only preferences. A WebView reload always releases the screen lock.
const readNova=(k,f)=>{try{if(k==='cues'&&typeof Store5!=='undefined'&&Store5.has('nova6.cues'))return Store5.read('nova6.cues');return JSON.parse(localStorage.getItem('nova6.'+k))??f}catch{return f}};
const oldOptions=readNova('options',{})||{};
const nova={depth:'adaptive',privateMode:!!oldOptions.privateMode,calm:!!oldOptions.calm,contrast:!!oldOptions.contrast,keep:!!oldOptions.keep};
// One policy for animation, discovery, radar and native tag loading.
// Store only the preference, never a sampled temperature or an episode id.
let heatLimitEnabled=globalThis.Nava?.heatLimitEnabled?.()??readNova('heatLimit',true);
let economy6=false,motionEco=false,heatActive=false,otherLimits=0;
function refreshPower6(){
 const flags=window.Nava?.powerLimits?.()??(window.Nava?.conserve?.()?2:0);
 heatActive=!!(flags&1);
 otherLimits=flags&6;
 const previous=motionEco;
 economy6=motionEco=!!otherLimits||(heatActive&&heatLimitEnabled);
 document.documentElement.classList.toggle('eco6',motionEco);
 if(previous!==motionEco&&document.body?.classList.contains('rendered21')){
  Themes.weather();
  window.updateLive?.()
 }
 window.updateHeatNotice?.()
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshPower6()});
try{
 for(const key of ['weights','hosts','audio','studio','intents'])localStorage.removeItem('nova6.'+key);
 localStorage.setItem('nova6.options',JSON.stringify(nova));
}catch{}
let guardMode='',guardHold=0,confirmUntil=0,guardTimer;
function guardIcon(mode){
 const shackle=mode?'M8 10V7a4 4 0 0 1 8 0v3':'M8 10V7a4 4 0 0 1 8 0';
 const mark=mode==='stay'?'M10.5 13l4 2.5-4 2.5z':'M12 14v3';
 return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 10h14v11H5z'+shackle+'"/><path d="'+mark+'" fill="currentColor"/></svg>'
}
function guardButton(){
 return '<button class="guardKey" type="button" aria-label="'+L('قفل صفحه پخش','Lock player')+'">'+guardIcon(guardMode)+'</button>'
}
function guardHint(){
 const note=$('#guardNote');if(!note)return;
 note.hidden=false;clearTimeout(guardTimer);guardTimer=setTimeout(()=>note.hidden=true,3600)
}
function releaseGuard(){
 if(guardMode)Nava.lockFeedback?.();
 clearTimeout(guardHold);guardHold=0;confirmUntil=0;guardMode='';
 delete dialog.dataset.guard;
 for(const el of dialog.querySelectorAll('[data-guarded]')){el.removeAttribute('inert');el.removeAttribute('data-guarded')}
 $('#guardNote')?.remove();$('#guardPick')?.remove();
 const key=$('.guardKey');if(key){key.innerHTML=guardIcon('');key.setAttribute('aria-label',L('قفل صفحه پخش','Lock player'));key.focus()}
 syncScreen();window.presentLyricNotice?.();if(!now.title&&dialog.classList.contains("screen"))dialog.close()
}
function guardPick(){
 if($('#guardPick'))return releaseGuard();
 const pick=document.createElement('section');pick.id='guardPick';pick.className='novaPanel';pick.setAttribute('role','group');
 pick.innerHTML='<b>'+L('قفل صفحه پخش','Lock player')+'</b><button>'+L('قفل کامل · جلوگیری از لمس','Full lock · block touches')+'</button><button>'+L('قفل خروج · کنترل پخش فعاله','Stay here · keep playback controls')+'</button><small>'+L('برای باز کردن، قفل رو دو ثانیه نگه دار یا دو بار جداگانه فعال کن.','Hold for two seconds or activate twice to unlock.')+'</small><button>'+L('انصراف','Cancel')+'</button>';
 dialog.append(pick);
 pick.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>i===2?releaseGuard():setGuard(i===0?'full':'stay'));
 pick.querySelector('button').focus()
}
function setGuard(mode){
 $('#guardPick')?.remove();guardMode=mode;dialog.dataset.guard=mode;Nava.lockFeedback?.();
 const key=$('.guardKey');key.innerHTML=guardIcon(mode);
 const label=mode==='full'?L('قفل کامل','Full lock'):L('قفل خروج','Stay in player');
 key.setAttribute('aria-label',label+' · '+L('باز کردن قفل، دو بار فعال کن','Unlock, activate twice'));key.focus();
 for(const el of dialog.querySelectorAll('.playerHead>*:not(.guardKey),.homeGrip,'+(mode==='full'?'.playerBody':'.playerTools,.trackInfo button,.voiceKey'))){
  if(!el.hasAttribute('inert')){el.setAttribute('inert','');el.dataset.guarded='1'}
 }
 dialog.insertAdjacentHTML('beforeend','<small id="guardNote" role="status">'+L('برای باز کردن، قفل رو ۲ ثانیه نگه دار یا دو بار بزن','Hold for 2s or tap twice to unlock')+'</small>');
 guardHint();syncScreen()
}
function cancelHold(){clearTimeout(guardHold);guardHold=0;document.querySelector('.guardKey')?.classList.remove('holding')}
window.addEventListener('blur',cancelHold);
document.addEventListener('visibilitychange',cancelHold);
let skipUnlockClick=0;
function guardEvents(e){
 if(e.target.closest?.('#unlock6')){if(e.type==='click'){e.stopImmediatePropagation();releaseGuard()}return}
 const el=e.target.closest?.('.guardKey');
 if(el){
  if(e.type==='pointerdown'&&guardMode&&e.isPrimary){
   cancelHold();el.setPointerCapture?.(e.pointerId);el.classList.add('holding');
   guardHold=setTimeout(()=>{skipUnlockClick=Date.now()+650;cancelHold();releaseGuard()},2000)
  }
  if(e.type==='pointerup'||e.type==='pointercancel')cancelHold();
  if(e.type==='click'){
   if(Date.now()<skipUnlockClick)return;
   if(!guardMode)guardPick();

   else if(Date.now()<confirmUntil)releaseGuard();
   else {confirmUntil=Date.now()+4000;$('#guardNote').textContent=L('برای باز کردن یک بار دیگه بزن','Activate again to unlock');guardHint()}
  }
  if(e.type==='contextmenu')e.preventDefault();
  e.stopImmediatePropagation();return
 }
 if($('#guardPick')&&!e.target.closest?.('#guardPick')){e.preventDefault();e.stopImmediatePropagation();return}
 if(!guardMode)return;
 if(guardMode==='stay'&&e.target.closest?.('.transport button,#seek,.timeline')&&!e.target.closest('.playerTools'))return;
 if(e.type==='pointerdown'||e.type==='click')guardHint();
 e.preventDefault();e.stopImmediatePropagation()
}
for(const type of ['pointerdown','pointerup','pointercancel','click','contextmenu','input','change'])window.addEventListener(type,guardEvents,true);
document.addEventListener('cancel',e=>{if(guardMode){e.preventDefault();e.stopImmediatePropagation();guardHint()}},true);
window.addEventListener('keydown',e=>{
 if(!guardMode)return;
 if(e.key==='Escape'){e.preventDefault();guardHint();return}
 if(e.key==='Tab'||e.target.closest?.('.guardKey,#unlock6')||guardMode==='stay'&&e.target.closest?.('.transport,#seek'))return;
 e.preventDefault();e.stopImmediatePropagation()
},true);
function searchBudget(){return economy6?14:28}
function correctMusic(q){
 const words=new Set([...aliases.map(a=>a.name),...alternateSpelling.keys()]);
 return musicText(q).split(' ').map(w=>{
  if(w.length<4||words.has(w))return w;
  if(w==='داریش')return 'داریوش';if(w==='گندوم')return 'گندم';
  const near=[...words].filter(x=>!x.includes(' ')&&x[0]===w[0]&&similarWord(x,w));
  return near.length===1?near[0]:w
 }).join(' ')
}
function novaAppearance(){
 const root=document.documentElement;
 for(const k of ['calm','contrast'])root.classList.toggle('nc'+k,!!nova[k]);
}
let resultFilters={source:'',quality:'',saved:''};
function extraResults(a){
 const f=resultFilters;
 if(!f.source&&!f.quality&&!f.saved)return a;
 const done=new Set(currentJobs().filter(j=>j.state==='done').map(j=>j.key));
 return a.filter(t=>(!f.source||t.source===f.source)&&(!f.quality||!!t.links[f.quality])&&(!f.saved||done.has(t.key)===(f.saved==='yes')))
}
function sourcePanel(){
 const plan=readPlan();
 pop(L('منابع جست‌وجو','Search sources'),'<section class="novaPanel filters8">'+sourceMenu()+'</section>','globe',
  '<button id="apply6" class="primary">'+L('ذخیرهٔ منابع','Save sources')+'</button>');
 manageHosts(plan);$('#pool8').open=true;
 $('#apply6').onclick=()=>{
  if(!hostList(plan).some(h=>sourceOn(plan,h))){$('#pool8').open=true;$('#hostNotice').textContent=L('حداقل یک منبع انتخاب کن.','Select at least one source.');$('#pool8').scrollIntoView();return}
  const changed=JSON.stringify(plan)!==JSON.stringify(readPlan());
  if(!save('sourcePlan8',plan))return;
  if(changed||JSON.stringify([...plan.offers5])!==JSON.stringify(Knowledge5.offers()))Knowledge5.updateOffers(plan);
  dialog.close();
  if(changed){
   cache6.clear();
   const previous=run||result;
   if(previous?.query&&tab===1){
    const q=query.trim()||previous.query;
    query=q;begin(true,false,q===previous.query?previous.intent:null);return
   }
   if(run?.query)stopSearch()
  }
  $('[data-a=sourceMenu8]')?.focus()
 }
}
function clearResultsFilters(){
 const r=tab===1&&(run||result);
 if(r){r.kind='';r.showRelated=false}
 reset()
}
function filterPanel(){
 const search=tab===1&&(run||result),rows=collectionTracks();
 const sources=[...new Set(rows.map(r=>customSource15(r.source)).filter(Boolean))].sort();
 const q=[...new Set(rows.flatMap(r=>Object.keys(r.links||{})).filter(k=>/^\d+$/.test(k)))].sort((a,b)=>a-b);
 const all=L('همه','All');
 const field6=(id,label,pairs,value,symbol)=>'<label class="filterField">'+icon(symbol)+'<span>'+label+'</span>'+
  select(id,[['',all],...pairs],value)+'</label>';
 const saved=[['',all],['yes',L('دانلود شده','Downloaded')],['no',L('دانلود نشده','Not downloaded')]];
 const kinds=search?resultKinds(search,rows):[];
 const related=search?.strong&&rows.some(t=>search.ranks.get(t.key)<80);
 const controls=[
  kinds.length?field6('resultKind',L('نوع نتیجه','Result type'),kinds,search.kind,'list'):'',
  sources.length?field6('source6',L('منبع نتایج','Result source'),sources.map(k=>[k,k]),resultFilters.source,'globe'):'',
  field6('quality6',L('کیفیت موجود','Available quality'),q.map(k=>[k,num(k)+' kbps']),resultFilters.quality,'quality'),
  related?'<label class="filterField">'+icon('search')+'<span>'+L('نمایش نتایج نزدیک','Include related matches')+'</span><input id="includeRelated" type="checkbox" role="switch" '+(search.showRelated?'checked':'')+'></label>':'',
  '<fieldset id="saved6"><legend>'+icon('down')+L('وضعیت دانلود','Download status')+'</legend><div>'+
   saved.map(([value,name])=>'<label><input type="radio" name="saved6" value="'+value+'" '+
    (resultFilters.saved===value?'checked':'')+'><span>'+name+'</span></label>').join('')+'</div></fieldset>'
 ];
 pop(L('فیلتر آهنگ‌ها','Filter tracks'),'<section class="trackFilters">'+controls.join('')+'</section>','settings',
  '<button id="apply6" class="primary">'+L('اعمال فیلتر','Apply filters')+'</button>'+
  '<button id="clear6">'+icon('resetMix')+L('پاک کردن','Clear all')+'</button>');
 const apply=clear=>{
  if(clear){
   const term=filter;
   clearResultsFilters();
   if(tab===4)filter=term
  }else{
   resultFilters={source:$('#source6')?.value||'',quality:$('#quality6').value,saved:$('#saved6 input:checked')?.value||''};
   if(search){
    search.kind=$('#resultKind')?.value||'';
    search.showRelated=!!$('#includeRelated')?.checked;
    if(search.kind==='latest')sort='new'
   }
  }
  selected.clear();limit=40;dialog.close();results();$('.libraryPage .collectionFilters,#filter6')?.focus({preventScroll:true})
 };
 $('#apply6').onclick=()=>apply(false);$('#clear6').onclick=()=>apply(true)
}
function cueButtons(){
 const marks=readNova('cues',{});
 return '<div class="cueBar"><button id="putCue">'+icon('bookmark')+L('نشان‌گذاری این لحظه','Mark position')+'</button>'+(Number.isFinite(marks[now.key])?'<button id="goCue">'+icon('play')+digits(clock(marks[now.key]))+'</button>':'')+'</div>'
}
document.addEventListener('click',e=>{
 if(e.target.closest('#filter6'))return filterPanel();
 if(e.target.closest('#putCue')&&now.key){
  const marks=readNova('cues',{});marks[now.key]=Number(now.ms)||0;
  if(save('nova6.cues',Object.fromEntries(Object.entries(marks).slice(-300))))$('.cueBar').outerHTML=cueButtons()
 }
 if(e.target.closest('#goCue')){
  const target=readNova('cues',{})[now.key];if(Number.isFinite(target)){seekTo(target);showPlayer()}
 }
});
const rjBase='https://play.radiojavan.com';

function rjArtist(raw){
 const s=raw.trim();
 if(/^https?:\/\//i.test(s)){
  try{const u=new URL(s);return u.origin===rjBase&&/^\/(artist|playlist|album|song)\/[^?#]+/.test(u.pathname)?u.origin+u.pathname:''}catch{return ''}
 }
 const input=musicText(s);
 const known=aliases.find(a=>a.name===input);
 const name=known?.group.find(t=>/^[a-z ]+$/.test(t))||input;
 return name?rjBase+'/artist/'+encodeURIComponent(name):''
}
function rjParse(html,url){
 const doc=new DOMParser().parseFromString(html,'text/html'),rows=new Map();
 for(const a of doc.querySelectorAll('a[href]')){
  try{
   const u=new URL(a.getAttribute('href'),url);
   if(u.origin!==rjBase||u.username||u.password||!/^\/song\/[^/]+\/?$/.test(u.pathname))continue;
   const key=u.origin+u.pathname;
   const title=a.textContent.trim().split('\n')[0].trim();
   if(!rows.has(key)||title)rows.set(key,{url:key,title:(title||a.querySelector('img')?.alt||decodeURIComponent(u.pathname.slice(6)).replace(/-/g,' ')).slice(0,130)})
  }catch{}
 }
 return [...rows.values()].slice(0,300)
}
