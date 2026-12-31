let previewSeek=null,seekPending=null;
function updateSeekTip(box,position,length,formatted){
 const tip=box.querySelector('.seekTip');
 const ratio=length?position/length:0;
 tip.textContent=formatted;
 tip.style.left='clamp(40px,'+ratio*100+'%,100% - 40px)';
 tip.classList.toggle('visible',previewSeek!==null)
}

function resetGrip(){
 playerRoute?.view?.remove();
 dialog.style.removeProperty('transform');
 dialog.removeAttribute('data-pulling');
 window.syncWindowColors?.();
 if(dialog.open)refreshCover630()
}
function dismissPlayer(offset=0,speed=0){
 const grip=$('.playerBody .homeGrip');
 if(!grip||guardMode||pane.open||accessDialog.open||!dialog.open||grip.busy)return;
 function finish(){
  grip.busy=false;
  if(guardMode||!grip.isConnected||!dialog.open||pane.open||accessDialog.open){resetGrip();return}
  // Commit the restored page in the same frame, without repainting the player.
  dialog.style.removeProperty('transform');
  dialog.removeAttribute('data-pulling');
  if(!restoreRoute()){dialog.close();lockPage()}
  window.syncWindowColors?.()
 }
 if(nova.calm||reduced.matches)return finish();
 const travel=dialog.clientHeight+offset;
 revealRoute();grip.busy=true;
 dialog.dataset.pulling='exit';
 window.syncWindowColors?.();
 const animation=dialog.animate([{transform:'translate3d(0,'+offset+'px,0)'},{transform:'translate3d(0,-100%,0)'}],
  {duration:Math.min(245,Math.max(115,travel/(3+speed*.8))),easing:'cubic-bezier(.28,.55,.42,1)',fill:'forwards'});
 animation.onfinish=()=>{animation.cancel();finish()};
 animation.oncancel=()=>{if(grip.isConnected&&grip.busy){grip.busy=false;resetGrip()}}
}
function bindGrip(grip){
 let drag,moved=false,offset=0,rebound,frame,shine;
 const allowed=()=>!guardMode&&!grip.busy&&!pane.open&&!accessDialog.open&&dialog.open;
 function settle(){
  resetGrip();
  if(!allowed()||!grip.isConnected||nova.calm||reduced.matches)return;
  shine=light.animate([
   {transform:'scale(.28,.2)',opacity:0},
   {transform:'scale(.72,1)',opacity:.34,offset:.26},
   {transform:'scale(1,.54)',opacity:0}
  ],{duration:420,easing:'ease-out'})
 }
 const light=document.createElement('span');
 light.className='gripLight';light.setAttribute('aria-hidden','true');dialog.append(light);
 grip.onpointerdown=e=>{
  if(!allowed()||!e.isPrimary||e.button!==0||drag)return;
  offset=rebound?Math.min(0,dialog.getBoundingClientRect().top):0;
  rebound?.cancel();shine?.cancel();rebound=null;moved=false;
  drag={x:e.clientX,y:e.clientY,id:e.pointerId,start:offset,height:dialog.clientHeight,peak:0,samples:[[e.timeStamp,e.clientY]]};
  dialog.dataset.pulling='drag';grip.setPointerCapture(e.pointerId)
 };
 // Use only recent motion. A pause at the end cancels flick momentum.
 function sample(e){
  const points=drag.samples;
  points.push([e.timeStamp,e.clientY]);
  while(points.length>1&&e.timeStamp-points[0][0]>110)points.shift();
  const [time,y]=points[0];
  return Math.max(0,(y-e.clientY)/Math.max(16,e.timeStamp-time))
 }
 function move(e){
  if(!drag||e.pointerId!==drag.id)return;
  sample(e);
  const up=drag.y-e.clientY,dx=Math.abs(drag.x-e.clientX);
  moved ||= Math.max(dx,Math.abs(up))>6;
  drag.peak=Math.max(drag.peak,up);
  if(!allowed()||nova.calm||reduced.matches)return;
  if(!drag.vertical&&up>dx&&up>3){drag.vertical=true;revealRoute()}
  if(!drag.vertical)return;
  offset=Math.min(0,Math.max(-drag.height,drag.start-up));
  if(!frame)frame=requestAnimationFrame(()=>{
   frame=0;dialog.style.transform='translate3d(0,'+offset+'px,0)'
  })
 }
 function end(e){
  if(!drag||e.pointerId!==drag.id)return;
  cancelAnimationFrame(frame);frame=0;
  const up=drag.y-e.clientY,dx=Math.abs(drag.x-e.clientX);
  moved ||= e.type!=='pointerup'||Math.max(dx,Math.abs(up))>6;
  const reversed=drag.peak-up>Math.max(16,drag.height*.035);
  const speed=sample(e);
  const flick=up>=Math.max(36,Math.min(64,drag.height*.06))&&speed>=.85&&up>dx*1.35;
  const commit=e.type==='pointerup'&&allowed()&&!reversed&&up>dx&&(up>=drag.height*.4||flick);
  if(commit)offset=Math.max(-drag.height,Math.min(0,drag.start-up));
  drag=null;
  if(commit)dismissPlayer(offset,speed);
  else if(moved&&allowed()&&!nova.calm&&!reduced.matches){
   const duration=Math.min(350,185+Math.abs(offset)*.35);
   rebound=dialog.animate([{transform:'translate3d(0,'+offset+'px,0)'},{transform:'translate3d(0,0,0)'}],
    {duration,easing:'cubic-bezier(.2,.85,.28,1)'});
   dialog.style.removeProperty('transform');
   rebound.onfinish=()=>{rebound=null;settle()}
  }else resetGrip()
 }
 grip.onpointermove=move;
 grip.onpointerup=grip.onpointercancel=grip.onlostpointercapture=end;
 grip.onclick=e=>{if(!moved||(!e.detail&&!e.pointerType))dismissPlayer()}
}
dialog.addEventListener('close',resetGrip);
dialog.addEventListener('cancel',e=>{
 if(prefBack()){e.preventDefault();return}
 if(playerOrigin){e.preventDefault();closeTool();return}
 if($('.homeGrip')&&!guardMode){e.preventDefault();dismissPlayer()}
});

function timeline(id){
 const indicator=id==='seek'?'<span class="seekTip" aria-hidden="true"></span>':'';
 return `<div class="timeline" dir="ltr">
 <div class="railWrap">${indicator}<input id="${id}" class="scrubber" type="range" dir="ltr" min="0" max="1" value="0" step="1" disabled aria-label="${L('موقعیت پخش','Playback position')}"></div>
 <div class="readout"><span class="passed">0:00</span><span class="length">–:––</span><span class="remaining">–:––</span></div></div>`
}
function syncClocks(){
 const timer=timerText();
 if($('#timerState'))$('#timerState').textContent=timer||L('تایمر خاموشه','Timer off');
 if($('#sleepLabel')){
  const badge=$('#sleepLabel');
  badge.textContent=now.stopAtEnd?L('پایان','End'):timer;
  badge.parentElement.setAttribute('aria-label',L('تایمر خواب','Sleep timer')+(timer?' · '+timer:''));
  $('#sleepLabel').parentElement.classList.toggle('active',!!timer)
 }
 if($('#dockTimer'))$('#dockTimer').hidden=!timer;

 paintClock(true)
}
// Interpolate only the displayed time. The native sample stays authoritative
// for seeking, loop points, lyrics and persistence. No per-frame bridge calls.
