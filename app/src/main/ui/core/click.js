const clickHandlers=[];
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-a]');if(!el)return;
 const {a,v}=el.dataset,i=+v,t=tracks.get(v);
 const inSheet=el.closest('#choicePane');
 if(a==='replayChoice'){playCurrent(v==='restart');return}
 if(tappedCurrent(a,v,el)){offerReplay(inSheet?paneOwner:el);return}
 if(inSheet&&a==='rowDetails'){details(pane.menuTrack||t,paneOwner);return}
 const sheetKey=activeDetail?.key;
 if(inSheet&&(pane.classList.contains('qOptions')||activeDetail&&a!=='like')){
  if(a==='category'&&sheetKey){
   const record=tracks.get(sheetKey);if(!record)return;
   libraryDirty=true;changedSongs5.add(sheetKey);record.custom=$('#category').value.trim();persist();mode='';
   hidePane();results();return
  }
  hidePane()
 }
 const action={a,v,i,t,el,e,inSheet,sheetKey};
 for(const handle of clickHandlers)if(handle(action)!==false)return;
});
