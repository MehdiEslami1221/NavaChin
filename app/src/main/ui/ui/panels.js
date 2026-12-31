function detailsPanel(title,body){
 accessDialog.innerHTML=`<h2 id="accessHeading">${title}</h2>${body}${btn('later',L('برگشت','Back'),'wide')}`;
 if(!accessDialog.open)accessDialog.showModal();accessDialog.scrollTop=0;lockPage()
}
function voicePanel(){
 const fa=voiceLang==='fa-IR';
 return `<div class="voiceKey">
 ${btn('voice',icon('mic')+`<span>${L('لمس کن و بگو','Tap and say')}<small dir="auto" aria-live="polite">${fa?'«آهنگ بعدی»':'“Next track”'}</small></span>`,'speak','',L('فرمان صوتی','Voice command'))}
 ${btn('guide',icon('info')+L('راهنما','Guide'),'guideKey')}</div>`
}
function voiceGuide(){
 const fa=($('#voiceLang')?.value||voiceLang)==='fa-IR';
 const examples=fa?['پخش کن','مکث','توقف','بعدی','قبلی','داریوش رو جست‌وجو کن']:['Play','Pause','Stop','Next','Previous','Search for Adele'];
 const meanings=en?['Play / resume','Pause here','Back to start','Next track','Previous track','Search library']:['پخش یا ادامه','مکث در همین نقطه','توقف و برگشت به اول','آهنگ بعدی','آهنگ قبلی','جست‌وجو در آهنگ‌ها'];
 detailsPanel(L('راهنمای فرمان‌های صوتی','Voice controls'),`<p>${L('روی میکروفون بزن. وقتی گوشی آمادهٔ شنیدن شد، یکی از فرمان‌های زیر رو بگو. برای فرمان بعدی دوباره روی میکروفون بزن.','Tap the mic, wait for the listening prompt and say one phrase. Tap again for each command.')}</p>
 <div class="phrases">${examples.map((x,i)=>`<div><bdi>${x}</bdi>${meanings[i]}</div>`).join('')}</div>
 <p>${L('برای تغییر زبان، در تنظیمات به بخش «پخش و صدا» برو و «زبان فرمان صوتی» رو انتخاب کن. ممکنه گوشی برای تشخیص فرمان، صدات رو از طریق اینترنت پردازش کنه. این راهنما رو قبل از حرکت بخون.','Set the command language in Settings → Playback & sound. Your speech provider may process audio online. Read this guide while parked.')}</p>`+
 (dialog.classList.contains('screen')?btn('tryVoice',icon('mic')+L('امتحان کن','Try a command'),'primary wide'):''))
}
function privacyPanel(){
 const items=en?[
 ['On your phone','The library, saved sites, recent searches, likes, play counts and queue stay on this device. Clear searches and play counts separately in Settings. Removing the app does not remove exported files or public downloads.'],
 ['Clipboard','When suggestions are enabled, opening or returning to Sites checks the current clip locally. You can also tap Paste. A suggested address is not saved or sent by the suggestion. Scanning contacts the site and may save the address.'],
 ['Online services','Search terms and variants go directly to selected music sites or catalogues. Those sites can see your IP address. Lyrics lookup sends title and artist to LRCLIB and relevant sites. LRCLIB can also receive album and duration or a chosen recording ID. Automatic lookup is opt-in and pauses in private mode. Identifying a pasted link contacts its provider. Streaming and downloads contact the file host.'],
 ['Search knowledge','NavaChin checks the knowledge version on first setup and when you sync. It does not receive your search terms. Optional reports contain aggregate statistics, repeated problems or domain suggestions and use a random key that changes every 14 days. Personal domains require separate permission. Separate switches allow page layout markers and daily counts of access, track extraction and streaming. No page URLs or track names are reported. Private mode and opting out clear pending reports.'],
 ['Sound & files','Speech recognition runs on request through your phone’s provider, which may send audio online. With microphone permission, the optional wave analyzes player output locally. The file picker grants selected files only. Optional music access reads the Android music index locally and saves chosen entries. Backups are plain JSON.'],
 ['Home screen widgets','Playlist names and counts are cached locally for display. Widgets can show track names and covers on your home screen. With your consent, voice search uses web sources if the library has no match.'],
 ['Cafe Bazaar','Ratings and reviews are submitted in Bazaar. When you tap Share, Android offers to send the public app link to an app you choose.'],
 ['Credits & brand','Keep the MIT copyright and license in distributed copies. Do not publish the official NavaChin app or reuse its branding without crediting Mehdi Eslami / mage.code. Do not present forks as official.']
 ]:[
 ['روی گوشی خودت','کتابخانه، منابع، جست‌وجوها، محبوب‌ها، دفعات پخش و صف روی گوشی ذخیره می‌شن. سابقهٔ جست‌وجو و آمار پخش رو می‌تونی جداگانه در تنظیمات پاک کنی. با حذف برنامه، دانلودهای عمومی و بکاپ‌ها باقی می‌مونن.'],
 ['کلیپ‌بورد','اگر پیشنهاد لینک روشن باشه، موقع ورود یا برگشت به منابع، محتوای فعلی کلیپ‌بورد روی گوشی بررسی می‌شه. پیشنهاد و جای‌گذاری، لینک رو ذخیره یا ارسال نمی‌کنن. با بررسی لینک، برنامه به سایت وصل می‌شه و ممکنه آدرس ذخیره بشه.'],
 ['ارتباط با اینترنت','عبارت جست‌وجو و شکل‌های مشابهش مستقیم به منابع موسیقی منتخب می‌رسه. این سایت‌ها آدرس IP تو رو می‌بینن. برای متن آهنگ، نام خواننده و عنوان به LRCLIB و منابع مرتبط فرستاده می‌شه. LRCLIB ممکنه نام آلبوم و مدت یا شناسهٔ نسخهٔ انتخابی رو هم دریافت کنه. جست‌وجوی خودکار با انتخاب تو روشن می‌شه و در حالت خصوصی متوقفه. شناسایی لینک، پخش و دانلود هم به سایت مربوط وصل می‌شن.'],
 ['دانش جست‌وجو','نواچین موقع راه‌اندازی اولیه و همگام‌سازی، نسخهٔ دانش رو بررسی می‌کنه و متن جست‌وجوت رو دریافت نمی‌کنه. با اجازهٔ تو، آمار کلی، خطاهای تکراری یا پیشنهاد دامنه با یک شناسهٔ تصادفی فرستاده می‌شن که هر ۱۴ روز عوض می‌شه. پیشنهاد سایت شخصی اجازهٔ جداگانه می‌خواد. برای نشانه‌های قالب و آمار روزانهٔ دسترسی، استخراج و پخش دو اجازهٔ جدا می‌گیریم. نشانی صفحه و نام اثر ارسال نمی‌شن. حالت خصوصی یا لغو مشارکت گزارش‌های در انتظار رو پاک می‌کنه.'],
 ['صدا و فایل‌ها','سرویس گفتار گوشی فقط با درخواست تو باز می‌شه و ممکنه صدا رو آنلاین پردازش کنه. جلوه‌های صوتی با مجوز میکروفون، صدای پخش‌کننده رو روی گوشی تحلیل می‌کنن. انتخاب تکی با فایل‌منیجر ممکنه. با مجوز موسیقی، فهرست آهنگ‌ها روی گوشی خونده می‌شه و موارد انتخابی ذخیره می‌شن. فایل پشتیبان رمزگذاری نمی‌شه.'],
 ['ویجت‌های صفحه اصلی','اسم و تعداد قطعه‌های هر پلی‌لیست برای ویجت روی گوشی ذخیره می‌شن. نام آهنگ و کاور ممکنه روی صفحه اصلی دیده بشن. اگه آهنگ پیدا نشه، ویجت صوتی با اجازهٔ تو از جست‌وجوی وب استفاده می‌کنه.'],
 ['کافه‌بازار','امتیاز و نظر رو در بازار ثبت می‌کنی. با زدن دکمهٔ اشتراک‌گذاری، لینک عمومی نواچین به برنامه‌ای که خودت انتخاب می‌کنی فرستاده می‌شه.'],
 ['نام سازنده و برند','در نسخه‌های توزیع‌شده، متن مجوز MIT و حق نشر رو حفظ کن. بازنشر نسخه رسمی یا استفاده از هویت بصری نواچین بدون ذکر مهدی اسلامی و mage.code ممنوعه. نسخه تغییر‌یافته رو رسمی معرفی نکن.']];
 detailsPanel(L('حریم خصوصی و حقوق سازنده','Privacy & credits'),items.map(([t,s])=>`<article><b>${t}</b><p>${s}</p></article>`).join(''))
}
function switchDock(next){
 const animate=next!==folded()&&!dockPanel.hidden&&!dialog.open&&!nova.calm&&!reduced.matches&&!document.hidden;
 const from=animate&&dockPanel.getBoundingClientRect();
 const skin=animate&&getComputedStyle(dockPanel).background;
 document.body.classList.toggle('folded',next);placeDock();
 if(!from||!from.width)return;
 glide?.cancel();
 const to=dockPanel.getBoundingClientRect();
 if(!to.width)return;
 // Animate an empty shell. The cover and controls always keep their aspect ratio.
 const shell=document.createElement('div');
 shell.className='dockMorph';shell.setAttribute('aria-hidden','true');
 shell.style.background=skin;
 document.body.append(shell);
 const frame=(r,round)=>({width:r.width+'px',height:r.height+'px',transform:'translate3d('+r.left+'px,'+r.top+'px,0)',borderRadius:round?'50px':'23px'});
 const time=next?370:300;
 const morph=shell.animate([frame(from,!next),frame(to,next)],{duration:time,easing:'cubic-bezier(.27,.75,.22,1)',fill:'forwards'});
 glide=dockPanel.animate([{opacity:0},{opacity:0,offset:.46},{opacity:1,transform:'scale(1.035)',offset:.83},{opacity:1,transform:'scale(1)'}],{duration:time});
 const clean=()=>{morph.cancel();shell.remove()};
 glide.onfinish=glide.oncancel=clean
}
function validFolder(name){return !(typeof name!=='string'||name.length>128||/[\\/<>\x00-\x1f]/.test(name)||/^\.\.?$/.test(name))}

function showLoop15(){
 if(!now.title||!now.ready)return toast(L('اول یک آهنگ پخش کن.','Play a track first.'));
 detailsPanel(L('تکرار بخشی از آهنگ','Loop a section'),'<div id="repeat15"><p>'+L('به ابتدای بخش دلخواه برو و A رو بزن. وقتی به انتها رسیدی B رو بزن. برای پخش عادی، لغو رو انتخاب کن.','Tap A at the start and B at the end. Clear to resume normal playback.')+'</p><input id="seek16" type="range" dir="ltr" min="0" max="'+now.duration+'" value="'+now.ms+'" aria-label="'+L('زمان پخش','Playback position')+'">'+btn('music',icon(now.playing?'pause':'play')+L('پخش یا مکث','Play or pause'),'wide','toggle')+'<div dir="ltr" id="loopReadout"></div><div class="row" dir="ltr">'+btn('loopMark',L('شروع A','Set A'),'fill','a')+btn('loopMark',L('پایان B','Set B'),'fill','b')+btn('loopMark',L('لغو','Clear'),'fill','clear')+'</div></div>');
 $('#seek16').onchange=e=>seekTo(+e.target.value);
 loopReadout()
}
// Display and lyric queries only. Keep the same cases as NoticeLabels.clean.
// Remove full URLs before handles, then any domain fragments left by ID3 tags.
function clean15(v){
 if(!v)return '';
 return String(v).slice(0,1024).replace(/[\x00-\x1f\u200b\u200e\u200f\u202a-\u202e\u2066-\u2069]/g,' ').trim()
  .replace(/\.(?:mp3|m4a|ogg|flac|wav|opus|aac|wma|mp4)$/gi,'')
  .replace(/(?:https?:\/\/|www\.)[^\s\])}]+|(?:[a-z0-9][a-z0-9-]{0,62}\.){1,5}(?:ir|com|net|org|info|co|io|me|music|biz|cc|app|site|download|xyz|tv|pro|in|to|top|media|online|us|de|uk|ly|ws|mobi)\b(?:\/[^\s\])}]*)?/gi,' ')
  .replace(/(^|[\s|•·(\[{–—-])@[a-z0-9_][a-z0-9_.-]*/gi,'$1')
  .replace(/(^|[^a-z0-9\u0600-\u06ff])(?:up[ _-]?musics?|music[ _-]?viral|musics?[-_ ]?fa|musicdel|sevilmusic|musico|music[ _-]?af|download1music|melovaz|rozmusic|beh[ _-]?musics?|آپ[ ‌_-]?موزیک|موزیک[ ‌_-]?فا)(?![a-z0-9\u0600-\u06ff])/gi,'$1')
  .replace(/(^|[\s|@(\[{–—-])\.\s*(?:com|ir|net|org|info|co|biz|me|music|cc|site|xyz|online)\b/gi,'$1')
  .replace(/(?:download(?:ed)? (?:from|at)|free download|دانلود (?:آهنگ|اهنگ|موزیک|از)|پخش اختصاصی(?: از)?|کانال تلگرام|کانال رسمی|تلگرام|اینستاگرام|telegram)(?:\s*[:|–-])?(?=\s|$)/gi,' ')
  .replace(/\[[\s@|]*\]|\([\s@|]*\)|\{[\s@|]*\}/gi,' ').replace(/\s+/g,' ')
  .replace(/(^|\s)[@＠]+(?=\s|$)/g,'$1').replace(/\s+(?:\.{3,}|…)\s*$/,'')
  .replace(/^[\s@＠|:•·_–—~-]+|[\s@＠|:•·_–—~-]+$/g,'').replace(/\s{2,}/g,' ')
}
function download15(j){
 if(!j)return L('دانلود نشده','Not downloaded');
 if(j.state!=='running')return j.state==='done'?L('دانلود شده','Downloaded'):stateNames()[j.state]||'';
 const pct=downloadPercent(j),label=L('در حال دانلود','Downloading');
 return label+' · <bdi dir="ltr" class="rowPercent">'+downloadLabel15(j,pct)+'</bdi>'+
  '<progress aria-label="'+label+'" max="100"'+(pct==null?'':' value="'+pct+'"')+'></progress>'
}
function downloadLabel15(j,pct){
 return pct==null?(bytes(Math.max(0,+j.bytes||0))||L('در انتظار حجم','Size pending')):pctLabel(pct)
}
function coverTip15(){return L('برای باز کردن تنظیمات کاور، تصویر آهنگ رو سه ثانیه نگه دار.','Hold the artwork for 3 seconds to change effects.')}
function design15(){
 const current=get('design15','auto');
 pop(L('طرح پخش در خانه','Home player design'),'<p class="tip15">'+L('برای تغییر طرح، کارت پخش رو ۲ ثانیه نگه دار. حرکت با مکث آهنگ متوقف می‌شه.','Hold the player card for 2 seconds. Motion pauses with playback.')+'</p><div class="themes15">'+[
 ['auto',L('کاور یا کاست','Cover or tape'),'palette'],['tape',L('نوار کاست','Cassette'),'note'],['record',L('صفحهٔ گردان','Turntable'),'play'],['bars',L('موج رنگی','Color waves'),'wave']
 ].map(([v,n,k])=>btn('choose15',icon(k)+n+(current===v?icon('check'):''),current===v?'active':'',v)).join('')+'</div>')
}
