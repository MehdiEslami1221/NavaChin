function outputName(){
 return ({bt:L('بلوتوث','Bluetooth'),phone:L('گوشی','Phone'),wire:L('کابل صدا','Wired'),usb:'USB',other:L('خروجی دیگر','Other output')})[now.route]||''
}
function outputPanel(){
 pop(L('صدای ماشین','Car audio'),`<p id="routeState"></p>
 ${btn('pair',icon('bluetooth')+L('تنظیمات بلوتوث','Bluetooth settings'),'wide primary')}
 <p>${L('قبل از حرکت، گوشی رو با ضبط جفت کن. صدای رسانه رو در تنظیمات دستگاه روشن کن و روی ضبط، ورودی بلوتوث رو انتخاب کن.','While parked, pair your stereo, enable Media audio for that device and select Bluetooth audio on the stereo.')}</p>
 <p>${L('اگه ضبط پشتیبانی کنه، از دکمه‌های پخش، مکث، قبلی و بعدی استفاده کن. فرمان جلو و عقب، آهنگ رو ۱۰ ثانیه جابه‌جا می‌کنه.','Compatible media buttons control playback and track selection. Fast forward and rewind skip 10 seconds.')}</p>
 ${btn('fullPlayer',L('برگشت به پخش','Back to player'),'wide')}`);
 updateRoute()
}
function updateRoute(){
 const state=$('#routeState');
 if(state)state.textContent=outputName()?L('خروجی صدا · ','Audio output · ')+outputName():L('برای دیدن خروجی، آهنگ رو پخش کن.','Start playback to check the output.');
}
function applyArt(){
 Themes.weather();
 const token=/^[a-f0-9-]{36}$/.test(now.cover||'')?now.cover:'';
 const key=dialog.open&&dialog.classList.contains('screen')?token:'';
 const thumb=playerRoute?.thumb;
 const preview=!key&&dialog.open&&dialog.classList.contains('screen')&&thumb?.key===now.key&&thumb&&!opt.hideCover;
 if(preview&&!dialog.hasAttribute('data-thumb')){
  dialog.setAttribute('data-thumb','');
  dialog.style.setProperty('--pending-cover','url("'+thumb.src+'")')
 }else if(!preview&&dialog.hasAttribute('data-thumb')){
  dialog.removeAttribute('data-thumb');dialog.style.removeProperty('--pending-cover')
 }
 if(dialog.dataset.cover===key)return;
 dialog.dataset.cover=key;artColor();
 if(key)dialog.style.setProperty('--art','url("cover/'+key+'")');
 else dialog.style.removeProperty('--art')
}
function paint(changed){
 const ab=$('.ab16');
 if(ab){
  const state=now.pointB>=0?'ab':now.pointA>=0?'a':'off';
  if(ab.dataset.state!==state){ab.dataset.state=state;ab.setAttribute('aria-pressed',String(state==='ab'))}
 }
 applyArt();updateRoute();
 syncClocks();
 if(!dialog.open||!dialog.classList.contains('screen')||!now.title||!changed)return;
 const body=$('.playerBody');
 const item=tracks.get(now.key);
 const artist=firstLabel(now.tags?.artist,now.artist,item?.artist);
 const oldLyrics=$('#player .lyrics8');
 if(!car){if(!oldLyrics)$('#songtitle').parentElement.insertAdjacentHTML('beforebegin',lyricsButton())}else oldLyrics?.remove();
 presentLyricNotice();
 $('#songtitle').textContent=playingName(now);
 $('#trackBy bdi').textContent=artist||L('اطلاعات آهنگ','Track details');
 $('#listPlus').innerHTML=now.key&&!now.key.startsWith('view:')?addSong(now.key):mini('externalList','plus',L('وارد کردن برای پلی‌لیست','Import for playlists'));
 const status=!now.ready?L('در حال آماده‌سازی…','Loading…'):!now.playing?L('مکث','Paused'):'';
 const source=$('#source');
 const output=[outputName(),now.device].filter(Boolean).join(' · ');
 {
  const origin=now.local?L('فایل محلی','Local file'):L('آنلاین','Online');
  source.innerHTML=now.local?'<svg aria-hidden="true" viewBox="0 0 24 24"><rect x="5" y="2" width="14" height="20" rx="3"/><path d="M10 5h4m-3 14h2"/></svg>':icon('globe');
  if(status)source.append(status);
  source.setAttribute('role','img');
  source.setAttribute('aria-label',[origin,status,output&&L('خروجی صدا ','Output ')+output].filter(Boolean).join(' · '));
  source.title=output
 }
 skin();const bluetooth=$('.playerHead [data-a=bluetooth]');
 if(bluetooth){
  bluetooth.classList.toggle('linked',now.route==='bt');
  bluetooth.setAttribute('aria-label',[L('صدای ماشین','Car audio'),output].filter(Boolean).join(' · '))
 }
 $('.playOrder').textContent=Number.isInteger(now.index)&&now.index>=0&&now.index<now.count?digits((now.index+1)+' / '+now.count):'';
 body.classList.toggle('spinning',!!now.playing);
 body.querySelector('[data-v=toggle]').innerHTML=icon(now.playing?'pause':'play');
 if(car)return;
 paintRepeat18();
 for(const name of ['shuffle']){
  const b=body.querySelector('[data-v='+name+']');b.classList.toggle('active',!!now[name]);b.setAttribute('aria-pressed',String(!!now[name]))
 }
 $('.voiceHint').textContent='';
 const downloadTool=!now.local&&tracks.has(now.key)&&!jobs.some(j=>j.key===now.key)?mini('savePlaying','down',L('دانلود این آهنگ','Download track'),now.key):'';
 if($('#saveSong').dataset.markup!==downloadTool){$('#saveSong').innerHTML=downloadTool;$('#saveSong').dataset.markup=downloadTool}
}
function lockPage(){
 document.documentElement.classList.toggle('dialogOpen',dialog.open||accessDialog.open||pane.open||liveRadar.sheet.open)
}
dialog.addEventListener('close',()=>{if(guardMode&&!dialog.open){dialog.showModal();guardHint();return}
 if(!dialog.open){
  if(!playerOrigin&&playerRoute&&restoreRoute())return;
  dialog.removeAttribute('data-resumed');
  dialog.removeAttribute('aria-label');
  if($('#scanLine'))cancelScan();
  if(tab===3&&$('#qRows')){syncJobs();paintManager()}
  dialog.replaceChildren();shelfSource=[];shelf=[];shelfScores={};artistRows=[];
  returnToPlayer();
 }
 applyArt();previewSeek=null;lockPage();syncClocks()});
