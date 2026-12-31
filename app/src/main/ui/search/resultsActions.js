clickHandlers.push(function resultsActions({a,v,i,t,el,e,inSheet,sheetKey}){
 switch(a){
 case 'switchSearch':if(i!==tab)go(i);break;
 case 'history':if(!accessDialog.open&&historyList[i]){query=historyList[i];begin(true)}break;
 case 'pasteLink':requestSiteClip(true);break;
 case 'clearLink':clipRequest=null;site='';$('#site').value='';$('#site').removeAttribute('aria-invalid');$('#siteWarning').hidden=true;$('#site').focus();break;
 case 'scan':$('#site').blur();begin(false);break;
 case 'search':begin(true);break;
 case 'source':site=sources[i];begin(false);break;
 case 'forget':forgetSavedLink(i);break;
 case 'clearSourceFilter':{
  const input=$('#sourceFilter');
  input.value='';input.dispatchEvent(new Event('input',{bubbles:true}));input.focus();break
 }
 case 'radarStop':case 'stop':if(run){const old=run;stopSearch();finish(old,true)}break;
 case 'continue':if(!run&&result&&(result.todo.length||result.probes.length))begin(result.tab===1,true);break;
 case 'favorites':go(4);mode='★';results();break;
 case 'fav':fav.has(v)?fav.delete(v):fav.add(v);save('fav',[...fav]);results();break;
 case 'mode':switchFilter(el,()=>{mode=v;selected.clear();limit=40;results()},'#results .songs');break;
 case 'related':{const r=run||result;r.showRelated=!r.showRelated;reset();results();break}
 case 'syncKnowledge':Knowledge5.sync();break;
 case 'sort':limit=40;sort=sort==='new'?'name':sort==='name'?'size':'new';results();break;
 case 'page':limit=Math.max(40,limit+40*i);results();
  $('.songs')?.scrollIntoView({block:'start'});break;
 case 'albums':albumPicker();break;
 case 'chooseAlbum':album=v;limit=40;selected.clear();dialog.close();results();break;
 case 'toggle':toggleResult(v);break;
 case 'removeHits':removeFromResults(v);break;
 case 'kind6':{const r=run||result;if(r)switchFilter(el,()=>{r.kind=v;limit=40;selected.clear();results()},'#results .songs');break}
 case 'appendLocal16':{
  const local=resolveKeys([v])[0];if(local&&now.title){Nava.music('append',JSON.stringify(local));dialog.close()}break
 }
 case 'append6':{
  if(!t||!now.title)break;
  const j=currentJobs().find(x=>x.key===v&&x.state==='done');
  Nava.music('append',JSON.stringify({key:t.key,title:[t.artist,t.title].filter(Boolean).join(' – '),artist:t.artist,album:t.album,...(j?{id:j.id}:{url:t.links[best(t)],...Knowledge5.playbackSource(t,{url:t.links[best(t)]})})}));
  dialog.close();toast(L('به انتهای صف اضافه شد','Added to queue'));break
 }
 case 'artist6':case 'album6':case 'versions6':case 'retry6':{
  if(!t)break;
  dialog.close();query=a==='artist6'?t.artist:a==='album6'?[t.artist,t.album].join(' '):[t.artist,t.title].filter(Boolean).join(' ');
  begin(true,false,{kind:a==='album6'?'album':a==='artist6'?'artist':'song',artist:t.artist,title:a==='artist6'?'':a==='album6'?t.album:t.title,text:query},a==='retry6');
  if(run&&a==='versions6')for(const v of ['ریمیکس','live','instrumental'])addHint(run,query+' '+v);
  if(run&&a==='retry6'){cache6.clear();run.exclude=new Set(Object.values(t.links));run.probes=run.probes.filter(x=>!run.exclude.has(x.url))}
  break
 }
 default:return false;
 }
});
