clickHandlers.push(function historyActions({a,v,i,t,el,e,inSheet,sheetKey}){
 switch(a){
 case 'moreRecent':{
  const first=main.querySelector('[data-folded]:not([hidden]) button');
  recentExpanded=!recentExpanded;syncRecentRows();
  if(recentExpanded&&!e.detail)first?.focus({preventScroll:true});
  if(!recentExpanded)el.scrollIntoView({block:'nearest'});
  break
 }
 case 'dropRecent':removeRecent(el.parentElement.querySelector('.recentItem'));break;
 case 'clearSites':explain('bins',L('همهٔ سایت‌های ذخیره‌شده حذف بشن؟','Remove all saved sites?'),L('این کار برگشت‌پذیر نیست.','This cannot be undone.'),L('حذف','Remove'),()=>{if(save('sources',[])){sources=[];draw()}});break;
 case 'emptyList':confirmList(L('همهٔ آهنگ‌ها از پلی‌لیست حذف بشن؟','Clear this playlist?'),()=>{
  const next=lists.slice();next[activeList]={...next[activeList],keys:[]};if(commitLists(next))openList(activeList)
 });break;
 case 'unfav':case 'clearFav':{
  const change=()=>{const next=a==='unfav'?[...fav].filter(k=>k!==v):selected.size?[...fav].filter(k=>!selected.has(k)):[];
   if(save('fav',next)){fav=new Set(next);if(a==='unfav')selected.delete(v);else selected.clear();draw();if($('#shelfRows')){readShelf();showShelf()}}};
  if(a==='unfav')change();else confirmList(selected.size?num(selected.size)+L(' مورد از محبوب‌ها حذف بشه؟',' favorites to remove?'):L('همهٔ محبوب‌ها حذف بشن؟','Clear all favorites?'),change);break
 }
 case 'dropQueue':{
  const drop=()=>{Nava.music('dropQueue',v);showPlayer()};
  if(i<0)confirmList(L('فقط آهنگ در حال پخش بمونه؟','Keep only the current track?'),drop);else drop();break
 }
 case 'dropStat':Nava.dropStat(v);readShelf();showShelf();break;
 case 'clearStats':case 'clearHistory':{
  const stats=a==='clearStats';
  explain('bins',stats?L('آمار شنیدن پاک بشه؟','Clear play counts?'):L('سابقهٔ جست‌وجو پاک بشه؟','Clear search history?'),
   L('این کار قابل برگشت نیست. فایل آهنگ‌ها دست‌نخورده می‌مونه.','This cannot be undone. Your music files will stay intact.'),L('پاک کن','Clear'),()=>{
    if(stats){Nava.clearStats();if($('#shelfRows')){readShelf();showShelf()}}else{if(save('history',[])){historyList=[];draw()}}
   });
  break
 }
 default:return false;
 }
});
