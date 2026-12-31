let playerOrigin=null,playerRoute=null;
function keepPlayerRoute(){
 if(playerRoute||playerOrigin||dialog.open&&dialog.classList.contains('screen'))return;
 const view=dialog.open?dialog.cloneNode(false):null;
 // Keep the already decoded list image available while Android reads the tags.
 const row=view&&now.key?dialog.querySelector('.localLine[data-song16="'+CSS.escape(now.key)+'"] .phoneSleeve img'):null;
 const thumb=row?.naturalWidth&&row.complete?{key:now.key,src:row.currentSrc}:null;
 const scroll=[];
 for(const node of (view?dialog:main).querySelectorAll('*')){
  if(node.scrollTop||node.scrollLeft)scroll.push([node,node.scrollTop,node.scrollLeft])
 }
 playerRoute={view,scroll,thumb,focus:document.activeElement,top:dialog.scrollTop,
  pageY:scrollY,bodyY:document.body.scrollTop,mainY:main.scrollTop,modal:dialog.matches(':modal')};
 if(!view)return;
 view.removeAttribute('id');view.inert=true;view.style.animation='none';
 while(dialog.firstChild)view.append(dialog.firstChild);
 if(!playerRoute.modal)dialog.close()
}
function revealRoute(){
 const route=playerRoute,view=route?.view;
 if(!view||view.isConnected)return;
 view.style.pointerEvents='none';view.style.zIndex='20';
 view.style.position='fixed';view.style.inset='0';view.style.margin='auto';
 dialog.after(view);
 view.scrollTop=route.top;
 for(const [el,y,x] of route.scroll){el.scrollTop=y;el.scrollLeft=x}
}
function forgetRoute(){
 playerRoute?.view?.remove();playerRoute=null
}
function restoreRoute(){
 const route=playerRoute;
 if(!route)return false;
 const {view,focus,modal}=route;
 forgetRoute();playerOrigin=null;
 if(!view){
  dialog.close()
 }else{
  if(dialog.open&&dialog.matches(':modal')!==modal)dialog.close();
  // This page was already visible behind the player. Don't fade it in twice.
  dialog.className=view.className;
  dialog.setAttribute('data-resumed','');
  for(const name of ['aria-label','data-key','data-cover']){
   if(view.hasAttribute(name))dialog.setAttribute(name,view.getAttribute(name));
   else dialog.removeAttribute(name)
  }
  dialog.style.removeProperty('--art');
  dialog.replaceChildren(...view.childNodes);
  if(!dialog.open){if(modal)dialog.showModal();else dialog.show()}
  if($('#phoneRows'))phoneCount();
  if(tab===3&&$('#qRows'))paintManager();
  refreshRows16(dialog);updateJump();dialog.scrollTop=route.top
 }
 lockPage();
 if(focus?.isConnected&&!focus.matches('input,textarea'))focus.focus({preventScroll:true});
 window.scrollTo(0,route.pageY);document.body.scrollTop=route.bodyY;main.scrollTop=route.mainY;
 for(const [el,y,x] of route.scroll){el.scrollTop=y;el.scrollLeft=x}
 applyArt();syncClocks();
 return true
}
function rememberPlayer(){
 if(dialog.open&&dialog.classList.contains('screen')){
  playerOrigin={car,action:document.activeElement?.dataset.a};
 }
}
function returnToPlayer(){
 const origin=playerOrigin;
 playerOrigin=null;
 if(!origin||!now.title||guardMode)return false;
 car=origin.car;showPlayer();
 if(origin.action)dialog.querySelector('[data-a="'+CSS.escape(origin.action)+'"]')?.focus({preventScroll:true});
 return true
}
// A non-modal phone page shares the actual navigation surface with main.
function syncPhoneNav(){
 const active=dialog.open&&dialog.classList.contains('fromBottomNav');
 const nav=$('body>nav');
 if(active===nav.classList.contains('phoneNav'))return;
 nav.classList.toggle('phoneNav',active);
 for(const node of document.querySelectorAll('body>header,body>main,#live,#dock'))node.inert=active;
 paintNav(active?2:tab===2?1:tab)
}
new MutationObserver(syncPhoneNav).observe(dialog,{attributes:true,attributeFilter:['open','class']});
function closeTool(){
 if(prefBack())return;
 // Keep the modal open while replacing player tools to avoid a flash of home.
 if(!playerOrigin||!dialog.matches(':modal')||!returnToPlayer())dialog.close()
}
// Full pages keep their own toolbar and scroll container. Ordinary tools use
// the same bottom panel, including pickers opened above the phone page.
function pop(t,body,symbol='info',actions=''){
 rememberPlayer();
 if(dialog.open&&!dialog.matches(':modal'))dialog.close();
 dialog.removeAttribute('data-resumed');
 dialog.dataset.cover='';dialog.style.removeProperty('--art');
 formSheet(dialog,t,body,symbol,actions)
}
function pagePop(t,body,inline=false){
 dialog.removeAttribute('data-resumed');
 rememberPlayer();
 dialog.removeAttribute("aria-label");
 dialog.dataset.cover='';dialog.style.removeProperty('--art');dialog.className=body.includes('id="shelfRows"')?'shelfDialog':'';
 dialog.innerHTML=`<div class="row"><h2>${t}</h2>${mini('close','close',L('بستن','Close'))}</div>${body}`;
 const page=inline||dialog.classList.contains('shelfDialog');
 if(dialog.open&&dialog.matches(':modal')===page)dialog.close();
 if(!dialog.open){if(page)dialog.show();else dialog.showModal()}
 dialog.scrollTop=0;lockPage()
}
function network(){
 const n=Nava.network();
 Themes.network(n);
 qText($('#net'),n==='VPN'?'● VPN':n==='offline'?L('آفلاین','Offline'):L('● آنلاین','● Online'))
}
function reset(){resultFilters={source:"",quality:"",saved:""};artistFilter='';libraryGenre='';mode='';filter='';album='';selected.clear();limit=40}
function go(i,offerLink=true){if(guardMode)return;
 forgetRoute();
 playerOrigin=null;
 if(run&&i!==1)run.autoSong=false;
 const prev=tab;
 if(i!==prev&&(i===3||prev===3))resetDownloads();
 recentExpanded=false;
 tab=i;reset();document.body.scrollTop=0;window.scrollTo(0,0);draw();
 clipRequest=null;
 if(offerLink&&i===2&&prev!==2)suggestSite();
 if((prev===1||prev===2)&&(i===1||i===2))return;
 if(nova.calm||prev===i||matchMedia('(prefers-reduced-motion: reduce)').matches)return;

 main.pageMotion?.cancel();
 main.pageMotion=main.animate([{opacity:.85},{opacity:1}],{duration:145,easing:'ease-out'});

}
function back(){
 if(liveRadar.sheet.open){liveRadar.dismiss();return true}
 if(pane.open&&!(accessDialog.open&&$('#syncCover'))){dismissPane();return true}
 if($('#results')&&selected.size&&!dialog.open&&!pane.open&&!accessDialog.open){selected.clear();results();return true}
 if(tab===3&&!dialog.open&&!pane.open&&!accessDialog.open){
  if(selectingDownloads){selectDownloads();return true}
  if(queueSearch){toggleSearch();return true}
 }
 if(dialog.open&&!accessDialog.open&&dialog.querySelector('#phoneRows')){if(selectPhone){exitSelect();return true}if(phoneFolder){phoneUp();return true}}if(guardMode){guardHint();return true}if($("#guardPick")){releaseGuard();return true}if(accessDialog.open)closeAccess();else if(dialog.open&&$('.homeGrip'))dismissPlayer();else if(dialog.open)closeTool();else if(tab)go(0);else exitPrompt();return true}
