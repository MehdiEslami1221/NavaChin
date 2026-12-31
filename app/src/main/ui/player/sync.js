let screenState;
function syncScreen(){
 const enabled=!!((opt.keepScreen&&now.playing)||(guardMode&&nova.keep));
 if(enabled!==screenState){
  screenState=enabled;
  Nava.screenDuringPlayback?.(enabled)
 }
}
function pollPlayer(){
 if(document.hidden||opening||!Nava.now)return;
 const json=Nava.now();
 if(json===lastPlayer){
  if(seekPending)syncClocks();
  return
 }
 lastPlayer=json;
 const s=JSON.parse(json);
 if(s.building)return;
 Knowledge5.played(s);
 if($('#mixNote'))$('#mixNote').textContent=s.speedOk===false?L('این سرعت یا زیر و بمی پشتیبانی نمی‌شه.','Speed or pitch unsupported.'):s.sound?.on&&!s.eqOk?L('اکولایزر در دسترس نیست.','Equalizer unavailable.'):'';
 if($('#studio')&&!s.title)dialog.close();
 if(($('#repeat15')||$('#playerList16'))&&(!s.title||s.error||now.key!==s.key))closeAccess();
 if((activeDetail?.playing||replayTarget)&&(!s.title||s.error||now.key!==s.key||replayTarget&&s.index!==replayTarget.index))hidePane();
 const refreshInfo=activeDetail?.followPlayback&&activeDetail.key===s.key&&
   (now.cover!==s.cover||now.duration!==s.duration||JSON.stringify(now.tags)!==JSON.stringify(s.tags));
 if(s.error||!s.title){
  if($('#lyLines'))closeAccess();
  if(guardMode){
   now={};cancelLyricJob();resetLyricNotice();syncScreen();syncClocks();
   const source=$('#source');
   source.removeAttribute('aria-label');source.removeAttribute('role');source.removeAttribute('title');
   source.textContent=L('پخش متوقف شد','Playback stopped');
   $('.playOrder').textContent='';guardHint();return
  }
  if($('#player')||$('#carPlayer'))dialog.close();
  if(s.error&&now.title)toast(L('پخش نشد. لینک یا فایل رو بررسی کن.','Could not play this track. Check the file or link.'));
  mount({});return
 }
 if(JSON.stringify(now.tags)!==JSON.stringify(s.tags)||['index','count','artist','album','route','device','cover','key','title','playing','ready','repeatMode','repeat','shuffle','local','single'].some(k=>now[k]!==s[k])||Math.ceil((now.sleep||0)/60000)!==Math.ceil((s.sleep||0)/60000))mount(s);
 else {const changed=now.duration!==s.duration;now=s;if(changed)queueLyricLookup();paint(false)}
 if($('#loopReadout'))loopReadout();
 if(refreshInfo)updateTrackFacts()
}


// Keep machine values, links and file paths intact. Localize the displayed text only.
function digits(text,english=en){
 return text.replace(/[0-9۰-۹٠-٩]/g,d=>String.fromCharCode((english?48:1776)+(d.charCodeAt(0)&15)))
}
function translateNumbers(root){
 if(root.nodeType===3){
  if(root.parentElement?.closest('[data-url]'))return;
  const value=digits(root.data);
  if(value!==root.data)root.data=value;
  return
 }
 if(root.nodeType!==1||root.matches('script,style,textarea,[data-url]'))return;
 for(const attr of ['aria-label','placeholder','title']){
  if(root.hasAttribute(attr))root.setAttribute(attr,digits(root.getAttribute(attr)))
 }
 if(root.matches('#count,#sleepMinutes'))root.value=digits(root.value);
 for(const child of root.childNodes)translateNumbers(child)
}
new MutationObserver(records=>{
 for(const change of records){
  if(change.type==='characterData')translateNumbers(change.target);
  else for(const node of change.addedNodes)if(node.isConnected)translateNumbers(node)
 }
}).observe(document.body,{subtree:true,childList:true,characterData:true});
document.addEventListener('input',e=>{
 const field=e.target;
 if(!field.matches('#count,#sleepMinutes')||e.isComposing)return;
 const pos=field.selectionStart;
 field.value=digits(field.value);
 field.setSelectionRange(pos,pos)
});
function openedAudio(json){if(guardMode)return;
 if(!json){toast(L('این فایل صوتی قابل باز کردن نیست.','Cannot open this audio file.'));return}
 launchList([JSON.parse(json)],0,true)
}
