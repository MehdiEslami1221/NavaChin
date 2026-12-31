$('#info').onclick=()=>settings();
document.addEventListener('input',e=>{
 const x=e.target;
 if(x.id==='filter'){filter=x.value;limit=40;selected.clear();delayed(x,results)}
 if(x.id==='q'){query=x.value;$('.heard')?.remove()}
 if(x.id==='site'){
  clipRequest=null;site=x.value.trim();x.removeAttribute('aria-invalid');$('#siteWarning').hidden=true
 }
 if(x.id==='sourceFilter'){
  const key=norm(x.value);
  let count=0;
  for(const row of document.querySelectorAll('#savedRows .savedSource')){
   row.hidden=!row.dataset.match.includes(key);
   if(!row.hidden)count++
  }
  $('#noSources').hidden=count>0;
  $('.sourceCount').textContent=num(count);
  $('.selectSources').disabled=!count;
  recentExpanded=false;syncRecentRows()
 }
 if(x.id==='findArtist')delayed(x,()=>paintArtists(x.value));
 if(x.id==='findAlbum')delayed(x,()=>paintAlbums(x.value));
 if(x.id==='shelfSearch')delayed(x,showShelf)
 if(x.id==='album'){limit=40;album=x.value;selected.clear();results()}
});
document.addEventListener('keydown',e=>{if(!e.isComposing&&e.key==='Enter'&&['q','site'].includes(e.target.id)){e.target.blur();begin(e.target.id==='q')}});
