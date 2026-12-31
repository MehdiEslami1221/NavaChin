clickHandlers.push(function playbackActions({a,v,i,t,el,e,inSheet,sheetKey}){
 switch(a){
 case 'old':Nava.play(+v);break;
 case 'play':startMusic(v,true);break;
 case 'only':startMusic(v,false,true);break;
 case 'listen':startMusic(v,false);break;
 case 'like':{
  if(activeDetail?.phone&&!fav.has(v))Nava.remapDevice?.(JSON.stringify([[v,0,0]]));
  fav.has(v)?fav.delete(v):fav.add(v);save('fav',[...fav]);el.classList.toggle('liked',fav.has(v));
  el.setAttribute('aria-pressed',fav.has(v));
  el.setAttribute('aria-label',fav.has(v)?L('حذف از محبوب‌ها','Unfavorite'):L('افزودن به محبوب‌ها','Favorite'));
  if(activeDetail?.phone&&phoneMode==='liked')activeDetail.refilter=true;
  if(mode==='★')results();break
 }
 case 'support':Nava.open(support);break;
 case 'dismiss':case 'quit':forgetRoute();playerOrigin=null;dialog.close();lockPage();persist();Nava.exit(a==='quit');break;
 case 'fullPlayer':showPlayer();break;
 case 'music':if(v==='repeat'){cycle18();break}Nava.music(v,'');if(v==='stop'){mount({});if(!restoreRoute())dialog.close()}break;
 default:return false;
 }
});
