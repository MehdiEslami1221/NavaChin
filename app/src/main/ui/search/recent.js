function recent(){
 if(!historyList.length)return '';
 const rows=historyList.map((t,i)=>'<span>'+btn('history',icon('clock')+'<bdi dir="auto">'+esc(t)+'</bdi>','recentItem',i)+btn('dropRecent',icon('close'),'mini',i,L('حذف جستجو','Remove search')+' '+t)+'</span>').join('');
 return title(L('جست‌وجوهای اخیر','Recent searches'),multiButton('recent'))+
  '<div class="recentGroup" id="recentRows">'+rows+'</div>'+moreRecent('recentRows')
}
function moreRecent(id){
 return '<button type="button" class="moreRecent" data-a="moreRecent" aria-controls="'+id+'" hidden></button>'
}
function syncRecentRows(){
 const toggle=main.querySelector('.moreRecent');
 if(!toggle)return;
 const list=document.getElementById(toggle.getAttribute('aria-controls'));
 // Filtering uses hidden. Collapsing only changes presentation, never indexes
 // or the complete list offered by the separate selection dialog.
 const rows=[...list.children].filter(row=>!row.hidden);
 const count=tab===0?3:4;
 toggle.hidden=rows.length<=count;
 if(toggle.hidden)recentExpanded=false;
 rows.forEach((row,i)=>row.toggleAttribute('data-folded',!recentExpanded&&i>=count));
 toggle.setAttribute('aria-expanded',String(recentExpanded));
 toggle.innerHTML=(recentExpanded?L('نمایش کمتر','Show less'):L('نمایش همه','Show all')+' ('+num(rows.length)+')')+icon('chevron')
}
function erase(action,label){return btn(action,icon('bins')+label,'text eraseLine')}
function confirmList(label,fn){
 explain('bins',label,L('فایل آهنگ‌ها روی گوشی می‌مونه.','Audio files stay on your device.'),L('حذف','Remove'),fn)

}
function removeRecent(button){
 const term=historyList[+button.dataset.v];
 if(!term||!button.isConnected)return;
 explain('bins',L('از جست‌وجوهای اخیر حذف بشه؟','Remove this search?'),'<bdi>'+esc(term)+'</bdi>',L('حذف','Remove'),()=>{
  const next=historyList.filter(t=>t!==term);
  if(save('history',next)){historyList=next;draw();toast(L('از جست‌وجوهای اخیر حذف شد','Search removed'))}
 })
}
let press,heldRecent=false;
// Lifting a long press can otherwise activate a dialog button beneath the finger.
document.addEventListener('touchend',e=>{
 if(heldRecent&&e.cancelable)e.preventDefault();
 heldRecent=false
},{capture:true,passive:false});
document.addEventListener('touchcancel',()=>{heldRecent=false},true);
function releaseRecent(e){
 if(!press||(e?.pointerId!=null&&press.id!==e.pointerId))return;
 clearTimeout(press.timer);press.button.classList.remove('holding');press=null
}
document.addEventListener('pointerdown',e=>{
 heldRecent=false;releaseRecent();
 const button=e.target.closest('.recentItem');
 if(!button||!e.isPrimary||e.button!==0)return;
 button.classList.add('holding');
 button.setPointerCapture(e.pointerId);
 press={button,x:e.clientX,y:e.clientY,id:e.pointerId,timer:setTimeout(()=>{
  heldRecent=e.pointerType==="touch";releaseRecent();removeRecent(button)
 },1400)}
});
document.addEventListener('pointermove',e=>{
 if(press&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>12)releaseRecent(e)
});
for(const event of ['pointerup','pointercancel','lostpointercapture','visibilitychange'])document.addEventListener(event,releaseRecent);
window.addEventListener('blur',releaseRecent);
document.addEventListener('contextmenu',e=>{if(e.target.closest('.recentItem'))e.preventDefault()});
document.addEventListener('keydown',e=>{
 if(e.key==='Delete'&&e.target.matches('.recentItem')){e.preventDefault();removeRecent(e.target)}
});
function search(){
 return `<div class="row findHead"><h1 class="fill">${L('جستجوی موسیقی','Find music')}</h1>${mini('sourceMenu8','settings',L('فیلتر و منابع جست‌وجو','Filter and search sources'))}</div>${searchBar()}${heardLabel()}
 <div id="results"></div>${!scope&&!run?recent()||empty('search',L('آهنگت رو پیدا کن','Start with an artist'),L('اسم آهنگ، خواننده، آلبوم یا بخشی از متن آهنگ رو بنویس یا بگو.','Type or say a song, artist, album or a line of lyrics.')):''}`
}
Object.assign(paths,{
 paste:'M9 5H6a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3M9 3h6v4H9zM8 12h8M8 16h6',
 chain:'M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7L12 5M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7L12 19',
 bookmark:'M6 3h12v18l-6-4-6 4z'
});
