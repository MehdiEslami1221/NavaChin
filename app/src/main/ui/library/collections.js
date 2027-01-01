// Share presentation and touch targets. Each view retains its own queue and selection.
Object.assign(paths,{
 trackGrid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 folderColumns:'M4 4h16v16H4zM9 4v16M15 4v16M4 12h16',
 trackCompact:'M4 5h16M4 10h16M4 15h16M4 20h16',
 collectionMore:'M4 12h.01M12 12h.01M20 12h.01',
 selectTracks:'M8 3H6q-3 0-3 3v12q0 3 3 3h12q3 0 3-3v-6M8 11l4 4L21 5',
 disc:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0M6 12a6 6 0 0 1 6-6'
});
// Keep the applied-filter badge independent of the shared touch layer.
const filterGlyph=()=>icon('settings')+'<i class="filterDot" aria-hidden="true"></i>';
function collectionSearch(phone){
 const id=phone?'phoneSearch':'filter';
 const hint=phone?L('جست‌وجو در گوشی','Search on device'):L('جست‌وجو در کتابخانه','Search library');
 return `<div class="bar collectionSearch ${phone?'phoneBar':''}">
  ${icon('search')}${field(id,hint,phone?'':filter)}
  ${mini('clearCollection','close',L('پاک کردن جست‌وجو','Clear search'),'','clearCollection')}
  ${btn(phone?'phoneFilters':'libraryFilters',filterGlyph(),'mini collectionFilters','',L('فیلتر آهنگ‌ها','Filter tracks'))}
 </div>`
}
function collectionPlay(action,value=''){
 return mini(action,'play',L('پخش همه','Play all'),value,'primary collectionPlay')
}
function collectionToolbar(view){
 const phone=view==='phone',player=view==='shelf';
 const sortLabel=phone?L('مرتب‌سازی و دسته‌بندی','Sort and group'):L('مرتب‌سازی','Sort tracks');
 const order=`<span class="collectionCount"><b id="${view}Count" aria-live="polite"></b><small></small></span>`;
 return `<div class="collectionTools ${phone?'phoneHeader':view+'Tools'}">
  ${btn(phone?'deviceSort':player?'shelfSort':'librarySort',icon('sortPhone')+order,'collectionOrder','',sortLabel)}
  ${mini(phone||player?'currentJump':'jumpResult','wave',L('آهنگ در حال پخش','Now playing'),'','jumpPlaying')}
  ${phone?mini('startSelect','selectTracks',L('انتخاب چند آهنگ','Select tracks'))+
   mini('phoneSave','plus',L('افزودن انتخاب‌ها به پلی‌لیست','Add selection to playlist'),'','accent'):
   mini(player?'shelfMore':'libraryMore','collectionMore',L('گزینه‌های بیشتر','More actions'))}
  ${mini(phone?'phoneMix':player?'mixShelf':'libraryMix','shuffle',L('پخش تصادفی','Shuffle'))}
  ${collectionPlay(phone?'phonePlay':player?'playShelf':'playGroup',player?'0':'')}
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
 const folders=phoneCfg.view==='folders'&&(!phoneFolder||inTree());
 const layouts=[['list',L('فهرستی','List'),'list'],['grid',L('جدولی','Grid'),'trackGrid'],['compact',L('فشرده','Compact'),'trackCompact']];
 const columns=[[1,L('فهرستی','List'),'list'],[2,L('دو ستون','2 columns'),'trackGrid'],[3,L('سه ستون','3 columns'),'folderColumns']];
 const group=(action,heading,pairs,current)=>'<div class="trackLayouts" role="group" aria-labelledby="'+action+'Label">'+
  '<h3 id="'+action+'Label">'+heading+'</h3>'+
  pairs.map(([value,name,symbol])=>btn(action,icon(symbol)+name,'',value)
   .replace('<button','<button aria-pressed="'+(value===current)+'"')).join('')+'</div>';
 const layout=(folders?group('folderColumns',L('نمایش پوشه‌ها','Folder layout'),columns,phoneCfg.columns):'')+
  (available?group('phoneLayout',L('نمایش آهنگ‌ها','Track layout'),layouts,phoneCfg.layout):'');
 const choices=available?phoneFilterOptions().map(([value,label,symbol])=>
  collectionOption('phoneMode',symbol,label,value,phoneMode===value)).join(''):'';
 collectionSheet(owner,folders?L('نمایش و ترتیب پوشه‌ها','Folder view and order'):L('نمایش و فیلتر آهنگ‌ها','View and filter tracks'),'settings',layout+choices+
  collectionOption('deviceSort','sortPhone',L('مرتب‌سازی و دسته‌بندی','Sort and group'))+
  collectionOption('devicePrefs','settings',L('مدت، حجم و تنظیمات پوشه‌ها','Duration, size and folder settings')))
}
function library(){
 return `<section class="libraryPage">
  <div class="collectionTitle findHead"><h1>${L('کتابخانه','Library')}</h1>
   ${btn('lists',icon('list')+L('پلی‌لیست‌ها','Playlists'),'collectionLists')}</div>
  ${collectionSearch(false)}<div id="results"></div>
 </section>`
}
function librarySorts(){
 const r=tab===1&&(run||result);
 const automatic=!r||r.kind==='latest'||r.info5?.mode==='newest'?L('جدیدترین','Newest first'):
  r.info5?.mode==='old'?L('قدیمی‌ترین','Oldest first'):r.info5?.mode==='popular'?L('محبوب‌ترین','Popular'):
  r.intent?.kind==='album'?L('ترتیب آلبوم','Album order'):L('مرتبط‌ترین','Best match');
 return [['new',automatic,'clock'],['name',L('نام آهنگ','Track title'),'note'],['size',L('حجم فایل','File size'),'stack']]
}
function collectionFacets(artists,albums,cats,search,related){
 const library=tab===4;
 const chip=(action,label,symbol,active=false,value='')=>{
  const content=(symbol?icon(symbol):'')+'<bdi>'+esc(label)+'</bdi>'+(['libraryLikes','related'].includes(action)?'':icon(active?'close':'chevron'));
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
 if(search?.kind)rows.unshift(chip('clearFacet',kindLabels()[search.kind],'',true,'kind'));
 if(related&&search.strong&&!search.kind)rows.push(chip('related',L('نتایج نزدیک','Related matches'),'search',!!search.showRelated));
 for(const [key,name] of extra)if(resultFilters[key])rows.unshift(chip('clearFacet',name,'',true,key));
 const label=library?L('فیلترهای کتابخانه','Library filters'):L('فیلتر نتایج','Filter results');
 const rail='<div class="chips collectionFacets" role="group" aria-label="'+label+'">'+rows.join('')+'</div>';
 return library?rail:'<div class="resultRail"><button type="button" class="mini collectionFilters" id="filter6" aria-label="'+label+'" aria-haspopup="dialog">'+filterGlyph()+'</button>'+rail+'</div>'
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
  (tab!==4?collectionOption('removeHits','bins',picked?L('حذف انتخاب‌ها از نتایج','Remove selected results'):L('پاک کردن همهٔ نتایج','Clear all results')):'')+
  (tab===4&&mode==='★'&&fav.size?collectionOption('clearFav','bins',picked?L('حذف انتخاب‌ها از محبوب‌ها','Remove selected favorites'):L('حذف همهٔ محبوب‌ها','Clear all favorites')):'');
 collectionSheet(owner,num(picked?selected.size:resultCount)+(picked?L(' انتخاب',' selected'):L(' آهنگ',' tracks')),'note',actions)
}
function paintCollectionControls(filters,heading,artists,albums,cats,search,related){
 const oldX=filters.querySelector('.collectionFacets')?.scrollLeft||0;
 const partial=related&&!search.strong&&!run?'<p>'+L('تطابق دقیق پیدا نشد. این‌ها نتیجه‌های نزدیک هستن.','No exact match. Showing related results.')+'</p>':'';
 if(updatePart(filters,collectionFacets(artists,albums,cats,search,related)+partial)){
  const rail=filters.querySelector('.collectionFacets');
  rail.scrollLeft=oldX;
  if(rail.querySelector('.applied')&&rail.scrollWidth>rail.clientWidth){
   const active=rail.querySelector('.applied'),a=active.getBoundingClientRect(),r=rail.getBoundingClientRect();
   if(a.left<r.left||a.right>r.right)rail.scrollLeft+=a.left-r.left
  }
 }
 const filtered=!!(search?.kind||search?.showRelated||artistFilter||album||mode||libraryGenre||Object.values(resultFilters).some(Boolean));
 $('.libraryPage .collectionFilters,#filter6').setAttribute('aria-pressed',String(filtered));
 paintCollectionToolbar(heading)
}
function paintCollectionToolbar(heading){
 updatePart(heading,collectionToolbar(tab===4?'library':'search'));
 const n=selected.size;
 const count=heading.querySelector('.collectionCount b'),order=count.closest('button');
 qText(count,num(n||resultCount)+(n?L(' انتخاب',' selected'):L(' آهنگ',' tracks')));
 const label=librarySorts().find(([v])=>v===sort)?.[1]||'';
 qText(count.nextElementSibling,n?L('لغو انتخاب','Clear selection'):label);
 order.dataset.a=n?'cancelLibrarySelection':'librarySort';
 order.setAttribute('aria-label',count.textContent+' · '+(n?count.nextElementSibling.textContent:L('مرتب‌سازی','Sort')+' · '+label));
 order.firstElementChild.innerHTML='<path d="'+paths[n?'close':'sortPhone']+'"/>';
 for(const b of heading.querySelectorAll('.mini'))b.disabled=!resultCount;
 heading.querySelector('[data-a=libraryMix]').setAttribute('aria-label',n?L('پخش تصادفی انتخاب‌ها','Shuffle selected'):L('پخش تصادفی','Shuffle'));
 heading.querySelector('.collectionPlay').setAttribute('aria-label',n?L('پخش انتخاب‌ها','Play selected'):L('پخش همه','Play all'))
}
function libraryEmpty(){
 if(!tracks.size)return empty('note',L('کتابخانه هنوز خالیه','Your library is empty'),L('آهنگ‌هایی که پیدا می‌کنی اینجا می‌مونن.','Music you discover will appear here.'))+
  btn('go',icon('search')+L('جست‌وجوی موسیقی','Find music'),'wide',1);
 return empty('search',L('آهنگی پیدا نشد','No matching tracks'))+
  btn('resetLibrary',L('پاک کردن جست‌وجو و فیلترها','Clear search and filters'),'wide','all')
}
