let searchVoice=false;
let voiceSession=null;
function leaveVoice(){
 const session=voiceSession;voiceSession=null;
 if(accessDialog.hasAttribute('data-speaking')){
  accessDialog.removeAttribute('data-speaking');closeAccess()
 }
 return session
}
function cancelVoice(){
 Nava.stopSpeech?.();leaveVoice();
 webListening=widgetListening=searchVoice=false
}
function phoneVoice(lang,search){
 try{if(search)Nava.findSong(lang);else Nava.listen(lang)}catch{voiceResult('#missing')}
}
function beginVoice(lang,search){
 if(!Nava.recognize)return phoneVoice(lang,search);
 if(voiceSession||guardMode)return;
 voiceSession={lang,search,waiting:false};
 const mic=permission('mic');
 if(mic==='on')return captureVoice(false);
 if(mic==='settings')return speechState('9');
 voiceSession.waiting=true;speechState('permission');
 try{Nava.managePermission('mic')}catch{speechState('9')}
}
function captureVoice(local){
 if(!voiceSession||guardMode)return cancelVoice();
 if(permission('mic')!=='on')return speechState('9');
 voiceSession.waiting=false;
 speechState('starting');
 try{Nava.recognize(voiceSession.lang,local)}catch{speechState('missing')}
}
function speechState(code){
 if(!voiceSession)return;
 if(code==='cancel'||guardMode)return cancelVoice();
 const live={
  permission:L('برای تشخیص گفتار، اجازهٔ میکروفون رو بده.','Allow microphone access for speech recognition.'),
  starting:L('در حال آماده‌سازی میکروفون…','Starting microphone…'),
  ready:voiceSession.search?L('اسم آهنگ یا خواننده رو بگو','Say the song or artist name'):L('فرمان رو بگو، مثلاً «آهنگ بعدی»','Say a command, such as “next song”'),
  processing:L('در حال تشخیص صدا…','Recognizing speech…')
 };
 const message=live[code]||(
 code==='9'?L('اجازهٔ میکروفون فعال نیست. می‌تونی دسترسی رو فعال کنی یا از پنجرهٔ گفتار گوشی استفاده کنی.','Allow microphone access or use the system voice window.'):
 ['1','2','4','11'].includes(code)?L('ارتباط با سرویس گفتار برقرار نشد. اینترنت رو بررسی کن.','Could not reach the speech service. Check your connection.'):
 ['3','8'].includes(code)?L('میکروفون یا سرویس گفتار مشغوله. دوباره امتحان کن.','Microphone or speech service busy. Try again.'):
 ['6','7'].includes(code)?L('صدای واضحی تشخیص داده نشد. دوباره امتحان کن.','No clear speech detected. Please try again.'):
 ['12','13'].includes(code)?L('زبان انتخابی در این حالت در دسترس نیست. حالت دیگری رو امتحان کن.','Language unavailable in this mode. Try another option.'):
 L('تشخیص گفتار در دسترس نیست. می‌تونی از پنجرهٔ گفتار گوشی استفاده کنی.','Recognition unavailable. Try the system voice window.'));
 if(!accessDialog.hasAttribute('data-speaking')){
  if(accessDialog.open)closeAccess();
  accessDialog.dataset.speaking='1';
  accessDialog.innerHTML='<div class="explainIcon" data-symbol="mic">'+icon('mic')+'</div><h2 id="accessHeading">'+L('تشخیص گفتار','Speech recognition')+'</h2><p id="voiceNotice" role="status"></p><div id="voiceOptions"></div>'+btn('voiceCancel',L('انصراف','Cancel'),'text wide');
  accessDialog.showModal();lockPage()
 }
 $('#voiceNotice').textContent=message;
 $('#voiceOptions').innerHTML=live[code]?'':btn('voiceRetry',code==='9'?L('دسترسی میکروفون','Microphone access'):L('تلاش مجدد','Try again'),'primary wide')+
 (code!=='9'&&code!=='13'&&code!=='12'&&Nava.offlineVoice?.()?btn('voiceLocal',L('امتحان روی گوشی','Try on device'),'wide'):'')+
 btn('voicePhone',L('پنجرهٔ گفتار گوشی','System voice window'),'wide')
}
function voiceResult(raw){
 if(voiceSession)leaveVoice();
 if(guardMode){webListening=widgetListening=searchVoice=false;return}
 if(!raw){webListening=widgetListening=searchVoice=false;return}
 if(webListening){heardMusic(raw);return}
 if(widgetListening){widgetVoiceResult(raw);return}
 const search=searchVoice;
 searchVoice=false;
 if(search){
  if(!raw||raw==='#missing'){
   const input=$('#shelfSearch');
   if(input)input.placeholder=raw==='#missing'?L('تشخیص گفتار در دسترس نیست','Speech unavailable'):L('دوباره امتحان کن','Try again');
   return
  }
  if(!dialog.open||!$('#shelfSearch'))return;
  $('#shelfSearch').value=digits(raw.trim());
  showShelf();$('#shelfRows').scrollTop=0;return
 }
 const query=raw.replace(/^(?:search for |search |find |جستجو کن |جستجو |بگرد دنبال )/i,'').replace(/ (?:رو |را )?جست[‌ ]?جو کن$/,'').trim();
 if(query!==raw&&query){shelfMode='all';musicShelf();$('#shelfSearch').value=digits(query);showShelf();return}


 const cmd=commandFor(raw);
 if(cmd){if($('.speak small'))$('.speak small').textContent=raw;Nava.music(cmd,'');return}
 const msg=raw==='#missing'?L('سرویس تشخیص گفتار روی این گوشی در دسترس نیست.','Speech recognition is unavailable.'):L('دستور رو متوجه نشدم.','Command not recognized.');
 if($('.speak small'))$('.speak small').textContent=msg;else if($('.voiceHint'))$('.voiceHint').textContent=msg;else toast(msg)
}
function queueOptions(owner){
 const cue=readNova('cues',{})[now.key];
 const actions=(now.key?collectionOption('putCue','bookmark',L('نشان‌گذاری این لحظه','Mark position'),now.key):'')+
  (Number.isFinite(cue)?collectionOption('goCue','play',L('پخش از نشان','Play from bookmark')+' · '+digits(clock(cue)),now.key):'')+
  (JSON.parse(Nava.queueView?.()||'[]').length>1?collectionOption('multi','selectTracks',L('انتخاب و حذف از صف','Select and remove from queue'),'queue'):'');
 if(actions)collectionSheet(owner,L('گزینه‌های صف پخش','Queue options'),'list',actions)
}
function queueCue(key,create){
 if(!key||key!==now.key)return toast(L('آهنگ تغییر کرد','Track changed'));
 const marks=readNova('cues',{});
 if(create){
  marks[key]=playerPosition();
  if(save('nova6.cues',Object.fromEntries(Object.entries(marks).slice(-300))))
   toast(L('نشان ذخیره شد','Bookmark saved')+' · '+digits(clock(marks[key])))
 }else if(Number.isFinite(marks[key])){
  seekTo(marks[key]);showPlayer()
 }
}
function playerExtras(){
 const rawInfo=Nava.queueInfo?.()||'[]',rawList=Nava.queueView?.()||'[]';
 const info9=JSON.parse(rawInfo),list=JSON.parse(rawList);
 const count=num(list.length)+L(' آهنگ',list.length===1?' track':' tracks');
 pagePop(L('صف پخش','Up next')+'<small>'+count+'</small>',
  '<section class="queuePanel"><div class="shelfList"></div></section>');
 dialog.classList.add('full15','queuePage');
 const head=dialog.firstElementChild;
 head.classList.add('collectionTitle');
 head.lastElementChild.setAttribute('aria-label',L('بازگشت به پخش‌کننده','Back to player'));
 head.lastElementChild.insertAdjacentHTML('beforebegin',
  mini('currentJump','wave',L('آهنگ در حال پخش','Now playing'))+
  (now.key||list.length>1?mini('queueOptions','collectionMore',L('گزینه‌های صف پخش','Queue options')):''));
 const queue=dialog.querySelector('.shelfList');
 queue.refreshQueue=()=>{
  if(rawInfo!==(Nava.queueInfo?.()||'[]')||rawList!==(Nava.queueView?.()||'[]'))return playerExtras();
  for(const row of queue.querySelectorAll('.playEntry')){
   const current=+row.dataset.index16===now.index;
   row.classList.toggle('isNow',current);row.querySelector('.nowMark').hidden=!current
  }
 };
 windowRows(queue,list,62,(t,i)=>{
  const current=i===now.index;
  const label='<span class="rank">'+num(i+1)+'</span>'+recordCover(info9[i])+'<span class="qTitle"><bdi>'+badge9(info9[i])+esc(clean15(t))+'</bdi>'+searchSite(info9[i])+'</span>';
  return '<div data-song16="'+esc(info9[i]?.key||'')+'" data-index16="'+i+'" class="playEntry '+(current?'isNow':'')+'">'+btn('jump',label,'jumpKey',i)+'<span class="nowMark" role="img" '+(current?'':'hidden')+' aria-label="'+L('آهنگ فعلی','Current track')+'"></span>'+rowArrow(t,i,'rowMenu',true)+'</div>'
 },now.index);
 if(!list.length)queue.innerHTML=empty('list',L('صف پخش خالی است','The queue is empty'))
}

const support='https://t.me/Mr_MehdiEslami';
Object.assign(paths,{
 prev:'M5 5v14M19 5 8 12l11 7z',next:'M19 5v14M5 5l11 7-11 7z',
 repeat:'M3 11V8a3 3 0 0 1 3-3h14m-3-3 3 3-3 3m4 5v3a3 3 0 0 1-3 3H4m3-3-3 3 3 3',
 shuffle:'M3 5h3c6 0 6 14 12 14h3m-3-3 3 3-3 3M3 19h3q2 0 4-4M14 9q2-4 4-4h3m-3-3 3 3-3 3'
});
