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
 case 'artistChoice':
  artistFilter=v;
  selected.clear();limit=40;dialog.close();results();break;
 case 'shelf':shelfMode='all';musicShelf();break;
 case 'files':explainOnce('files',()=>Nava.pick());break;
 case 'later':closeAccess();break;
 case 'allowAccess':{const action=acceptAction;closeAccess();action?.();break}
 case 'permission':if(v==='audio')phoneAccess(true);else askAccess(v);break;
 case 'removeFile':Nava.forgetFile(v);readShelf();showShelf();break;
 case 'shelfFilters':shelfFilters(el);break;
 case 'shelfMode':if(shelfMode!==v){shelfMode=v;showShelf();$('#shelfRows').scrollTop=0}break;
 case 'shelfMore':shelfMore(el);break;
 case 'shelfSort':{
  const order=get('shelfOrder','plays');
  collectionSheet(el,L('ترتیب پخش‌کننده','Player order'),'sortPhone',shelfOrders().map(([key,label,symbol])=>
   collectionOption('sortShelf',symbol,label,key,order===key)).join(''));break
 }
 case 'sortShelf':if(save('shelfOrder',v))showShelf();break;
 case 'resetShelf':shelfMode='all';musicShelf();break;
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
