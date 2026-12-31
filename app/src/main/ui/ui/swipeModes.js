// A horizontal drag may start on a row. Leave vertical scrolling and nested rails native.
(()=>{
 let drag;
 const passive={capture:true,passive:true};
 function cancel(){drag=null}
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
  if(!drag)return;
  if(e.touches.length!==1)return cancel();
  const t=e.touches[0],x=Math.abs(t.clientX-drag.x),y=Math.abs(t.clientY-drag.y);
  if(y>10&&y>x*.75)return cancel();
  if(x>12)drag.horizontal=true
 },passive);
 document.addEventListener('touchend',e=>{
  const g=drag;cancel();
  if(!g?.horizontal||e.touches.length||!g.zone.isConnected||guardMode||pane.open||accessDialog.open||liveRadar.sheet.open)return;
  const t=e.changedTouches[0],dx=t.clientX-g.x,dy=t.clientY-g.y;
  if(Math.abs(dx)<Math.max(46,Math.min(innerWidth*.16,82),Math.abs(dy)*1.6)||performance.now()-g.at>850)return;
  if(e.cancelable)e.preventDefault();
  const next=dx*(en?-1:1)>0?2:1;
  if(next===g.mode)return;
  if(g.device){
   if(dialog.open&&!selectPhone&&!phoneAction&&g.mode===(phoneCfg.view==='songs'?1:2))phoneNavigate(next===1?'songs':'folders')
  }else if(tab===g.mode&&!dialog.open&&!selected.size)go(next)
 },{capture:true,passive:false});
 document.addEventListener('touchcancel',cancel,passive);
 document.addEventListener('visibilitychange',cancel)
})();
