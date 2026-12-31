// Layout belongs to track views. Folder grouping and playback keep their own indices.
const phoneLayouts=[
 {id:'list',fa:'لیستی',en:'List',preview:
  '<rect x="1" y="1" width="10" height="10" rx="3"/><rect x="1" y="15" width="10" height="10" rx="3"/><path d="M16 4h19M16 18h16"/><path opacity=".5" d="M16 9h12M16 23h10"/>'},
 {id:'compact',fa:'فشرده',en:'Compact',preview:
  '<path d="M2 4h1m5 0h19M2 13h1m5 0h15M2 22h1m5 0h18"/><path opacity=".55" d="M32 4h3m-3 9h3m-3 9h3"/>'},
 {id:'grid',fa:'جدولی',en:'Grid',preview:
  '<rect x="1" y="2" width="15" height="15" rx="3"/><rect x="21" y="2" width="15" height="15" rx="3"/><path d="M2 22h12m8 0h11"/>'},
 {id:'cards',fa:'کارتی',en:'Cards',preview:
  '<rect x="1" y="1" width="35" height="24" rx="5" opacity=".18"/><rect x="4" y="6" width="13" height="14" rx="3"/><path d="M21 9h11m-11 5h8"/><path opacity=".5" d="M21 19h5"/>'},
];
function validPhoneLayout(value){return phoneLayouts.some(item=>item.id===value)}
function phoneLayoutPicker(){
 const options=phoneLayouts.map(({id:layout,fa,en:english,preview})=>{
  const checked=layout===phoneCfg.layout;
  const sample='<svg class="layoutSample" aria-hidden="true" viewBox="0 0 37 26">'+preview+'</svg>';
  return btn('phoneLayout',sample+'<span>'+L(fa,english)+'</span>'+(checked?icon('check'):''),'layoutChoice',layout)
   .replace('<button','<button aria-pressed="'+checked+'"')
 }).join('');
 const title=L('چیدمان آهنگ‌ها','Track layout');
 return '<section class="layoutPicker"><h3 id="layoutHeading">'+title+'</h3>'+
  '<div role="group" aria-labelledby="layoutHeading">'+options+'</div></section>'
}
function setPhoneLayout(layout){
 const box=$('#phoneRows');
 if(!box||!validPhoneLayout(layout)||layout===phoneCfg.layout)return;
 phoneCfg.layout=layout;
 phoneCommit(false);
 box.reflowTracks();
 revealPanel(box)
}
function phoneLine(s,i,layout,similar){
 const meta=similar?phoneLabel(s.path)+' / '+s.filename+' · '+bytes(s.size)+(s.duration?' · '+Math.round(s.size*8/s.duration)+' kbps':''):
  s.artist||s.album||L('نامشخص','Unknown');
 const art=layout==='compact'?'<span aria-hidden="true" class="trackNumber">'+num(i+1)+'</span>':recordCover(s,'phoneSleeve');
 const time='<small class="trackTime" dir="ltr">'+clock(s.duration)+'</small>';
 const facts=layout==='cards'?'<span class="cardFacts">'+icon('clock')+time+
  (s.size>0?'<span dir="ltr">'+bytes(s.size)+'</span>':'')+'</span>':'';
 const text='<span class="fill"><bdi>'+esc(s.title)+'</bdi><small dir="auto">'+esc(meta)+'</small>'+facts+'</span>';
 const play=btn('phoneNow',art+text+(facts?'':time),'localPlay',i);
 const picked=chosenPhone.has(s.key);
 const check=btn('phoneOne','<span class="deviceTick">'+icon('check')+'</span>','deviceSong localCheck'+(picked?' picked':''),i,L('انتخاب ','Select ')+s.title)
  .replace('<button','<button aria-pressed="'+picked+'"');
 return '<div class="localLine track-'+layout+'" data-song16="'+esc(s.key)+'">'+play+check+rowArrow(s.title,i,'phoneInfo',true)+'</div>'
}
// Each virtual row starts at a track index. Never pack two duplicate groups together.
function phoneBands(tracks,width,similar){
 const layout=phoneCfg.layout;
 const cols=layout==='grid'?Math.max(2,Math.min(4,Math.floor((width+12)/156))):1;
 const art=Math.floor((width-12*(cols-1))/cols);
 const height={list:74,compact:52,grid:art+66,cards:114}[layout];
 const rows=[],headings=new Set();
 for(let i=0;i<tracks.length;){
  let end=tracks.length;
  if(similar){
   const key=similarKey(tracks[i]);headings.add(i);end=i+1;
   while(end<tracks.length&&similarKey(tracks[end])===key)end++
  }
  for(let n=i;n<end;n+=cols)rows.push(n);
  i=end
 }
 const draw=(first,band)=>{
  let content='';
  for(let i=first;i<(rows[band+1]??tracks.length);i++)content+=phoneLine(tracks[i],i,layout,similar);
  if(cols>1)content='<div class="coverBand" style="--cols:'+cols+';--cover-side:'+art+'px;height:'+height+'px">'+content+'</div>';
  if(headings.has(first))content='<div class="similarTitle">'+L('شباهت احتمالی','Possible match')+' · '+esc(tracks[first].title)+'</div>'+content;
  return content
 };
 return {rows,height,draw,headings,bandFor:i=>similar?rows.findIndex((first,n)=>first<=i&&(rows[n+1]??tracks.length)>i):Math.floor(i/cols)}
}
function renderPhoneRows(box,folders,folderHeight,tracks,similar){
 const count=folders.length;
 function paint(preserve){
  const oldTop=box.scrollTop,folderEnd=count*folderHeight;
  let anchor=0;
  if(preserve&&oldTop>folderEnd){
   const top=box.getBoundingClientRect().top;
   const first=[...box.querySelectorAll('.localPlay')].find(b=>b.getBoundingClientRect().bottom>top+1);
   if(first)anchor=+first.dataset.v
  }
  box.trackWidth=box.clientWidth;
  const plan=phoneBands(tracks,box.trackWidth,similar);
  const height=tracks.length?plan.height:folderHeight||74;
  const rows=count?folders.concat(plan.rows):plan.rows;
  const draw=(row,n)=>n<count?folderBand(row,folderHeight):plan.draw(row,n-count);
  // Only mixed folder rows and group headers need a variable-height index.
  let offsets=null;
  if((count&&tracks.length)||similar){
   offsets=[0];
   rows.forEach((row,n)=>offsets.push(offsets[n]+(n<count?folderHeight:height+(plan.headings.has(row)?30:0))))
  }
  const band=count+plan.bandFor(anchor);
  const top=!preserve?0:oldTop<=folderEnd?oldTop:offsets?.[band]??band*height;
  windowRows(box,rows,height,draw,0,top,offsets);
  box.jumpIndex=()=>{
   const i=tracks.findIndex(s=>s.key===now.key);
   return i<0?-1:count+plan.bandFor(i)
  }
 }
 box.reflowTracks=()=>{if(tracks.length)paint(true)};
 paint(false)
}
function observePhoneRows(box){
 if(!window.ResizeObserver)return;
 new ResizeObserver(()=>{
  if(!box.isConnected||!box.clientWidth||!dialog.contains(box)||phoneBusy)return;
  if(box.trackWidth!==box.clientWidth&&phoneCfg.layout==='grid')box.reflowTracks?.();
  else box.onscroll?.();
  updateJump()
 }).observe(box)
}
