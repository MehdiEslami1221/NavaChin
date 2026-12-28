const icons={
 moon:'M20 14A9 9 0 0 1 10 3a9 9 0 1 0 10 11Z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
 system:'M3 4h18v13H3zM8 21h8m-4-4v4',
 reload:'M20 10a8 8 0 1 0-1 7M20 4v6h-6',
 out:'M10 4H4v16h6m-1-8h12m-5-5 5 5-5 5',
 sources:'M3 7l9-4 9 4-9 4zM3 12l9 4 9-4M3 17l9 4 9-4',
 report:'M4 20v-6m5 6V7m5 13V4m5 16V10',
 review:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
 menu:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'
};
function glyph(name){
 return '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[name]+'"/></svg>';
}
const paletteNames={system:'هماهنگ با دستگاه',moon:'تیره',sun:'روشن'};
const systemDark=matchMedia('(prefers-color-scheme: dark)');
let palette='system';
try{
 const stored=localStorage.getItem('ncAppearance');
 if(Object.hasOwn(paletteNames,stored))palette=stored;
}catch{}
function paint(){
 const dark=palette==='moon'||(palette==='system'&&systemDark.matches);
 document.documentElement.dataset.scheme=dark?'dark':'light';
 document.querySelector('meta[name=theme-color]').content=dark?'#101521':'#f3f5fa';
 for(const picker of document.querySelectorAll('.appearance')){
  picker.querySelector('select').value=palette;
  picker.querySelector('.choiceTrigger')?.setAttribute('aria-label','تم پنل، '+paletteNames[palette]);
  picker.querySelector('span').innerHTML=glyph(dark?'moon':'sun');
  picker.title='تم پنل · '+paletteNames[palette];
 }
 for(const button of document.querySelectorAll('[data-palette]'))button.setAttribute('aria-pressed',String(button.dataset.palette===palette));
}
function choosePalette(next){
 if(!Object.hasOwn(paletteNames,next))return;
 palette=next;paint();
 try{localStorage.setItem('ncAppearance',palette)}catch{toast('انتخاب تم فقط تا بستن صفحه می‌ماند')}
}
const themeOptions=Object.entries(paletteNames);
for(const picker of document.querySelectorAll('.appearance')){
 picker.innerHTML='<span></span><select aria-label="تم پنل">'+themeOptions.map(([k,t])=>'<option value="'+k+'">'+t+'</option>').join('')+'</select>';
 picker.querySelector('select').onchange=e=>choosePalette(e.target.value);
}
function paletteCard(){
 return '<section><h2>تم پنل</h2><div class="tones">'+themeOptions.map(([k,t])=>'<button data-palette="'+k+'" aria-pressed="'+(k===palette)+'">'+glyph(k)+t+'</button>').join('')+'</div><p class="hint">انتخابت فقط روی همین مرورگر ذخیره می‌شود.</p></section>';
}
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-palette]');
 if(button)choosePalette(button.dataset.palette);
});
if(systemDark.addEventListener)systemDark.addEventListener('change',paint);
else systemDark.addListener(paint);
paint();
for(const name of ['reload','out']){
 const control=$('header [data-a='+name+']');
 control.title=control.textContent;control.setAttribute('aria-label',control.title);
 control.innerHTML=glyph(name)+'<span>'+control.title+'</span>';
}

function overview(n,today){
 const days=Array.from({length:14},(_,i)=>state.counts.find(r=>r.day===state.day-13+i)?.n||0);
 const total=days.reduce((a,b)=>a+b,0);
 const chart=total?'<small>'+fa(total)+' بسته دریافت شده</small><div class="chart">'+days.map((k,i)=>'<div title="'+date(state.day-13+i)+' · '+fa(k)+'" style="height:'+100*k/Math.max(...days)+'%"></div>').join('')+'</div><div class="scale"><small>'+date(state.day-13)+'</small><small>امروز</small></div>':'<div class="empty">'+glyph('report')+'هنوز گزارشی دریافت نشده است.</div>';
 return '<div class="grid">'+[['منابع فعال',p.hosts.length-p.disabled.length,'sources'],['گزارش امروز',today,'report'],['در انتظار بررسی',n,'review']].map(([t,k,icon])=>'<div class="card"><div>'+glyph(icon)+'<strong>'+fa(k)+'</strong></div><small>'+t+'</small></div>').join('')+'</div>'+
 '<div class="panels"><section><h2>گزارش‌های ۱۴ روز اخیر</h2>'+chart+'</section>'+
 '<section><h2>ظرفیت روزانهٔ گزارش‌ها</h2><div class="quota"><span>'+fa(today)+' از ۱٬۰۰۰ بسته</span><b>'+fa(today/10)+'٪</b></div><progress aria-label="ظرفیت روزانه" max="1000" value="'+today+'"></progress>'+
 '<details><summary>محدودیت دریافت گزارش</summary><p class="hint">در ۷۰٪ و ۸۵٪ ظرفیت، شواهد بیشتری لازم است. در ۹۵٪ دریافت بسته‌ها متوقف می‌شود. این اعداد فقط برای گزارش‌های آماری نواچین هستند.</p><a href="https://dash.cloudflare.com/" target="_blank" rel="noreferrer">مصرف کل حساب در کلادفلر ↗</a></details></section></div>'+
 '<section class="shortcuts">'+actionRow('آخرین تحلیل',state.review.day?date(state.review.day):'در انتظار اولین اجرای روزانه',btn('tab','پیشنهادها',2))+
 actionRow('نسخه‌های پشتیبان',fa(state.backups.length)+' نسخهٔ روزانه',btn('tab','مدیریت',4))+'</section>';
}

Object.assign(icons,{
 learn:'M3 17l6-6 4 4 8-10m-7 0h7v7',
 words:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 backup:'M7 18H6a4 4 0 0 1-1-8 7 7 0 0 1 14 0 4 4 0 0 1-1 8h-1M12 11v10m-4-4 4 4 4-4',
 settings:'M4 6h4m4 0h8M4 18h8m4 0h4M4 12h10m4 0h2M8 4h4v4H8zM14 10h4v4h-4zM12 16h4v4h-4z',
 health:'M2 12h5l3-8 4 16 3-8h5',
 date:'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16m-11 5 2 2 4-4',
 repair:'M14 6a5 5 0 0 0-1 5l-9 8a2 2 0 0 0 3 3l8-9a6 6 0 0 0 7-7l-4 4-4-4 4-4a6 6 0 0 0-4 4Z',
 find:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6M7 10h6m-3-3v6',
 down:'M6 9l6 6 6-6',up:'M6 15l6-6 6 6',check:'M5 12l5 5L20 7'
});
const sections=[
 ['menu','خلاصه و کار بعدی'],['sources','ترتیب و امتیاز سایت‌ها'],
 ['learn','پیشنهادهای امتیازدهی'],['words','اصلاح املا و نام خواننده'],
 ['backup','دریافت و بازیابی دانش'],['settings','تم، فونت و دسترسی‌ها'],
 ['health','کیفیت و خطاهای سایت‌ها'],['date','مقایسهٔ تازگی آثار'],
 ['repair','بررسی و اصلاح قالب سایت'],['find','منابع تازه و تغییر دامنه'],['report','آمار و نمایش زندهٔ همگام‌سازی'],['reload','اعلان نسخهٔ جدید در بازار']
];
const trigger=$('#sectionPick'),drawer=$('#sectionList');
const menuShade=document.createElement('div');
menuShade.id='menuShade';
menuShade.setAttribute('aria-hidden','true');
menuShade.hidden=true;
trigger.before(menuShade);
menuShade.onclick=()=>closeList(true);
matchMedia('(max-width:800px)').addEventListener('change',()=>closeList());
function fitSectionList(){
 if(drawer.hidden)return;
 const viewport=window.visualViewport;
 const bottom=viewport?viewport.offsetTop+viewport.height:window.innerHeight;
 const room=Math.floor(bottom-drawer.getBoundingClientRect().top-12);
 drawer.style.setProperty('--menu-room',Math.max(0,room)+'px');
}
window.addEventListener('resize',fitSectionList);
window.visualViewport?.addEventListener('resize',fitSectionList);
function setExpanded(open){
 menuShade.hidden=!open;
 drawer.hidden=!open;
 if(open)fitSectionList();
 trigger.setAttribute('aria-expanded',String(open));
 const arrow=trigger.querySelector('svg:last-child path');
 if(arrow)arrow.setAttribute('d',open?icons.up:icons.down);
}
function closeList(focus=false){
 if(!drawer.hidden)setExpanded(false);
 if(focus)trigger.focus({preventScroll:true});
}
function drawList(count){
 closeList();
 trigger.innerHTML=glyph(sections[tab][0])+'<b>'+pages[tab]+'</b>'+glyph('down');
 trigger.setAttribute('aria-label','انتخاب بخش، '+pages[tab]);
 drawer.innerHTML=pages.map((t,i)=>'<button data-a="tab" data-i="'+i+'" '+(i===tab?'aria-current="page"':'')+'><span>'+glyph(sections[i][0])+'</span><span>'+t+'<small>'+sections[i][1]+'</small></span>'+(i===2&&count?'<b>'+fa(count)+'</b>':'')+(i===tab?glyph('check'):'')+'</button>').join('');
 $('nav').querySelectorAll('button').forEach((el,i)=>el.insertAdjacentHTML('afterbegin',glyph(sections[i][0])));
}
trigger.onclick=event=>{
 if(!drawer.hidden)return closeList();
 setExpanded(true);
 const active=drawer.querySelector('[aria-current]');
 drawer.scrollTop=active.offsetTop-drawer.clientHeight/2+active.offsetHeight/2;
 if(!event.detail)active.focus({preventScroll:true});
};
document.addEventListener('click',e=>{if(!e.target.closest('#mobileMenu'))closeList()});
document.addEventListener('focusin',e=>{if(!e.target.closest('#mobileMenu'))closeList()});
document.addEventListener('keydown',e=>{
 if(drawer.hidden)return;
 if(e.key==='Escape')closeList(true);
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){
  e.preventDefault();
  const buttons=[...drawer.children],at=buttons.indexOf(document.activeElement===trigger?drawer.querySelector('[aria-current]'):document.activeElement);
  buttons[(at+(e.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length].focus();
 }
});
