clickHandlers.push(function detailsActions({a,v,i,t,el,e,inSheet,sheetKey}){
 switch(a){
 case 'sourceMenu8':sourcePanel();break;
 case 'fullTitle':toast(el.textContent);break;
 case 'lyrics8':openLines();break;
 case 'lyAction':lyricAction(v);break;
 case 'lyJump':if(!car&&$('#lyLines')&&syncRows[i])seekTo(syncRows[i].ms+lyricState.shift);break;
 case 'shareTrack':sendOnlineTrack(t);break;
 case 'rowMenu':trackMenu(el);break;
 case 'rowDetails':if(t)details(t,el);break;
 case 'details':if(selected.size&&el.closest('#results .song'))toggleResult(v);else startMusic(v,false);break;
 case 'quality':{
  const track=tracks.get(sheetKey);if(track?.links?.[v])submit([track],v);break
 }
 case 'savePlaying':submit([t]);break;
 case 'one':submit([t]);break;
 default:return false;
 }
});
