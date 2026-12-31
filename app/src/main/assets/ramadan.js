'use strict';
// Visual Ramadan theme. Scene IDs also identify artwork saved in earlier versions.
window.Ramadan=(()=>{
 const root=document.documentElement;
 const scenes={
  auto:['خودکار','Automatic'],najaf:['شب‌های نجف','Najaf nights'],sahar:['سحرگاه','Early dawn'],
  iftar:['غروب طلایی','Golden twilight'],qadr:['شب قدر','Night of Qadr'],
  dawn:['سپیده‌دم','Dawn'],day:['روشنای روز','Daylight'],dusk:['شامگاه','Dusk'],
  first:['آغاز ماه رمضان','Ramadan begins'],hasan:['میلاد امام حسن مجتبی (ع)','Birth of Imam Hasan (a)'],
  kufa:['شب قدر · مسجد کوفه','Night of Qadr · Kufa'],mourning:['سوگ امیرالمؤمنین (ع)','Mourning Imam Ali (a)'],
  ali:['شب قدر · سوگ امیرالمؤمنین (ع)','Night of Qadr · Imam Ali (a)'],
  eid:['عید فطر مبارک','Eid Mubarak']
 };
 const manual=['auto','najaf','sahar','iftar','qadr'];
 const title=v=>L(...scenes[v]);
 const clean=o=>({ramadanScene:manual.includes(o.ramadanScene)?o.ramadanScene:'auto'});
 // These are visual colour transitions based on the device's local hour.
 const phase=h=>h<4?'najaf':h<6?'sahar':h<8?'dawn':h<17?'day':h<18?'dusk':h<20?'iftar':'najaf';
 let calendar,cache,appliedHour;
 function hijri(date){
  try{
   if(!calendar)calendar=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn',{day:'numeric',month:'numeric'});
   if(calendar.resolvedOptions().calendar!=='islamic-umalqura')return 0;
   const parts=calendar.formatToParts(date);
   return Number(parts.find(p=>p.type==='month').value)*100+Number(parts.find(p=>p.type==='day').value)
  }catch{return 0}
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
 function hourKey(date){
  return Math.floor((date.getTime()-date.getTimezoneOffset()*60000)/3600000)
 }
 function read(o,date=new Date()){
  const scene=clean(o).ramadanScene;
  if(scene!=='auto')return {scene,sky:scene==='qadr'?'najaf':scene};
  const key=hourKey(date);
  if(cache?.key===key)return cache;
  const h=date.getHours(),sky=phase(h),day=new Date(date);
  // Evening artwork belongs to the upcoming night. Never change playback.
  if(h>=18)day.setDate(day.getDate()+1);
  const special=occasion({date:hijri(day),night:h>=18||h<6});
  return cache={key,sky,scene:special||sky}
 }
 function apply(o){
  if(o.styleMode==='ramadan'){
   const s=read(o);
   root.dataset.rmScene=s.scene;root.dataset.rmSky=s.sky;
   appliedHour=s.key
  }else if(root.dataset.rmScene){
   delete root.dataset.rmScene;delete root.dataset.rmSky;appliedHour=undefined
  }
  const deck=$('#homeMix .deck13');
  if(deck&&!!deck.querySelector('.rmArt')!==(o.styleMode==='ramadan'))$('#homeMix').innerHTML=horizon()
 }
 function due(){return appliedHour!==undefined&&appliedHour!==hourKey(new Date())}
 function options(o){
  const cfg=clean(o);
  return '<section id="rmOptions"><h3>'+L('حال‌وهوای رمضان','Ramadan scene')+'</h3>'+
   '<div class="toneRow rmModes">'+manual.map(k=>'<button type="button" data-field="ramadanScene" data-value="'+k+'" aria-pressed="'+(cfg.ramadanScene===k)+'">'+title(k)+'</button>').join('')+'</div>'+
   '<p>'+L('در حالت خودکار، رنگ آسمان و طرح‌ها با ساعت گوشی و مناسبت‌های ماه رمضان تغییر می‌کنند.','Automatic changes the sky and artwork with the time of day and Ramadan occasions.')+'</p></section>'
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
 }
 document.addEventListener('visibilitychange',()=>{
  cache=null;calendar=null;
  if(appliedHour!==undefined)appliedHour=-1
 });
 return {clean,phase,occasion,read,frame,apply,due,options,art,preview}
})();
