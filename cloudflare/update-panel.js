function loadUpdates(){
 const target=$('#updates');
 api('updateRead').then(s=>{if(target.isConnected)showUpdates(s)},err=>{
  if(target.isConnected)target.innerHTML=escapeText(err.message)+btn('updateRead','تلاش دوباره');
 });
}
let updateState;
function showUpdates(s,edit=s.draft||s.active||s.candidate){
 if(tab!==11||!$('#updates'))return;
 updateState=s;
 const esc=escapeText,c=s.candidate,v=edit||{name:'',latest:'',minimum:0,remindHours:24,title:'نسخهٔ جدید نواچین منتشر شد',notes:''};
 const description=a=>!a?'خاموش':'نسخهٔ '+esc(a.name)+' · '+(a.minimum?'اجباری برای ساخت‌های کمتر از '+fa(a.minimum)+(a.minimum<a.latest?' و اختیاری برای بقیهٔ نسخه‌های قدیمی':''):'اختیاری');
 const field=(id,label,value,attributes='')=>'<label>'+label+'<input id="up'+id+'" required '+attributes+' value="'+esc(value)+'"></label>';
 const num='dir="ltr" type="number" min="1" max="2100000000"';
 $('#updates').innerHTML='<section><h2>وضعیت اعلان</h2>'+actionRow(description(s.active),'فقط نسخه‌های قدیمی‌تر پیام می‌گیرند.',s.active?btn('updateOff','توقف اعلان'):'')+
 '<div class="bar">'+btn('updateCheck','بررسی گیت‌هاب')+btn('updateRead','تازه‌سازی')+'</div>'+
 (c?actionRow('گیت‌هاب · '+esc(c.name)+' (ساخت '+fa(c.latest)+')','آخرین بررسی موفق '+new Date(s.checked*1000).toLocaleString('fa-IR'),btn('updateCopy','ورود به فرم')):'<p>بررسی خودکار روزانه انجام می‌شود. می‌توانی نسخه را دستی وارد کنی.</p>')+
 '</section><section><h2>پیام به‌روزرسانی</h2><form id="updateForm"><div class="upFields">'+
 field('Name','شماره نسخه',v.name,'dir="ltr" placeholder="6.0.14"')+field('Latest','کد ساخت جدید',v.latest,num)+
 field('Hours','یادآوری اختیاری (ساعت)',v.remindHours,'type="number" min="1" max="720"')+
 '<label>نوع اعلان<select id="upMode" aria-label="نوع اعلان"><option value="soft">اختیاری</option><option value="hard">اجباری برای همهٔ نسخه‌های قدیمی</option><option value="mixed">اجباری تا یک حد و سپس اختیاری</option></select></label>'+
 field('Minimum','حداقل کد ساخت مجاز',v.minimum||'',num)+'</div>'+
 field('Title','عنوان',v.title,'maxlength="96"')+
 '<label>قابلیت‌های جدید و رفع مشکلات<textarea id="upNotes" required maxlength="2000" rows="6">'+esc(v.notes)+'</textarea></label>'+
 '<div class="upPreview"><small>پیش‌نمایش متن</small><h3 id="upHeading"></h3><div id="upBody"></div><p id="upRule"></p><b>به‌روزرسانی از کافه‌بازار</b></div>'+
 '<button type="submit" class="primary">ذخیرهٔ پیش‌نویس</button></form></section>'+
 (s.draft?'<section><h2>انتشار پیش‌نویس</h2><p>'+description(s.draft)+'</p><a href="https://cafebazaar.ir/app/ir.mehdieslami.navachin" target="_blank" rel="noopener noreferrer">صفحهٔ نواچین در کافه‌بازار</a><label><input id="upReady" type="checkbox"> نصب ساخت '+fa(s.draft.latest)+' را از بازار برای کاربران هدف بررسی کردم.</label>'+btn('updatePublish','انتشار اعلان','','primary')+'</section>':'')+
 '<section><h2>تاریخچهٔ انتشار</h2>'+ (s.history.map(h=>actionRow(h.name?esc(h.name):'توقف اعلان',new Date(h.created*1000).toLocaleString('fa-IR'),h.name?btn('updateRestore','بازیابی در پیش‌نویس',h.revision):'')).join('')||'هنوز اعلانی منتشر نشده.')+'</section>';
 const mode=$('#upMode'),min=$('#upMinimum'),form=$('#updateForm');
 mode.value=!v.minimum?'soft':v.minimum===v.latest?'hard':'mixed';
 function preview(){
  min.disabled=mode.value!=='mixed';min.parentElement.hidden=min.disabled;
  min.max=String(Number($('#upLatest').value)-1);
  $('#upHeading').textContent=$('#upTitle').value+' · '+$('#upName').value;
  $('#upBody').textContent=$('#upNotes').value;
  $('#upRule').textContent=description(readUpdateForm());
  const pub=$('[data-a=updatePublish]');
  if(pub)pub.disabled=!$('#upReady').checked||JSON.stringify(readUpdateForm())!==JSON.stringify(s.draft);
 }
 form.oninput=preview;mode.onchange=preview;
 if($('#upReady'))$('#upReady').onchange=preview;
 form.onsubmit=e=>{e.preventDefault();updateAction('updateSave')};
 preview();installChoices($('#updates'));
}
function readUpdateForm(){
 const val=k=>$('#up'+k).value.trim(),latest=Number(val('Latest'));
 return {latest,name:val('Name'),minimum:val('Mode')==='soft'?0:val('Mode')==='hard'?latest:Number(val('Minimum')),title:val('Title'),notes:val('Notes'),remindHours:Number(val('Hours'))};
}
function updateAction(action,restore){
 const s=updateState;
 if(action==='updateCopy')return showUpdates(s,s.candidate);
 const extra={revision:s?.revision};
 if(action==='updateSave'){
  extra.policy=readUpdateForm();
  if(!/^\d{1,4}\.\d{1,4}\.\d{1,4}$/.test(extra.policy.name)||!extra.policy.title||!extra.policy.notes)return toast('شماره نسخه مثل 6.0.14، عنوان و توضیحات را بررسی کن');
 }
 if(action==='updateRestore')extra.restore=restore;
 if(action==='updatePublish'){
  if(!s.draft||!$('#upReady').checked||JSON.stringify(readUpdateForm())!==JSON.stringify(s.draft))return;
  extra.bazaarBuild=s.draft.latest;
  extra.confirmMinimum=s.draft.minimum;
  if(!confirm((s.draft.minimum?'ورود با ساخت‌های کمتر از '+fa(s.draft.minimum)+' متوقف می‌شود. ':'')+'اعلان نسخهٔ '+s.draft.name+' منتشر شود؟'))return;
 }
 if(action==='updateOff'&&!confirm('اعلان و اجبار در بررسی بعدی متوقف شوند؟'))return;
 run(async()=>{
  const result=await api(action,extra);
  showUpdates(result,action==='updateCheck'?result.draft||result.candidate:undefined);
  toast(({updateSave:'پیش‌نویس ذخیره شد',updatePublish:'اعلان منتشر شد',updateRestore:'نسخهٔ قبلی در پیش‌نویس قرار گرفت',updateOff:'اعلان متوقف شد'})[action]||'اطلاعات به‌روز شد');
 });
}
