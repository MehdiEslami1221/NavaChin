const accessDialog=document.createElement('dialog');
accessDialog.id='accessDialog';accessDialog.setAttribute('aria-labelledby','accessHeading');
document.body.append(accessDialog);
let acceptAction=null,pendingWave=false;
function closeAccess(){
 if($('#playerList16')){accessDialog.classList.remove('full15');pendingKeys=[]}
 if($('#lyLines')){stopWords9();if(!lyricJob?.automatic)cancelLyricJob();lyricState=null;syncRows=[];syncToken='';syncIndex=-2}
 if(accessDialog.hasAttribute('data-speaking'))return cancelVoice();
 acceptAction=null;accessDialog.close();accessDialog.replaceChildren();
 accessDialog.classList.remove('bottomSheet','formSheet','pulling','leaving');lockPage()
}
accessDialog.addEventListener('cancel',e=>{e.preventDefault();closeAccess()});
function explain(symbol,heading,text,label,action){
 if(accessDialog.open)return;
 acceptAction=action;
 accessDialog.innerHTML=`${symbol?'<div data-symbol="'+symbol+'" class="explainIcon">'+icon(symbol)+'</div>':''}
 <h2 id="accessHeading">${heading}</h2><p>${text}</p>
 ${btn('allowAccess',(symbol==='bins'?icon('bins'):'')+label,symbol==='bins'?'removeNow wide':'primary wide')}
 ${btn('later',L('فعلاً نه','Not now'),'text wide')}`;
 accessDialog.showModal();lockPage()
}
const permission=key=>Nava.permissionState?.(key)||'ask';
function refreshAccess(){
 if(awaitAudio&&permission('audio')==='on')startPhone(false,awaitDeviceTab);
 const oldNotice=$('#prefsNotice');if(oldNotice)oldNotice.textContent='';
 const mic=permission('mic');
 if(coverRequest&&mic==='on'){
  coverRequest=false;reactAudio=true;save('reactAudio',true);
  if($('#reactAudio'))$('#reactAudio').checked=true;
  syncState();coverMenu()
 }
 if(mic!=='on'&&reactAudio&&Nava.permissionState){
  reactAudio=false;save('reactAudio',false);Nava.stopMeter?.()
 }
 const toggle=$('#reactAudio');
 if(toggle&&mic!=='on')toggle.checked=false;
 if(pendingWave&&mic==='on'){
  if(toggle&&dialog.open&&dialog.classList.contains('preferences')){
   toggle.checked=true;savePreference(toggle)
  }
  pendingWave=false
 }
 for(const key of ['mic','alerts','audio']){
  const status=$('#state-'+key);
  if(!status)continue;
  const enabled=permission(key)==='on';
  status.classList.toggle('enabled',enabled);
  status.textContent=enabled?L('مجاز','Allowed'):L('غیرفعال','Off')
 }
}
function accessResult(key){
 if(key==='mic'&&voiceSession?.waiting){
  const session=voiceSession;session.waiting=false;
  if(permission('mic')==='on')setTimeout(()=>{if(voiceSession===session)captureVoice(false)},220);
  else speechState('9')
 }
 if(key==='mic'&&coverRequest&&permission(key)!=='on'){coverRequest=false;coverMenu()}
 if(key==='audio'&&permission(key)!=='on')awaitAudio=false;
 refreshAccess();
 const note=$('#prefsNotice');
 if(note)note.textContent=permission(key)==='on'?L('دسترسی فعال شد.','Permission granted.'):
  L('مجوز داده نشد. از بخش دسترسی‌ها می‌تونی دوباره اقدام کنی.','Permission declined. Try again under Permissions.');
 pendingWave=false
}
function askAccess(key,wave=false){
 const mic=key==='mic',state=permission(key);
 const text=mic?L('میکروفون برای جست‌وجو و فرمان صوتی با درخواست تو و هماهنگی موج با صدای پلیر استفاده می‌شه. سرویس گفتار گوشی ممکنه صدا رو آنلاین پردازش کنه.','Microphone access enables speech on request and waveform sync. Your speech service may process voice online.'):
 L('با اعلان‌ها می‌تونی پیشرفت دانلود رو ببینی و صف رو کنترل کنی. اگه اجازه ندی، پخش و دانلود داخل برنامه همچنان کار می‌کنن.','See download progress and control the queue in notifications. Playback and downloads still work inside the app if you decline.');
 const hint=state==='settings'?L(' برای فعال‌سازی، دسترسی رو در تنظیمات اندروید روشن کن.',' Enable access in Android settings.'):state==='on'?L(' این مجوز فعاله. برای تغییرش تنظیمات اندروید رو باز کن.',' Access is allowed. Manage it in Android settings.'):'';
 explain(mic?'mic':'bell',mic?L('دسترسی میکروفون','Microphone access'):L('اعلان‌های نواچین','NavaChin notifications'),text+hint,
  state==='ask'?L('ادامه و درخواست مجوز','Continue to permission'):L('تنظیمات اندروید','Android settings'),()=>{
   pendingWave=wave;Nava.managePermission?.(key)
  })
}
function offerAlerts(){
 if(!Nava.permissionState||get('alertsOffered',false)||permission('alerts')==='on'||accessDialog.open||document.hidden)return;
 save('alertsOffered',true);askAccess('alerts')
}
function explainOnce(key,action){
 if(get('intro-'+key,false)){action();return}
 const file=key==='files';
 explain(file?'folder':'mic',file?L('انتخاب از گوشی','Select music'):L('تشخیص گفتار','Speech recognition'),
 file?L('در پنجره اندروید، آهنگ‌های دلخواهت رو انتخاب کن. نواچین فقط دسترسی به همون فایل‌ها رو برای پخش‌های بعدی نگه می‌داره. حذف از فهرست، فایل اصلی رو پاک نمی‌کنه.','Select tracks in Android’s picker. Only selected files stay accessible for playback. Removing them from the list leaves your originals intact.'):
 key==='musicSpeech'?L('مثلاً بگو «آهنگ نقاب از سیاوش قمیشی». سرویس گفتار گوشی ممکنه صدا رو برای تشخیص به سرور خودش بفرسته. عبارت تشخیص‌داده‌شده به‌صورت خودکار در منابع آنلاین جست‌وجو و در جست‌وجوهای اخیر ذخیره می‌شه.','Try “Neghab by Siavash Ghomayshi”. Your speech service may send audio to its provider. Music terms are searched online automatically and saved in recent searches.'):
 L('برای هر جست‌وجو یا فرمان، سرویس گفتار گوشی باز می‌شه. ممکنه برای تشخیص، صدا رو به سرور خودش بفرسته. اگه نخواستی، از تایپ یا دکمه‌های پخش استفاده کن.','Your phone’s speech service handles one search or command at a time and may send audio to its provider. You can type or use playback buttons instead.'),
 file?L('انتخاب آهنگ','Choose tracks'):L('شروع صحبت','Start speaking'),()=>{save('intro-'+key,true);action()})
}
function pref(iconName,label,control,hint=''){
 return `<label class="pref"><span class="prefIcon">${icon(iconName)}</span><span class="prefName">${label}${hint?'<small>'+hint+'</small>':''}</span>${control}</label>`
}
const setting=(id,i,label,options,value)=>pref(i,label,select(id,options,value));
const check=(id,i,label,value,hint='')=>pref(i,label,`<input type="checkbox" id="${id}" role="switch" aria-label="${esc(label)}" ${value?'checked':''}>`,hint);
const section=(label,content,tone='')=>`<section class="prefGroup ${tone}"><h3>${label}</h3><div class="prefBox">${content}</div></section>`;
function prefLink(action,i,label,key='',sub=''){
 const status=action==='permission'?'<span class="accessState" id="state-'+key+'"></span>':'';
 return btn(action,`<span class="prefIcon">${icon(i)}</span><span class="prefName">${label}${sub?'<small dir="auto">'+sub+'</small>':''}</span>${status}${icon('arrow')}`,'pref',key)
}
function previewWidget(button){
 const key=button.dataset.v;
 if(accessDialog.open||!['voice','deck','lists'].includes(key))return;
 const name=button.querySelector('.prefName').firstChild.textContent;
 const hint=button.querySelector('small').textContent;
 explain('',esc(name),'<img class="widgetSample" alt="'+esc(L('پیش‌نمایش ','Preview of ')+name)+'">'+esc(hint),
  L('افزودن به صفحهٔ اصلی','Add to home screen'),()=>Nava.pin(key));
 const image=accessDialog.querySelector('.widgetSample');
 image.onerror=()=>{image.replaceWith(L('پیش‌نمایش در دسترس نیست. ','Preview unavailable. '))};
 image.src='widget-preview/'+key+'.png';
 accessDialog.scrollTop=0
}
function updateHeatNotice(){
 const panel=$('#heatNotice');
 if(!panel)return;
 if(!heatActive&&heatLimitEnabled){
  if(!panel.hidden){panel.hidden=true;panel.replaceChildren()}
  return
 }
 if(panel.hidden){
  panel.innerHTML=section(L('مدیریت گرما','Heat management'),
   check('heatLimit','heat',L('کاهش مصرف هنگام گرما','Reduce activity when warm'),heatLimitEnabled)+
   '<p id="heatHint"></p>','gold');
  const toggle=$('#heatLimit');
  toggle.setAttribute('aria-describedby','heatHint');
  toggle.onchange=()=>{
   heatLimitEnabled=toggle.checked;
   if(window.Nava?.setHeatLimitEnabled)Nava.setHeatLimitEnabled(heatLimitEnabled);
   else save('nova6.heatLimit',heatLimitEnabled);
   refreshPower6()
  };
  panel.hidden=false
 }
 $('#heatLimit').checked=heatLimitEnabled;
 const hint=heatLimitEnabled?
  L('دمای گوشی بالا رفته. نواچین موقتاً جلوه‌ها و تعداد درخواست‌های جست‌وجو رو کم می‌کنه.',
    'Your phone is warm. NavaChin temporarily reduces effects and search requests.'):
  L('محدودیت گرمای نواچین خاموشه و تا وقتی دوباره روشنش نکنی، خاموش می‌مونه.',
    'NavaChin’s heat limits stay off until you turn them on.');
 const extra=otherLimits&2?L('حالت ذخیرهٔ باتری گوشی همچنان فعاله.','Battery saver is still on.'):
  otherLimits&4?L('محدودیت دستگاه‌های کم‌حافظه همچنان فعاله.','Low-memory limits still apply.'):
  nova.calm||reduced.matches?L('تنظیم کاهش حرکت همچنان فعاله.','Reduced motion is still on.'):'';
 const note=$('#heatHint'),text=extra?hint+' '+extra:hint;
 if(note.textContent!==text)note.textContent=text
}
function downloadSummary680(){
 const network=opt.wifi?L('فقط وای‌فای','Wi-Fi only'):L('همه شبکه‌ها','All networks');
 return en?opt.quality+' kbps · '+network:network+' · '+num(opt.quality)+' کیلوبیت‌برثانیه'
}
