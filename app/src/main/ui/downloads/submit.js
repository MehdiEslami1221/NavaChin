function submit(list,chosen=''){
 const items=list.map((t,i)=>{
  const q=chosen||best(t);
  return {key:t.key,title:(opt.numbered?String(i+1).padStart(3,'0')+' - ':'')+[t.artist,t.title].filter(Boolean).join(' - '),url:t.links[q],mirrors:t.mirrors?.[q]||[],quality:q,size:t.sizes[q]||-1,folder:opt.folder||t[opt.group==='cat'?'custom':opt.group]||cat(t),wifi:opt.wifi}
 });
 const payload=JSON.stringify({items,parallel:opt.parallel,en});
 selected.clear();dialog.close();
 if(Nava.addBatch&&items.length>40){
  toast(L('دارم صف دانلود رو آماده می‌کنم…','Preparing downloads…'));
  Nava.addBatch(payload);return
 }
 batchResult(Nava.add(payload))
}
function batchResult(count){
 const n=Number(count);
 syncJobs();
 if(tab===3)paintManager();else results();
 if(n>0)offerAlerts();
 toast(n<0?L('صف ثبت نشد','Could not save queue'):n?num(n)+L(' آهنگ رفت توی صف',' added to queue'):L('قبلاً توی صف ثبت شده','Already queued'))
}
function review(list){
 const keys=new Set(currentJobs().map(j=>j.key));
 const fresh=list.filter(t=>!keys.has(t.key));
 if(!fresh.length)return toast(L('همه قبلاً ثبت شدن','Already queued'));
 const size=fresh.reduce((s,t)=>s+Math.max(0,t.sizes[best(t)]||0),0);
 pop(L('دانلود گروهی','Batch download'),`<h1>${num(fresh.length)} ${L('آهنگ','tracks')}</h1><p>${L('حجم شناخته‌شده','Known size')} · ${bytes(size)||'—'}</p><p>${num(opt.quality)} kbps · ${opt.wifi?L('فقط وای‌فای','Wi-Fi only'):L('اینترنت گوشی یا وای‌فای','Mobile data or Wi-Fi')}</p>
 <p>${L('موارد تکراری کنار گذاشته شدن. فقط آهنگ‌هایی رو بگیر که اجازه دانلودشون رو داری.','Duplicates skipped. Only download music you have permission to save.')}</p><button class="primary wide" id="startBatch">${L('شروع دانلود','Start download')}</button>`);
 $('#startBatch').onclick=()=>submit(fresh)
}
