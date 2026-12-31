clickHandlers.push(function shelfActions({a,v,i,t,el,e,inSheet,sheetKey}){
 switch(a){
 case 'pinWidget':previewWidget(el);break;
 case 'go':
  if(el.closest('.phoneNav')){
   dialog.close();lockPage();
   if(i===(tab===2?1:tab))break
  }
  go(i);break;
 case 'artists':case 'artistSearch':artistPicker(a==='artistSearch');break;
 case 'resetArtist':$('#findArtist').value='';paintArtists('');$('#findArtist').focus();break;
 case 'artistChoice':artistFilter=v;album='';mode='';filter='';if($('#filter'))$('#filter').value='';selected.clear();limit=40;dialog.close();results();break;
 case 'shelf':shelfMode='all';musicShelf();break;
 case 'files':explainOnce('files',()=>Nava.pick());break;
 case 'later':closeAccess();break;
 case 'allowAccess':{const action=acceptAction;closeAccess();action?.();break}
 case 'permission':if(v==='audio')phoneAccess(true);else askAccess(v);break;
 case 'removeFile':Nava.forgetFile(v);readShelf();showShelf();break;
 case 'shelfMode':switchFilter(el,()=>{shelfMode=v;showShelf()},'#shelfRows');break;
 case 'listShelf':listMenu(shelf.map(t=>t.key));break;
 case 'mixShelf':{
  const a=shelf.slice();
  for(let n=a.length-1;n>0;n--){const j=Math.floor(Math.random()*(n+1));[a[n],a[j]]=[a[j],a[n]]}
  launchList(a,0,false,true);break
 }
 case 'pick9':playKeys([v]);break;
 case 'playShelf':launchList(shelf,i,false,true);break;
 default:return false;
 }
});
