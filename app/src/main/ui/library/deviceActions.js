clickHandlers.push(function deviceActions({a,v,i,t,el,e,inSheet,sheetKey}){
 switch(a){
 case 'discover11':query=v;begin(true);break;
 case 'multi':bulkEdit(v);break;
 case 'infoTrack':trackDetails(el);break;
 // Home and the centre destination share a page. A playlist still owns its picker.
 case 'openDeviceTab':case 'phoneMusic':
  if(guardMode||el.closest('.phoneNav'))break;
  phoneIntent='';phoneTarget=a==='phoneMusic'&&v!==''?i:-1;
  phoneAccess(false,phoneTarget<0&&!dialog.open);break;
 case 'phoneRefresh':startPhone(true);break;
 case 'jumpResult':{
  const idx=visible().findIndex(s=>s.key===now.key);if(idx>=0){limit=Math.max(limit,idx+1);results();[...document.querySelectorAll('#results [data-song16]')].find(x=>x.dataset.song16===now.key)?.scrollIntoView({block:'center'})}break}
 case 'deviceView':if(v!==phoneCfg.view||phoneFolder||phoneMode!=='all'||$('#phoneSearch').value)phoneNavigate(v);break;
 case 'deviceBack':phoneUp();break;
 case 'deviceOpen':phoneNavigate('folders',phoneGroups[i].path);break;
 case 'deviceFolderMenu':folderMenu(i);break;
 case 'deviceSort':phoneSettings(true);break;
 case 'folderColumns':setFolderColumns(i);break;
 case 'phoneLayout':setPhoneLayout(v);break;
 case 'devicePrefs':phoneSettings();break;
 case 'unhideLocal':phoneCfg.hidden.splice(i,1);phoneCommit();phoneSettings();if($('#phoneRows')){phoneTools();filterPhone()}break;
 case 'localApply':{
  if(v==='sort'){
   const group=$('#groupLocal').value;
   if(group!==phoneCfg.group){phoneFolder='';phoneCfg.view='folders';phoneMode='all'}
   Object.assign(phoneCfg,{group,sort:$('#orderLocal').value,reverse:$('#reverseLocal').checked,
    folderSort:$('#orderFolders').value,folderReverse:$('#reverseFolders').checked})
  }else {if(phoneCfg.tree!==$('#treeLocal').checked)phoneFolder='';Object.assign(phoneCfg,{tree:$('#treeLocal').checked,columns:+$('#colLocal').value,seconds:+$('#minLocal').value,kb:+$('#sizeLocal').value,sub:$('#subLocal').checked,voice:$('#voiceLocal').checked,records:$('#recLocal').checked})}
  phoneCommit();closeAccess();
  if($('#phoneRows')){if(phoneMode==='chosen')phoneMode='all';selectPhone=false;chosenPhone.clear();phoneTools();filterPhone()}
  break
 }
 case 'folderOp':{
  const [op,n]=v.split(':'),g=phoneGroups[n];closeAccess();
  if(op==='pin'||op==='hide'){
   if(op==='pin')phoneCfg.pinned=g.pin?phoneCfg.pinned.filter(p=>p!==g.path):[...phoneCfg.pinned,g.path];
   else{phoneCfg.hidden.push(g.path);chosenPhone.clear()}
   phoneCommit();phoneTools();filterPhone()
  }else phoneBatch(phoneCfg.group==='folder'&&phoneCfg.sub&&!inTree()?deviceFiltered.filter(s=>s.path.startsWith(g.path)):g.rows.slice(),op);
  break
 }
 case 'fileOp':{
  const [op]=v.split(':'),n=deviceFiltered.findIndex(item=>item.key===sheetKey),s=deviceFiltered[n];if(!s)break;
  if(op==='play')phonePlay(+n,false);
  else if(['list','queue','next'].includes(op))phoneBatch([s],op);
  else if(['ring','delete','rename'].includes(op))filePrompt(s,op);else Nava.deviceFile?.(s.key,op,en);
  break
 }

 case 'phoneMode':
  phoneMode=v;phoneTools();filterPhone();revealPanel($('#phoneRows'));break;
 case 'phonePlay':phonePlay(null,false);break;
 case 'phoneNow':if(selectPhone)changeSelection(i);else phonePlay(i,false);break;
 case 'phoneMix':phonePlay(null,true);break;
 case 'phoneInfo':phoneDetails(i,el);break;
 case 'phoneLike':{
  const k=deviceFiltered[i].key;fav.has(k)?fav.delete(k):fav.add(k);save('fav',[...fav]);closeAccess();filterPhone();break
 }
  case 'clearLong2':explain('bins',L('پاک‌کردن موقعیت‌ها؟','Clear positions?'),L('فایل‌ها و پلی‌لیست‌ها حفظ می‌شوند.','Files and playlists stay intact.'),L('پاک‌کردن','Clear'),()=>{Nava.clearLong?.('');resumePoint=null;toast(L('پاک شد','Cleared'))});break;
 case 'phoneOne':changeSelection(i);break;
 case 'startSelect':changeSelection();break;
 case 'exitSelect':exitSelect();break;
 case 'currentJump':currentJump();break;
 case 'similarFiles':phoneIntent='similar';phoneTarget=-1;phoneAccess();break;
 case 'phoneAll':{
  const uncheck=deviceFiltered.every(t=>chosenPhone.has(t.key));
  for(const t of deviceFiltered)if(uncheck)chosenPhone.delete(t.key);else chosenPhone.add(t.key);
  changeSelection();break
 }
 case 'phoneSave':
  if(chosenPhone.size){
   saveDevice([...chosenPhone])
  }break;
 default:return false;
 }
});
