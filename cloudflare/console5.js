let focus5='',queue5=[];
const terms5={structure:'تغییر ساختار',empty:'نتایج خالی',timeout:'پاسخ دیرهنگام',dns:'اختلال دامنه',restricted:'محدودیت دسترسی',rate:'محدودیت درخواست',server:'خطای سرور',redirect:'انتقال دامنه',discover:'کشف منبع',recovered:'بهبود',regression:'افت پس از اصلاح',unreachable:'ارتباط ناموفق'};
function console5(){
 const {events,probes,rejected,used}=state.v5;
 if(!p.hosts.includes(focus5))focus5=p.hosts[0];
 const h=focus5,s=p.profiles?.[h],probe=probes.find(x=>x.host===h),r=probe?.result;
 const opts=(pairs,current)=>pairs.map(([value,name])=>'<option value="'+value+'" '+(current===value?'selected':'')+'>'+name+'</option>').join('');
 const bdi=t=>'<bdi dir="ltr">'+escapeText(t)+'</bdi>';
 const empty='<p class="hint">هنوز موردی ثبت نشده است.</p>';
 if(tab===9){
  queue5=[...events,...probes.flatMap(x=>[x.result.candidate,...(x.result.links||[])].filter(Boolean).map(candidate=>({host:x.host,candidate,kind:candidate===x.result.candidate?'redirect':'discover'})))].filter((x,i,all)=>x.candidate&&!p.hosts.includes(x.candidate)&&!rejected.includes(x.candidate)&&all.findIndex(y=>y.candidate===x.candidate&&y.host===x.host)===i);
  return '<section><h2>منابع پیشنهادی</h2><p class="hint">پیش از تأیید، مالکیت دامنه، مجوز استفاده و کیفیت نتایج را بررسی کن. انتقال، سابقه منبع قبلی را حفظ می‌کند.</p>'+
   (queue5.map((x,i)=>actionRow(bdi(x.candidate),terms5[x.kind]+' · '+bdi(x.host)+' · '+(x.n?fa(x.n)+' گزارش':'بررسی سرور'),(x.kind==='redirect'?btn('move5','انتقال',i):btn('add5','افزودن',i))+btn('reject5','رد',i,'danger'))).join('')||empty)+'</section>';
 }
 const ruleNames={title:'عنوان',artist:'خواننده',cover:'کاور',published:'تاریخ',track:'صفحه اثر'};
 const ruleRows=Object.keys(ruleNames).map(k=>actionRow(ruleNames[k],bdi(s?.rules[k]||'—'),bdi(r?.rules?.[k]||'—'))).join('');
 return '<section><h2>کنترل خودترمیمی</h2><div class="bar"><label>انتشار الگو <select id="mode5">'+opts([['manual','دستی'],['semi','نیمه‌خودکار'],['auto','خودکار']],p.mode||'semi')+'</select></label><label>نیمه‌عمر تازگی <select id="age5">'+opts([7,14,30,60,90].map(n=>[n,fa(n)+' روز']),p.halfLife||30)+'</select></label></div><p class="hint">نیمه‌خودکار فقط الگوی خالی را با دادهٔ استاندارد تکمیل می‌کند. خودکار جایگزینی سازگار را هم پس از دو بررسی یکسان می‌پذیرد. تغییر دامنه همیشه دستی است.</p></section>'+
 '<section><h2>بررسی منبع</h2><select dir="ltr" id="pick5">'+opts(p.hosts.map(t=>[t,t]),h)+'</select><p>نسخه '+fa(s?.rev||1)+' · '+(p.disabled.includes(h)?'خاموش':'فعال')+' · '+(probe?date(probe.checked):'بررسی نشده')+'</p>'+
 (s?.former?.length?'<p>دامنه‌های قبلی '+s.former.map(bdi).join('، ')+'</p>':'')+
 '<p class="hint">سه مسیر عمومی مجاز از آثار متفاوت همین دامنه وارد کن. این مسیرها برای بررسی دوره‌ای ذخیره می‌شوند. صفحهٔ خصوصی وارد نکن.</p>'+
 [0,1,2].map(i=>'<input style="width:100%;margin-bottom:6px" dir="ltr" aria-label="مسیر '+fa(i+1)+'" id="path'+i+'" placeholder="/track/'+(i+1)+'" value="'+escapeText(probe?.paths[i]||'')+'">').join('')+
 '<div class="bar">'+btn('probe5','بررسی و ذخیره مسیرها','','primary')+(probe?btn('stop5','توقف بررسی'):'')+'</div>'+
 (r?.failure?'<p>'+escapeText(terms5[r.failure]||r.failure)+'</p>':'')+
 '<h2>الگوی فعلی و پیشنهاد جدید</h2>'+ruleRows+'<div class="bar">'+(r?.rules?.title?btn('apply5','تأیید پیشنهاد','','primary'):'')+(s?.last?btn('back5','بازگردانی الگو'):'')+'</div>'+
 '<p>مسیر جست‌وجو</p><div class="bar"><input id="route5" class="grow" dir="ltr" value="'+escapeText(s?.search||'')+'" placeholder="/?s={q}">'+btn('route5','ثبت مسیر')+'</div>'+
 '<div class="bar"><input id="domain5" class="grow" dir="ltr" placeholder="new.example.com">'+btn('domain5','انتقال دامنه')+'</div></section>'+
 '<section><h2>رخدادهای ۱۴ روز اخیر</h2><small>امروز '+fa(used)+' از ۲۰۰ گزارش خرابی و کشف</small><progress max="200" value="'+used+'"></progress>'+
 (events.map(x=>actionRow(bdi(x.host),terms5[x.kind]+' · '+date(x.recent),fa(x.n))).join('')||empty)+'</section>';
}
document.addEventListener('change',e=>{
 const t=e.target;
 if(t.id==='pick5'){focus5=t.value;render()}
 if(t.id==='mode5'){p.mode=t.value;changed(false)}
 if(t.id==='age5'){p.halfLife=Number(t.value);changed(false)}
});
function handle5(a,i){
 const host=focus5,entry=queue5[i],probe=state.v5.probes.find(x=>x.host===host);
 if(a==='route5'){
  const search=$('#route5').value.trim();
  if(search&&(!/^\/[a-zA-Z0-9_/-]{0,60}\?[a-zA-Z]{1,24}=\{q\}$/.test(search)||search.startsWith('//')))return toast('نمونه مسیر مجاز /?s={q}');
  const s=((p.profiles??={})[host]??={id:host,former:[],rev:1,rules:{}});
  s.rev++;s.search=search;changed();return;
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
 const paths=a==='probe5'?[0,1,2].map(k=>$('#path'+k).value.trim()):undefined;
 if(confirm(a==='probe5'?'بررسی دوره‌ای این سه صفحه مجاز است؟':'این اقدام انجام شود؟'))run(async()=>{
  await api(a,{host,paths,candidate:entry?.candidate});await load();toast('انجام شد');
 });
}
