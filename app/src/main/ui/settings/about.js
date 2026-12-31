function about(){
 if(!dialog.open||!dialog.classList.contains('preferences'))return aboutBody(pop);
 aboutBody((t,body)=>{
  acceptAction=null;
  accessDialog.innerHTML=`<h2 id="accessHeading">${t}</h2>${body}${btn('later',L('بازگشت','Back'),'wide')}`;
  accessDialog.showModal();accessDialog.scrollTop=0
 })
}
function rateText(){return L('امتیاز و نظر در بازار','Rate on Cafe Bazaar')}
function bazaarUnavailable(url){
 detailsPanel(rateText(),'<p>'+L('بازار یا مرورگر روی گوشی باز نشد. برای ثبت نظر، نواچین رو در بازار جست‌وجو کن.','Could not open Bazaar or a browser. Search for NavaChin in Cafe Bazaar to leave a review.')+'</p><p dir="ltr" class="marketURL">'+esc(url)+'</p>')
}
function aboutBody(show){
 show(appVersionLabel,`<div class="marketIntro"><svg class="mark603" viewBox="-90 -90 180 180" aria-hidden="true"><use href="#symbol603"/></svg><b>${L('نواچین','NavaChin')}</b><small>${L('مهدی اسلامی','Mehdi Eslami')} · mage.code</small>
 <p>${L('کدوم بخش نواچین برات مفید بود؟ کجا به مشکل خوردی؟ نظرت کمک می‌کنه نسخهٔ بعدی رو بهتر بسازم.','What worked well and what could be better? Your feedback helps me improve NavaChin.')}</p></div>
 ${btn('rateBazaar',icon('star')+rateText(),'marketRate wide')}
 ${btn('share',icon('paper')+L('معرفی نواچین به دوستان','Share NavaChin'),'wide')}
 ${btn('privacy',icon('info')+L('حریم خصوصی و حقوق سازنده','Privacy & credits'),'wide')}
 ${btn('support',L('گزارش مشکل در تلگرام','Report via Telegram'),'wide')}
 <div class="marketContact">${btn('link','@mage.code','text',0)}${btn('link','mehdieslami.ir','text',1)}</div>
 <small>${L('فقط آهنگ‌هایی رو پخش یا دانلود کن که اجازهٔ استفاده ازشون رو داری.','Only play or download music you have permission to use.')}</small>`)
}
const jobError=j=>({no_audio:L('فایل صدای AAC قابل ذخیره نداره','No supported AAC track'),space:L('فضای خالی برای ذخیره کافی نیست','Insufficient storage'),storage:L('ذخیره در پوشه موسیقی انجام نشد','Could not save to Music'),format:L('فایل صوتی معتبر نیست','Invalid audio'),network:L('اتصال به منبع برقرار نشد','Connection failed'),incomplete:L('فایل ناقص دریافت شد','Incomplete transfer'),unknown_size:L('حجم فایل بدون مشخصات از ۴ گیگ بیشتر شد','Unknown-size stream exceeded 4 GiB')})[j.error]||j.error;
// Downloads share one scrollable list. The network service owns scheduling and byte counters.
