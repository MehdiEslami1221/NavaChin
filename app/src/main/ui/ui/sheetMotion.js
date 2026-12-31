function sheetMotion(sheet,panel,head,scrim,closeNow,onLeave){
 const quiet=sheetQuiet;
 let drag=null,travel=null,shade=null,leaving=false;
 // The dialog stays modal until the panel reaches the bottom. Its dimmer
 // uses the same displacement so reversing a slide never flashes the page.
 const slide=y=>'translate3d(0,'+(100*y)+'%,0)';
 const clamp=y=>Math.max(0,Math.min(1,y));
 function offset(){
  const box=panel.getBoundingClientRect();
  return clamp((box.bottom-sheet.getBoundingClientRect().bottom)/Math.max(1,box.height))
 }
 function cancelTravel(){
  travel?.cancel();shade?.cancel();travel=shade=null;
  panel.style.removeProperty('transform');scrim.style.removeProperty('opacity')
 }
 function movePanel(from,to,duration,easing){
  cancelTravel();
  if(quiet()||Math.abs(from-to)<.002){if(to)closeNow();return}
  const timing={duration,easing,fill:'both'};
  const motion=panel.animate([{transform:slide(from)},{transform:slide(to)}],timing);
  travel=motion;
  shade=scrim.animate([{opacity:1-from},{opacity:1-to}],timing);
  motion.onfinish=()=>{
   if(motion!==travel)return;
   if(to)closeNow();else cancelTravel()
  }
 }
 function dismiss(speed=0){
  if(!sheet.open||leaving)return;
  const from=offset();
  leaving=true;drag=null;sheet.classList.remove('pulling');sheet.classList.add('leaving');
  onLeave?.();
  const duration=Math.max(110,285*Math.sqrt(1-from)/(1+.22*speed));
  movePanel(from,1,duration,speed>0?'cubic-bezier(.2,.48,.42,1)':'cubic-bezier(.35,.02,.4,1)')
 }
 scrim.onclick=()=>dismiss();
 panel.addEventListener('click',e=>{
  if(leaving){e.preventDefault();e.stopImmediatePropagation()}
 },true);
 head.onpointerdown=e=>{
  if(leaving||drag||!e.isPrimary||e.button!==0||e.target.closest('button'))return;
  const start=offset();
  cancelTravel();
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,start,height:panel.getBoundingClientRect().height,
   peak:0,samples:[[e.timeStamp,e.clientY]]};
  head.setPointerCapture(e.pointerId);
  if(start)pull(start)
 };
 function pull(fraction){
  panel.style.transform=slide(fraction);scrim.style.opacity=String(1-fraction)
 }
 function sampleDrag(e){
  const samples=drag.samples;
  samples.push([e.timeStamp,e.clientY]);
  while(samples.length>1&&e.timeStamp-samples[0][0]>105)samples.shift();
  return Math.max(0,(e.clientY-samples[0][1])/Math.max(16,e.timeStamp-samples[0][0]))
 }
 head.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return;
  sampleDrag(e);
  const dy=e.clientY-drag.y;
  if(!drag.vertical){
   if(Math.abs(dy)<Math.max(4,Math.abs(e.clientX-drag.x)))return;
   drag.vertical=true;sheet.classList.add('pulling')
  }
  drag.peak=Math.max(drag.peak,dy);
  if(!quiet())pull(clamp(drag.start+dy/drag.height))
 };
 head.onpointerup=head.onpointercancel=head.onlostpointercapture=e=>{
  if(drag?.id!==e.pointerId)return;
  const speed=sampleDrag(e),dy=e.clientY-drag.y;
  const downward=drag.vertical&&dy>Math.abs(e.clientX-drag.x)&&drag.peak-dy<20;
  const far=dy>=Math.min(108,drag.height*.24),flick=dy>=36&&speed>.7;
  drag=null;sheet.classList.remove('pulling');
  if(e.type==='pointerup'&&downward&&(far||flick))dismiss(speed);
  else movePanel(offset(),0,305,easeOut)
 };
 function reset(){
  cancelTravel();drag=null;leaving=false;sheet.classList.remove('pulling','leaving')
 }
 return {
  open:()=>movePanel(1,0,365,easeOut),dismiss,reset,
  get moving(){return !!(drag||travel)},get leaving(){return leaving},
  visibility(){if(document.hidden){if(leaving)closeNow();else reset()}}
 }
}
// The modal never owns a search. It subscribes only while it is visible.
