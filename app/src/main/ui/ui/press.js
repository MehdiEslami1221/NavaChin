let hold15=null,block15=0;
function release15(){clearTimeout(hold15?.timer);hold15=null}
document.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||!e.target.closest('.deck13'))return;
 release15();hold15={x:e.clientX,y:e.clientY,timer:setTimeout(()=>{
  release15();if(tab||dialog.open||document.hidden)return;
  block15=performance.now()+800;design15()
 },1800)}
});
document.addEventListener('pointermove',e=>{if(hold15&&Math.hypot(e.clientX-hold15.x,e.clientY-hold15.y)>10)release15()});
for(const event of ['pointerup','pointercancel','visibilitychange'])document.addEventListener(event,release15,true);
document.addEventListener('click',e=>{if(performance.now()<block15&&e.target.closest('.deck13')){e.preventDefault();e.stopImmediatePropagation()}},true);

