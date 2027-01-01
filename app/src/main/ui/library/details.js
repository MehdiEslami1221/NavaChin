function rowArrow(title,index='',action='rowMenu',dots=false){
 return btn(action,dots?icon('morePhone'):icon('chevron'),
  'rowArrow',index,L('گزینه‌های آهنگ ','Track options ')+title).replace('<button','<button aria-haspopup="dialog"')
}
function trackMenu(owner){
 const row=owner.closest('[data-song16],.pickCard'),pick=row.matches('.pickCard'),key=pick?row.dataset.v:row.dataset.song16;
 if(row.matches('.qItem'))return itemDetails(row.dataset.id,owner);
 const t=tracks.get(key),index=Number(owner.dataset.v),queue=row.matches('.playEntry');
 const playlist=!!row.closest('.playlistPanel'),library=!!row.closest('#shelfRows');
 const job=jobs.find(j=>j.key===key);
 const local=pick?resolveKeys([key])[0]:library?shelf[index]:playlist?resolveKeys([key])[0]:queue?JSON.parse(Nava.queueInfo?.()||'[]')[index]:null;
 const id=local?.id||(job?.state==='done'?job.id:'');
 const name=clean15(t?.title||local?.title||row.querySelector('.qTitle bdi,.track b,.pickCopy b')?.textContent||key);
 const artist=clean15(t?.artist||local?.artist||'');
 const option=(a,symbol,label,v=key)=>btn(a,icon(symbol)+label,'wide',v);
 const play=L('پخش آهنگ','Play track');
 let actions=pick?option('pick9','play',play):queue?option('jump','play',play,index):library?option('playShelf','play',play,index):
  playlist?(local?option('playList','play',play,index):''):id?option('play','play',play,id):option('listen','play',play);
 if(key&&(t||local)){
  actions+=option('addSong','plus',L('افزودن به پلی‌لیست','Add to playlist'));
  if(now.title&&!queue)actions+=option(id?'appendLocal16':'append6','list',L('افزودن به صف پخش','Add to queue'));
 }
 if(t&&Object.keys(t.links||{}).length&&!id){
  actions+=job?option('go','down',L('نمایش در دانلودها','Show in downloads'),3):option('one','down',L('دانلود آهنگ','Download track'));
 }
 if(!id&&onlineShareUrl(t))actions+=option('shareTrack','paper',L('ارسال لینک آهنگ','Send track link'));
 if(key)actions+=option('rowDetails','info',L('جزئیات آهنگ','Track details'));
 if((!pick&&!playlist&&!queue&&!library&&mode==='★')||(library&&shelfMode==='fav'))actions+=option('unfav','heart',L('حذف از محبوب‌ها','Remove favorite'));
 if(playlist)actions+=option('dropSong','bins',L('حذف از پلی‌لیست','Remove from playlist'),index);
 if(queue&&index!==now.index)actions+=option('dropQueue','bins',L('حذف از صف','Remove from queue'),index);
 if(library&&shelfMode==='hits')actions+=option('dropStat','bins',L('حذف آمار پخش','Remove play count'));
 else if(library&&shelfMode!=='fav'&&String(id).startsWith('file:'))actions+=option('removeFile','bins',L('حذف از فهرست','Remove from list'),id);
 openPane(name,'note','<div class="rowSummary">'+recordCover({key,id})+'<span><bdi>'+esc(artist||name)+'</bdi></span></div>'+actions,owner);
 pane.classList.add('qOptions','trackOptions');
 pane.menuTrack={...local,key,id,title:name,artist}
}

// Device, search, collection and player details use the same presentation.
// Keep the action controls intact when optional metadata arrives asynchronously.
function details(t,owner,phoneIndex=null,playing=false){
 if(!t?.key)return;
 const key=t.key,phone=phoneIndex!==null,track=tracks.get(key);
 const job=currentJobs().find(j=>j.key===key&&j.state==='done');
 const id=t.id||job?.id||(key.startsWith('file:')?key:'');
 const online=!!track&&Object.keys(track.links||{}).length>0;
 const source=playing?now.local:!!id;
 const local=source?(job?L('دانلود نواچین','NavaChin download'):L('روی گوشی','On device')):L('آنلاین','Online');
 const action=(a,ic,label,v=key,cls='')=>btn(a,icon(ic)+(cls==='factOp'?'<span>'+label+'</span>':label),cls,v);
 const file=(op,ic,label,cls='')=>action('fileOp',ic,label,op+':'+phoneIndex,cls);
 const favorite=fav.has(key);
 const favoriteLabel=favorite?L('حذف از محبوب‌ها','Unfavorite'):L('افزودن به محبوب‌ها','Favorite');
 const like=btn('like',icon('heart'),'factSmall'+(favorite?' liked':''),key,favoriteLabel)
  .replace('<button','<button aria-pressed="'+favorite+'"');
 const add=btn(phone?'fileOp':'addSong',icon('plus'),'factSmall',phone?'list:'+phoneIndex:key,L('افزودن به پلی‌لیست','Add to playlist'));
 const playLabel=L('پخش آهنگ','Play track');
 const play=phone?file('play','play',playLabel,'primary'):job?action('play','play',playLabel,job.id,'primary'):
  id?action('pick9','play',playLabel,key,'primary'):online?action('listen','play',playLabel,key,'primary'):'';
 const controls=playing||!play?'':'<div class="factActions">'+play+like+add+'</div>';
 let extra='';
 if(!playing&&now.title&&play){
  const enqueue=L('افزودن به صف','Add to queue');
  extra+='<div class="factButtons">'+(phone?file('next','next',L('پخش بعدی','Play next'))+file('queue','list',enqueue):
   action(id?'appendLocal16':'append6','list',enqueue))+'</div>'
 }
 if(!playing&&online&&!phone){
  extra+='<h3>'+L('کیفیت دانلود','Download quality')+'</h3><div class="factGroup factQualities">'+
   Object.keys(track.links).map(q=>btn('quality',icon('down')+'<bdi dir="ltr">'+esc(quality(track,q))+'</bdi>'+
    '<small dir="ltr">'+esc(bytes(track.sizes?.[q]))+'</small>','factOp',q)).join('')+'</div>';
  extra+='<h3>'+L('جست‌وجوی بیشتر','Explore')+'</h3><div class="factButtons">'+
   (track.artist?action('artist6','artist',L('آثار خواننده','Artist tracks')):'')+
   (track.album?action('album6','list',L('جست‌وجوی آلبوم','Search album')):'')+
   action('versions6','stack',L('نسخه‌های دیگر','Other versions'))+
   action('retry6','refresh',L('منبع جایگزین','Find another source'))+'</div>'+
   action('only','play',L('فقط همین آهنگ رو پخش کن','Play only this track'),key,'factOp')+
   '<h3>'+L('دسته‌بندی','Category')+'</h3><div class="factCategory">'+field('category',L('دسته دلخواه','Custom category'),cat(track))+
   btn('category',icon('check')+L('ذخیره','Save'),'',key)+'</div>'+
   (tab!==4&&scope?.has(key)?action('removeHits','bins',L('حذف از نتایج','Remove from results'),key,'factOp danger2'):'')
 }
 if(phone&&Nava.deviceFile){
  extra+='<h3>'+L('مدیریت فایل','Manage file')+'</h3><div class="factGroup">'+
   file('share','paper',L('اشتراک‌گذاری','Share'),'factOp')+
   file('lyrics','note',L('متن از فایل LRC','Attach LRC'),'factOp')+
   file('ring','bell',L('زنگ گوشی','Ringtone'),'factOp')+
   file('rename','edit',L('تغییر نام','Rename'),'factOp')+
   file('delete','bins',L('حذف از گوشی','Delete file'),'factOp danger2')+'</div>'
 }
 const body='<section class="trackFacts"><div class="factHero"><div id="factCover"></div><div class="factTitle"><small>'+
  icon(source?'phoneNote':'globe')+local+'</small><bdi id="factName"></bdi><bdi id="factArtist"></bdi></div></div>'+
  '<div class="factStats" id="factStats"></div>'+controls+'<div id="factData"></div>'+extra+'</section>';
 openPane(L('جزئیات آهنگ','Track details'),'info',body,owner,'trackSheet');
 pane.dataset.key=key;
 // The player is already reading this stream's ID3 data. Reuse its session.
 const followPlayback=playing||(!id&&online&&key===now.key&&!!now.title);
 activeDetail={key,t,track,job,id,playing,phone,followPlayback,request:++tagRequest};
 updateTrackFacts();
 if(!followPlayback&&(id||online))Nava.resultTags?.(tagRequest,String(id),id?'':track.links[best(track)])
}
function updateTrackFacts(tags={}){
 if(!activeDetail||!pane.open)return;
 const {key,t,track,job,id,playing,phone}=activeDetail;
 const live=now.key===key?now:{};
 const m={...live.tags,...tags},links=track?.links||{},q=job?.quality||best({links});
 const name=firstLabel(m.trackTitle,track?.title,t.title,live.title,t.filename)||L('بدون عنوان','Untitled');
 const artist=firstLabel(m.artist,t.artist,track?.artist,live.artist);
 const album=firstLabel(m.album,t.album,track?.album,live.album);
 const size=+m.size||+t.size||+job?.size||+track?.sizes?.[q];
 const duration=+m.duration||+live.duration||+t.duration||+track?.seconds*1000;
 const mime=m.mime||t.mime||'';
 const ext=(t.filename||links[q]||'').split(/[?#]/)[0].match(/[.]([a-z0-9]{2,5})$/i)?.[1];
 const format=(mime==='audio/mpeg'?'mp3':mime.replace(/^audio\//,'')||ext||track?.ext||'').toUpperCase();
 const rate=+m.bitrate>0?Math.round(m.bitrate/1000):+q>0?+q:0;
 const bitrate=rate?rate+' kbps':duration>0&&size>0?'≈ '+Math.round(size*8/duration)+' kbps':'';
 const cover=tags.cover||live.cover;
 const art=/^[a-f0-9-]{36}$/.test(cover||'')?'<img alt="" src="cover/'+cover+'">':recordCover({key,id,modified:t.modified},phone?'phoneSleeve':'detailRecord');
 updatePart($('#factCover'),art);
 qText($('#factName'),name);qText($('#factArtist'),artist);
 const stats=[[L('مدت','Duration'),duration>0?clock(duration):''],[L('حجم','Size'),bytes(size)],
  [L('کیفیت','Bitrate'),bitrate],[L('فرمت','Format'),format]].filter(([,v])=>v);
 updatePart($('#factStats'),stats.map(([label,val])=>'<div><small>'+label+'</small><bdi dir="ltr">'+esc(val)+'</bdi></div>').join(''));
 const sections=[];
 const add=(name,rows)=>{
  const body=rows.filter(([,v])=>v!=null&&v!==''&&v!==false&&v!=='<unknown>').map(([label,v,raw])=>
   '<div><dt>'+label+'</dt><dd'+(raw?' data-url':'')+'><bdi>'+esc(v)+'</bdi></dd></div>').join('');
  if(body)sections.push('<h3>'+name+'</h3><dl>'+body+'</dl>')
 };
 const date=ms=>+ms>0&&Number.isFinite(new Date(+ms).getTime())?new Date(+ms).toLocaleDateString(en?'en-GB':'fa-IR'):'';
 const version=track&&edition(track.title);
 add(L('مشخصات اثر','Track credits'),[
  [L('آلبوم','Album'),album],[L('هنرمند آلبوم','Album artist'),clean15(m.albumArtist)],[L('آهنگساز','Composer'),m.composer],
  [L('ترانه‌سرا','Lyricist'),m.writer],[L('نویسنده','Author'),m.author],[L('ناشر','Publisher'),m.publisher],[L('حقوق اثر','Copyright'),m.copyright],
  [L('سبک','Genre'),m.genre||t.genre||(track?.cat?cat(track):'')],[L('نسخه','Version'),version&&version!=='standard'?versionNames()[version]:''],
  [L('سال','Year'),m.year||track?.year||m.date],[L('تاریخ ثبت منبع','Source date'),date(track?.date)],
  [L('شمارهٔ قطعه','Track number'),m.track],[L('دیسک','Disc'),m.disc],[L('تعداد قطعه‌ها','Track count'),m.numTracks],
  [L('چند هنرمند','Compilation'),m.compilation==='1'?L('بله','Yes'):'']]);
 const hostname=sourceHost(track||t,job);
 const folder=t.path?phoneLabel(t.path):t.folder?phoneLabel(phonePath(t)):job?.folder;
 add(L('فایل و پخش','Audio & playback'),[
  [L('نام فایل','File name'),t.filename,true],[L('پوشه','Folder'),folder,true],[L('افزوده‌شده','Added'),date(t.added*1000)],
  [L('آخرین تغییر','Modified'),date(t.modified*1000)],[L('نوع فایل','MIME type'),mime,true],
  [L('نرخ نمونه‌برداری','Sample rate'),+m.sampleRate>0?m.sampleRate+' Hz':''],[L('عمق بیت','Bit depth'),+m.bits>0?m.bits+' bit':''],
  [L('منبع','Website'),hostname,true],[L('تعداد پخش','Plays'),num(historyStats()[key]||0)],
  [L('پلی‌لیست‌ها','Playlists'),lists.filter(x=>x.keys.includes(key)).map(x=>x.name).join(en?', ':'، ')]]);
 updatePart($('#factData'),sections.join(''))
}

