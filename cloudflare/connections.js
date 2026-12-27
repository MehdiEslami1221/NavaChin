let monitorToken=0,monitorTimer=0,monitorUntil=0,connectionData=null,rangeDays=7;
const syncClock=ms=>new Date(ms).toLocaleString('fa-IR',{timeZone:'Asia/Tehran',hour12:false});
const syncVolume=n=>n<1024?fa(n)+' بایت':fa(Math.round(n/102.4)/10)+' کیلوبایت';
const syncStatus={200:'بسته ارسال شد',204:'دانش به‌روز است',400:'درخواست نامعتبر',409:'نسخهٔ گوشی جلوتر است',415:'قالب نامعتبر',503:'سرویس در دسترس نبود'};
function leaveTraffic(){
 clearTimeout(monitorTimer);monitorToken++;
 monitorUntil=0;connectionData=null;
}
function trafficPanel(){
 return '<section><h2>همگام‌سازی نواچین · V5</h2><p class="hint">نمایش زنده را شروع کن، سپس در برنامه «همگام‌سازی» را بزن.</p><div class="bar"><button type="button" class="primary" id="watchButton" disabled>شروع نمایش زنده</button><button type="button" id="refreshTraffic">تازه‌سازی آمار</button></div><small role="status" id="watchState">در حال دریافت آمار…</small><div id="lastSync"></div></section><div id="liveSync"></div><section><h2>آمار درخواست‌ها</h2><div class="period"><button data-days="7">۷ روز</button><button data-days="30">۳۰ روز</button></div><div id="syncSummary"></div><p class="hint">زمان‌ها به وقت تهران است. حجم، اندازهٔ بدنهٔ پاسخ پیش از فشرده‌سازی است. ارسال پاسخ، ذخیرهٔ موفق روی گوشی را تأیید نمی‌کند.</p></section>';
}
function syncEvent(e){
 const version=v=>v==null?'—':fa(v);
 const ok=e.status===200||e.status===204;
 return '<div class="syncEvent"><div><b>'+syncClock(e.at)+'</b><span class="tag '+(ok?'':'off')+'">'+fa(e.status)+' · '+(syncStatus[e.status]||'خطا')+'</span></div><small>نسخهٔ درخواستی '+version(e.requested)+' · نسخهٔ سرور '+version(e.served)+' · '+syncVolume(e.bytes)+'</small></div>';
}
function trafficChart(){
 if(!connectionData||!$('#syncSummary'))return;
 const {days,day,cap}=connectionData;
 const counts=Array.from({length:rangeDays},(_,i)=>{
  const d=day-rangeDays+1+i;
  const r=days.find(x=>x.day===d)||{sent:0,unchanged:0,failed:0,bytes:0};
  return {...r,day:d,ok:r.sent+r.unchanged,total:r.sent+r.unchanged+r.failed};
 });
 const sum=k=>counts.reduce((s,d)=>s+d[k],0),peak=Math.max(1,...counts.map(d=>d.total));
 document.querySelectorAll('[data-days]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.days)===rangeDays)));
 const fmt=d=>new Date(d*86400000).toLocaleDateString('fa-IR',{timeZone:'UTC',month:'numeric',day:'numeric'});
 $('#syncSummary').innerHTML='<div class="grid">'+[['درخواست',sum('total')],['پاسخ موفق',sum('ok')],['خطا',sum('failed')]].map(([k,v])=>'<div class="card"><small>'+k+'</small><strong>'+fa(v)+'</strong></div>').join('')+'</div>'+
 '<p class="hint">'+fa(sum('sent'))+' بسته · '+fa(sum('unchanged'))+' به‌روز · '+syncVolume(sum('bytes'))+'</p>'+
 (sum('total')?'<div class="syncBars">'+counts.map(d=>'<div title="'+fmt(d.day)+' · '+fa(d.total)+'"><i style="height:'+100*d.failed/peak+'%"></i><b style="height:'+100*d.ok/peak+'%"></b></div>').join('')+'</div><div class="scale"><small>'+fmt(counts[0].day)+'</small><small>امروز</small></div><small>سبز برای پاسخ موفق و قرمز برای خطا</small>':'<p class="empty">در این بازه درخواستی ثبت نشده است.</p>')+
 '<details><summary>جزئیات روزانه</summary>'+counts.reverse().map(d=>actionRow(fmt(d.day),fa(d.ok)+' موفق · '+fa(d.failed)+' خطا',syncVolume(d.bytes))).join('')+'</details>'+
 (counts.some(d=>d.total>=cap)?'<p class="hint">ثبت آمار در یک یا چند روز به سقف '+fa(cap)+' رسیده است. آمار آن روزها کامل نیست.</p>':'');
}
function drawTraffic(){
 const d=connectionData,active=Date.now()<monitorUntil;
 $('#watchButton').disabled=false;
 $('#watchButton').textContent=active?'توقف نمایش زنده':'شروع نمایش زنده';
 $('#watchState').textContent=active?'● زنده · '+fa(Math.ceil((monitorUntil-Date.now())/1000))+' ثانیه باقی مانده':'آخرین بررسی پنل · '+syncClock(d.now);
 $('#lastSync').innerHTML='<h3>آخرین درخواست ثبت‌شده</h3>'+(d.latest?syncEvent(d.latest):'<small>در ۳۰ روز اخیر درخواستی ثبت نشده است.</small>');
 $('#liveSync').innerHTML=active?'<section><h2>درخواست‌های این نوبت</h2>'+(d.recent.map(syncEvent).join('')||'<p class="empty">منتظر همگام‌سازی برنامه…</p>')+'</section>':'';
 trafficChart();
}
async function readTraffic(action){
 if(tab!==10||!key)return;
 const token=++monitorToken;
 clearTimeout(monitorTimer);
 const start=Date.now();
 if(action==='watchStart'||action==='watchStop')$('#watchButton').disabled=true;
 $('#refreshTraffic').disabled=true;
 try{
  const result=await api(action);
  if(token!==monitorToken||tab!==10)return;
  if(action==='watchStop'){monitorUntil=0;connectionData.recent=[];connectionData.now=result.now}
  else{
   connectionData=result;
   if(action==='watchStart')monitorUntil=start+300000;
   if(!result.expires)monitorUntil=0;
   else monitorUntil=Math.min(monitorUntil,start+Math.max(0,result.expires-result.now));
  }
  drawTraffic();
 }catch(e){
  if(token!==monitorToken||tab!==10)return;
  $('#watchState').textContent='دریافت آمار انجام نشد. دوباره تلاش کن.';
  $('#watchButton').disabled=false;
 }
 $('#refreshTraffic').disabled=false;
 if(monitorUntil>Date.now()){
  monitorTimer=setTimeout(()=>{
   if(token!==monitorToken)return;
   if(Date.now()>=monitorUntil){monitorUntil=0;drawTraffic();return}
   readTraffic('traffic');
  },Math.min(5000,monitorUntil-Date.now()));
 }
}
document.addEventListener('click',event=>{
 if(tab!==10)return;
 const b=event.target.closest('button');
 if(!b)return;
 if(b.id==='watchButton')readTraffic(Date.now()<monitorUntil?'watchStop':'watchStart');
 if(b.id==='refreshTraffic')readTraffic('traffic');
 if(b.dataset.days){rangeDays=Number(b.dataset.days);trafficChart()}
});
