// Keep press feedback independent of the WebView's delayed :active state.
(() => {
 // A track owns a single surface even when the press starts on its artwork or menu.
 const targets=[
  '.musicRow17:not(.pick9)','.preferences .pref','.filterField','.phoneOption','.choice17','.artistRow','.albumItem','.phoneTile','.recentItem',
  '.suggest13 button','.openSource','.hostRow label','#radarList button','#backupChoices label',
  '.optionRows [role=option]','#choicePane.qOptions .wide','.factOp','.action2'
 ].join(',');
 // Only the primary label moves. Ignore inline controls, grids and player surfaces.
 const titles=[
  '.prefName','.filterField>span','.phoneOption>span','.track>b','.localPlay>.fill>bdi','.qPick>.fill>bdi','.choiceLabel',
  '.choice17>.fill>bdi','.artistRow>.fill','.albumItem>bdi','.folderList .tileMain>bdi',
  '.wide:not([data-a=wipe])>.fill','.action2>.fill','.factOp:not(.danger2)>span','.suggest13 button>bdi',
  '.sourceName>[data-url]','.hostRow label>bdi','#radarList button>bdi','#backupChoices label>span'
 ].join(',');
 function pressTitle(row,target){
  if(row.closest('.screen,#dock,#shelfRows,.queuePanel,.gridTrack,.playEntry')||
     target.closest('.tileMore,.rowArrow,.mini,.qControl,.localCheck,.markTrack,.trashKey')||
     document.querySelector('dialog[open]:is(.screen,.shelfDialog),#accessDialog[open] #lyHead,dialog[open] .queuePanel'))return;
  return row.querySelector(titles)
 }
 let held;
 function clearPress(e){
  if(!held || (e?.pointerId!=null && e.pointerId!==held.id))return;
  held.title?.classList.remove('textPressed');
  held.node.classList.remove(held.state);
  held=null;
 }
 document.addEventListener('pointerdown',e=>{
  if(!e.isPrimary || e.button!==0)return;
  clearPress();
  const node=e.target.closest(targets);
  if(!node || e.target.closest(':disabled,[inert],[aria-disabled=true]'))return;
  const state=node.matches('.pref,.filterField,.phoneOption')?'prefPressed':'held675';
  const title=pressTitle(node,e.target);
  held={node,state,title,id:e.pointerId,x:e.clientX,y:e.clientY};
  title?.classList.add('textPressed');
  node.classList.add(state);
 },true);
 document.addEventListener('pointermove',e=>{
  if(held && e.pointerId===held.id && Math.hypot(e.clientX-held.x,e.clientY-held.y)>9)clearPress(e);
 },true);
 for(const type of ['pointerup','pointercancel','lostpointercapture','scroll','visibilitychange'])
  document.addEventListener(type,clearPress,true);
 window.addEventListener('blur',clearPress);
})();
