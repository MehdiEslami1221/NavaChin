// The incoming panel starts at the same offset as its inert drag preview.
function slideModeBody(panel,next){
 panel.motion?.cancel();
 if(!canSlide())return;
 const x=panel.entryX??((next===2?1:-1)*(en?1:-1)*36);
 panel.motion=panel.animate([{transform:'translate3d('+x+'px,0,0)'},{transform:'none'}],
  {duration:210,easing:tabEase})
}
(()=>{
 let drag;
 const passive={capture:true,passive:true};
 const shift=x=>'translate3d('+x+'px,0,0)';
 function makeInert(view){
  for(const n of view.querySelectorAll('[id],[data-a]')){
   n.removeAttribute('id');n.removeAttribute('data-a')
  }
 }
 function prepare(g){
  const panel=g.panel=$(g.device?'#phoneRows':'#modeBody');
  panel.motion?.cancel();
  const r=panel.getBoundingClientRect();
  g.width=r.width;g.top=r.top;
  g.pill=$(g.device?'#deviceModes .modePill':'#searchModes .modePill');
  g.pill.style.transition='none';
  const frame=g.frame=document.createElement('div');
  frame.inert=true;frame.className='modePreview';
  Object.assign(frame.style,{left:r.left+'px',top:Math.max(0,r.top)+'px',width:r.width+'px',
   height:Math.max(0,(g.device?r.bottom:$('body>nav').getBoundingClientRect().top)-Math.max(0,r.top))+'px'});
  const preview=g.preview=document.createElement('div');
  preview.innerHTML=g.device?phonePreview(3-g.mode):g.mode===1?sites():search();
  makeInert(preview);
  frame.append(preview);
  (g.device?dialog:document.body).append(frame)
 }
 function finish(commit=false){
  const g=drag;drag=null;
  if(!g)return;
  const {panel,pill,frame,preview,dir,progress:p}=g;
  if(panel){
   const x=dir*p*g.width;
   panel.style.transform='';
   pill.style.removeProperty('transition');
   pill.style.removeProperty('transform');
   if(commit){
    panel.entryX=x-dir*g.width;
    // Reuse the outgoing rows for the rest of the slide. Avoid a blank
    // area at finger-up and avoid duplicating a potentially large result DOM.
    const y=panel.scrollTop+Math.max(0,-g.top);
    preview.replaceChildren(...panel.childNodes);
    makeInert(preview);
    preview.style.position='relative';preview.style.top=-y+'px';
    preview.style.transform=shift(dir*g.width);
    const out=preview.animate([{transform:shift(x)},{transform:shift(dir*g.width)}],
     {duration:210,easing:tabEase});
    out.onfinish=out.oncancel=()=>frame.remove()
   }else{
    const opts={duration:155,easing:tabEase};
    panel.motion=panel.animate([{transform:shift(x)},{transform:'none'}],opts);
    const back=preview.animate([{transform:shift(x-dir*g.width)},{transform:shift(-dir*g.width)}],opts);
    back.onfinish=back.oncancel=()=>frame.remove()
   }
  }
  if(!commit)return;
  try{
   if(g.device)phoneNavigate(g.mode===1?'folders':'songs');
   else go(3-g.mode)
  }finally{if(panel)delete panel.entryX}
 }
 function cancel(){finish(false)}
 function valid(g){
  return g.zone.isConnected&&!guardMode&&!pane.open&&!accessDialog.open&&!liveRadar.sheet.open&&
   (g.device?dialog.open&&!selectPhone&&!phoneAction&&g.mode===(phoneCfg.view==='songs'?1:2):
    tab===g.mode&&!dialog.open&&!selected.size)
 }
 document.addEventListener('touchstart',e=>{
  cancel();
  if(e.touches.length!==1||guardMode||accessDialog.open||pane.open||liveRadar.sheet.open)return;
  const zone=e.target.closest('#phoneRows,#modeBody,.modeRail');
  if(!zone||e.target.closest('input,textarea,select,summary,[contenteditable=true],.chips,.timeline,.bar,.sourceField,.sourceSearch'))return;
  const device=zone.id==='phoneRows'||zone.id==='deviceModes';
  if(device?(!dialog.open||selectPhone||phoneAction):(dialog.open||selected.size))return;
  const point=e.touches[0];
  if(point.clientX<18||point.clientX>innerWidth-18)return;
  for(let n=e.target;n&&n!==zone;n=n.parentElement){
   if(n.scrollWidth>n.clientWidth+2&&/auto|scroll/.test(getComputedStyle(n).overflowX))return
  }
  drag={zone,device,x:point.clientX,y:point.clientY,at:performance.now(),mode:device?(phoneCfg.view==='songs'?1:2):tab}
 },passive);
 document.addEventListener('touchmove',e=>{
  const g=drag;
  if(!g)return;
  if(e.touches.length!==1||!valid(g))return cancel();
  const t=e.touches[0],dx=t.clientX-g.x,y=Math.abs(t.clientY-g.y);
  if(!g.horizontal){
   if(y>9&&y>Math.abs(dx)*.75)return cancel();
   if(Math.abs(dx)<11)return;
   g.dir=(g.mode===1?1:-1)*(en?-1:1);
   if(dx*g.dir<0)return cancel();
   g.horizontal=true;
   if(canSlide()&&!(g.device&&phoneBusy))prepare(g)
  }
  g.progress=Math.max(0,Math.min(1,dx*g.dir/(g.width||innerWidth)));
  if(!g.panel)return;
  g.panel.style.transform=shift(g.dir*g.progress*g.width);
  g.preview.style.transform=shift(g.dir*(g.progress-1)*g.width);
  g.pill.style.transform='translateX('+((g.mode-1)*(en?100:-100)-g.dir*g.progress*100)+'%)'
 },passive);
 document.addEventListener('touchend',e=>{
  const g=drag;
  if(!g?.horizontal||e.touches.length||!valid(g)||g.panel&&g.device&&phoneBusy)return cancel();
  if(e.cancelable)e.preventDefault();
  const dx=(e.changedTouches[0].clientX-g.x)*g.dir;
  finish(g.progress>=.24||dx>=40&&dx/Math.max(1,performance.now()-g.at)>.42)
 },{capture:true,passive:false});
 document.addEventListener('touchcancel',cancel,passive);
 document.addEventListener('visibilitychange',cancel);
 window.addEventListener('resize',cancel)
})();
