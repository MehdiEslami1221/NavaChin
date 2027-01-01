// Keep press feedback independent of the WebView's delayed :active state.
(() => {
 // A track owns a single surface even when the press starts on its artwork or menu.
 const targets=[
  '.musicRow17','.choice17','.artistRow','.albumItem','.tileMain','.recentItem',
  '.suggest13 button','.openSource','.hostRow label','#radarList button','#backupChoices label',
  '.optionRows [role=option]','#choicePane.qOptions .wide','.factOp','.action2'
 ].join(',');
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
  if(!node || e.target.closest(':disabled,[inert],[aria-disabled=true]'))return;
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
