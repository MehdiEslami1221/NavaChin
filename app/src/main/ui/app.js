Knowledge5.boot();syncLong2();Nava.downloadMode?.(opt.parallel);draw();publishWidgets();receive();setInterval(refresh,850);
// Signal only after layout has requested the local font and the home DOM exists.
requestAnimationFrame(()=>{
 document.fonts.ready.then(()=>{
  document.body.classList.add('rendered21');
  requestAnimationFrame(()=>Nava.homeReady?.())
 })
});
setInterval(pollPlayer,500);
document.addEventListener('visibilitychange',refresh);
window.addEventListener('pagehide',persist);

new ResizeObserver(()=>document.documentElement.style.setProperty('--navHeight',$('nav').offsetHeight+'px')).observe($('nav'));

