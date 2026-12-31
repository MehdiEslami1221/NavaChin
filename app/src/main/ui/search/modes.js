// Keep the control mounted so a second tap can reverse an in-flight slide.
function drawSearchPage(){
 const lang=en?'en':'fa';
 let tabs=main.querySelector('#searchModes');
 if(!tabs||tabs.lang!==lang){
  const labels=en?['Search by name','Import from link']:['جست‌وجو با نام','دریافت از لینک'];
  main.innerHTML=`<div class="collectionTitle findHead"><h1 class="fill">${L('جست‌وجوی موسیقی','Find music')}</h1>${btn('sourceMenu8',icon('globe')+L('منابع','Sources'),'collectionLists','',L('منابع جست‌وجو','Search sources'))}</div>
   <div id="searchModes" class="modeRail" lang="${lang}" role="tablist" aria-label="${L('روش جست‌وجو','Search mode')}">
    <span class="modePill" aria-hidden="true"></span>
    ${labels.map((label,k)=>`<button type="button" role="tab" id="mode${k+1}" aria-controls="modeBody" data-a="switchSearch" data-v="${k+1}">${icon(k?'chain':'search')}<span>${label}</span></button>`).join('')}
   </div><section id="modeBody" role="tabpanel"></section>`;
  tabs=$('#searchModes');
  tabs.onkeydown=e=>{
   if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
   e.preventDefault();
   const next=e.key==='Home'?1:e.key==='End'?2:3-tab;
   if(next!==tab)go(next);
   $('#mode'+next).focus({preventScroll:true})
  }
 }
 const changed=tabs.dataset.mode&&+tabs.dataset.mode!==tab;
 tabs.dataset.mode=tab;
 tabs.classList.toggle('noSlide',!canSlide());
 for(const b of tabs.querySelectorAll('button')){
  const on=+b.dataset.v===tab;
  b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1
 }
 const panel=$('#modeBody');
 panel.setAttribute('aria-labelledby','mode'+tab);
 panel.innerHTML=tab===1?search():sites();
 if(changed)slideModeBody(panel,tab)
}
