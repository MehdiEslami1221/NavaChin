clickHandlers.push(function queueActions({a,v,i,t,el,e,inSheet,sheetKey}){
 switch(a){
 case 'pauseAll':case 'resumeAll':
  Nava.action(a==='pauseAll'?'pause':'resume','');
  toast(a==='pauseAll'?L('در حال توقف دانلودها…','Pausing downloads…'):L('در حال ادامه دانلودها…','Resuming downloads…'));
  setTimeout(refresh,240);break;
 case 'qFind':toggleSearch();break;
 case 'qStats':downloadStats(el);break;
 case 'qSelect':case 'qNone':selectDownloads();break;
 case 'qMore':downloadMenu(el);break;
 case 'qStatus':queueStatusSheet(el);break;
 case 'qFilter':switchDownloadFilter(v);break;
 case 'qParallel':parallelSheet();break;
 case 'qSetMode':setParallel(i);break;
 case 'qSettings':settings('downloads');break;
 case 'qAll':
  managerPicked=managerPicked.size===managerRows.length?new Set():new Set(managerRows.map(j=>j.id));
  paintManager();break;
 case 'qItem':{
  if(selectingDownloads)selectDownloads(v);
  else if(el.closest('.qItem.done'))startMusic(v,true);
  else itemDetails(v,el);
  break
 }
 case 'qBatch':{
  if(!selectingDownloads||!managerPicked.size)break;
  const valid={pause:['waiting','running'],resume:['paused'],retry:['failed'],front:['waiting']}[v];
  batchQueue(v,managerRows.filter(j=>managerPicked.has(j.id)&&(!valid||valid.includes(j.state))));break
 }
 case 'wipe':batchQueue('remove',currentJobs().slice());break;
 case 'clear':batchQueue('remove',currentJobs().filter(j=>j.state==='done'));break;
 case 'cancel':batchQueue('remove',currentJobs().filter(j=>j.id===v));break;
 case 'pause':case 'resume':case 'retry':case 'first':Nava.action(a,v);setTimeout(refresh,240);break
 default:return false;
 }
});
