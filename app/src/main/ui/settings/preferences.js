let prefNav=null;
function settings(initial='home'){
 rememberPlayer();
 pendingWave=false;
 const menu={
  look:['palette',L('ظاهر و شخصی‌سازی','Appearance'),Themes.label(opt)+' · '+(en?'English':'فارسی')],
  player:['play',L('پخش‌کننده','Player'),L('مینی‌پلیر، کاور و ادامه پخش','Mini player, artwork & resume')],
  search:['globe',L('جست‌وجو','Search'),L('منابع، فرمان صوتی و یادگیری','Sources, voice & learning')],
  downloads:['down',L('دانلود و ذخیره‌سازی','Downloads & storage'),downloadSummary680()],
  widgets:['list',L('ویجت‌ها','Widgets'),L('ابزارک‌های صفحه اصلی گوشی','Home screen widgets')],
  privacy:['lock',L('حریم خصوصی و دسترسی‌ها','Privacy & permissions'),L('حالت خصوصی، سابقه و مجوزها','Private mode, history & permissions')],
  backup:['folder',L('پشتیبان‌گیری','Backup'),L('ذخیره و بازیابی اطلاعات','Export & restore data')],
  help:['info',L('درباره و پشتیبانی','About & support'),L('درباره نواچین و گزارش مشکل','About NavaChin & feedback')]
 };
 const pages={
 look:section(L('نمایش و رفتار برنامه','Display & behavior'),
 prefLink('themes','palette',L('ظاهر برنامه','Theme'),'',Themes.label(opt))+
  check('calm','wave',L('کاهش حرکت و جلوه‌ها','Reduce motion and effects'),nova.calm)+check('contrast','palette',L('کنتراست بالا','High contrast'),nova.contrast)+setting('lang','globe',L('زبان برنامه','App language'),[[0,'فارسی'],[1,'English']],+en)+
  setting('exitMode','arrow',L('هنگام خروج','When leaving'),[['ask',L('هر بار بپرس','Always ask')],['background',L('پس‌زمینه','Background')],['quit',L('خروج کامل','Exit app')]],opt.exitMode||'ask')),
 player:section(L('پلیر','Player'),
 check('mini15','play',L('مینی‌پلیر','Mini player'),get('mini15',false),L('خاموشش کنی، موسیقی ادامه داره ولی نوار شناور دیده نمی‌شه.','Hide the floating player without stopping playback.'))+
  check('autoLyrics651','note',L('جست‌وجوی خودکار متن آهنگ','Automatic lyrics lookup'),get('autoLyrics651',false)===true,
   L('وقتی متن روی گوشی نیست، نام آهنگ و خواننده به منابع متن و در صورت نیاز آلبوم و مدت به LRCLIB فرستاده می‌شه. در حالت خصوصی متوقفه.','If lyrics are missing, send the title and artist to lyrics sources, plus album and duration to LRCLIB when needed. Paused in private mode.'))+
  check('hideCover','note',L('مخفی کردن کاور پلیر','Hide player artwork'),!!opt.hideCover,L('کاور و جلوه‌های دورش پنهان می‌شن. پس‌زمینه و کنترل‌ها باقی می‌مونن.','Keep the background and controls, hide the cover and its effects.'))+
  check('keep','clock',L('روشن ماندن صفحه هنگام قفل پلیر','Keep screen awake while player is locked'),nova.keep)+check('keepScreen','clock',L('روشن ماندن صفحه هنگام پخش','Keep screen on during playback'),!!opt.keepScreen,L('فقط وقتی نواچین روی صفحه است','Only while NavaChin is visible'))+
 check('reactAudio','wave',L('هماهنگی جلوه‌ها با موسیقی','Audio-reactive effects'),reactAudio,L('واکنش کاور و مینی‌پلیر به صدا','Animate the cover and mini player'))+
 prefLink('prefPage','clock',L('ادامه پخش فایل‌های طولانی','Resume long audio'),'long')),
 long:section(L('فایل‌های گوشی','Local files'),
 check('keepLong2','clock',L('ادامه شنیدن فایل‌های طولانی','Resume long files'),opt.keepLong2!==false)+
  '<div id="longOptions2" '+(opt.keepLong2===false?'hidden':'')+'>'+setting('minLong2','clock',L('حداقل مدت فایل','Minimum length'),[5,10,15,30].map(m=>[m,num(m)+L(' دقیقه',' min')]),opt.minLong2||10)+
  setting('autoLong2','play',L('رفتار ادامه پخش','Resume mode'),[['ask',L('با تأیید','Ask me')],['auto',L('خودکار','Auto')]],opt.autoLong2||'ask')+
 prefLink('clearLong2','bins',L('پاک‌کردن موقعیت‌های ذخیره‌شده','Clear listening positions'))+'</div>'),
 search:section(L('جست‌وجو و اتصال','Search & connection'),
  check('showSources','globe',L('نمایش منبع آهنگ‌ها','Show track sources'),opt.showSources===true,L('نام سایت زیر آهنگ‌ها نمایش داده می‌شود. این گزینه روی جست‌وجو اثری ندارد.','Show the website below each track without changing search.'))+
  check('vpnWarning','globe',L('هشدار اتصال VPN','VPN alert'),opt.vpnWarning!==false,L('هر بار که VPN وصل می‌شه، یک بار هشدار بده.','Warn once per VPN connection.'))+prefLink('prefPage','mic',L('فرمان صوتی','Voice commands'),'voice')+
 prefLink('prefPage','stack',L('تنظیمات پیشرفته جست‌وجو','Advanced search settings'),'advanced')),
 voice:section(L('فرمان صوتی','Voice commands'),
  setting('voiceLang','mic',L('زبان فرمان صوتی','Voice commands'),[['en-US','English'],['fa-IR','فارسی']],voiceLang)+
  prefLink('guide','info',L('راهنمای فرمان صوتی','Voice guide'))),
 advanced:section(L('بررسی یک سایت','Site scan'),
 setting('depth','stack',L('حداکثر صفحات هر سایت','Pages per site scan'),[30,100,300,1000].map(i=>[i,num(i)]),opt.depth))+Knowledge5.settings(),
 downloads:section(L('دریافت آهنگ','Downloads'),
  setting('quality','quality',L('کیفیت ترجیحی','Preferred quality'),[128,256,320].map(q=>[q,q+' kbps']),opt.quality)+
  setting('parallel','down',L('دانلود هم‌زمان','Parallel downloads'),downloadModes(),opt.parallel)+
 check('wifi','wifi',L('دانلود فقط با وای‌فای','Wi-Fi downloads only'),opt.wifi,L('جست‌وجو با اینترنت موبایل هم امکان‌پذیره.','For new downloads. Search uses any connection.')))+
 section(L('ذخیره‌سازی','Storage'),
 setting('group','folder',L('پوشه‌بندی','Group by'),[['cat',L('سبک','Genre')],['artist',L('خواننده','Artist')],['album',L('آلبوم','Album')]],opt.group)+
 '<div class="folderField">'+field('folder',L('نام پوشهٔ دلخواه به‌جای دسته‌بندی','Optional folder override'),opt.folder)+'</div>'+prefLink('prefPage','flash',L('پیشرفته · فلش','Advanced · USB'),'usb')),
 usb:section(L('فلش','USB drive'),
 check('numbered','flash',L('شماره‌گذاری برای فلش','Number files for USB'),opt.numbered)),
 widgets:section(L('ویجت‌های صفحه اصلی','Home screen widgets'),
  prefLink('pinWidget','mic',L('جست‌وجوی صوتی','Voice search'),'voice',L('۳×۱ · اول کتابخانه، بعد جست‌وجوی وب','3×1 · Library first, then web'))+
  prefLink('pinWidget','play',L('پخش‌کنندهٔ موسیقی','Music player'),'deck',L('۴×۲ · روی نوار زمان بزن تا آهنگ جلو یا عقب بره. برای تایمر ارتفاع ویجت رو بیشتر کن.','4×2 · Tap the time bar to seek. Resize taller for the timer.'))+
  prefLink('pinWidget','list',L('پلی‌لیست‌ها','Playlists'),'lists',L('۴×۱ · ورق بزن و پخش کن','4×1 · Browse and play'))+
  check('widgetConsent','globe',L('جست‌وجوی خودکار وب','Automatic web search'),get('widgetVoiceConsent',false),L('اگر آهنگ روی گوشی پیدا نشد، ویجت صوتی عبارت جست‌وجو را به سایت‌ها می‌فرستد.','If no local track matches, the voice widget sends the query to websites.')),'aqua'),
 access:section(L('دسترسی‌ها','Permissions'),
  prefLink('permission','note',L('آهنگ‌های گوشی','Device music'),'audio')+
  prefLink('permission','bell',L('اعلان‌ها','Notifications'),'alerts')+prefLink('permission','mic',L('میکروفون','Microphone'),'mic')+
  '<small role="status" id="prefsNotice"></small>','gold'),
 privacy:section(L('فعالیت و داده‌ها','Activity & data'),
 check('privateMode','info',L('حالت خصوصی','Private mode'),nova.privateMode,L('ثبت سابقه جست‌وجو و پخش و جست‌وجوی خودکار متن آهنگ متوقف می‌شود.','Pauses search and play history and automatic lyrics lookup.'))+check('suggestLinks','paste',L('پیشنهاد جای‌گذاری لینک','Suggest copied links'),get('suggestSite',false),L('هنگام ورود به منابع، لینک فعلی کلیپ‌بورد بررسی می‌شه. دکمهٔ جای‌گذاری همیشه در دسترسه.','Check the current clipboard link when opening Sites. Manual paste is always available.'))+prefLink('privacy','info',L('حریم خصوصی و حقوق سازنده','Privacy & credits'))+
 prefLink('prefPage','mic',L('دسترسی‌ها','Permissions'),'access')+
 prefLink('prefPage','globe',L('مشارکت در بهبود جست‌وجو','Search contributions'),'advanced')+
 prefLink('prefPage','clock',L('مدیریت سابقه و آمار','History & statistics'),'history')),
 history:section(L('پاک‌سازی','Clear data'),
 prefLink('clearStats','bins',L('پاک‌کردن آمار شنیدن','Clear play counts'))+prefLink('clearHistory','clock',L('پاک‌کردن سابقهٔ جست‌وجو','Clear search history'))),
 backup:section(L('پشتیبان','Backup'),prefLink('exportPrefs','down',L('پشتیبان‌گیری انتخابی','Choose what to back up'))+prefLink('restorePrefs','folder',L('بازیابی انتخابی از فایل','Choose what to restore'))),
 help:section(L('نظر و پشتیبانی','Feedback & support'),prefLink('rateBazaar','star',rateText(),'',L('تجربه‌ات از نواچین رو بنویس','Share your experience with NavaChin'))+prefLink('support','paper',L('گزارش مشکل در تلگرام','Report via Telegram'),'','@Mr_MehdiEslami')+prefLink('about','info',L('درباره نواچین','About NavaChin'),'','mage.code'))
 };
 const names={home:L('تنظیمات','Settings'),find:L('جست‌وجوی تنظیمات','Find settings')};
 const home=Object.entries(menu).map(([id,[symbol,title,hint]])=>{
  names[id]=title;return prefLink('prefPage',symbol,title,id,esc(hint))
 }).join('');
 const panel=(id,html)=>'<div data-pref-panel="'+id+'" hidden>'+html+'</div>';
 prefNav={names,stack:[],id:'home',index:[]};
 dialog.className='preferences';dialog.dataset.cover='';dialog.style.removeProperty('--art');
 dialog.innerHTML='<div class="prefTop">'+mini('close','arrow',L('بازگشت','Back'))+
 '<h1 tabindex="-1"></h1>'+mini('prefFind','search',names.find)+'</div>'+
 '<div id="prefScroll"><div class="prefInner">'+
 panel('home','<div class="prefGroup"><div class="prefBox">'+home+'</div></div><div class="prefBrand"><img src="logo.png" alt=""><bdi dir="ltr">'+appVersionLabel+'</bdi></div>')+
 panel('find','<div class="bar inlineFind">'+icon('search')+'<input type="search" dir="auto" id="prefQuery" autocomplete="off" placeholder="'+names.find+'" aria-label="'+names.find+'"></div><div id="prefMatches" aria-live="polite"></div>')+
 Object.entries(pages).map(([id,html])=>panel(id,(id==='look'?'<div id="heatNotice" aria-live="polite" hidden></div>':'')+html)).join('')+'</div></div>';
 for(const b of dialog.querySelectorAll('[data-a="prefPage"]'))if(!names[b.dataset.v])names[b.dataset.v]=b.querySelector('.prefName').firstChild.textContent;
 // Ignore unknown routes (including DOM events) instead of hiding every panel.
 if(typeof initial!=='string'||!Object.prototype.hasOwnProperty.call(pages,initial))initial='home';
 // The modal must already contain a visible title and list at showModal().
 if(initial!=='home')prefNav.stack.push(['home',0]);
 showPref(initial,0,true);
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;lockPage();
 dialog.querySelector('.prefTop h1').focus({preventScroll:true});
 $('#prefQuery').oninput=renderPrefMatches;
 if(initial!=='home')refreshPrefPage(initial);
 const folder=$('#folder');
 folder.insertAdjacentHTML('beforebegin','<label for="folder">'+L('نام پوشه دلخواه (جایگزین پوشه‌بندی)','Custom folder (overrides grouping)')+'</label>');
 folder.insertAdjacentHTML('afterend','<small role="alert" id="folderError"></small>');
 folder.oninput=()=>$('#folderError').textContent=validFolder(folder.value.trim())?'':L('نام پوشه معتبر نیست','Invalid folder name');
}
function indexPrefRows(){
 if(prefNav.index.length)return;
 for(const p of dialog.querySelectorAll('[data-pref-panel]')){
  const id=p.dataset.prefPanel;
  if(id==='home'||id==='find')continue;
  for(const row of p.querySelectorAll('.pref,.folderField')){
   const label=row.querySelector('.prefName,label')?.firstChild?.textContent;
   if(!label||row.closest('#heatNotice'))continue;
   const key=row.querySelector('input,select')?.id;
   const aliases={wifi:'اینترنت وای فای wifi',hideCover:'جلد کاور cover',mini15:'مینی پلیر mini',privateMode:'سابقه history',depth:'عمق سایت',reactAudio:'افکت',autoLyrics651:'lyrics',parallel:'همزمان',lang:'فارسی english'};
   prefNav.index.push({id,row,label,terms:norm(label+' '+prefNav.names[id]+' '+(aliases[key]||''))})
  }
 }
}
function refreshPrefPage(id){
 if(id==='player'||id==='access')refreshAccess();
 if(id==='look')refreshPower6();
 if(id==='advanced')Knowledge5.update()
}
function clearPrefHit(){
 clearTimeout(prefNav.hitTimer);
 dialog.querySelector('.prefHit')?.classList.remove('prefHit')
}
function showPref(id,top=0,opening=false){
 clearPrefHit();
 prefNav.id=id;
 for(const p of dialog.querySelectorAll('[data-pref-panel]'))p.hidden=p.dataset.prefPanel!==id;
 const h=dialog.querySelector('.prefTop h1');
 h.textContent=prefNav.names[id];
 if(!opening)h.focus({preventScroll:true});
 dialog.querySelector('[data-a="prefFind"]').hidden=id==='find';
 $('#prefScroll').scrollTop=top;
 if(id!=='home'){
  if(!opening)refreshPrefPage(id);
  return
 }
 const home=dialog.querySelector('[data-pref-panel="home"]');
 home.querySelector('[data-v="look"] small').textContent=Themes.label(opt)+' · '+(en?'English':'فارسی');
 home.querySelector('[data-v="downloads"] small').textContent=downloadSummary680();
 home.querySelector('[data-v="privacy"] small').textContent=nova.privateMode?L('حالت خصوصی روشن است','Private mode is on'):L('حالت خصوصی، سابقه و مجوزها','Private mode, history & permissions');
}
function openPref(id){
 prefNav.stack.push([prefNav.id,$('#prefScroll').scrollTop]);
 showPref(id)
}
function prefBack(){
 if(!dialog.open||!dialog.classList.contains('preferences')||!prefNav)return false;
 if(document.activeElement?.id==='folder')document.activeElement.blur();
 if(!prefNav.stack.length){prefNav=null;return false}
 showPref(...prefNav.stack.pop());return true
}
function findPref(){
 openPref('find');$('#prefQuery').value='';renderPrefMatches();$('#prefQuery').focus()
}
function renderPrefMatches(){
 const q=norm($('#prefQuery').value).replace(/[\s‌]/g,'');
 const box=$('#prefMatches');box.replaceChildren();
 if(!q)return;
 indexPrefRows();
 const matches=new Set();
 for(const {id,label,row,terms} of prefNav.index){
  if(!terms.replace(/[\s‌]/g,'').includes(q)||matches.has(label))continue;
  matches.add(label);
  const b=document.createElement('button');b.type='button';b.className='pref';
  b.innerHTML='<span class="prefName">'+esc(label)+'<small>'+esc(prefNav.names[id])+'</small></span>'+icon('arrow');
  b.onclick=()=>{
   if(row.dataset.a==='prefPage')return openPref(row.dataset.v);
   openPref(id);
   const target=row.closest('#longOptions2[hidden]')?$('#keepLong2').closest('.pref'):row;
   target.scrollIntoView({block:'center'});
   target.classList.add('prefHit');
   prefNav.hitTimer=setTimeout(()=>target.classList.remove('prefHit'),1700)
  };
  box.append(b)
 }
 if(!box.childElementCount)box.textContent=L('گزینه‌ای پیدا نشد','No matching settings')
}
function savePreference(field){
 const key=field.id,checked=field.checked,value=field.value.trim();
 if(checked&&['autoLyrics651','widgetConsent','suggestLinks'].includes(key)&&!field.dataset.consent){
  field.checked=false;
  return explain('globe',field.getAttribute('aria-label'),field.closest('.pref').querySelector('small').textContent,L('فعال کن','Enable'),()=>{
   field.checked=true;field.dataset.consent='yes';savePreference(field);delete field.dataset.consent
  })
 }
 if(['contribute5','structure5','live5'].includes(key)){
  const apply=()=>key==='contribute5'?Knowledge5.consent(checked):Knowledge5.optSignal(key.slice(0,-1),checked);
  if(!checked)return apply();
  field.checked=false;
  return explain('globe',field.getAttribute('aria-label'),field.closest('.pref').querySelector('small').textContent,L('موافقم','Allow'),apply)
 }
 if(['calm','contrast','privateMode','keep'].includes(key)){
  if(!save('nova6.options',{...nova,[key]:checked})){field.checked=nova[key];return}
  nova[key]=checked;novaAppearance();
  if(key==='keep')syncScreen();
  if(key==='privateMode'){
   if(checked){if(run)run.observations=null;cache6.clear();resumePoint=null}
   Nava.privateHistory?.(checked);Knowledge5.update();queueLyricLookup(true)
  }
  return
 }
 if(key==='reactAudio'&&checked&&permission('mic')!=='on'){
  field.checked=false;return askAccess('mic',true)
 }
 const direct={autoLyrics651:'autoLyrics651',mini15:'mini15',suggestLinks:'suggestSite',widgetConsent:'widgetVoiceConsent',reactAudio:'reactAudio'};
 if(direct[key]){
  if(!save(direct[key],checked)){field.checked=!checked;return}
  if(key==='mini15'){
   $('#dock').hidden=!now.title||!checked;document.body.classList.toggle('hasPlayer',!$('#dock').hidden)
  }
  if(key==='autoLyrics651')queueLyricLookup(true);
  if(key==='reactAudio'){reactAudio=checked;syncState()}
  if(key==='widgetConsent')publishWidgets();
  return
 }
 if(key==='lang'||key==='voiceLang'){
  if(key==='lang'){
   if(!save('en',!!+value))return;
   en=!!+value;draw();settings('look');translateNumbers(document.body)
  }else if(save('voiceLang',value))voiceLang=value;
  publishWidgets();return
 }
 if(key==='folder'&&!validFolder(value)){
  field.value=opt.folder||'';
  $('#folderError').textContent=L('نام نامعتبر بود. پوشه قبلی حفظ شد.','Invalid name. Kept the previous folder.');
  toast($('#folderError').textContent);return
 }
 const flags=['keepLong2','wifi','numbered','keepScreen','vpnWarning','hideCover','showSources'];
 const numbers=['minLong2','depth','parallel'];
 if(![...flags,...numbers,'quality','group','folder','exitMode','autoLong2'].includes(key))return;
 const next=flags.includes(key)?checked:numbers.includes(key)?+value:value;
 if(!save('options',{...opt,[key]:next})){settings(prefNav.id);return}
 opt[key]=next;
 if(key==='folder'){field.value=value;$('#folderError').textContent=''}
 if(key.endsWith('Long2'))syncLong2();
 if(key==='parallel')Nava.downloadMode?.(next);
 if(key==='keepScreen')syncScreen();
 if(['showSources','hideCover','quality'].includes(key))draw()
}
document.addEventListener('change',event=>{
 if(dialog.open&&dialog.classList.contains('preferences')&&event.target.closest('#prefScroll'))savePreference(event.target)
});
