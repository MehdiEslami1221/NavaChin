clickHandlers.push(function collectionsActions({a,v,el}){
 switch(a){
 case 'clearCollection':{
  const input=el.closest('.collectionSearch').querySelector('input');
  input.value='';input.dispatchEvent(new Event('input',{bubbles:true}));input.focus();return
 }
 case 'phoneFilters':phoneFilters(el);return;
 case 'libraryFilters':libraryFilters(el);return;
 case 'moreFilters':filterPanel();return;
 case 'libraryMore':libraryMore(el);return;
 case 'libraryMix':playKeys(shuffledTracks(selection()));return;
 case 'librarySort':
  collectionSheet(el,L('مرتب‌سازی','Sort tracks'),'sortPhone',librarySorts().map(([key,label,symbol])=>
   collectionOption('sortLibrary',symbol,label,key,sort===key)).join(''));return;
 case 'sortLibrary':
  sort=v;limit=40;
  if(tab===1&&(run||result)?.kind==='latest'&&v!=='new')(run||result).kind='';
  results();return;
 case 'libraryGenres':{
  const genres=[...new Set(collectionTracks().map(cat))].sort(new Intl.Collator(en?'en':'fa').compare);
  collectionSheet(el,L('سبک موسیقی','Genre'),'disc',genres.map(name=>collectionOption('chooseGenre','note',name,name)).join(''));return
 }
 case 'chooseGenre':libraryGenre=v;break;
 case 'libraryLikes':mode=mode==='★'?'':'★';break;
 case 'librarySaved':resultFilters.saved=v;break;
 case 'clearFacet':
  if(v==='artist')artistFilter='';
  else if(v==='album')album='';
  else if(v==='genre')libraryGenre='';
  else if(v==='kind'&&tab===1&&(run||result))(run||result).kind='';
  else if(Object.hasOwn(resultFilters,v))resultFilters[v]='';
  break;
 case 'cancelLibrarySelection':selected.clear();results();return;
 case 'resetLibrary':
  if(v==='all')$('#filter').value=filter='';
  artistFilter=album=libraryGenre=mode='';resultFilters={source:'',quality:'',saved:''};break;
 default:return false;
 }
 selected.clear();limit=40;results();revealPanel($('#results .songs'))
});
