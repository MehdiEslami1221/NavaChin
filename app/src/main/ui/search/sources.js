let pasteTicket=0,clipRequest=null;
function suggestSite(){
 if(tab!==2||!get('suggestSite',false)||run||dialog.open||accessDialog.open||!$('#site')||document.activeElement===$('#site'))return;
 requestSiteClip(false)
}
function requestSiteClip(manual){
 const input=$('#site');
 if(!input||tab!==2)return;
 if(!Nava.siteClipboard){
  if(manual)toast(L('روی کادر نگه دار و «جای‌گذاری» رو بزن.','Press and hold the field to paste.'));
  return
 }
 clipRequest={ticket:++pasteTicket,input,initial:input.value,manual};
 Nava.siteClipboard(pasteTicket,manual)
}
function siteClipResult(ticket,raw){
 const req=clipRequest;
 if(!req||req.ticket!==ticket)return;
 clipRequest=null;
 const {input,manual,initial}=req;
 if(tab!==2||document.hidden||dialog.open||accessDialog.open||input!==$('#site')||input.value!==initial)return;
 if(!manual&&(run||document.activeElement===input||!get('suggestSite',false)))return;
 const url=typeof raw==='string'&&!/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069\\]/.test(raw)?cleanURL(raw):'';
 if(!url||!new URL(url).hostname.includes('.')){
  if(manual)siteWarning(/^http:\/\//i.test(raw)?L('برای بررسی، لینک HTTPS رو کپی کن.','Copy an HTTPS link to scan.'):L('لینک قابل استفاده‌ای پیدا نشد. لینک رو کپی کن یا روی کادر نگه دار.','No usable link found. Copy a link or press and hold the field.'));
  return
 }
 function paste(){
  if(tab!==2||input!==$('#site')||input.value!==initial)return;
  input.value=raw;
  input.dispatchEvent(new Event('input',{bubbles:true}));
  input.scrollLeft=0;
  input.closest('.sourceField').animate?.([{opacity:.55},{opacity:1}],{duration:190})
 }
 if(manual){paste();return}
 if(url===cleanURL(initial))return;
 const host=esc(new URL(url).hostname);
 const message=initial.trim()?L('لینک کپی‌شده جای آدرس فعلی قرار بگیره؟','Replace the current address with the copied link?'):L('این لینک رو توی کادر آدرس بذارم؟','Paste this link into the address field?');
 explain('paste',L('لینک کپی‌شده','Copied link'),message+'<bdi class="clipHost" dir="ltr" data-url>'+host+'</bdi>',L('جای‌گذاری','Paste'),paste)
}
function siteWarning(message){
 const box=$('#siteWarning'),input=$('#site');
 if(!box||!input)return toast(message);
 input.setAttribute('aria-invalid','true');box.textContent=message;box.hidden=false;input.focus()
}
function savedLinkInfo(raw){
 const url=new URL(raw);
 const host=url.hostname.replace(/^www\./i,'');
 const path=decode(url.pathname).replace(/[\u202a-\u202e\u2066-\u2069]/g,'');
 const leaf=path.split('/').filter(Boolean).pop()||'';
 const label=/[\u0600-\u06ff]/.test(leaf)||/[a-z]{2,}[-_][a-z]{2,}/i.test(leaf)
  ?leaf.replace(/[-_]+/g,' '):path==='/'?L('صفحهٔ اصلی','Homepage'):path;
 return {host,path,label}
}
function siteRow(raw,index){
 let item;
 try{item=savedLinkInfo(raw)}catch{return ''}
 const {host,label,path}=item;
 const mark=audio.test(raw)?icon('note'):esc(host.charAt(0).toUpperCase());
 const name=host+' '+label;
 const heading='<span class="siteInitial" dir="ltr" aria-hidden="true">'+mark+'</span>'+
  '<span class="sourceName"><bdi data-url dir="ltr">'+esc(host)+'</bdi><small><bdi dir="auto">'+esc(label)+'</bdi></small></span>';
 return '<div class="savedSource" data-match="'+esc(norm(host+' '+path+' '+label))+'">'+
  btn('source',heading,'openSource',index,L('بررسی دوبارهٔ ','Scan again ')+name)+
  btn('forget',icon('bins'),'removeSource',index,L('حذف ','Remove ')+name)+'</div>'
}
function forgetSavedLink(index){
 const raw=sources[index];
 if(!raw)return;
 const {host,label}=savedLinkInfo(raw);
 explain('bins',L('لینک از منابع من حذف بشه؟','Remove saved link?'),
  '<bdi dir="ltr">'+esc(host)+'</bdi><br><bdi dir="auto">'+esc(label)+'</bdi>',L('حذف','Remove'),()=>{
   const term=$('#sourceFilter')?.value;
   const next=sources.filter(link=>link!==raw);
   if(!save('sources',next))return;
   sources=next;draw();
   const input=$('#sourceFilter');
   if(input&&term){input.value=term;input.dispatchEvent(new Event('input',{bubbles:true}))}
  })
}
function sites(){
 const hint=L('آدرس سایت یا لینک مستقیم','Website or direct link');
 return '<div class="sourceHub"><section class="sourcePanel" aria-labelledby="sourceTitle">'+
 '<div class="row"><span class="sourceIcon" aria-hidden="true">'+icon('chain')+'</span><div class="fill"><h1 id="sourceTitle"><label for="site">'+L('دریافت از لینک','Import from a link')+'</label></h1><small>'+L('آهنگ، آلبوم یا صفحهٔ سایت','Enter a song, album or website link.')+'</small></div></div>'+
 '<div class="sourceField"><input id="site" type="url" inputmode="url" enterkeyhint="go" dir="ltr" spellcheck="false" autocapitalize="none" autocomplete="off" aria-label="'+hint+'" aria-describedby="siteWarning" placeholder="'+L('لینک رو اینجا بذار','Paste a link')+'" value="'+esc(site)+'">'+
 mini('clearLink','close',L('پاک کردن آدرس','Clear address'),'','text')+
 mini('pasteLink','paste',L('جای‌گذاری لینک','Paste link'),'','pasteKey')+'</div>'+
 '<small role="alert" id="siteWarning" hidden></small>'+
 btn('scan',icon('search')+L('بررسی لینک','Scan link'),'primary wide')+
 '<details class="sourceGuide"><summary>'+icon('info')+L('راهنمای لینک‌ها','Which links work?')+icon('chevron')+'</summary><p>'+
 L('آدرس سایت رو مثل <bdi dir="ltr">https://example.com</bdi> بنویس. لینک مستقیم فایل صوتی هم پذیرفته می‌شه. برای ذخیرهٔ صدای <bdi dir="ltr">AAC</bdi> از لینک مستقیم <bdi data-url dir="ltr">MP4</bdi>، کل ویدیو دانلود می‌شه.',
 'Enter a site such as https://example.com or a direct audio link. Saving AAC audio from a direct MP4 link downloads the entire video.')+'</p></details></section>'+
 btn('go',icon('search')+'<span>'+L('جست‌وجو با نام آهنگ یا خواننده','Search by song or artist')+'</span>'+icon('arrow'),'sourceByName',1)+'</div>'+
 '<div id="results"></div><section class="savedPanel">'+title(L('منابع من','Saved sources')+' <span class="sourceCount">'+num(sources.length)+'</span>',sources.length?btn('multi',L('انتخاب','Select'),'selectSources','sites',L('انتخاب و حذف منابع','Select and remove sources')):'')+
 (sources.length?'<div class="sourceSearch">'+icon('search')+
 '<input type="text" id="sourceFilter" dir="auto" autocomplete="off" spellcheck="false" enterkeyhint="search" aria-controls="savedRows" aria-label="'+L('جست‌وجو در منابع','Search saved sources')+'" placeholder="'+L('جست‌وجو در منابع','Search saved sources')+'">'+
 btn('clearSourceFilter',icon('close'),'clearSourceFilter','',L('پاک کردن جست‌وجو','Clear search'))+'</div>'+
 '<div id="savedRows">'+sources.map(siteRow).join('')+'</div>'+moreRecent('savedRows')+'<p hidden role="status" id="noSources">'+L('منبعی با این نام پیدا نشد.','No matching sources.')+'</p>':
 '<div class="noSources"><span class="sourceIcon">'+icon('bookmark')+'</span><div><b>'+L('هنوز لینکی ذخیره نشده','No links saved yet')+'</b><small>'+L('برای دسترسی سریع، لینک‌های بررسی‌شده اینجا نمایش داده می‌شن.','Sites you scan will appear here for quick access.')+'</small></div></div>')+'</section>'
}
function library(){return `<h1>${L('کتابخانه','Library')}</h1>${listsButton()}<div class="bar">${icon('search')}${field('filter',L('بین آهنگ‌ها بگرد','Filter your music'),filter)}</div><div id="results"></div>`}
// Only mount a viewport plus overscan. Retain the overlapping rows during scroll.
function windowRows(box,rows,height,render,focus=0,bands=0,offsets=null,keyFor=null){
 const y=i=>offsets?offsets[i]:bands&&i>bands?bands*height+(i-bands)*74:i*height;
 const at=p=>{if(offsets){let lo=0,hi=rows.length;while(lo<hi){const mid=(lo+hi+1)>>1;if(offsets[mid]<=p)lo=mid;else hi=mid-1}return lo}return bands&&p>bands*height?bands+(p-bands*height)/74:p/height};
 box.jumpIndex=()=>box.closest('.queuePanel')?now.index:rows.findIndex(x=>x&&(x.key||x)===now.key);
 box.jumpTo=i=>{box.scrollTop=Math.max(0,y(i)-box.clientHeight/3)};
 queueMicrotask(updateJump);
 box.onscroll=null;
 // Downloads can change state or order between two scroll events. Reuse
 // unaffected cells even when a running item moves to the completed group.
 function reconcile(parent,first,last){
  syncItems(parent,rows.slice(first,last),keyFor,(item,n,old)=>{
   const i=first+n;
   if(parent!==box&&start>=0&&old&&+old.dataset.row===i)return old;
   const html=render(item,i);
   let cell=old;
   if(!old||old.lastMarkup!==html){
    cell=itemNode(html);cell.lastMarkup=html
   }
   if(parent!==box){
    cell.classList.toggle('endRow',i===rows.length-1);
    cell.style.top=y(i)+'px';cell.style.height=(y(i+1)-y(i))+'px';cell.dataset.row=i;
    cell.classList.add('windowRow')
   }
   return cell
  })
 }
 if(rows.length<=36){
  if(keyFor)reconcile(box,0,rows.length);
  else box.innerHTML=rows.map(render).join('');
  if(!keyFor)box.scrollTop=focus?Math.max(0,box.children[focus]?.offsetTop-box.offsetTop-70):0;
  return
 }
 const space=keyFor&&box.querySelector('.rowSpace')||document.createElement('div');
 space.className='rowSpace';
 space.style.height=y(rows.length)+'px';
 if(space.parentNode!==box)box.replaceChildren(space);
 box.scrollTop=Math.max(0,(focus-2)*height);
 let start=-1,end=-1,frame=0;
 function fill(){
  frame=0;
  if(space.parentNode!==box||!box.isConnected||box.onscroll!==scroll)return;
  const first=Math.max(0,Math.floor(at(box.scrollTop))-6);
  const last=Math.min(rows.length,Math.ceil(at(box.scrollTop+Math.max(500,box.clientHeight)))+6);
  if(first===start&&last===end)return;
  if(keyFor){reconcile(space,first,last);start=first;end=last;return}
  for(const node of [...space.children]){
   const i=+node.dataset.row;
   if(i<first||i>=last)node.remove()
  }
  let front='',back='';
  for(let i=first;i<last;i++){
   if(i>=start&&i<end)continue;
   const html=`<div class="windowRow${i===rows.length-1?' endRow':''}" data-row="${i}" style="top:${y(i)}px;height:${y(i+1)-y(i)}px">${render(rows[i],i)}</div>`;
   if(i<start)front+=html;else back+=html
  }
  if(front)space.insertAdjacentHTML('afterbegin',front);
  if(back)space.insertAdjacentHTML('beforeend',back);
  start=first;end=last
 }
 const scroll=()=>{if(!frame)frame=requestAnimationFrame(fill)};
 box.onscroll=scroll;
 fill()
}
