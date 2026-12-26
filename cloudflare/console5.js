let focus5='',queue5=[];
const terms5={structure:'تغییر ساختار',empty:'نتایج خالی',timeout:'پاسخ دیرهنگام',dns:'اختلال دامنه',restricted:'محدودیت دسترسی',rate:'محدودیت درخواست',server:'خطای سرور',redirect:'انتقال دامنه',discover:'کشف منبع',recovered:'بهبود',regression:'افت پس از اصلاح',unreachable:'ارتباط ناموفق'};
function suggestions(){
 const {events,probes,rejected}=state.v5;
  return [...events,...probes.flatMap(x=>[x.result.candidate,...(x.result.links||[])].filter(Boolean).map(candidate=>({host:x.host,candidate,kind:candidate===x.result.candidate?'redirect':'discover'})))].filter((x,i,all)=>x.candidate&&!p.hosts.includes(x.candidate)&&!rejected.includes(x.candidate)&&all.findIndex(y=>y.candidate===x.candidate&&y.host===x.host)===i);
}
function console5(){
 const {events,probes,rejected,used}=state.v5;
 if(!p.hosts.includes(focus5))focus5=p.hosts.find(h=>!p.disabled.includes(h))||p.hosts[0];
 const h=focus5,s=p.profiles?.[h],probe=probes.find(x=>x.host===h),r=probe?.result;
 const opts=(pairs,current)=>pairs.map(([value,name])=>'<option value="'+value+'" '+(current===value?'selected':'')+'>'+name+'</option>').join('');
 const bdi=t=>'<bdi dir="ltr">'+escapeText(t)+'</bdi>';
 const empty='<p class="hint">هنوز موردی ثبت نشده است.</p>';
 if(tab===9){
  queue5=suggestions();
  return '<section><h2>منابع پیشنهادی</h2><p class="hint">پیش از تأیید، مالکیت دامنه، مجوز استفاده و کیفیت نتایج را بررسی کن. انتقال، سابقه منبع قبلی را حفظ می‌کند.</p>'+
   (queue5.map((x,i)=>actionRow(bdi(x.candidate),terms5[x.kind]+' · '+bdi(x.host)+' · '+(x.n?fa(x.n)+' گزارش':'بررسی سرور'),(x.kind==='redirect'?btn('move5','انتقال',i):btn('add5','افزودن',i))+btn('reject5','رد',i,'danger'))).join('')||empty)+'</section>';
 }
 const ruleNames={title:'عنوان',artist:'خواننده',cover:'کاور',published:'تاریخ',track:'صفحه اثر'};
 const ruleRows=Object.keys(ruleNames).map(k=>'<div class="rule"><span>'+ruleNames[k]+'</span><div><small>فعلی</small>'+bdi(s?.rules[k]||'—')+'</div><div><small>پیشنهادی</small>'+bdi(r?.rules?.[k]||'—')+'</div></div>').join('');
 const customApi=['itunes.apple.com','archive.org','api.openverse.org'].includes(h);
 const stale=probe&&(probe.base!==state.version||probe.checked<state.day-7);
 const same=JSON.stringify(s?.rules||{})===JSON.stringify(r?.rules||{});
 const hint=!probe?'':r.failure?'بررسی کامل نشد. '+escapeText(terms5[r.failure]||r.failure):stale?'برای دریافت پیشنهاد معتبر، بررسی را تکرار کن.':!r.rules?.title?'عنوان مشترک پیدا نشد. سه نمونهٔ متفاوت را امتحان کن.':same?'الگوی فعلی با نمونه‌ها هماهنگ است.':'پیشنهاد آماده است. قبل از تأیید، فیلدهای جدید و حذف‌شده را مقایسه کن.';
 return '<section><details><summary>تنظیم ترمیم و تازگی آهنگ‌ها</summary><div class="bar"><label>انتشار الگو <select id="mode5">'+opts([['manual','دستی'],['semi','نیمه‌خودکار'],['auto','خودکار']],p.mode||'semi')+'</select></label><label>زمان نصف شدن امتیاز تازگی <select id="age5">'+opts([7,14,30,60,90].map(n=>[n,fa(n)+' روز']),p.halfLife||30)+'</select></label></div><p class="hint">نیمه‌خودکار فقط الگوی خالی را با دادهٔ استاندارد تکمیل می‌کند. خودکار جایگزینی سازگار را هم پس از دو بررسی یکسان می‌پذیرد. تغییر دامنه همیشه دستی است.</p></details></section>'+
 '<section><h2>بررسی منبع</h2><select dir="ltr" id="pick5">'+opts(p.hosts.map(t=>[t,t]),h)+'</select><p>نسخه '+fa(s?.rev||1)+' · '+(p.disabled.includes(h)?'خاموش':'فعال')+' · '+(probe?date(probe.checked):'بررسی نشده')+'</p>'+
 (s?.former?.length?'<p>دامنه‌های قبلی '+s.former.map(bdi).join('، ')+'</p>':'')+
 (customApi?'<p class="hint">این منبع رابط اختصاصی دارد و نیازی به ثبت نمونهٔ صفحه ندارد.</p>':
 '<p class="hint">سه لینک عمومی از همین سایت را جداگانه یا یکجا در کادر اول بچسبان. فقط مسیر صفحه‌ها برای بررسی دوره‌ای ذخیره می‌شود.</p>'+
 [0,1,2].map(i=>'<input style="width:100%;margin-bottom:6px" dir="ltr" aria-label="مسیر '+fa(i+1)+'" id="path'+i+'" autocomplete="off" autocapitalize="off" placeholder="/track/'+(i+1)+'" value="'+escapeText(probe?.paths[i]||'')+'">').join('')+
 '<small id="sampleStatus" role="status"></small><div class="bar">'+btn('probe5',probe?'بررسی دوباره':'شروع بررسی','','primary')+(probe?btn('stop5','توقف بررسی'):'')+'</div>'+
 '<p class="hint">'+hint+'</p>'+
 ((r?.rules||s?.last)?'<details '+(r?.rules?.title&&!same?'open':'')+'><summary>مقایسهٔ الگوها</summary>'+ruleRows+'</details>':'')+'<div class="bar">'+(r?.rules?.title&&!same&&!stale?btn('apply5','تأیید پیشنهاد','','primary'):'')+(s?.last?btn('back5','بازگردانی الگو'):'')+'</div>')+
 '<details id="more5"><summary>تنظیمات پیشرفته و تغییر دامنه</summary><p class="hint">اگر جست‌وجوی سایت عوض شده، مسیر جدید را وارد کن. برای جای عبارت جست‌وجو از {q} استفاده کن. برای بازگشت به مسیر پیش‌فرض کادر را خالی و ثبت کن.</p><p>مسیر جست‌وجو</p><div class="bar"><input id="route5" class="grow" dir="ltr" value="'+escapeText(s?.search||'')+'" placeholder="/?s={q}">'+btn('route5','ثبت مسیر')+'</div>'+
 '<p class="hint">انتقال فقط برای دامنهٔ رسمی جدید است و بلافاصله منتشر می‌شود.</p><div class="bar"><input id="domain5" class="grow" dir="ltr" placeholder="new.example.com">'+btn('domain5','انتقال دامنه')+'</div></details></section>'+
 '<section><h2>رخدادهای ۱۴ روز اخیر</h2><small>امروز '+fa(used)+' از ۲۰۰ گزارش خرابی و کشف</small><progress max="200" value="'+used+'"></progress>'+
 (events.map(x=>actionRow(bdi(x.host),terms5[x.kind]+' · '+date(x.recent),fa(x.n))).join('')||empty)+'</section>';
}
document.addEventListener('change',e=>{
 const t=e.target;
 if(t.id==='pick5'){focus5=t.value;render();$('#pick5').scrollIntoView({block:'center'})}
 if(t.id==='mode5'){p.mode=t.value;changed(false)}
 if(t.id==='age5'){p.halfLife=Number(t.value);changed(false)}
});
function handle5(a,i){
 const host=focus5,entry=queue5[i],probe=state.v5.probes.find(x=>x.host===host);
 if(a==='route5'){
  const search=$('#route5').value.trim();
  if(search&&(!/^\/[a-zA-Z0-9_/-]{0,60}\?[a-zA-Z]{1,24}=\{q\}$/.test(search)||search.startsWith('//')))return toast('نمونه مسیر مجاز /?s={q}');
  const s=((p.profiles??={})[host]??={id:host,former:[],rev:1,rules:{}});
  s.rev++;s.search=search;changed(false);toast('مسیر ثبت شد. برای اعمال، انتشار را بزن.');return;
 }
 if(dirty)return toast('ابتدا تغییرات را منتشر یا لغو کن');
 if(a==='add5'){
  if(p.hosts.length>=80)return toast('سقف فهرست ۸۰ منبع است');
  if(confirm('اعتبار و مجوز منبع را تأیید می‌کنی؟')){p.hosts.push(entry.candidate);changed()}
  return;
 }
 if(a==='move5'||a==='domain5'){
  const from=a==='move5'?entry.host:host,candidate=a==='move5'?entry.candidate:$('#domain5').value.trim().toLowerCase();
  return run(()=>publish('move5',{host:from,candidate},'مالکیت و انتقال رسمی از '+from+' به '+candidate+' تأیید شده است؟'));
 }
 if(a==='apply5'||a==='back5')return run(()=>publish(a,{host,rules:probe?.result.rules},'الگو به عنوان نسخه جدید منتشر شود؟'));
 const paths=a==='probe5'?sampleStatus():undefined;
 if(paths&&(paths.includes('')||new Set(paths).size!==3))return;
 if(confirm(a==='probe5'?'بررسی دوره‌ای این سه صفحه مجاز است؟':a==='stop5'?'مسیرهای ذخیره‌شده حذف و بررسی دوره‌ای متوقف شود؟':'این پیشنهاد از فهرست حذف شود؟'))run(async()=>{
  const response=await api(a,{host,paths,candidate:a==='reject5'?entry?.candidate:undefined});await load();toast(a==='probe5'?(response.failure?'مسیرها ثبت شدند. نتیجهٔ بررسی را ببین.':'بررسی کامل شد'):a==='stop5'?'بررسی دوره‌ای متوقف شد':'پیشنهاد رد شد');
 });
}
