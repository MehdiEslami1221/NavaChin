window.launchBrand=hide=>{
 const mark=$('#brandTap .mark603');
 if(!mark)return null;
 const restore=()=>{mark.style.removeProperty('visibility')};
 clearTimeout(launchBrand.restoreTimer);
 if(!hide){restore();return null}
 if(tab!==0||document.hidden||document.querySelector('dialog[open]')||
    !document.body.classList.contains('rendered21'))return null;
 const r=mark.getBoundingClientRect();
 if(!r.width||!r.height||r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight||
    getComputedStyle(mark).visibility!=='visible')return null;
 mark.style.visibility='hidden';
 launchBrand.restoreTimer=setTimeout(restore,2000);
 return [r.left/innerWidth,r.top/innerHeight,r.right/innerWidth,r.bottom/innerHeight]
};
function animateBrand(event){
 if(nova.calm||motionEco||reduced.matches)return;
 const mark=event.currentTarget.querySelector('.mark603');
 mark.getAnimations().forEach(a=>a.cancel());
 mark.animate([{transform:'scale(1)'},{transform:'scale(.91)',offset:.22},
  {transform:'scale(1.05)',filter:'brightness(1.28)',offset:.57},{transform:'scale(1)'}],
  {duration:520,easing:'ease-in-out'})
};
function draw(){novaAppearance();refreshPower6();
 // Remove retired build 686 fields from stored preferences without resetting the theme.
 if(!draw.launchKey&&('ramadanCity' in opt||'ramadanShift' in opt||'ramadanTimes' in opt)){
  delete opt.ramadanCity;delete opt.ramadanShift;delete opt.ramadanTimes;
  save('options',opt)
 }
 const html=document.documentElement;
 // Link imports retain their own result route, but share Search in navigation.
 const activePage=tab===2?1:tab;
 html.lang=en?'en':'fa';html.dir=en?'ltr':'rtl';Themes.apply();
 const launchKey=html.lang;
 if(draw.launchKey!==launchKey){
  draw.launchKey=launchKey;
  Nava.launchPreferences?.(en)
 }
 $('#info').innerHTML=icon('settings');$('#info').ariaLabel=L('تنظیمات','Settings');network();
 const nav=$('nav');
 if(nav.lang!==html.lang||!nav.children.length){
  nav.lang=html.lang;
  nav.innerHTML=(en?['Home','Search','Phone music','Downloads','Library']:['خانه','جست‌وجو','موسیقی گوشی','دانلودها','کتابخانه'])
   .map((n,i)=>i===2?btn('openDeviceTab',icon(tabIcons[i]),'',i,n):btn('go',icon(tabIcons[i])+'<span>'+n+'</span>','',i)).join('')
 }
 paintNav(nav.classList.contains('phoneNav')?2:activePage);
 syncJobs();
 document.body.classList.toggle('downloadsOpen',tab===3);
 if(activePage===1)drawSearchPage();
 else main.innerHTML=[home,null,null,downloads,library][tab]();
 if(now.title&&dockPanel.lang!==html.lang){renderDock();syncClocks()}
 else if(tab===0&&now.title)paintClock();
 if(tab===3)bindDownloads();
 syncRecentRows();
 updateLive();results()
}
let webListening=false;
function askMusic(){
 if(webListening)return;
 explainOnce('musicSpeech',()=>{
  webListening=true;
  try{beginVoice(en?'en-US':'fa-IR',true)}catch{voiceResult('#missing')}
 })
}
function heardMusic(raw){
 webListening=false;
 if(tab!==1&&tab!==0)return;
 if(raw==='#missing')return toast(L('سرویس گفتار در دسترس نیست. اسم آهنگ رو تایپ کن.','Speech unavailable. Type the music name.'));
 if(!raw)return;
 const intent=spokenMusic(Knowledge5.corrected(raw));
 if(!intent)return toast(L('اسم آهنگ یا خواننده رو بگو، مثلاً «نقاب از سیاوش قمیشی».','Say the title or artist, for example “Neghab by Siavash Ghomayshi”.'));
 if(run)stopSearch();
 query=intent.text;begin(true,false,intent)
}
function heardLabel(){
 const i=(run||result)?.intent;if(!i||i.text!==query)return '';
 const kind=i.kind==='album'?L('آلبوم','Album'):i.kind==='song'?L('آهنگ','Song'):L('جست‌وجو','Search');
 return '<div class="heard">'+icon('mic')+'<span>'+[i.title&&kind+' · <bdi>'+esc(i.title)+'</bdi>',i.artist&&L('خواننده','Artist')+' · <bdi>'+esc(i.artist)+'</bdi>'].filter(Boolean).join('　')+'</span></div>'
}
function searchBar(){
 const clear=tab===1?mini('clearCollection','close',L('پاک کردن جست‌وجو','Clear search'),'','clearCollection'):'';
 return '<div class="bar musicAsk'+(tab===1?' collectionSearch':'')+'">'+mini('askMusic','mic',L('جست‌وجوی صوتی آهنگ یا آلبوم','Search music by voice'),'','askMic')+field('q',L('خواننده، آهنگ یا آلبوم','Artist, song or album'),query)+clear+mini('search','search',L('جستجو','Search'))+'</div>'
}
// Reuse the job objects updated in place by syncJobs during progress changes.
function paintNav(activePage){
 const nav=$('body>nav');
 nav.style.setProperty('--nav-x',(en?1:-1)*100*activePage+'%');
 for(const button of nav.children){
  const active=+button.dataset.v===activePage;
  button.classList.toggle('active',active);
  if(active)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current')
 }
}
