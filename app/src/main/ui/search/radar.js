const liveRadar=(()=>{
 const card=$('#live'),open=$('#liveOpen'),stop=card.querySelector('[data-a=stop]'),more=card.querySelector('[data-a=continue]');
 const sheet=$('#radarSheet'),body=sheet.querySelector('.radarBody'),head=sheet.querySelector('.radarHead');
 const panel=sheet.querySelector('.radarPanel'),scrim=sheet.querySelector('.radarScrim'),dial=sheet.querySelector('.radarDial');
 const deeper=$('#radarMore'),heading=$('#radarTitle'),background=$('#radarBackground'),cancel=sheet.querySelector('[data-a=radarStop]');
 const map=sheet.querySelector('.radarMap'),points=$('#radarPoints'),detail=$('#radarDetail'),list=$('#radarList');
 const pageSize=36,views=new Map(),effects=new WeakMap();
 let session=null,selectedId='',page=0,paintTimer=0,lastTotal=null;
 const surface=sheetMotion(sheet,panel,head,scrim,closeNow,()=>{
  clearTimeout(paintTimer);paintTimer=0;if(session)session.notify=null
 });
 const dismiss=surface.dismiss;
 const text=(el,value)=>{if(el.textContent===value)return false;el.textContent=value;return true};
 const put=(id,value)=>text($('#'+id),value);
 const attr=(el,key,value)=>{if(el.getAttribute(key)!==value)el.setAttribute(key,value)};
 const hide=(el,hidden)=>{if(el.hidden!==!!hidden)el.hidden=!!hidden};
 const quiet=sheetQuiet;
 const tracksLabel=n=>num(n)+L(' آهنگ',n===1?' track':' tracks');
 const title=()=>L('رادار جستجوی زنده','Live search radar');
 const stopLabel=()=>L('توقف','Stop');
 const stateLabel=state=>({
  queued:L('در صف','Queued'),active:L('در حال بررسی','Scanning'),found:L('دارای نتیجه','Matches'),
  empty:L('بدون نتیجه','No matches'),failed:L('بی‌پاسخ','No response'),paused:L('متوقف شد','Stopped')
 })[state];
 // Combine bursts without querying layout or restarting a pulse per hit.
 function effect(el,frames,duration,easing=easeOut){
  if(quiet()||surface.leaving||effects.get(el)?.playState==='running')return;
  effects.set(el,el.animate(frames,{duration,easing}))
 }
 function reveal(el,dy=5,duration=210){
  effect(el,[{opacity:.55,transform:'translateY('+dy+'px)'},{opacity:1,transform:'none'}],duration)
 }
 // Only animate actual changes, never invent intermediate counts or
 // restart an effect on an unchanged refresh.
 function counter(el,value){
  if(text(el,value)&&!surface.moving)reveal(el,3,240)
 }
 function clearView(){
  clearTimeout(paintTimer);paintTimer=0;
  if(session)session.notify=null;
  session=null;views.clear();points.replaceChildren();list.replaceChildren();
  for(const id of ['radarHost','radarTime','radarMatches','radarAnnouncement'])put(id,'');
  detail.removeAttribute('aria-label');
  hide(list,true);dial.removeAttribute('inert');attr(detail,'aria-expanded','false');
  page=0;selectedId='';lastTotal=null
 }
 function closeNow(){
  if(!sheet.open)return;
  surface.reset();
  sheet.getAnimations({subtree:true}).forEach(a=>a.cancel());
  sheet.close();attr(open,'aria-expanded','false');clearView();lockPage();
  if(!card.hidden)open.focus({preventScroll:true})
 }
 function update(){
  const r=run||result;
  // A standalone V5 check can have a request owner without a search UI.
  hide(card,!r?.radar||(!run&&tab!==r.tab&&!([1,2].includes(tab)&&[1,2].includes(r.tab))));
  if(!r?.radar){closeNow();return}
  if(sheet.open&&session!==r.radar)closeNow();
  if(card.hidden&&!sheet.open)return;
  const busy=!!run&&!r.offline13,local=r.local13?.length||0;
  const label=r.offline13?(Nava.network()==='offline'?L('آفلاین · ذخیره‌شده','Offline · saved'):L('نتایج ذخیره‌شده','Saved results')):
   busy?L('در حال جستجو','Searching'):r.cancelled5?L('جستجو متوقف شد','Stopped'):L('پایان جستجو','Search complete');
  const pages=r.radar.pages,summary=busy?num(pages)+L(' صفحه بررسی‌شده',pages===1?' page checked':' pages checked'):
   local?num(local)+L(' روی گوشی',' on device'):'';
  const total=tracksLabel(r.hits.size);
  card.classList.toggle('scanning',busy);
  card.classList.toggle('still',quiet());
  put('liveTitle',label);put('livePages',summary);put('liveTotal',total);
  hide($('#livePages'),!summary);put('liveStop',stopLabel());
  attr(open,'aria-label',[title(),label,total,summary].filter(Boolean).join(' · '));
  if(!busy&&document.activeElement===stop)open.focus({preventScroll:true});
  hide(stop,!busy);hide(more,!!run||r.offline13||!(r.todo.length||r.probes.length));
  text(more,L('جستجوی عمیق‌تر','Search deeper'));
  const video=$('#liveVideo'),warning=$('#liveWarning');
  hide(video,!r.video||r.errors);
  if(!video.hidden)text(video,L('پخش صوتی ویدیو · ذخیره به صورت M4A به دریافت کل ویدیو نیاز داره.','Audio playback · Saving M4A transfers the entire video.'));
  hide(warning,run||!r.errors||r.hits.size);
  if(!warning.hidden)text(warning,r.restrictedHost&&Nava.network()==='online'?
   L('دسترسی به '+r.restrictedHost+' محدوده. ممکنه فقط برای این منبع به VPN نیاز باشه.', 'Access to '+r.restrictedHost+' is restricted. This source may require a VPN.'):
   L('بعضی منابع پاسخ ندادن. اتصال رو بررسی کن.','Some sources were unreachable. Check your connection.'));
  if(sheet.open&&quiet()){
   if(surface.leaving){closeNow();return}
   if(surface.moving)surface.reset();
   if(!sheet.classList.contains('still'))panel.getAnimations({subtree:true}).forEach(a=>a.cancel())
  }
  if(sheet.open&&!surface.leaving)paint(r,busy,local)
 }
 function schedule(){
  if(paintTimer||!sheet.open||surface.leaving||document.hidden)return;
  const observed=session;
  paintTimer=setTimeout(()=>{
   paintTimer=0;
   if(sheet.open&&observed===run?.radar&&session===observed)update()
  },100)
 }
 function show(){
  const r=run||result;
  if(!r?.radar||sheet.open)return;
  session=r.radar;
  if(run)session.notify=schedule;
  sheet.showModal();lockPage();attr(open,'aria-expanded','true');
  surface.open();
  body.scrollTop=0;update();heading.focus({preventScroll:true});
  if(!quiet())dial.animate([{opacity:.52,transform:'scale(.965)'},{opacity:1,transform:'scale(1)'}],
   {delay:80,duration:350,easing:easeOut,fill:'backwards'})
 }
 function toggleList(expanded){
  if(surface.leaving)return;
  // Keep the map's layout so the sheet and its controls stay put.
  dial.toggleAttribute('inert',expanded);hide(list,!expanded);attr(detail,'aria-expanded',String(expanded));
  update();
  if(expanded){
   const selected=views.get(selectedId)?.item;
   if(selected){
    selected.focus({preventScroll:true});
    list.scrollTop=selected.offsetTop-(list.clientHeight-selected.offsetHeight)/2
   }
   body.scrollTop=0
  }
  reveal(expanded?list:dial,expanded?8:-6,255)
 }
 function choose(id){
  const source=session?.sources.get(id);
  if(!source||surface.leaving)return;
  selectedId=id;page=Math.floor(source.slot/pageSize);
  if(!list.hidden){
   toggleList(false);
   detail.focus({preventScroll:true})
  }else update();
  put('radarAnnouncement',detail.getAttribute('aria-label'))
 }
 // Thirteen and 36 are coprime. Consecutive domains spread around the
 // dial while retaining exactly the same bearing across retries and rings.
 function makeView(s){
  const dot=document.createElementNS('http://www.w3.org/2000/svg','g');
  dot.setAttribute('role','button');dot.setAttribute('tabindex','0');dot.setAttribute('data-url','');
  dot.style.setProperty('--lag',-(s.slot%7)*.27+'s');
  dot.innerHTML='<circle class="radarHalo" r="11"/><circle class="radarPulse" r="6.4"/><circle class="radarSelection" r="8.5"/>'+
   '<circle class="radarDot" r="5.2"/><path class="radarGlyph"/>';
  dot.onclick=()=>choose(s.id);
  dot.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(s.id)}};
  const item=document.createElement('button');
  item.type='button';item.innerHTML='<i></i><bdi dir="ltr" data-url></bdi><span></span>';
  item.children[1].textContent=s.host;
  item.onclick=()=>choose(s.id);
  const angle=(s.slot*13%pageSize)*2*Math.PI/pageSize-.44;
  const view={dot,item,angle,hits:s.keys.size,state:''};
  views.set(s.id,view);points.append(dot);list.append(item);return view
 }
 function paintPoint(s,state,shown){
  const v=views.get(s.id)||makeView(s),{dot,item,angle}=v;
  const chosen=selectedId===s.id;
  if(v.state!==state){
   v.state=state;
   dot.dataset.state=item.dataset.state=state;
   const radius=state==='active'?68:state==='queued'||state==='paused'?94:43;
   v.x=110+radius*Math.cos(angle);v.y=110+radius*Math.sin(angle);
   dot.style.transform='translate('+v.x+'px,'+v.y+'px)';
   attr(dot.lastElementChild,'d',({found:'M-2.2 0l1.5 1.6L2.3-1.6',empty:'M-2 0h4',failed:'M0-2v2M0 2v.1',paused:'M-1.4-2v4M1.4-2v4'})[state]||'')
  }
  dot.classList.toggle('offPage',!shown);
  const label=stateLabel(state)+(s.keys.size?' · '+num(s.keys.size):'');
  attr(dot,'aria-pressed',String(chosen));attr(item,'aria-pressed',String(chosen));
  attr(dot,'aria-label',s.host+' · '+label);text(item.lastElementChild,label);
  if(s.keys.size>v.hits&&shown&&list.hidden){
   effect(dot.firstElementChild,[
    {opacity:.95,transform:'scale(.45)'},{opacity:0,transform:'scale(1.7)'}
   ],850,'ease-out')
  }
  v.hits=s.keys.size
 }
 function paint(r,busy,local){
  const all=[...session.sources.values()];
  for(const [id,v] of views)if(!session.sources.has(id)){v.dot.remove();v.item.remove();views.delete(id)}
  if(!session.sources.has(selectedId)){
   selectedId=(all.find(s=>s.active)||all.find(s=>s.keys.size)||all[0])?.id||'';
   page=Math.floor((session.sources.get(selectedId)?.slot||0)/pageSize)
  }
  const counts={queued:0,active:0,found:0,failed:0,empty:0,paused:0};
  for(const s of all){
   const state=session.state(s);counts[state]++;
   paintPoint(s,state,Math.floor(s.slot/pageSize)===page)
  }
  const done=counts.found+counts.empty+counts.failed;
  if(lastTotal!==null&&r.hits.size>lastTotal&&list.hidden&&!surface.moving){
   effect(map.querySelector('.radarEcho'),[{opacity:.7,transform:'scale(1)'},{opacity:0,transform:'scale(1.46)'}],735,'ease-out')
  }
  const completed=lastTotal!==null&&sheet.classList.contains('scanning')&&!busy;
  lastTotal=r.hits.size;
  sheet.classList.toggle('scanning',busy);
  sheet.classList.toggle('still',quiet());
  sheet.classList.toggle('dense',done>15);
  put('radarTitle',title());put('radarHint',!list.hidden?L('یک منبع را از فهرست انتخاب کن','Choose a source from the list'):
   all.length?L('برای دیدن جزئیات، یک نقطه را لمس کن','Tap a point for source details'):
   L('منبع آنلاین بررسی نشده','No online sources checked'));
  put('radarState',busy?L('زنده','Live'):r.cancelled5?stateLabel('paused'):r.offline13?L('ذخیره‌شده','Saved'):L('پایان','Done'));
  counter($('#radarTracks'),tracksLabel(r.hits.size));put('radarFound',r.offline13?L('ذخیره‌شده','Saved'):L('پیدا شده','Found'));
  counter($('#radarChecked'),num(done)+L(' منبع',done===1?' source':' sources'));put('radarDone',L('بررسی‌شده','Checked'));
  put('radarQueued',stateLabel('queued'));put('radarActive',num(counts.active)+' '+stateLabel('active'));
  put('radarComplete',L('بررسی‌شده','Checked'));
  for(const el of sheet.querySelectorAll('.radarCounts > div')){
   const state=el.dataset.state;
   counter(el.firstElementChild,num(counts[state]));text(el.lastElementChild,stateLabel(state))
  }
  const pages=1+Math.floor((all.at(-1)?.slot||0)/pageSize);
  hide($('#radarPaging'),pages<=1);
  if(pages>1){
   put('radarPrev',L('قبلی','Previous'));put('radarNext',L('بعدی','Next'));
   put('radarPage',num(page+1)+L(' از ',' of ')+num(pages));
   for(const [id,disabled] of [['radarPrev',!page],['radarNext',page===pages-1]]){
    const button=$('#'+id);if(button.disabled!==disabled)button.disabled=disabled
   }
  }
  const s=session.sources.get(selectedId),unknown=L('نامشخص','Unknown');
  hide(detail,!s);
  if(s){
   const state=session.state(s);
   const ms=s.ms===null?unknown:num(s.ms)+' ms';
   const count=(s.keys.size||state==='empty')?num(s.keys.size)+L(' نتیجه',s.keys.size===1?' match':' matches'):unknown;
   const timeLabel=L('زمان پاسخ','Response');
   if(detail.dataset.state!==state)detail.dataset.state=state;
   const changed=put('radarHost',s.host);
   const statusChanged=put('radarStatus',stateLabel(state));
   put('radarTimeLabel',timeLabel);
   if(changed){
    put('radarTime',ms);put('radarMatches',count);
    if(!surface.moving)for(const el of detail.querySelectorAll('.radarName,.radarTiming,#radarMatches'))reveal(el)
   }else{
    counter($('#radarTime'),ms);counter($('#radarMatches'),count);
    if(statusChanged)reveal($('#radarStatus'),3)
   }
   attr(detail,'aria-label',[s.host,stateLabel(state),timeLabel+' '+ms,L('نتایج','Results')+' '+count,
    list.hidden?L('نمایش فهرست منابع','Show all sources'):L('بستن فهرست منابع','Hide sources')].join(' · '))
  }
  const notes=[];
  if(local)notes.push(num(local)+L(' آهنگ روی گوشی، جدا از این نتایج',' on-device tracks counted separately'));
  if(counts.paused)notes.push(num(counts.paused)+L(' بررسی متوقف شد',' checks stopped'));
  put('radarNote',notes.join(' · '));hide($('#radarNote'),!notes.length);
  const moveFocus=!busy&&[cancel,background].includes(document.activeElement);
  text(cancel,stopLabel());hide(cancel,!busy);
  if(!busy)put('radarAnnouncement',$('#radarState').textContent+' · '+tracksLabel(r.hits.size));
  text(background,L('ادامه در پس‌زمینه','Continue in background'));hide(background,!busy);
  text(deeper.querySelector('span'),more.textContent);hide(deeper,more.hidden);
  hide(deeper.parentElement,!busy&&more.hidden);
  if(moveFocus)(more.hidden?heading:deeper).focus({preventScroll:true});
  if(completed){reveal($('#radarState'));reveal(sheet.querySelector('.radarActions'))}
 }
 function flip(delta){
  const next=[...session.sources.values()].find(s=>Math.floor(s.slot/pageSize)===page+delta);
  if(next)choose(next.id)
 }
 $('#radarPrev').onclick=()=>flip(-1);$('#radarNext').onclick=()=>flip(1);
 detail.onclick=()=>toggleList(list.hidden);
 // A near miss on the small markers selects the closest real point only.
 map.addEventListener('click',e=>{
  if(e.target.closest('[role=button]'))return;
  let best=22,id;
  for(const [key,v] of views){
   if(v.dot.classList.contains('offPage'))continue;
   // A source might be in transit between two rings at tap time.
   const box=v.dot.getBoundingClientRect();
   const d=Math.hypot(e.clientX-box.x-box.width/2,e.clientY-box.y-box.height/2);
   if(d<best){best=d;id=key}
  }
  if(id)choose(id)
 });
 open.onclick=show;background.onclick=()=>dismiss();
 sheet.oncancel=e=>{e.preventDefault();dismiss()};
 document.addEventListener('visibilitychange',()=>{
  surface.visibility()
  if(sheet.open||!card.hidden)update()
 });
 return {update,dismiss,sheet}
})();

