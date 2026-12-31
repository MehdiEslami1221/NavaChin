const dockPanel=$('#dock');
let foldId,holding=false,drag=null,suppressTap=false;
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
 const top=innerHeight>480?80:8;
 return {w,h,top,x:Math.max(0,innerWidth-w-16),y:Math.max(0,$('nav').getBoundingClientRect().top-h-top-8)}
}
function placeDock(){
 if(dockPanel.hidden)return;
 const pos=positions[folded()?'bubble':'bar'];
 dockPanel.classList.toggle('placed',!!pos);
 if(!pos)return;
 const area=bounds();
 dockPanel.style.setProperty('--dockX',Math.round(8+pos.x*area.x)+'px');
 dockPanel.style.setProperty('--dockY',Math.round(area.top+pos.y*area.y)+'px')
}
function expandDock(){
 clearTimeout(foldId);
 switchDock(false);
 if(now.playing&&!holding&&!dialog.open&&!document.hidden)foldId=setTimeout(()=>{
  if(now.playing&&!holding&&!dialog.open&&!dockPanel.querySelector(':focus-visible')){
   switchDock(true)
  }
 },5000)
}
dockPanel.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0)return;
 glide?.cancel();holding=true;clearTimeout(foldId);suppressTap=false;
 const grip=e.target.closest('.bubble,[data-a=fullPlayer]');
 if(!grip)return;
 const rect=dockPanel.getBoundingClientRect();
 glide?.cancel();
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:rect.left,top:rect.top,area:bounds(),mode:folded()?'bubble':'bar',moved:false};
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
 if(!holding||!e.isPrimary||(drag&&drag.id!==e.pointerId))return;
 if(e.type==='pointerup')moveDock(e);
 const moved=drag?.moved,mode=drag?.mode;
 const tapped=drag&&!moved&&e.type==='pointerup'&&e.pointerType!=='mouse'?drag.mode:null;
 drag=null;holding=false;
 dockPanel.classList.remove('moving');
 if(moved){
  const from=dockPanel.getBoundingClientRect();
  magnet(mode);placeDock();
  glide?.cancel();
 const to=dockPanel.getBoundingClientRect();
  if(!nova.calm&&!reduced.matches){
   const dx=from.left-to.left,dy=from.top-to.top;
   const distance=Math.hypot(dx,dy);
   if(distance>1)glide=dockPanel.animate([
    {transform:'translate('+dx+'px,'+dy+'px)'},
    {transform:'translate(0,0)'}
   ],{duration:Math.min(310,165+distance*.5),easing:'cubic-bezier(.22,.85,.25,1)'})
  }
  save('dockPositions',positions);
  suppressTap=true
 }
 if(tapped){
  suppressTap=true;
  if(tapped==='bubble')expandDock();else showPlayer()
 }else if(!folded())expandDock()
}
for(const type of ['pointerup','pointercancel'])document.addEventListener(type,finishDock);
dockPanel.addEventListener('lostpointercapture',e=>{if(drag)finishDock(e)});
document.addEventListener('pointerdown',()=>{suppressTap=false},true);
document.addEventListener('click',e=>{
 if(suppressTap&&e.detail){e.stopImmediatePropagation();e.preventDefault();suppressTap=false}
},true);
dockPanel.addEventListener('focusout',()=>{if(!folded()&&!holding)expandDock()});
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
dialog.addEventListener('close',expandDock);
document.addEventListener('visibilitychange',expandDock);
