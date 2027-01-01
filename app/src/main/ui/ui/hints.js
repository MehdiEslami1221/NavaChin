function hintFor(target){
 const control=target.querySelector('input,select')||target;
 const a=control.id||control.dataset.fxp||target.dataset.a||target.id;
 const guide={
 rateBazaar:['صفحهٔ ثبت نظر در کافه‌بازار باز می‌شه. تعداد ستاره‌ها و متن نظر رو خودت انتخاب می‌کنی.','Open Cafe Bazaar to choose your rating and write a review.'],
 single:['با روشن کردن این گزینه، وقتی آهنگ فعلی تموم بشه، آهنگ بعدی پخش نمی‌شه. برای ادامهٔ پخش صف، دوباره روی همین گزینه بزن.','Stop at the end of the current track. Tap again to resume automatic playback.'],
 topShelf:['آهنگ‌هایی که بیشتر گوش دادی، بالای فهرست قرار می‌گیرن.','See your most frequently played tracks first.'],
 voice:['روی میکروفون بزن و بگو «آهنگ بعدی» یا «مکث».','Say a command such as “Next track” when the prompt opens.'],
 guide:['نمونه‌های فرمان صوتی رو ببین و با زبان انتخابی امتحان کن.','See example commands and try one in your chosen language.'],
 files:['برای اضافه کردن آهنگ، یک یا چند فایل صوتی رو از حافظه انتخاب کن.','Choose one or more audio files from your device.'],
 lists:['پلی‌لیست بساز یا آهنگ‌های یک فهرست رو پخش و مرتب کن.','Create a playlist or browse tracks in a saved list.'],
 artists:['نام خواننده رو جست‌وجو کن تا فهرست به آهنگ‌های همون خواننده محدود بشه.','Find an artist to show only their tracks.'],
 albums:['برای محدود کردن نتایج، نام یک آلبوم رو انتخاب کن.','Choose an album to narrow the results.'],
 loopMark:['ابتدای بخش دلخواه رو مشخص کن و بار دوم پایانش رو بزن تا همون بخش تکرار بشه.','Mark the start, then the end to repeat that section.'],
 bluetooth:['خروجی صدا رو بررسی کن و برای اتصال به ضبط ماشین وارد تنظیمات بلوتوث شو.','Check the output and connect to your car through Bluetooth settings.'],
 timer:['مدت زمان پخش رو انتخاب کن تا بعد از اون موسیقی خودکار متوقف بشه.','Choose how long to play before the music stops automatically.'],
 batch:['آهنگ‌های انتخابی یا کل نتایج رو قبل از افزودن به صف دانلود مرور کن.','Review your selection or all results before queuing downloads.'],
 pick:['تعداد آهنگ‌هایی رو که از ابتدای فهرست می‌خوای انتخاب کنی بنویس.','Enter how many tracks to select from the top of the list.'],
 addGroup:['آهنگ‌ها رو با هم به یک پلی‌لیست جدید یا قبلی اضافه کن.','Add the tracks to a new or existing playlist.'],
 phoneAll:['همهٔ آهنگ‌های فیلترشده رو انتخاب کن یا تیکشون رو بردار.','Select or deselect tracks matching your current filters.'],
 phoneRefresh:['اگه فایل تازه‌ای اضافه کردی، فهرست موسیقی گوشی رو دوباره بخون.','Scan your device again to show newly added music.'],
 pinWidget:['برای دیدن پیش‌نمایش و افزودن ویجت به صفحهٔ اصلی گوشی، روی آن بزن.','Tap to preview this widget and add it to your home screen.'],
 playShelf:['پخش رو از اولین آهنگ فهرست فیلترشده با ترتیب فعلی شروع کن.','Start with the first track in the current filtered order.'],
 shelf:['بین آهنگ‌های آنلاین و آفلاین جست‌وجو کن و ترتیب پخش رو تغییر بده.','Find online and offline tracks and change their playback order.'],
 favorites:['فقط آهنگ‌هایی رو ببین که با قلب علامت زدی.','Show tracks you marked with a heart.'],
 profile:['زبان، ظاهر، رفتار پخش و تنظیمات دانلود رو تغییر بده.','Change language, appearance, playback and download preferences.'],

 lang:['فارسی یا انگلیسی رو انتخاب کن و روی «ذخیره تنظیمات» بزن. جهت نوشته‌ها و شکل اعداد هم با زبان برنامه تغییر می‌کنن.','Choose the interface language, reading direction and digits, then save.'],
 theme:['حالت روشن یا تاریک رو انتخاب کن. «مثل گوشی» با تنظیمات دستگاه تغییر می‌کنه.','Choose light or dark. System follows the theme of your device.'],
 exitMode:['وقتی در صفحهٔ اصلی دکمهٔ برگشت رو می‌زنی، نواچین می‌تونه باز بمونه و آهنگ رو پخش کنه یا کامل بسته بشه. اگه می‌خوای هر بار خودت تصمیم بگیری، «هر بار بپرس» رو انتخاب کن.','Choose whether Back on Home asks first, keeps playing in the background or exits.'],
 voiceLang:['زبانی رو انتخاب کن که باهاش فرمان می‌دی. زبان منوها جداست.','Pick the language you speak to the player. Menu language is independent.'],
 keepScreen:['تا وقتی آهنگ پخش می‌شه و نواچین روی صفحه بازه، صفحه خاموش نمی‌شه. این گزینه مصرف باتری رو بیشتر می‌کنه.','Keep the display awake during playback while the app is visible. This consumes more battery.'],
 reactAudio:['اجازهٔ میکروفون رو بده تا موج و کاور با صدای خود پخش‌کننده هماهنگ بشن. صدای محیط ذخیره نمی‌شه.','Allow audio permission to sync the cover and waveform to this player. Ambient sound is not saved.'],
 widgetConsent:['ویجت صوتی اول کتابخانه‌ات رو می‌گرده. اگه آهنگ رو پیدا نکرد و این گزینه روشن بود، اسم آهنگ رو در اینترنت هم جست‌وجو می‌کنه.','The widget checks your phone first. If no match is found, allow it to send the query online.'],
 quality:['کیفیت بالاتر معمولاً حجم بیشتری داره. کیفیت نهایی به فایل‌های موجود در سایت بستگی داره.','Higher bitrates generally use more data. Available files depend on the source.'],
 parallel:['حالت هوشمند با توجه به سرعت و خطاها بین یک تا پنج فایل رو هم‌زمان دریافت می‌کنه. با انتخاب عدد، سقف ثابت می‌شه.','Smart adjusts between one and five tracks based on speed and errors. Choose a number for a fixed limit.'],
 depth:['مشخص کن نواچین برای پیدا کردن آهنگ‌ها حداکثر چند صفحه از سایت رو باز کنه. هرچه این عدد بالاتر باشه، جست‌وجو بیشتر طول می‌کشه و اینترنت بیشتری مصرف می‌شه.','Limit how many pages to check for a link. Larger limits take longer and use more data.'],
 group:['مشخص کن دانلودهای بعدی با چه روشی توی پوشه‌ها قرار بگیرن. فایل‌های قبلی جابه‌جا نمی‌شن.','Choose how future downloads are grouped into folders. Existing files stay put.'],
 wifi:['با روشن کردن این گزینه، دانلودها فقط با وای‌فای انجام می‌شن. جست‌وجو و بررسی لینک همچنان ممکنه از اینترنت موبایل استفاده کنن.','Wait for Wi-Fi to download files. Search and link checks can still use mobile data.'],
 numbered:['به ابتدای نام فایل‌های جدید شماره اضافه می‌شه تا مرتب کردن آهنگ‌ها روی فلش راحت‌تر باشه.','Add numbers to new filenames for easier sorting on a USB drive.'],
 suggestLinks:['وقتی وارد منابع می‌شی، برنامه می‌تونه لینک کپی‌شده رو برای جای‌گذاری پیشنهاد بده.','Suggest a copied link when you open Sources. You decide whether to paste it.'],
 shelfFilters:['آهنگ‌های آفلاین، آنلاین، محبوب یا پرپخش رو ببین. برای برداشتن فیلتر، همه رو انتخاب کن.','Show offline, online, favorite or frequently played tracks. Choose All to clear the filter.'],
 queueOptions:['لحظه‌ای از آهنگ رو نشون کن یا چند آهنگ رو از صف بردار.','Bookmark a position or remove tracks from the queue.'],
 shelfSort:['فهرست و ترتیب پخش رو بر اساس نام، خواننده، آلبوم یا تعداد پخش مرتب کن.','Sort the displayed list and playback order by title, artist, album or play count.'],
 qSort:['نمایش دانلودها رو مرتب کن. ترتیب واقعی دریافت فایل‌ها با این گزینه عوض نمی‌شه.','Sort the download view without changing which file downloads next.'],
 phoneFolder:['یک پوشه انتخاب کن تا فقط آهنگ‌های همون مسیر نمایش داده بشن.','Choose a folder to show tracks from that location.'],
 phoneSort:['آهنگ‌های گوشی رو برای انتخاب یا پخش مرتب کن. فایل اصلی تغییر نمی‌کنه.','Sort phone tracks before choosing or playing them. Files stay unchanged.'],
 album:['فقط آهنگ‌های این آلبوم رو ببین. برای برداشتن فیلتر، همهٔ آلبوم‌ها رو انتخاب کن.','Show one album. Choose All albums to clear the filter.'],
 scan:['لینک صفحهٔ آهنگ یا آلبوم رو وارد کن. بعد از بررسی، قطعه‌های قابل پخش رو انتخاب کن.','Paste a song or album page and scan it to choose accessible tracks.'],
 drive:['کنترل‌های بزرگ و فرمان صوتی رو باز می‌کنه. قبل از حرکت تنظیمش کن.','Open large controls and voice commands. Set them up before driving.'],
 voiceSearch:['اسم آهنگ، خواننده یا آلبوم رو بگو. مثلاً «نقاب از سیاوش قمیشی».','Say the song, artist or album, for example “Neghab by Siavash Ghomayshi”.'],
 multi:['موارد دلخواه رو تیک بزن، تعداد رو بررسی کن و حذف رو تأیید کن. فایل اصلی پاک نمی‌شه.','Check individual rows or select all. Review the count and confirm. Audio files remain.'],
 toggle:['چند آهنگ رو انتخاب کن. بعد می‌تونی همه رو با هم پخش کنی، دانلود کنی یا به پلی‌لیست اضافه کنی.','Check several tracks, then play, download or add the selection to a playlist.'],
 qItem:['چند مورد رو انتخاب کن و از پایین صفحه توقف، ادامه یا حذف رو بزن.','Select items, then use the bottom actions to pause, resume or remove them.'],
 manageDownloads:['برای جزئیات سرعت روی موج بزن. برای انتخاب چند مورد، یک آهنگ رو نگه دار.','Tap the wave for speed details. Hold a track to select several.'],
 studio:['برای تقویت صدای بم، نوارهای سمت چپ اکولایزر رو کمی بالا ببر. نوارهای سمت راست صدای زیر رو تغییر می‌دن.','Adjust the frequency bands from bass on the left to treble on the right.'],
 mixShelf:['آهنگ‌های فهرست فعلی رو یک بار به ترتیب تصادفی می‌چینه و پخش می‌کنه.','Shuffle the current results into a new playback order.'],
 listShelf:['تمام آهنگ‌های همین فهرست رو به پلی‌لیست جدید یا قبلی اضافه کن.','Add the filtered tracks to a new or existing playlist.'],
 phoneMusic:['آهنگ‌ها رو از حافظهٔ گوشی پیدا کن. می‌تونی چند فایل رو انتخاب و به پلی‌لیست اضافه کنی.','Browse your device, select tracks and add them to a playlist.'],
 go:['این بخش رو باز کن تا به ابزارها و فهرست‌های اون دسترسی داشته باشی.','Open this section to see its tools and lists.'],
 exportPrefs:['نسخه‌ای از تنظیمات و نشانی منابع رو در فایل ذخیره کن. آهنگ‌ها داخلش نیستن.','Save settings and source addresses to a backup. Songs are excluded.'],
 restorePrefs:['فایل پشتیبان نواچین رو انتخاب کن تا تنظیمات و منابع بازیابی بشن.','Pick a NavaChin backup to restore preferences and sources.'],
 syncCover:['برای هماهنگ شدن جلوهٔ کاور با ضرب‌آهنگ، دسترسی میکروفون رو فعال کن. نواچین صدای خود آهنگ رو تحلیل می‌کنه.','Allow audio access to make this effect follow playback.'],
 response:['برای حرکت واضح‌تر کاور در بخش‌های آروم آهنگ، این مقدار رو بیشتر کن. صفر یعنی واکنش قبلی.','Boost soft sounds for the cover only. Zero restores the original response.'],
 sensitivity:['حساسیت بیشتر باعث می‌شه صدای آروم هم حرکت واضح‌تری ایجاد کنه.','Raise sensitivity to make quiet passages more visible.'],
 eco:['برای مصرف کمتر باتری، حرکت جلوه‌ها کمی کندتر و کم‌جزئیات‌تر می‌شه.','Render fewer frames to reduce battery use.'],
 glow:['شدت نوری که اطراف کاور دیده می‌شه رو تنظیم کن.','Set the light intensity around the artwork.'],
 motion:['مقدار بزرگ و کوچک شدن کاور همراه صدا رو تنظیم کن.','Set how much the artwork pulses with sound.'],
 };
 const name=optionNames()[a]||target.getAttribute('aria-label')||target.querySelector('.prefName,b')?.firstChild?.textContent||target.textContent.trim();
 let info=guide[a];
 if(a==='permission')info={
  mic:['برای جست‌وجو و فرمان صوتی و هماهنگی موج با موسیقی.','For voice search, commands and audio effects.'],
  audio:['با این مجوز می‌تونی آهنگ‌های گوشی رو یک‌جا ببینی و هر کدوم رو که خواستی به پلی‌لیست اضافه کنی.','Show music on this device and choose which tracks to add to your playlists.'],
  alerts:['اگه اعلان‌ها رو فعال کنی، می‌تونی بدون باز کردن برنامه پیشرفت دانلود رو ببینی.','Allow notifications to follow downloads without opening the app.']
 }[target.dataset.v];
 if(a==='go')info=[
 ['از اینجا می‌تونی پخش رو ادامه بدی یا به فهرست‌های موسیقی‌ات سر بزنی.','Continue listening or browse your collections.'],
 guide.voiceSearch,guide.scan,guide.manageDownloads,guide.shelf][target.dataset.v]||info;
 if(a==='music')info={repeat:['هر بار که بزنی، حالت پخش عوض می‌شه. به ترتیب همهٔ آهنگ‌ها تکرار می‌شن، همین آهنگ تکرار می‌شه، پخش بعد از این آهنگ متوقف می‌شه و بعد تکرار خاموش می‌شه.','Tap to cycle through repeat all, repeat one, stop after this track and repeat off.'],shuffle:['ترتیب پخش آهنگ‌های صف رو تصادفی کن.','Play upcoming tracks in random order.']}[target.dataset.v];
 if(target.classList.contains('trashKey'))info=['این مورد رو از فهرست حذف می‌کنه. فایل اصلی روی گوشی می‌مونه.','Removes this entry from the list. The original file stays on your device.'];
 const sub=target.querySelector('small')?.textContent;
 if(!info&&sub&&target.matches('.pref'))info=[sub,sub];
 if(!name||!info)return;
 return [name,L(...info)]
}
let hold=null,swallow=null;
function stopHint(){if(hold)clearTimeout(hold.timer);hold=null}
function explainControl(b,info){
 openPane(info[0],'info','<p class="hintCopy">'+esc(info[1])+'</p><button class="primary wide" data-dismiss>'+L('متوجه شدم','Got it')+'</button>',b)
}
document.addEventListener('pointerdown',e=>{
 stopHint();swallow=null;
 if(!e.isPrimary||e.button!==0||pane.open||e.target.closest(songTarget16)||e.target.closest('.playerTools,.artBox,.recentItem,#dock,.deck13'))return;
 const b=e.target.closest('.pref,.fxFlag,.fxRange,select,button,[data-a]');
 if(!b||b.disabled)return;
 const info=hintFor(b);if(!info)return;
 hold={x:e.clientX,y:e.clientY,timer:setTimeout(()=>{
  stopHint();if(!b.isConnected||document.hidden)return;
  swallow=b;explainControl(b,info)
 },1050)}
},true);
document.addEventListener('pointermove',e=>{if(hold&&Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>10)stopHint()},true);
for(const event of ['pointerup','pointercancel','scroll','visibilitychange'])document.addEventListener(event,stopHint,true);
window.addEventListener('blur',stopHint);

// Song rows can be recycled by windowRows or inserted by a live search.
const rows16='[data-song16],button.pick9';
const songTarget16='.song .rowDetails,.song .markTrack,.song>.listCover,.localPlay,.tileMain,.song .track,button.pick9,.jumpKey,.transfer [data-a=play].fill,.qItem .qPick';
function markRow16(row){
 if(!row.classList.contains('musicRow17'))row.classList.add('musicRow17');
 const key=row.dataset.song16||row.dataset.v;
 const active=!!now.title&&(row.hasAttribute('data-index16')?+row.dataset.index16===now.index:!!key&&key===now.key);
 row.classList.toggle('current16',active);
 row.classList.toggle('paused16',active&&!now.playing);
 if(active!==row.hasAttribute('aria-current')){if(active)row.setAttribute('aria-current','true');else row.removeAttribute('aria-current')}
}
function refreshRows16(root=document){root.querySelectorAll(rows16).forEach(markRow16)}
new MutationObserver(records=>{
 for(const record of records)for(const node of record.addedNodes){
  if(node.nodeType!==1||!node.isConnected)continue;
  if(node.matches(rows16))markRow16(node);
  else if(node.childElementCount)refreshRows16(node)
 }
}).observe(document.body,{childList:true,subtree:true});

function songMenu16(target){
 if(target.matches('.qPick')){Nava.selectionTick?.();selectDownloads(target.dataset.v);return}
 if(target.matches('.localPlay')){Nava.selectionTick?.();return changeSelection(+target.dataset.v)}
 if(target.matches('.tileMain'))return folderMenu(+target.dataset.v);
 const row=target.closest(rows16),key=row?.dataset.song16||row?.dataset.v;
 if(row?.closest('#results .songs')){Nava.selectionTick?.();toggleResult(key);return}
 const kind=row?.matches('.pick9')?'picksAdd':row?.closest('.playlistPanel')?'playlist':row?.matches('.playEntry')?'queue':
  row?.closest('#shelfRows')?(shelfMode==='fav'?'favorites':shelfMode==='hits'?'stats':'shelfAdd'):'';
 if(kind&&!(kind==='queue'&&+row.dataset.index16===now.index)){
  Nava.selectionTick?.();
  const index=kind==='queue'?+row.dataset.index16:kind==='playlist'?+row.querySelector('.track').dataset.v:key;
  return bulkEdit(kind,index)
 }
 const t=tracks.get(key);
 if(t)return details(t);
 const local=resolveKeys([key])[0];
 const queue=row?.hasAttribute('data-index16');
 if(!local&&!queue)return;
 const play=btn(queue?'jump':'pick9',icon('play')+L('پخش آهنگ','Play track'),'wide',queue?row.dataset.index16:key);
 pop(esc(clean15(local?.title||target.querySelector('.qTitle').textContent)),play+
 (local?btn('addSong',icon('plus')+L('افزودن به پلی‌لیست','Add to playlist'),'wide',key):'')+
 (local&&now.title?btn('appendLocal16',icon('list')+L('افزودن به صف پخش','Add to queue'),'wide',key):''))
}
let press16=null,blocked16=null;
function cancel16(){clearTimeout(press16?.timer);press16=null}
document.addEventListener('pointerdown',e=>{
 cancel16();blocked16=null;
 const target=e.target.closest(songTarget16);
 if(!target||!e.isPrimary||e.button!==0||pane.open)return;
 const resultKey=target.closest('#results .songs .song')?.dataset.song16,x=e.clientX,y=e.clientY;
 press16={x,y,timer:setTimeout(()=>{
  cancel16();
  if(document.hidden)return;
  if(!target.isConnected){
   // A live search can repaint the same song while the pointer is down.
   if(!resultKey)return;
   const current=document.elementFromPoint(x,y)?.closest('#results .songs .song');
   if(current?.dataset.song16!==resultKey)return;
   blocked16=current;songMenu16(current.querySelector('.track'));return
  }
  blocked16=target;songMenu16(target)
 },1000)}
},true);
document.addEventListener('pointermove',e=>{
 if(press16&&Math.hypot(e.clientX-press16.x,e.clientY-press16.y)>10)cancel16()
},true);
for(const event of ['pointerup','pointercancel','scroll','visibilitychange'])document.addEventListener(event,cancel16,true);
window.addEventListener('blur',cancel16);
document.addEventListener('contextmenu',e=>{if(e.target.closest(songTarget16))e.preventDefault()},true);
document.addEventListener('click',e=>{
 if(blocked16?.contains(e.target)){e.preventDefault();e.stopImmediatePropagation()}
 blocked16=null
},true);
document.addEventListener('keydown',e=>{
 const target=e.target.closest(songTarget16);
 if(!target)return;
 if(e.key==='ContextMenu'||(e.key==='F10'&&e.shiftKey)){e.preventDefault();songMenu16(target)}
 else if(target.matches('[role=button]')&&['Enter',' '].includes(e.key)){e.preventDefault();target.click()}
});

