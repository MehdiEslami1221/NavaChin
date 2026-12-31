// Keep press feedback independent of the WebView's delayed :active state.
(() => {
 const targets='#choicePane.qOptions button.wide,.picks9 .pick9,.filterStrip>button';
 let held;
 function clearPress(e){
  if(!held || (e?.pointerId!=null && e.pointerId!==held.id))return;
  held.node.classList.remove('held675');
  held=null;
 }
 document.addEventListener('pointerdown',e=>{
  if(!e.isPrimary || e.button!==0)return;
  clearPress();
  const node=e.target.closest(targets);
  if(!node || node.disabled)return;
  held={node,id:e.pointerId,x:e.clientX,y:e.clientY};
  node.classList.add('held675');
 },true);
 document.addEventListener('pointermove',e=>{
  if(held && e.pointerId===held.id && Math.hypot(e.clientX-held.x,e.clientY-held.y)>9)clearPress(e);
 },true);
 for(const type of ['pointerup','pointercancel','lostpointercapture','scroll','visibilitychange'])
  document.addEventListener(type,clearPress,true);
 window.addEventListener('blur',clearPress);
})();
