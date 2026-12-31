// Shared controls for the MediaStore browser and the saved online library.
// Keep the two data sources, playback queues and selection sets independent.
Object.assign(paths,{
 collectionMore:'M4 12h.01M12 12h.01M20 12h.01',
 selectTracks:'M8 3H6q-3 0-3 3v12q0 3 3 3h12q3 0 3-3v-6M8 11l4 4L21 5',
 disc:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0M6 12a6 6 0 0 1 6-6'
});
function collectionSearch(phone){
 const id=phone?'phoneSearch':'filter';
 const hint=phone?L('جست‌وجو در گوشی','Search on device'):L('جست‌وجو در کتابخانه','Search library');
 return `<div class="bar collectionSearch ${phone?'phoneBar':''}">
  ${icon('search')}${field(id,hint,phone?'':filter)}
  ${mini('clearCollection','close',L('پاک کردن جست‌وجو','Clear search'),'','clearCollection')}
  ${mini(phone?'phoneFilters':'libraryFilters','settings',phone?L('فیلتر و نمایش آهنگ‌ها','Filter and display tracks'):L('فیلتر آهنگ‌ها','Filter tracks'),'','collectionFilters')}
 </div>`
}
function collectionToolbar(phone){
 const sortLabel=phone?L('مرتب‌سازی و دسته‌بندی','Sort and group'):L('مرتب‌سازی','Sort tracks');
 const count=phone?'phoneCount':'libraryCount';
 const order=`<span class="collectionCount"><b id="${count}" aria-live="polite"></b><small></small></span>`;
 return `<div class="collectionTools ${phone?'phoneHeader':'libraryTools'}">
  ${btn(phone?'deviceSort':'librarySort',icon('sortPhone')+order,'collectionOrder','',sortLabel)}
  ${mini(phone?'currentJump':'jumpResult','wave',L('آهنگ در حال پخش','Now playing'),'','jumpPlaying')}
  ${phone?mini('startSelect','selectTracks',L('انتخاب چند آهنگ','Select tracks'))+
   mini('phoneSave','plus',L('افزودن انتخاب‌ها به پلی‌لیست','Add selection to playlist'),'','accent'):
   mini('libraryMore','collectionMore',L('گزینه‌های بیشتر','More actions'))}
  ${mini(phone?'phoneMix':'libraryMix','shuffle',L('پخش تصادفی','Shuffle'))}
  ${mini(phone?'phonePlay':'playGroup','play',L('پخش همه','Play all'),'','primary collectionPlay')}
 </div>`
}
function collectionOption(action,symbol,label,value='',active=null){
 const check=active?icon('check'):'';
 const row=btn(action,icon(symbol)+'<bdi class="fill">'+esc(label)+'</bdi>'+check,'wide',value);
 return active===null?row:row.replace('<button','<button aria-pressed="'+active+'"')
}
function collectionSheet(owner,heading,symbol,content){
 // qOptions closes before dispatch so actions can safely open pickers and dialogs.
 openPane(heading,symbol,content,owner,'qOptions collectionSheet')
}
function phoneFilters(owner){
 const available=phoneCfg.view==='songs'||phoneFolder;
 const choices=available?phoneFilterOptions().map(([value,label,symbol])=>
  collectionOption('phoneMode',symbol,label,value,phoneMode===value)).join(''):'';
 collectionSheet(owner,available?L('فیلتر و نمایش آهنگ‌ها','Track filters and layout'):L('تنظیمات پوشه‌ها','Folder settings'),'settings',
  (available?phoneLayoutPicker():'')+choices+
  collectionOption('deviceSort','sortPhone',L('مرتب‌سازی و دسته‌بندی','Sort and group'))+
  collectionOption('devicePrefs','settings',L('مدت، حجم و تنظیمات پوشه‌ها','Duration, size and folder settings')))
}
function library(){
 return `<section class="libraryPage">
  <div class="collectionTitle"><h1>${L('کتابخانه','Library')}</h1>
   ${btn('lists',icon('list')+L('پلی‌لیست‌ها','Playlists'),'collectionLists')}</div>
  ${collectionSearch(false)}<div id="results"></div>
 </section>`
}
function librarySorts(){
 return [['new',L('جدیدترین','Newest first'),'clock'],['name',L('نام آهنگ','Track title'),'note'],['size',L('حجم فایل','File size'),'stack']]
}
function libraryFacets(artists,albums,cats){
 const chip=(action,label,symbol,active=false,value='')=>{
  const content=(symbol?icon(symbol):'')+'<bdi>'+esc(label)+'</bdi>'+(action==='libraryLikes'?'':icon(active?'close':'chevron'));
  return btn(action,content,'facet'+(active?' applied':''),value)
   .replace('<button','<button aria-pressed="'+active+'"')
 };
 const byGenre=!!libraryGenre;
 const liked=mode==='★';
 const rows=[
  chip('libraryLikes',L('محبوب‌ها','Favorites'),'heart',liked),
  artists.length||artistFilter?chip(artistFilter?'clearFacet':'artists',artistFilter||L('خواننده','Artist'),'',!!artistFilter,'artist'):'',
  albums.length||album?chip(album?'clearFacet':'albums',album||L('آلبوم','Album'),'',!!album,'album'):'',
  cats.length||byGenre?chip(byGenre?'clearFacet':'libraryGenres',byGenre?libraryGenre:L('سبک','Genre'),'',!!byGenre,'genre'):''
 ];
 const extra=[
  ['saved',resultFilters.saved==='yes'?L('دانلود شده','Downloaded'):L('دانلود نشده','Not downloaded')],
  ['quality',num(resultFilters.quality)+' kbps'],['source',resultFilters.source]
 ];
 for(const [key,name] of extra)if(resultFilters[key])rows.unshift(chip('clearFacet',name,'',true,key));
 return '<div class="chips collectionFacets" role="group" aria-label="'+L('فیلترهای کتابخانه','Library filters')+'">'+rows.join('')+'</div>'
}
function libraryFilters(owner){
 const rows=[['',L('همهٔ آهنگ‌ها','All tracks'),'note'],['yes',L('دانلود شده','Downloaded'),'down'],['no',L('دانلود نشده','Not downloaded'),'globe']];
 const state=resultFilters.saved;
 const choices=rows.map(([value,label,symbol])=>collectionOption('librarySaved',symbol,label,value,state===value)).join('');
 collectionSheet(owner,L('فیلتر کتابخانه','Filter library'),'settings',choices+
  collectionOption('moreFilters','quality',L('فیلترهای بیشتر','More filters'))+
  collectionOption('resetLibrary','resetMix',L('پاک کردن همهٔ فیلترها','Clear all filters')))
}
function libraryMore(owner){
 const picked=selected.size>0;
 const actions=collectionOption('pick','selectTracks',L('انتخاب گروهی','Select multiple'))+
  collectionOption('addGroup','plus',picked?L('افزودن انتخاب‌ها به پلی‌لیست','Add selection to playlist'):L('افزودن همه به پلی‌لیست','Add all to playlist'))+
  collectionOption('batch','down',picked?L('دانلود انتخاب‌ها','Download selected'):L('دانلود همه','Download all'))+
  (mode==='★'&&fav.size?collectionOption('clearFav','bins',picked?L('حذف انتخاب‌ها از محبوب‌ها','Remove selected favorites'):L('حذف همهٔ محبوب‌ها','Clear all favorites')):'');
 collectionSheet(owner,num(picked?selected.size:resultCount)+(picked?L(' انتخاب',' selected'):L(' آهنگ',' tracks')),'note',actions)
}
function paintLibraryControls(filters,heading,artists,albums,cats){
 const oldX=filters.firstElementChild?.scrollLeft||0;
 if(updatePart(filters,libraryFacets(artists,albums,cats))){
  const rail=filters.firstElementChild;
  rail.scrollLeft=oldX;
  if(rail.querySelector('.applied')&&rail.scrollWidth>rail.clientWidth){
   const active=rail.querySelector('.applied'),a=active.getBoundingClientRect(),r=rail.getBoundingClientRect();
   if(a.left<r.left||a.right>r.right)rail.scrollLeft+=a.left-r.left
  }
 }
 const filtered=!!(artistFilter||album||mode||libraryGenre||Object.values(resultFilters).some(Boolean));
 $('.libraryPage .collectionFilters').setAttribute('aria-pressed',String(filtered));
 paintLibraryToolbar(heading)
}
function paintLibraryToolbar(heading){
 updatePart(heading,collectionToolbar(false));
 const n=selected.size;
 const count=$('#libraryCount'),order=count.closest('button');
 qText(count,num(n||resultCount)+(n?L(' انتخاب',' selected'):L(' آهنگ',' tracks')));
 const label=librarySorts().find(([v])=>v===sort)?.[1]||'';
 qText(count.nextElementSibling,n?L('لغو انتخاب','Clear selection'):label);
 order.dataset.a=n?'cancelLibrarySelection':'librarySort';
 order.setAttribute('aria-label',count.textContent+' · '+(n?count.nextElementSibling.textContent:L('مرتب‌سازی','Sort')+' · '+label));
 order.firstElementChild.innerHTML='<path d="'+paths[n?'close':'sortPhone']+'"/>';
 for(const b of heading.querySelectorAll('.mini'))b.disabled=!resultCount;
 heading.querySelector('.collectionPlay').setAttribute('aria-label',n?L('پخش انتخاب‌ها','Play selected'):L('پخش همه','Play all'))
}
function libraryEmpty(){
 if(!tracks.size)return empty('note',L('کتابخانه هنوز خالیه','Your library is empty'),L('آهنگ‌هایی که پیدا می‌کنی اینجا می‌مونن.','Music you discover will appear here.'))+
  btn('go',icon('search')+L('جست‌وجوی موسیقی','Find music'),'wide',1);
 return empty('search',L('آهنگی پیدا نشد','No matching tracks'))+
  btn('resetLibrary',L('پاک کردن جست‌وجو و فیلترها','Clear search and filters'),'wide','all')
}
