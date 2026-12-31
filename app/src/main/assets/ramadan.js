'use strict';
// All times and date boundaries come from the same clock as the Android alarms.
// Only view preferences travel with backups. Notification and pause choices stay local.
window.Ramadan=(()=>{
 const root=document.documentElement;
 const scenes={
  auto:['خودکار','Automatic'],najaf:['شب‌های نجف','Najaf nights'],sahar:['سحرگاه','Suhoor'],
  iftar:['لحظهٔ افطار','Iftar'],qadr:['شب قدر','Night of Qadr'],
  dawn:['سپیده‌دم','Dawn'],day:['روشنای روز','Daylight'],dusk:['نزدیک افطار','Before Iftar'],
  first:['آغاز ماه رمضان','Ramadan begins'],hasan:['میلاد امام حسن مجتبی (ع)','Birth of Imam Hasan (a)'],
  kufa:['شب قدر · مسجد کوفه','Night of Qadr · Kufa'],mourning:['سوگ امیرالمؤمنین (ع)','Mourning Imam Ali (a)'],
  ali:['شب قدر · سوگ امیرالمؤمنین (ع)','Night of Qadr · Imam Ali (a)'],
  eid:['عید فطر مبارک','Eid Mubarak']
 };
 const manual=['auto','najaf','sahar','iftar','qadr'];
 const monthNames=[
  ['محرم','Muharram'],['صفر','Safar'],['ربیع‌الاول','Rabi I'],['ربیع‌الثانی','Rabi II'],
  ['جمادی‌الاول','Jumada I'],['جمادی‌الثانی','Jumada II'],['رجب','Rajab'],['شعبان','Shaban'],
  ['رمضان','Ramadan'],['شوال','Shawwal'],['ذی‌القعده','Dhu al-Qidah'],['ذی‌الحجه','Dhu al-Hijjah']
 ];
 const title=v=>L(...scenes[v]);
 let places,cache=null,signature='',mask=0,draftMask=0,minute=-1;
 function cities(){
  if(!places){
   try{places=JSON.parse(window.Nava?.ramadanPlaces?.()||'[]')}catch{places=[]}
   // A delayed bridge must not leave the editor stuck with a cached single city.
   if(!Array.isArray(places)||!places.length){places=null;return [['tehran','تهران','Tehran']]}
  }
  return places
 }
 function clean(o){
  return {
   ramadanScene:manual.includes(o.ramadanScene)?o.ramadanScene:'auto',
   ramadanCity:o.ramadanCity&&cities().some(c=>c[0]===o.ramadanCity)?o.ramadanCity:'tehran',
   ramadanShift:[-2,-1,0,1,2].includes(o.ramadanShift)?o.ramadanShift:0,
   ramadanTimes:o.ramadanTimes===true
  }
 }
 function phase(d,t){
  if(!d.set||!d.rise){
   const h=new Date(t).getHours();
   return h<5?'sahar':h<7?'dawn':h<17?'day':h<18?'dusk':h<19?'iftar':'najaf'
  }
  const fajr=d.fajr||d.rise,evening=d.maghrib||d.set;
  if(t<fajr)return t<fajr-120*60000?'najaf':'sahar';
  if(t<d.rise+25*60000)return 'dawn';
  if(t<d.set-60*60000)return 'day';
  if(t<evening)return 'dusk';
  return t<evening+45*60000?'iftar':'najaf'
 }
 function occasion(d){
  if(d.date===1001)return 'eid';
  if(d.date===901)return 'first';
  if(d.date===915)return 'hasan';
  if(d.night&&d.date===919)return 'kufa';
  if(d.night&&d.date===921)return 'ali';
  if(d.night&&d.date===923)return 'qadr';
  if(d.date>=919&&d.date<=921)return 'mourning';
  return ''
 }
 function read(o,t=Date.now()){
  const cfg=clean(o),city=cities().find(c=>c[0]===cfg.ramadanCity)||cities()[0];
  const key=[Math.floor(t/60000),city[0],cfg.ramadanShift].join('/');
  if(!cache||cache.key!==key){
   let data;
   try{data=JSON.parse(window.Nava?.ramadanInfo?.(city[0],cfg.ramadanShift)||'{}')}catch{}
   cache={key,data:data||{}}
  }
  const d=cache.data,light=phase(d,t),special=occasion(d),automatic=cfg.ramadanScene==='auto';
  const sky=automatic?light:cfg.ramadanScene==='qadr'?'najaf':cfg.ramadanScene;
  return {d,city:city[en?2:1],sky,scene:automatic?(special||light):cfg.ramadanScene,special}
 }
 function digits(v){return en?String(v):String(v).replace(/[0-9]/g,s=>'۰۱۲۳۴۵۶۷۸۹'[+s])}
 function hhmm(m){
  if(!Number.isInteger(m)||m<0)return '—';
  return digits(String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0'))
 }
 function dayLabel(d){
  const month=monthNames[Math.floor(d.date/100)-1];
  if(!month)return '';
  return (d.night&&d.date>900&&d.date<931?L('شب ','Night '):'')+digits(d.date%100)+' '+L(...month)
 }
 function times(s){
  const {d}=s,t=Date.now();
  if(!d.set)return '<div class="rmUnavailable">'+L('زمان‌های این روز در دسترس نیست.','Times unavailable for this day.')+'</div>';
  const late=t>=d.maghrib&&!!d.maghrib,before=t<d.fajr;
  const target=late?d.tomorrow:before?d.fajr:d.maghrib;
  const min=target>t?Math.ceil((target-t)/60000):0;
  const countdown=min?((before||late)?L('تا اذان صبح','Until Fajr'):L('تا اذان مغرب','Until Maghrib')):'';
  const eta=min?'<bdi dir="ltr">'+hhmm(min)+'</bdi>':'';
  const row=(name,value)=>'<span>'+name+' <bdi dir="ltr">'+hhmm(value)+'</bdi></span>';
  return '<div class="rmSchedule">'+
    '<div class="rmCount"><strong>'+countdown+'</strong>'+eta+'</div>'+
    '<div class="rmPair">'+row(late?L('صبح فردا','Next Fajr'):L('اذان صبح','Fajr'),late?d.nextMorning:d.morning)+
    row(L('اذان مغرب','Maghrib'),d.evening)+'</div></div>'
 }
 function home(){
  const slot=$('#rmSlot');
  if(!slot)return;
  slot.hidden=opt.styleMode!=='ramadan';
  if(slot.hidden){slot.replaceChildren();return}
  const s=read(opt),label=dayLabel(s.d),info=s.special?title(s.special):title(s.scene);
  const primary=s.special?info:(label||info),sub=s.special?label:(label?info:'');
  const html='<div class="rmDate">'+icon('ramadan')+'<b>'+esc(primary)+'</b>'+
   (sub?'<span>'+esc(sub)+'</span>':'')+'</div>'+
   (opt.ramadanTimes?'<div class="rmPlace">'+esc(s.city)+' · '+L('اوقات تقریبی جعفری','Estimated Jafari times')+'</div>'+times(s):'');
  if(slot.lastHtml!==html||!slot.firstChild){slot.innerHTML=html;slot.lastHtml=html}
 }
 function begin(){draftMask=mask}
 function configure(o,requested=-1){
  const active=o.styleMode==='ramadan',cfg=clean(o);
  const key=[active,active?cfg.ramadanCity:'',active?cfg.ramadanShift:0,en].join('/');
  if(key===signature&&requested<0)return;
  const next=active?requested:0;
  try{
   mask=window.Nava?.ramadanSet?.(active?cfg.ramadanCity:'',cfg.ramadanShift,next,en)??0;
   signature=key;
   if(next>0&&mask!==next)toast(L('بخشی از یادآوری‌ها فعال نشد. مجوز اعلان را بررسی کنید.','Some reminders could not be enabled. Check notification access.'))
  }catch{signature='';mask=0}
 }
 function commit(o){configure(o,draftMask)}
 function apply(o){
  configure(o);
  if(o.styleMode==='ramadan'){
   const s=read(o);
   root.dataset.rmScene=s.scene;root.dataset.rmSky=s.sky;
   minute=Math.floor(Date.now()/60000)
  }else if(root.dataset.rmScene){
   delete root.dataset.rmScene;delete root.dataset.rmSky;minute=-1
  }
  const deck=$('#homeMix .deck13');
  if(deck&&!!deck.querySelector('.rmArt')!==(o.styleMode==='ramadan'))$('#homeMix').innerHTML=horizon();
  home()
 }
 function due(){return Math.floor(Date.now()/60000)!==minute}
 function permitted(){return window.Nava?.ramadanAllowed?.()??(window.Nava?.permissionState?.('alerts')==='on')}
 function syncAccess(){
  const note=$('#rmPermission');if(!note)return;
  note.hidden=permitted();
  if(!note.hidden){
   draftMask&=4;
   for(const box of document.querySelectorAll('#rmOptions [data-rm-bit="1"],#rmOptions [data-rm-bit="2"]'))box.checked=false
  }
 }
 function options(o){
  const cfg=clean(o);
  const select=(name,caption,rows,value)=>'<label class="rmSelect">'+caption+
   '<select data-rm-key="'+name+'" aria-label="'+esc(caption)+'">'+rows.map(([k,label,alias])=>'<option value="'+esc(k)+'" '+(alias?'data-alias="'+esc(alias)+'" ':'')+(value===k?'selected':'')+'>'+esc(label)+'</option>').join('')+'</select></label>';
  const toggle=(id,caption,checked)=>'<label class="rmToggle">'+caption+'<input type="checkbox" role="switch" '+id+(checked?' checked':'')+'></label>';
  const shifts=[-2,-1,0,1,2].map(n=>[n,n===0?L('بدون تغییر','No change'):L(digits(Math.abs(n))+' روز '+(n>0?'جلوتر':'عقب‌تر'),(n>0?'+':'')+n+' day'+(Math.abs(n)===2?'s':''))]);
  return '<section id="rmOptions"><h3>'+L('حال‌وهوای رمضان','Ramadan scene')+'</h3>'+
   '<div class="toneRow rmModes">'+manual.map(k=>'<button type="button" data-field="ramadanScene" data-value="'+k+'" aria-pressed="'+(cfg.ramadanScene===k)+'">'+title(k)+'</button>').join('')+'</div>'+
   '<p>'+L('در حالت خودکار، نور آسمان و مناسبت‌ها با وقت شهر انتخابی تغییر می‌کنند.','Automatic follows the city’s daylight and Hijri occasions.')+'</p>'+
   '<div class="rmFields">'+select('ramadanCity',L('شهر','City'),cities().map(c=>[c[0],c[en?2:1],c[en?1:2]]),cfg.ramadanCity)+
   select('ramadanShift',L('اصلاح تاریخ قمری','Hijri adjustment'),shifts,cfg.ramadanShift)+
   '<div id="rmSample"></div>'+toggle('data-rm-key="ramadanTimes"',L('نمایش اوقات و شمارش معکوس در خانه','Times and countdown on Home'),cfg.ramadanTimes)+'</div>'+
   '<p>'+L('اوقات تقریبی بر اساس روش جعفری و مرکز شهر است. تاریخ ام‌القری از غروب تغییر می‌کند. با تقویم و اعلام محلی تطبیق دهید.','Estimates use the Jafari method and city centre. The Umm al-Qura date changes at sunset. Check local announcements.')+'</p>'+
   '<details class="rmFields" '+(draftMask?'open':'')+'><summary>'+L('یادآوری و مکث در ماه رمضان','Ramadan reminders & pause')+'</summary>'+
   '<p>'+L('فقط در روزهای ماه رمضان و هنگام انتخاب این تم. اعلان اندروید ممکن است دیر برسد.','Only on Ramadan fasting days with this theme selected. Android notifications may arrive late.')+'</p>'+
   '<button type="button" id="rmPermission" '+(permitted()?'hidden':'')+'>'+L('مدیریت مجوز اعلان','Manage notification permission')+'</button>'+
   toggle('data-rm-bit="1"',L('یادآوری سحر، ۳۰ دقیقه پیش از اذان صبح','Suhoor, 30 minutes before Fajr'),draftMask&1)+
   toggle('data-rm-bit="2"',L('یادآوری افطار هنگام اذان مغرب','Iftar at Maghrib'),draftMask&2)+
   toggle('data-rm-bit="4"',L('مکث پخش نواچین در اذان صبح و مغرب','Pause NavaChin at Fajr and Maghrib'),draftMask&4)+
   '<p>'+L('با تغییر تم، این سه گزینه خاموش می‌شوند. پخش با انتخاب خودتان ادامه پیدا می‌کند.','Switching themes disables all three. Resume playback manually.')+'</p></details></section>'
 }
 function change(e,draft,preview){
  const field=e.target;
  if(!field.closest('#rmOptions'))return;
  const key=field.dataset.rmKey,bit=+field.dataset.rmBit;
  if(key==='ramadanShift')draft[key]=+field.value;
  if(key==='ramadanCity')draft[key]=field.value;
  if(key==='ramadanTimes')draft[key]=field.checked;
  if([1,2,4].includes(bit)){
   if(field.checked&&bit!==4&&!permitted()){
    field.checked=false;syncAccess();$('#rmPermission').focus();
    toast(L('ابتدا اعلان را مجاز کنید و دوباره این گزینه را روشن کنید.','Allow notifications first, then enable this reminder.'));
    return
   }
   draftMask=field.checked?draftMask|bit:draftMask&~bit
  }
  preview()
 }
 function frame(){
  return '<div class="rmFrame" aria-hidden="true"><svg viewBox="0 0 300 292" fill="none">'+
   '<path d="M25 264V137C25 61 119 48 150 8c31 40 125 53 125 129v127M31 264V138C31 66 116 58 150 17c34 41 119 49 119 121v126"/>'+
   '<path d="M12 265h45l8-8 8 8-8 8-8-8h-8m202 0h-8l-8-8-8 8 8 8 8-8h45M145 27l5-5 5 5-5 5z"/>'+
   '<path d="M41 270h-7l-6 7-6-7h-7m244 0h7l6 7 6-7h7"/></svg><i></i></div>'
 }
 function art(){
  return '<div class="rmArt" aria-hidden="true"><i class="rmStars"></i><i class="rmMoon"></i><i class="rmShrine"></i>'+
   '<svg class="rmLantern" viewBox="0 0 24 74" fill="none" stroke="currentColor" stroke-width="1.25">'+
   '<path d="M12 0V29m-1 0h2l1 3-2 2-2-2zM5 43q0-5 7-9 7 4 7 9M3 43h18l-3 17H6zM5 60h14l-7 6zM12 66v6"/>'+
   '<path fill="currentColor" opacity=".8" d="M9 46 12 44 15 46 14 57 12 59 10 57Z"/><path d="M5 46h14M6 57h12"/></svg>'+
   '<svg class="rmKufa" viewBox="0 0 170 130" stroke="currentColor" fill="none" stroke-width="1">'+
   '<path fill="#142627" d="M1 130V40h41V12h86v28h41v90"/>'+
   '<path d="M49 130V19h72v111m-67 0V73Q54 45 85 26q31 19 31 47v57M8 130V86Q8 61 24 53q16 8 16 33v44m90 0V86q0-25 16-33 16 8 16 33v44"/>'+
   '<path d="M65 130V86Q65 67 85 54q20 13 20 32v44M54 39l8-8-8-8m62 16-8-8 8-8"/>'+
   '<path d="M77 130v-25h16v25" fill="#c6a674"/><path d="M85 103q-7-6 0-17 7 11 0 17" fill="#ffe7ab"/></svg>'+
   '<i class="rmLamp"></i><i class="rmSpark"></i></div>'
 }
 function preview(box,o){
  const old=box.querySelector('.rmArt');
  if(o.styleMode!=='ramadan'){
   old?.remove();delete box.dataset.rmScene;delete box.dataset.rmSky;delete box.dataset.rmLevel;return
  }
  const s=read(o);
  box.dataset.rmScene=s.scene;box.dataset.rmSky=s.sky;box.dataset.rmLevel=String(o.intensity);
  if(!old)box.insertAdjacentHTML('beforeend',art());
  box.querySelector('small').textContent=title(s.scene);
  const sample=$('#rmSample');
  if(sample)sample.innerHTML='<div class="rmDate">'+icon('ramadan')+'<b>'+esc(dayLabel(s.d)||s.city)+'</b><span>'+esc(s.city)+'</span></div>'+times(s);
  syncAccess()
 }
 document.addEventListener('visibilitychange',()=>{cache=null;minute=-1});
 return {clean,phase,occasion,frame,apply,begin,commit,home,due,options,change,art,preview,syncAccess}
})();
