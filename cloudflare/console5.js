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
 const hint=!probe?'':r.failure?escapeText(issue5(r.failure)):stale?'برای دریافت پیشنهاد معتبر، بررسی را تکرار کن.':!r.rules?.title?'عنوان مشترک پیدا نشد. سه نمونهٔ متفاوت را امتحان کن.':same?'الگوی فعلی با نمونه‌ها هماهنگ است.':'پیشنهاد آماده است. قبل از تأیید، فیلدهای جدید و حذف‌شده را مقایسه کن.';
 return '<section><details><summary>تنظیم ترمیم و تازگی آهنگ‌ها</summary><div class="bar"><label>انتشار الگو <select id="mode5">'+opts([['manual','دستی'],['semi','نیمه‌خودکار'],['auto','خودکار']],p.mode||'semi')+'</select></label><label>زمان نصف شدن امتیاز تازگی <select id="age5">'+opts([7,14,30,60,90].map(n=>[n,fa(n)+' روز']),p.halfLife||30)+'</select></label></div><p class="hint">نیمه‌خودکار فقط الگوی خالی را با دادهٔ استاندارد تکمیل می‌کند. خودکار جایگزینی سازگار را هم پس از دو بررسی یکسان می‌پذیرد. تغییر دامنه همیشه دستی است.</p></details></section>'+
 '<section><h2>بررسی منبع</h2><select dir="ltr" id="pick5">'+opts(p.hosts.map(t=>[t,t]),h)+'</select><p>نسخه '+fa(s?.rev||1)+' · '+(p.disabled.includes(h)?'خاموش':'فعال')+' · '+(probe?date(probe.checked):'بررسی نشده')+'</p>'+
 (s?.former?.length?'<p>دامنه‌های قبلی '+s.former.map(bdi).join('، ')+'</p>':'')+
 (customApi?'<p class="hint">این منبع رابط اختصاصی دارد و نیازی به ثبت نمونهٔ صفحه ندارد.</p>':
 '<p class="hint">سه لینک عمومی از همین سایت را جداگانه یا یکجا در کادر اول بچسبان. فقط مسیر صفحه‌ها برای بررسی دوره‌ای ذخیره می‌شود.</p>'+
 [0,1,2].map(i=>'<input style="width:100%;margin-bottom:6px" dir="ltr" aria-label="مسیر '+fa(i+1)+'" id="path'+i+'" autocomplete="off" autocapitalize="off" placeholder="/track/'+(i+1)+'" value="'+escapeText(readable5(probe?.paths[i]||''))+'">').join('')+
 '<small id="sampleStatus" role="status"></small><div class="bar">'+btn('probe5',probe?'بررسی دوباره':'شروع بررسی','','primary')+(probe?btn('stop5','توقف بررسی'):'')+'</div>'+
 '<p class="hint">'+hint+'</p>'+sampleResult5(probe)+liveHealth5(h,probe)+
 ((r?.rules||s?.last)?'<details '+(r?.rules?.title&&!same?'open':'')+'><summary>مقایسهٔ الگوها</summary>'+ruleRows+'</details>':'')+'<div class="bar">'+(r?.rules?.title&&!same&&!stale?btn('apply5','تأیید پیشنهاد','','primary'):'')+(s?.last?btn('back5','بازگردانی الگو'):'')+'</div>')+
 (customApi?'':'<details id="categoryPanel"><summary>بررسی جداگانهٔ فهرست یا دسته‌بندی</summary><p class="hint">برای تشخیص نوع صفحه و دسترسی سرور، مسیر عمومی مثل /remix/ را وارد کن. این بررسی یک‌باره است و سه نمونه یا الگوی فعلی را تغییر نمی‌دهد.</p><div class="bar"><input id="categoryPath" dir="ltr" class="grow" placeholder="/remix/">'+btn('diagnose5','بررسی صفحه')+'</div><div id="categoryResult" role="status"></div></details>'+received5(h))+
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
 if(a==='diagnose5'){
  const path=normalizePath($('#categoryPath').value,host);
  if(!path||p.disabled.includes(host)||!state.pack.hosts.includes(host))return toast('مسیر عمومی یک منبع فعال و منتشرشده را وارد کن');
  if(!confirm('بررسی این صفحهٔ عمومی مجاز است؟'))return;
  return run(async()=>{
   const r=await api(a,{host,path});
   $('#categoryResult').innerHTML=reportCard5(path,r);
  });
 }
 if(a==='pattern5'){
  const g=state.v5.patterns[i];
  if(g?.host===host)return run(()=>publish(a,{host,rules:JSON.parse(g.pattern)},'گزارش‌ها هویت مستقل کاربران را ثابت نمی‌کنند. الگو را بررسی کرده‌ای و انتشار را تأیید می‌کنی؟'));
  return;
 }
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

const pageNames5={track:'صفحهٔ اثر',category:'دسته‌بندی',search:'نتایج جست‌وجو',remix:'فهرست ریمیکس',unknown:'نوع نامشخص'};
function readable5(path){
 try{
  const decoded=decodeURI(path);
  return /[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/.test(decoded)?path:decoded;
 }catch{return path}
}
function issue5(code){
 return ({
  'http-403':'دسترسی سرور رد شد. علت دقیق از کد ۴۰۳ مشخص نیست.',
  'http-401':'دسترسی نیاز به مجوز دارد. فقط صفحهٔ عمومی را ثبت کن.',
  'http-404':'صفحه پیدا نشد. نشانی را بررسی کن.',
  'http-429':'تعداد درخواست‌ها زیاد است. تا پایان مهلت سایت صبر کن.',
  'http-500':'خطای داخلی سایت. بعداً بررسی کن.',
  'http-503':'سایت موقتاً در دسترس نیست.',
  'redirect':'انتقال به نشانی دیگر. مقصد رسمی را بررسی کن.',
  'challenge':'نشانهٔ ورود یا تأیید دسترسی دیده شد. تحلیل متوقف شد.',
  'nonhtml':'پاسخ صفحهٔ وب نبود. لینک صفحهٔ اثر را وارد کن.',
  'skipped':'برای رعایت محدودیت سایت بررسی نشد.',
  'unreachable':'ارتباط برقرار نشد. علت شبکه یا دامنه مشخص نیست.',
  'timeout':'مهلت پاسخ تمام شد. بعداً بررسی کن.',
  'listing':'نمونه‌ها شامل فهرست هستند. برای الگوی اثر، سه صفحهٔ اختصاصی انتخاب کن.'
 })[code]||('پاسخ ناموفق · '+code);
}
function reportCard5(path,row,index=''){
 const kind=pageNames5[row.kind]||pageNames5.unknown;
 const status=row.status?' · '+fa(row.status):'';
 return '<div class="pageReport"><div><strong>'+index+kind+(row.evidence==='html'?'':row.kind==='unknown'?'':' (حدس از مسیر)')+'</strong><span class="tag '+(row.failure?'off':'')+'">'+(row.failure==='skipped'?'بررسی نشد':row.failure?'ناموفق':'دریافت شد')+status+'</span></div>'+
 '<bdi dir="ltr">'+escapeText(readable5(path))+'</bdi><small>'+escapeText(row.failure?issue5(row.failure):fa(row.fields)+' نشانهٔ ساختاری پیدا شد.')+'</small></div>';
}
function sampleResult5(probe){
 if(!probe)return '';
 const r=probe.result;
 const needs=r.local||['http-403','http-401','challenge'].includes(r.failure);
 const cards=r.samples?r.samples.map((row,i)=>reportCard5(probe.paths[i],row,fa(i+1)+' · ')).join(''):'<p class="hint">این بررسی قدیمی است و نتیجهٔ جداگانهٔ هر لینک ثبت نشده است.</p>';
 return '<h3>آخرین بررسی ذخیره‌شده</h3>'+cards+(needs?'<div class="localNotice"><b>محدودیت دسترسی سرور</b><p>خطای دسترسی به‌تنهایی نشانهٔ تغییر قالب نیست. امتیاز و الگوی قبلی حفظ شده‌اند. دریافت گزارش ساختاری به نسخهٔ سازگار برنامه و رضایت کاربر نیاز دارد.</p></div>':'');
}
function received5(host){
 const groups=state.v5.patterns;
 const title='<h3>گزارش ساختاری اپلیکیشن</h3>';
 const names={title:'عنوان',artist:'خواننده',published:'تاریخ',cover:'کاور'};
 return title+(groups.map((g,i)=>{
  if(g.host!==host)return '';
  const rules=JSON.parse(g.pattern);
  const can=g.kind==='track'&&rules.artist&&g.votes>=3&&g.days>=2&&p.reports&&!p.disabled.includes(host);
  return '<div class="pageReport"><b>'+pageNames5[g.kind]+' · '+fa(g.votes)+' گزارش در '+fa(g.days)+' روز</b>'+
   Object.entries(rules).map(([k,v])=>actionRow(names[k],'<bdi>'+escapeText(p.profiles?.[host]?.rules[k]||'—')+'</bdi>','<bdi>'+escapeText(v)+'</bdi>')).join('')+
   (can?btn('pattern5','تأیید و انتشار الگوی اثر',i,'primary'):'<small>فقط برای بررسی مدیر · انتشار خودکار ندارد.</small>')+'</div>';
 }).join('')||'<small>هنوز برای این منبع و نسخهٔ دانش، پیشنهادی دریافت نشده است.</small>');
}

function liveHealth5(host,probe,compact=false){
 const a=state.v5.live?.find(i=>i.host===host),r=probe?.result;
 const blocked=r?.local||['http-403','http-401','challenge'].includes(r?.failure);
 const server=!r?'بررسی نشده':blocked?'محدودیت دسترسی':r.failure?'بررسی ناقص':'بررسی انجام شد';
 const rate=(ok,total)=>total?fa(ok)+' از '+fa(total):'بدون نمونه';
 const info=a?'دسترسی '+rate(a.access,a.requests)+' · استخراج '+rate(a.parsed,a.access)+' · پخش '+rate(a.played,a.starts):'هنوز گزارشی از گوشی نداریم';
 if(compact)return '<br>گوشی‌ها در ۱۴ روز اخیر · '+info;
 const verdict=r?.missing?.length?'تغییر احتمالی قالب را بررسی کن.':
 a?.access>=3&&!a.parsed?'دسترسی موفق بوده اما استخراجی ثبت نشده است. نمونه‌ها را بررسی کن.':
 a?.parsed&&blocked?'گوشی‌ها استخراج موفق گزارش کرده‌اند. محدودیت سرور به‌تنهایی دلیل ترمیم نیست.':
 a?.parsed?'استخراج موفق گزارش شده است.':'برای تشخیص نیاز به ترمیم شواهد کافی نداریم.';
 const row=(title,value)=>'<div><span>'+title+'</span><b>'+value+'</b></div>';
 return '<div class="liveHealth"><h3>سرور و گوشی‌ها</h3>'+row('آخرین بررسی سرور',server)+
 (a?'<small>'+fa(a.batches)+' بسته در ۱۴ روز اخیر · آخرین گزارش '+date(a.recent)+'</small>'+
 row('دسترسی زنده',rate(a.access,a.requests))+row('استخراج از پاسخ معتبر',rate(a.parsed,a.access))+row('پخش آنلاین موفق',rate(a.played,a.starts)):
 '<p>هنوز گزارشی از گوشی نداریم. نسخهٔ سازگار و رضایت کاربر لازم است.</p>')+
 '<p>'+verdict+'</p><details><summary>این اعداد چه معنایی دارند؟</summary><p>اعداد، تعداد موفقیت از کل تلاش‌های گزارش‌شده‌اند. پخش پس از حداقل پنج ثانیه گزارش می‌شود. نتایج ذخیره‌شده حساب نمی‌شوند. تعداد بسته‌ها تعداد کاربران نیست. این آمار امتیاز منبع را تغییر نمی‌دهد.</p></details></div>';
}
