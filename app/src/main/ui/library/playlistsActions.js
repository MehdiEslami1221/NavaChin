clickHandlers.push(function playlistsActions({a,v,i,t,el,e,inSheet,sheetKey}){
 switch(a){
 case 'lists':listMenu();break;
 case 'externalList':
  listMenu();
  toast(L('برای ذخیرهٔ این فایل، ابتدا آن را از گوشی وارد کنید.','Import this file from your phone before saving it.'));
  break;
 case 'addSong':listMenu([v]);break;
 case 'addGroup':listMenu(selection());break;
 case 'newList':toggleListComposer(el);break;
 case 'playlistOptions':playlistOptions(el);break;
 case 'createList':chooseList(-1);break;
 case 'chooseList':chooseList(i);break;
 case 'askDelete':confirmDelete();break;
 case 'deleteList':removeEntry(-1);break;
 case 'dropSong':removeEntry(i);break;
 case 'playList':playKeys(lists[activeList].keys,i);break;
 case 'playGroup':playKeys(selection());break;
 case 'batch':review(visible().filter(t=>!selected.size||selected.has(t.key)));break;
 case 'pick':pop(L('چند آهنگ اول؟','How many from the top?'),'<input id="count" type="text" inputmode="numeric" min="1" value="100">'+btn('select',L('انتخاب','Select'),'wide primary')+btn('all',L('همه','All'),'wide')+btn('none',L('لغو انتخاب','Clear selection'),'wide'));break;
 case 'select':case 'all':case 'none':
  selected=new Set(visible().slice(0,a==='all'?Infinity:a==='none'?0:Math.max(0,Number(digits($('#count').value,true)))).map(t=>t.key));dialog.close();results();break;
 default:return false;
 }
});
