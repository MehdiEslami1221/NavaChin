// Passive edge feedback for the page and nested vertical lists, including modal sheets.
(()=>{
 let gesture,last=0;
 function scrollParent(el){
  for(;el&&el!==document.documentElement;el=el.parentElement){
   if(el.scrollHeight>el.clientHeight+1&&/auto|scroll/.test(getComputedStyle(el).overflowY))return el;
   if(el.tagName==='DIALOG')break
  }
 }
 function flash(el,top){
  if(!el||nova.calm||reduced.matches||guardMode||performance.now()-last<380)return;
  const r=el.getBoundingClientRect(),host=el.closest('dialog[open]')||document.body;
  const visibleBottom=host===document.body?$('nav').getBoundingClientRect().top:innerHeight;
  const y=top?Math.max(0,r.top):Math.min(r.bottom,visibleBottom);
  if(y<0||y>innerHeight)return;
  last=performance.now();
  const edge=document.createElement('span');
  edge.className='listEdgeFeedback';edge.setAttribute('aria-hidden','true');
  Object.assign(edge.style,{width:r.width+'px',left:r.left+'px',top:y+'px'});
  host.append(edge);
  const sign=top?1:-1;
  const anim=edge.animate([.04,1,.05].map((v,i)=>({
   transform:'scaleY('+sign*v+')',opacity:i===1?.26:0,offset:[0,.28,1][i]
  })),{duration:420,easing:'ease-out'});
  anim.onfinish=anim.oncancel=()=>edge.remove()
 }
 function check(g,dy){
  if(!g||g.shown||!dy)return;
  const el=g.el,top=dy<0;
  if(top?el.scrollTop<=0:el.scrollTop+el.clientHeight>=el.scrollHeight-1){
   g.shown=true;flash(el,top)
  }
 }
 const passive={passive:true,capture:true};
 document.addEventListener('touchstart',e=>{
  gesture=null;
  if(e.touches.length!==1||e.target.closest('input,textarea,nav,#dock,.homeGrip,.artBox,.timeline,.screen'))return;
  const el=scrollParent(e.target),t=e.touches[0];
  if(el)gesture={el,x:t.clientX,y:t.clientY,dy:0}
 },passive);
 document.addEventListener('touchmove',e=>{
  if(!gesture||e.touches.length!==1)return;
  const t=e.touches[0],dy=gesture.y-t.clientY;
  if(Math.abs(dy)<8||Math.abs(dy)<Math.abs(gesture.x-t.clientX))return;
  gesture.dy=dy;check(gesture,dy)
 },passive);
 document.addEventListener('scroll',e=>{
  if(gesture?.el===e.target)check(gesture,gesture.dy)
 },passive);
 document.addEventListener('touchend',()=>{
  const g=gesture;
  if(g)setTimeout(()=>{if(gesture===g)gesture=null},950)
 },passive);
 document.addEventListener('touchcancel',()=>{gesture=null},passive);
 document.addEventListener('wheel',e=>{
  const el=scrollParent(e.target);
  if(el&&Math.abs(e.deltaY)>Math.abs(e.deltaX))check({el},e.deltaY)
 },passive)
})();

// Keep native momentum and axis locking. Only displace a rail at its physical ends.
(()=>{
 const passive={capture:true,passive:true};
 let drag;
 const motions=new WeakMap();
 function recoil(el,sign,amount){
  if(!canSlide()||guardMode||motions.get(el)?.playState==='running')return;
  const dx=sign*Math.min(9,amount);
  const a=el.animate([{translate:'0px'},{translate:dx+'px',offset:.28},
   {translate:-dx*.06+'px',offset:.74},{translate:'0px'}],
   {duration:380,easing:'cubic-bezier(.25,.65,.36,1)'});
  motions.set(el,a)
 }
 function edge(el,dir){
  const max=el.scrollWidth-el.clientWidth;
  const x=el.scrollLeft+(dir==='rtl'?max:0);
  return x<=1?1:x>=max-1?-1:0
 }
 document.addEventListener('touchstart',e=>{
  drag=null;
  if(e.touches.length!==1||!canSlide()||e.target.closest('input,textarea,.timeline'))return;
  for(let el=e.target;el&&el!==document.body;el=el.parentElement){
   if(el.scrollWidth<=el.clientWidth+2||!/(auto|scroll)/.test(getComputedStyle(el).overflowX))continue;
   const t=e.touches[0];
   motions.get(el)?.cancel();drag={el,x:t.clientX,y:t.clientY,dir:getComputedStyle(el).direction};
   return
  }
 },passive);
 document.addEventListener('touchmove',e=>{
  if(!drag||drag.hit||e.touches.length!==1)return;
  const t=e.touches[0],dx=t.clientX-drag.x,dy=t.clientY-drag.y;
  if(Math.abs(dy)>Math.max(7,Math.abs(dx))){drag=null;return}
  if(Math.abs(dx)<9)return;
  drag.sign=Math.sign(dx);
  if(edge(drag.el,drag.dir)===drag.sign){
   drag.hit=true;recoil(drag.el,drag.sign,7+Math.abs(dx)*.16)
  }
 },passive);
 document.addEventListener('scroll',e=>{
  if(!drag||drag.hit||!drag.sign||drag.el!==e.target)return;
  if(edge(drag.el,drag.dir)===drag.sign){drag.hit=true;recoil(drag.el,drag.sign,10)}
 },passive);
 document.addEventListener('touchend',()=>{
  const g=drag;
  if(g)setTimeout(()=>{if(g===drag)drag=null},1100)
 },passive);
 document.addEventListener('touchcancel',()=>{drag=null},passive)
})();

;
