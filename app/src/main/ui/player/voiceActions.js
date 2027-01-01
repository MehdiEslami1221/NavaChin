clickHandlers.push(function voiceActions({a,v,i,t,el,e,inSheet,sheetKey}){
 switch(a){
 case 'voiceCancel':cancelVoice();break;
 case 'voiceLocal':captureVoice(true);break;
 case 'voiceRetry':
  if(permission('mic')==='on')captureVoice(false);
  else if(permission('mic')==='settings'){Nava.managePermission('mic')}
  else if(voiceSession){voiceSession.waiting=true;speechState('permission');Nava.managePermission('mic')}
  break;
 case 'voicePhone':{const s=leaveVoice();if(s)phoneVoice(s.lang,s.search);break}
 case 'tryVoice':closeAccess();
 case 'voice':explainOnce('speech',()=>{searchVoice=false;beginVoice(voiceLang,false)});break;
 case 'timer':openTimer();break;
 case 'setTimer':{
  const minutes=Number(digits($('#sleepMinutes').value,true));
  if(!/^[0-9]+$/.test(digits($('#sleepMinutes').value,true))||!Number.isInteger(minutes)||minutes<1||minutes>720){$('#sleepError').hidden=false;$('#sleepMinutes').focus();break}
  Nava.music('sleep',String(minutes));showPlayer();break
 }
 case 'extras':playerExtras();break;
 case 'queueOptions':queueOptions(el);break;
 case 'putCue':case 'goCue':queueCue(v,a==='putCue');break;
 case 'jump':case 'single':case 'sleep':Nava.music(a,v);showPlayer();break;
 default:return false;
 }
});
