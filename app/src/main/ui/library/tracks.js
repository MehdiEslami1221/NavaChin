let sourceJobs,sourceIndex;
function searchSite(t,j){
 const hostname=sourceHost(t,j);
 return hostname?'<small class="searchSite" data-url><bdi dir="ltr">'+esc(hostname)+'</bdi></small>':''
}
function sourceHost(t,j){
 if(opt.showSources!==true)return "";
 if(!t?.key||String(t.key).startsWith('file:'))return '';
 if(!j){
  if(sourceJobs!==jobs){
   sourceJobs=jobs;
   sourceIndex=new Map(jobs.map(job=>[job.key,job]))
  }
  j=sourceIndex.get(t.key)
 }
 const track=tracks.get(t.key)||t;
 const links=track.links||{};
 const q=j?.quality&&links[j.quality]?j.quality:best({links});
 for(const value of [j?.downloadHost&&"https://"+j.downloadHost,track.origins?.[q],track.source,links[q],t.url]){
  if(!value)continue;
  try{
   const url=new URL(value);
   if(/^https?:$/.test(url.protocol)&&url.hostname)
    return url.hostname.replace(/^www[.]/,'')
  }catch{}
 }
 return ''
}
// Keep cover geometry stable when Android returns a thumbnail or a missing image.
function recordCover(t,kind='listCover'){
 const key=t?.key||'',phone=kind==='phoneSleeve',pick=kind==='pickCover';
 let angle=0;
 for(const c of String(key))angle=(angle*31+c.charCodeAt(0))%360;
 const id=t?.id||(String(key).startsWith('file:')?key:'');
 const src=phone?(Nava.deviceFile?'phone-art/'+encodeURIComponent(key)+'?m='+(+t.modified||0):''):
  key&&key===now.key&&/^[a-f0-9-]{36}$/.test(now.cover||'')?'cover/'+now.cover:
  id?'pick-art/'+encodeURIComponent(id):'';
 return '<span class="recordCover '+kind+'" style="--tilt:'+angle+'deg" aria-hidden="true">'+
  '<span class="pickVinyl"><svg viewBox="-83 -47 166 94"><use href="#brandPath" stroke="url(#logo603)"/></svg></span>'+
  (src?'<img '+(pick?'':'loading="lazy" ')+'decoding="async" alt="" src="'+src+'">':'')+
  (pick?'<span class="pickControl">'+icon('play')+'<span class="pickBars"><i></i><i></i><i></i><i></i><i></i></span></span>':'')+'</span>'
}
// Home and local search share these cards. Download jobs may store a
// numbered "artist - title" filename even when individual tags are available.
function pickLabels(t){
 const track=tracks.get(t.key);
 let artist=firstLabel(t.artist,track?.artist);
 let title=firstLabel(track?.title,t.title);
 const parts=title.split(/\s+[-–—]\s+/);
 if(parts.length>2&&/^\d{3,}$/.test(parts[0]))parts.shift();
 if(parts.length>1){
  if(artist){
   if(norm(parts[0])===norm(artist))parts.shift();
   else if(norm(parts.at(-1))===norm(artist))parts.pop()
  }else if(t.id&&!String(t.id).startsWith('file:')&&!/^\d+$/.test(parts[0])){
   artist=firstLabel(parts.shift())
  }
  title=parts.join(' – ')
 }
 return {title:title||L('بدون عنوان','Untitled'),artist}
}
function row13(t){
 const {title,artist}=pickLabels(t);
 const art=recordCover(t,'pickCover')+badge9(t,tab===1);
 const copy='<span class="pickCopy"><b><bdi>'+esc(title)+'</bdi></b><small><bdi>'+esc(artist)+'</bdi></small></span>';
 return '<div class="pickCard" data-v="'+esc(t.key)+'">'+btn('pick9',art+copy,'pick9 musicRow17',t.key)+rowArrow(title)+'</div>'
}
function resumeCandidate(){
 if(!resumePoint||nova.privateMode||now.title)return null;
 const item=resolveKeys([resumePoint.key])[0];
 return item&&(item.id||Nava.network()!=='offline')?item:null
}
function horizon(){
 const live=!!now.title,previous=resumeCandidate();
 const label=previous?L('آخرین آهنگ','Last track')+' · '+clock(resumePoint.ms):live?(now.playing?L('در حال پخش','Now playing'):L('مکث','Paused')):L('پخش سریع','Quick play');
 const art=get('design15','auto')==='auto'&&/^[a-f0-9-]{36}$/.test(now.cover||'')?'<img class="sleeve13" alt="" src="cover/'+now.cover+'">':'<div aria-hidden="true" class="tape13"><i></i><div class="paper13"><em>NAVA MIX</em><div><b></b><span></span><b></b></div></div></div>';
 const design=get('design15','auto');
 const visual=design==='record'?'<i class="record15"></i>':design==='bars'?'<i class="bars15">'+Array.from({length:11},(_,n)=>'<em style="animation-delay:-'+n*.19+'s"></em>').join('')+'</i>':art;
 const cover=btn(live?'fullPlayer':'theme15',visual,'theme15','',live?L('پخش‌کننده','Player'):L('تغییر طرح پخش','Player design'));
 const decoration=opt.styleMode==='ramadan'?Ramadan.art():'';
 const status='<small>'+icon('wave')+label+'</small>';
 if(live){
  const artist=homeArtist(now);
  const title=btn('fullPlayer','<bdi>'+esc(playingName(now))+'</bdi><bdi class="homeArtist">'+esc(artist||L('خواننده نامشخص','Unknown artist'))+'</bdi>','title13');
  const toggle=btn('music',icon(now.playing?'pause':'play'),'action13 '+(now.playing?'pause22':'play22'),'toggle',now.playing?L('مکث','Pause'):L('ادامهٔ پخش','Resume playback'));
  return '<section class="deck13 playingCard '+(now.playing&&canSlide()?'moving15':'')+'" data-a="fullPlayer">'+
   decoration+cover+'<div class="homeInfo">'+status+title+'</div><div class="homeControls">'+toggle+
   '<div id="homeTime" dir="ltr"><span>–:––</span><div class="homeRail" aria-hidden="true"><i></i></div><b>–:––</b></div></div></section>'
 }
 return '<section class="deck13">'+decoration+cover+status+
  btn('shelf','<bdi>'+esc(previous?playingName(previous):L('موسیقی من','My music'))+'</bdi>','title13')+
  '<div class="row">'+(previous?btn('continue600',icon('play')+L('ادامهٔ پخش','Resume'),'action13')+mini('shelf','list',L('انتخاب آهنگ','Choose music'),'','studio13'):
  btn('mixPlay',icon('play')+(jobs.some(j=>j.state==='done')?L('پخش تصادفی','Shuffle'):L('انتخاب آهنگ','Choose music')),'action13'))+'</div></section>'
}
function homeArtist(s){
 return firstLabel(s.tags?.artist,s.artist,tracks.get(s.key)?.artist)
}
function home(){
 const rows=songList(true).slice(0,4);
 const shortcuts=[['phoneMusic','phoneNote',L('موسیقی گوشی','Phone music'),''],['lists','list',L('پلی‌لیست','Playlists'),''],['topShelf','star',L('پُرپخش‌ها','Top plays'),''],['go','chain',L('از لینک','By URL'),'2']];
 const genres=[
  ['پاپ','Pop'],['بی‌کلام','Instrumental','بی کلام'],['محلی','Folk'],
  ['سنتی','Traditional'],['ریمیکس','Remix'],['مداحی','Maddahi','نوحه','Nohe']
 ];
 return '<div class="house13">'+searchBar()+'<div id="homeMix">'+horizon()+'</div><div class="tools13">'+shortcuts.map(([a,k,n,v])=>btn(a,icon(k)+'<span>'+n+'</span>','',v)).join('')+'</div>'+
 (rows.length?'<div class="row"><h2 class="fill" id="picksHeading">'+L('منتخب من','My music picks')+'</h2>'+btn('shelf',L('مشاهده همه','See all'),'text')+'</div><div class="picks9" role="group" aria-labelledby="picksHeading">'+rows.map(row13).join('')+'</div>':'')+
 '<h2>'+L('کدوم سبک رو دوست داری؟','Explore by genre')+'</h2><div class="covers13">'+genres.map(([fa,eng,term=fa,englishTerm=eng],i)=>btn('discover11','<span aria-hidden="true"></span><b>'+L(fa,eng)+'</b>','genre13 g'+i,L(term,englishTerm))).join('')+'</div>'+

 '<footer>'+btn('about','mage.code  ·  '+appVersionLabel,'text')+'</footer></div>'
}
// Backups from build 638 may still reference retired artwork.
function coverSkin(value){
 return ['muharramKarbala','ramadanCrescent'].includes(value)?'plain':value
}
function coverModes(){
 return [['radial',L('مدار ضربان','Orbit beats')],['comets',L('دنباله‌دار','Comets')],['tides',L('موج ابریشمی','Silk waves')],['stars',L('ستاره‌باران','Starlight')],
 ['aurora',L('شفق','Aurora')],['notes',L('بارش نت','Notes')],['orbit',L('مدار','Orbit')],
 ['halo',L('هاله','Halo')],['vinyl',L('صفحه','Vinyl')],['pulse',L('موج','Pulse')],
 ['solar',L('غروب','Sunset')],['spectrum',L('طیف','Spectrum')],['prism',L('منشور','Prism')],['eclipse',L('کسوف','Eclipse')],['petals',L('گلبرگ','Petals')],['plain',L('ساده','Still')]]
}
const pulseMeter=new PulseMeter();
const fxPrefs={response:65,sensitivity:60,glow:65,motion:55,auto:true,eco:false,...get('fxPrefs',{})};
