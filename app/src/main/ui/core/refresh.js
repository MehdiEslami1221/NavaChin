let nextPowerCheck=0;
function refresh(){
 if(document.hidden)return;
 if(performance.now()>=nextPowerCheck){refreshPower6();nextPowerCheck=performance.now()+12000}
 network();Themes.tick();
 if(tab!==3)refreshAvailability();
 if(tab===3&&!dialog.open&&!accessDialog.open)refreshDownloads();
 if(run){
  updateLive();
  if((run.tab===tab||tab===4)&&run.changed&&!dialog.open&&!['SELECT','INPUT'].includes(document.activeElement.tagName)){
   run.changed=false;results(true)
  }
  if(Date.now()-lastRefresh>12000){lastRefresh=Date.now();persist()}
 }
}
Object.assign(paths,{
 mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0ZM5 11v1a7 7 0 0 0 14 0v-1M12 19v3M9 22h6',
 car:'M3 11l2-6q.4-1 2-1h10q1.6 0 2 1l2 6M2 12q0-2 2-2h16q2 0 2 2v6H2ZM5 18v2M19 18v2M6 14h2M16 14h2',
 artist:'M8 6a4 4 0 1 0 8 0 4 4 0 0 0-8 0M4 21v-2a7 6 0 0 1 7-6h2a7 6 0 0 1 7 6v2',
 chevron:'M6 9l6 6 6-6',plus:'M4 12h16M12 4v16'
});
