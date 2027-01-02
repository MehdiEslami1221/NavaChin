const dockPanel=$('#dock');
let foldId,holding=null,drag=null,touchGrip=null,suppressTap=false;
const positions=get('dockPositions',{});
let glide;
function magnet(mode){
 const pos=positions[mode];
 if(!pos)return;
 if(mode==='bubble'){
  pos.x=pos.x<.5?0:1;
  pos.y=Math.max(0,Math.min(1,pos.y))
 }else{
  pos.x=.5;
  pos.y=pos.y<.5?0:1
 }
}
magnet('bar');magnet('bubble');
const folded=()=>document.body.classList.contains('folded');
function bounds(){
 const w=dockPanel.offsetWidth,h=dockPanel.offsetHeight;
 const top=folded()&&innerHeight>480?80:8;
 return {w,h,top,x:Math.max(0,innerWidth-w-16),y:Math.max(0,$('nav').getBoundingClientRect().top-h-top-8)}
}
function placeDock(){
 if(dockPanel.hidden)return;
 const bubble=folded(),pos=positions[bubble?'bubble':'bar'];
 if(!bubble&&!drag?.moved){
  // The open strip has its own space outside the scrolling page, at either edge.
  document.body.style.setProperty('--dockHeight',dockPanel.offsetHeight+'px');
  document.body.classList.toggle('dockTop',pos?.y===0)
 }
 dockPanel.classList.toggle('placed',!!pos);
 if(!pos)return;
 const area=bounds();
 dockPanel.style.setProperty('--dockX',Math.round(8+pos.x*area.x)+'px');
 dockPanel.style.setProperty('--dockY',Math.round(area.top+pos.y*area.y)+'px')
}
function renderDock(){
 const dock=dockPanel,lang=en?'en':'fa';
 if(!dock.firstChild||dock.lang!==lang){
  dock.lang=lang;
  dock.setAttribute('aria-label',L('مینی‌پلیر','Mini player'));
  const grip='<span class="miniSleeve"><span id="miniArt"></span><span id="dockTimer" hidden>'+icon('clock')+'</span></span>'+
   '<span class="miniCopy"><bdi></bdi><small dir="auto"></small></span>';
  dock.innerHTML=btn('expandDock','<span class="miniDisc"></span><span class="miniStatus"></span>','bubble')+
   '<div class="dockRow">'+btn('fullPlayer',grip,'text fill')+
   musicBtn('toggle','play',L('پخش یا مکث','Play or pause'),'primary')+
   musicBtn('next','next',L('بعدی','Next'))+
   mini('foldDock','chevron',L('جمع کردن مینی‌پلیر','Collapse mini player'))+'</div>'+timeline('miniSeek')
 }
 const name=playingName(now),artist=homeArtist(now)||(now.local?L('روی گوشی','On device'):L('آنلاین','Online'));
 const symbol=icon(now.playing?'pause':'play'),art=recordCover(now,'miniRecord');
 updatePart($('#dock .miniCopy bdi'),badge9(now)+esc(name));
 $('#dock .miniCopy small').textContent=artist;
 updatePart($('#miniArt'),art);updatePart($('#dock .miniDisc'),art);
 updatePart($('#dock .miniStatus'),symbol);
 const toggle=$('#dock [data-v=toggle]');
 updatePart(toggle,symbol);
 toggle.setAttribute('aria-label',now.playing?L('مکث','Pause'):L('ادامهٔ پخش','Resume playback'));
 dock.classList.toggle('isPlaying',!!now.playing);
 $('#dock .bubble').setAttribute('aria-label',L('باز کردن مینی‌پلیر','Expand mini player')+' · '+name+' · '+
  (now.playing?L('در حال پخش','Now playing'):L('مکث','Paused')));
 $('#dock [data-a=fullPlayer]').setAttribute('aria-label',L('باز کردن پخش‌کننده','Open player')+' · '+name+' · '+artist)
}
function scheduleFold(){
 clearTimeout(foldId);
 const idle=()=>!dockPanel.hidden&&!folded()&&holding===null&&!dialog.open&&!document.hidden;
 if(idle())foldId=setTimeout(()=>{
  if(idle()&&!dockPanel.querySelector(':focus-visible'))switchDock(true)
 },5000)
}
function setDockVisible(visible){
 dockPanel.hidden=!visible;
 document.body.classList.toggle('hasPlayer',visible);
 if(!visible){
  clearTimeout(foldId);glide?.cancel();
  document.body.classList.remove('folded','dockTop');
  dockPanel.classList.remove('moving');
  drag=holding=touchGrip=null
 }else{
  placeDock();scheduleFold()
 }
}
function toggleDock(next,keyboard){
 switchDock(next);
 if(keyboard)dockPanel.querySelector(next?'.bubble':'[data-a=fullPlayer]').focus({preventScroll:true});
 scheduleFold()
}
dockPanel.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||holding!==null)return;
 glide?.cancel();holding=e.pointerId;clearTimeout(foldId);
 const grip=e.target.closest('.bubble,[data-a=fullPlayer]');
 if(!grip)return;
 const rect=dockPanel.getBoundingClientRect();
 drag={grip,id:e.pointerId,x:e.clientX,y:e.clientY,left:rect.left,top:rect.top,area:bounds(),mode:folded()?'bubble':'bar',moved:false};
 grip.setPointerCapture(e.pointerId)
});
function moveDock(e){
 const d=drag;
 if(!d||d.id!==e.pointerId)return;
 const dx=e.clientX-d.x,dy=e.clientY-d.y;
 if(!d.moved&&Math.hypot(dx,dy)<7)return;
 d.moved=true;
 const fraction=(px,span)=>span?Math.max(0,Math.min(1,(px-8)/span)):0;
 positions[d.mode]={x:fraction(d.left+dx,d.area.x),y:fraction(d.top+dy-d.area.top+8,d.area.y)};
 dockPanel.classList.add('moving');
 placeDock()
}
dockPanel.addEventListener('pointermove',moveDock);
function finishDock(e){
 if(holding!==e.pointerId)return;
 if(e.type==='pointerup')moveDock(e);
 const moved=drag?.moved,mode=drag?.mode;
 touchGrip=e.type==='pointerup'&&e.pointerType==='touch'&&!moved?drag?.grip:null;
 drag=holding=null;
 dockPanel.classList.remove('moving');
 if(moved){
  const from=dockPanel.getBoundingClientRect();
  magnet(mode);placeDock();
  glide?.cancel();
  const to=dockPanel.getBoundingClientRect();
  if(canSlide()&&!fxPrefs.eco){
   const dx=from.left-to.left,dy=from.top-to.top;
   const distance=Math.hypot(dx,dy);
   if(distance>1)glide=dockPanel.animate([
    {transform:'translate('+dx+'px,'+dy+'px)'},
    {transform:'translate(0,0)'}
   ],{duration:Math.min(310,165+distance*.5),easing:'cubic-bezier(.22,.85,.25,1)'})
  }
  save('dockPositions',positions);
  suppressTap=e.type==='pointerup'
 }
 scheduleFold()
}
// A WebView may omit click after a drag, or send compatibility mousedown to
// the range if the strip opens on pointerup. Finish a stationary touch on
// its original button and consume its mouse events before changing layout.
// Mouse, keyboard and non-cancelable events use the normal click path.
dockPanel.addEventListener('touchend',e=>{
 const grip=touchGrip;touchGrip=null;
 if(!e.cancelable||e.touches.length||!grip?.contains(e.target))return;
 e.preventDefault();
 grip.click()
},{passive:false});
for(const type of ['pointerup','pointercancel'])document.addEventListener(type,finishDock);
dockPanel.addEventListener('lostpointercapture',e=>{if(drag)finishDock(e)});
document.addEventListener('pointerdown',()=>{suppressTap=false;touchGrip=null},true);
for(const type of ['mousedown','click'])document.addEventListener(type,e=>{
 if(!suppressTap||!e.detail)return;
 e.stopImmediatePropagation();e.preventDefault();
 if(type==='click')suppressTap=false
},true);
dockPanel.addEventListener('focusout',scheduleFold);
window.addEventListener('resize',placeDock);
function restoreTimeline(){
 if(!document.hidden&&dialog.open&&$('.playerBody #seek')){
  syncClocks();refreshCover630()
 }
}
window.addEventListener('resize',restoreTimeline);
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){clearTimeout(clockTask);return}
 pollPlayer();syncClocks();refreshCover630();presentLyricNotice()
});
const placeObserver=new ResizeObserver(placeDock);
placeObserver.observe(dockPanel);
placeObserver.observe($('nav'));
accessDialog.addEventListener('close',presentLyricNotice);
dialog.addEventListener('close',scheduleFold);
document.addEventListener('visibilitychange',scheduleFold);
