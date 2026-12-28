// The original select owns the value and continues to dispatch change.
Object.assign(icons,{
 play:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM10 8l6 4-6 4Z',
 bolt:'M14 2 4 14h7l-1 8 10-12h-7z',
 unique:'M8 8h12v12H8zM4 16V4h12',
 target:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
 music:'M9 17V6l11-3v11M9 17a3 3 0 1 1-3-3h3m11 0a3 3 0 1 1-3-3h3',
 pause:'M8 5v14m8-14v14',
 close:'M6 6l12 12M6 18 18 6',
 globe:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM3 12h18M12 3q-8 9 0 18 8-9 0-18Z'
});
const choiceNames={upMode:'نوع اعلان',measure:'معیار سلامت منابع',filter:'وضعیت منابع',genre:'نوع امتیاز',labMode:'ترتیب نتایج',pick5:'انتخاب منبع',mode5:'روش انتشار الگو',age5:'زمان نصف شدن امتیاز تازگی'};
const metricChoices={
 dateTrust:['date','اطمینان به تاریخ واقعی انتشار اثر'],
 timely:['learn','پیدا کردن آهنگ‌های تازه منتشرشده'],
 playable:['play','درصد موفقیت پخش آهنگ‌ها'],
 fast:['bolt','سرعت پاسخ‌گویی سایت'],
 unique:['unique','تنوع نتایج بدون تکرار یک اثر'],
 structured:['health','تشخیص درست اطلاعات صفحه'],
 relevant:['target','تناسب آهنگ‌ها با درخواست کاربر']
};
function choiceInfo(s,o){
 if(s.id==='upMode')return {soft:['review','ادامه با یادآوری بعدی'],hard:['pause','ورود فقط بعد از نصب نسخهٔ جدید'],mixed:['settings','اجبار فقط برای ساخت‌های قدیمی‌تر از حد تعیین‌شده']}[o.value];
 if(s.id==='pick5')return ['globe',p.disabled.includes(o.value)?'خاموش':'فعال'];
 if(s.id==='age5')return ['review',o.value==='30'?'پیش‌فرض':''];
 if(s.id==='genre'&&o.value&&!metricChoices[o.value])return ['music','سبک موسیقی'];
 if(s.id==='labMode'&&!o.value)return ['find','انتخاب خودکار بر اساس جست‌وجو'];
 return metricChoices[o.value]||({
  on:['check','منابع فعال در جست‌وجو'],off:['pause','منابع متوقف‌شده'],
  newest:['date','اولویت با اثر تازه‌تر'],exact:['target','اولویت با تطابق نام اثر'],old:['review','اولویت با آثار قدیمی‌تر'],
  manual:['settings','انتشار با تأیید مدیر'],semi:['repair','تکمیل الگوی خالی با دادهٔ استاندارد'],auto:['bolt','اعمال تغییر سازگار پس از دو بررسی یکسان'],
  system:['system','مطابق تنظیمات دستگاه'],sun:['sun','زمینهٔ روشن'],moon:['moon','زمینهٔ تیره']
 })[o.value]||['sources',s.id==='filter'?'فعال و خاموش':'همهٔ سبک‌ها'];
}
const sheet=document.createElement('dialog');
sheet.id='choiceSheet';sheet.setAttribute('aria-labelledby','choiceTitle');
sheet.innerHTML='<div class="sheetBody"><div class="sheetTop"><h2 id="choiceTitle"></h2><button type="button" aria-label="بستن">'+glyph('close')+'</button></div><input id="choiceSearch" type="search" dir="auto" placeholder="جست‌وجو در فهرست" aria-label="جست‌وجو در فهرست"><div id="choiceRows"></div></div>';
document.body.append(sheet);
const rowsUI=$('#choiceRows'),searchUI=$('#choiceSearch');
let choosing=null;
function hideChoices(){
 if(sheet.open)sheet.close();
 choosing=null;
 rowsUI.replaceChildren();searchUI.value='';
}
function installChoices(root){
 for(const s of root.querySelectorAll('select')){
  if(s.hidden)continue;
  const theme=s.closest('.appearance');
  const label=choiceNames[s.id]||s.getAttribute('aria-label')||'انتخاب گزینه';
  const trigger=document.createElement('button');
  trigger.type='button';trigger.className='choiceTrigger';
  trigger.setAttribute('aria-haspopup','dialog');
  trigger.dataset.choice=s.id||'theme';
  s.hidden=true;s.after(trigger);
  function refresh(){
   const o=s.selectedOptions[0];
   trigger.disabled=s.disabled||!o;
   trigger.setAttribute('aria-label',label+'، '+(o?.text||''));
   if(!theme&&o)trigger.innerHTML=glyph(choiceInfo(s,o)[0])+'<bdi dir="auto">'+escapeText(o.text)+'</bdi>'+glyph('down');
  }
  refresh();s.addEventListener('change',refresh);
  trigger.onclick=()=>{
   closeList();choosing=s;
   $('#choiceTitle').textContent=label;
   searchUI.hidden=s.options.length<10;
   searchUI.value='';
   fillChoices();sheet.showModal();
   const current=rowsUI.querySelector('[aria-pressed=true]');
   current?.focus({preventScroll:true});
   current?.scrollIntoView({block:'nearest'});
  };
 }
}
function fillChoices(){
 const s=choosing,q=searchUI.value.trim().toLowerCase();
 rowsUI.replaceChildren();
 for(const o of s.options){
  if(!o.text.toLowerCase().includes(q))continue;
  const [icon,hint]=choiceInfo(s,o);
  const b=document.createElement('button');
  b.type='button';b.disabled=o.disabled;b.dataset.value=o.value;
  b.setAttribute('aria-pressed',String(o.selected));
  b.innerHTML='<span>'+glyph(icon)+'</span><span><bdi dir="auto">'+escapeText(o.text)+'</bdi>'+(hint?'<small>'+escapeText(hint)+'</small>':'')+'</span>'+(o.selected?glyph('check'):'');
  b.onclick=()=>{
   hideChoices();
   if(s.selectedIndex===o.index)return;
   s.value=o.value;s.dispatchEvent(new Event('change',{bubbles:true}));
   if(!s.isConnected&&s.id)document.querySelector('[data-choice="'+s.id+'"]')?.focus({preventScroll:true});
  };
  rowsUI.append(b);
 }
 if(!rowsUI.children.length)rowsUI.textContent='گزینه‌ای پیدا نشد.';
 rowsUI.scrollTop=0;
}
searchUI.oninput=fillChoices;
sheet.querySelector('.sheetTop button').onclick=hideChoices;
sheet.onclick=e=>{if(e.target===sheet)hideChoices()};
sheet.oncancel=e=>{e.preventDefault();hideChoices()};
sheet.onkeydown=e=>{
 if(!['ArrowDown','ArrowUp'].includes(e.key))return;
 e.preventDefault();
 const options=[...rowsUI.querySelectorAll('button:enabled')],index=options.indexOf(document.activeElement);
 if(options.length)options[index<0?0:(index+(e.key==='ArrowDown'?1:-1)+options.length)%options.length].focus();
};
installChoices(document);
