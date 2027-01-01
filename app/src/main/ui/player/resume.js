function playCurrent(restart){
 const target=replayTarget;
 pollPlayer();
 if(!target||target!==replayTarget||!now.title||now.key!==target.key||now.index!==target.index){
  if(replayTarget)hidePane();
  return
 }
 hidePane();
 if(restart||!now.playing)Nava.music(restart?'restartCurrent':'resumeCurrent',JSON.stringify(target));
 if(restart){previewSeek=null;seekPending={key:now.key,ms:0,until:performance.now()+1200}}
 showPlayer()
}
function launchList(songs,i,single=false,ordered=false,resumeMs=0){
 if(!songs.length||!songs[i])return;
 trackLinkSequence++;
 if(!ordered&&now.key===songs[i].key&&now.title&&!single){if(!now.playing)Nava.music('play','');showPlayer();return}
 const first=songs[i],offlineNow=Nava.network()==='offline';
 if(!resumeMs&&opt.keepLong2!==false&&!nova.privateMode&&first.id&&first.key!==now.key){
  const [ms,dur]=JSON.parse(Nava.longPoint?.(first.key)||'[0,0]');
  if(ms>3000&&dur-ms>10000&&dur>=(opt.minLong2||10)*60000){
   if(car||opt.autoLong2==='auto')resumeMs=ms;
   else{
    const again=v=>{closeAccess();launchList(songs,i,single,ordered,v)};
    detailsPanel(L('ادامه شنیدن؟','Continue listening?'),'<bdi>'+esc(first.title)+'</bdi><progress class="wide" max="'+dur+'" value="'+ms+'"></progress><p>'+clock(ms)+' / '+clock(dur)+'</p><div class="row"><button id="resume2" class="primary fill">'+L('ادامه از ','Resume at ')+clock(ms)+'</button><button id="reset2" class="fill">'+L('از ابتدا','From start')+'</button></div>');
    $('#resume2').onclick=()=>again(ms);$('#reset2').onclick=()=>{Nava.clearLong(first.key);again(-1)};return
   }
  }
 }
 const rest=songs.filter(s=>s.key!==first.key&&(!offlineNow||s.id));
 if(!ordered)songs=[first,...(songs===shelf?rest:ranked(rest))];
 opening=true;lastPlayer='';
 mount({...first,local:!!first.id,ms:0,duration:0});
 showPlayer();
  const withTags=songs.map(s=>{const t=tracks.get(s.key);return t?{...s,artist:t.artist,album:t.album,...Knowledge5.playbackSource(t,s)}:s});
 if(resumeMs)withTags[ordered?i:0]={...withTags[ordered?i:0],resumeMs};
 Nava.music('start',JSON.stringify({songs:withTags,index:ordered?i:0,en,single}));
 setTimeout(()=>{opening=false;pollPlayer()},450)
}
function drive(){
 car=true;save('car',true);
 if(now.title)showPlayer();
 else{
  const local=songList(true);
  if(local.length)launchList(local,0);
  else if(songList().length)pop(L('حالت ماشین','Car mode'),'<p>'+L('آهنگ آفلاین نداری. از اینترنت فعلی برای پخش استفاده بشه؟','No offline tracks. Stream on the current connection?')+'</p>'+btn('streamDrive',L('پخش آنلاین','Stream'),'primary wide')+btn('files',L('افزودن از گوشی','Add files'),'wide'));
  else pop(L('حالت ماشین','Car mode'),'<p>'+L('قبل از حرکت آهنگ‌هات رو انتخاب کن.','Choose music while parked.')+'</p>'+btn('files',L('افزودن از گوشی','Add files'),'primary wide'))
 }
}
function commandFor(raw){
 const s=norm(raw).replace(/[.!?،؟]/g,'').trim();
 for(const [cmd,words] of Object.entries({play:['play','resume','play music','پخش','پخش کن','ادامه','ادامه بده'],pause:['pause','مکث','مکث کن'],rewind:['stop','stop music','توقف','توقف کن','قطع کن'],next:['next','next track','next song','بعدی','آهنگ بعدی','بعد'],prev:['previous','previous song','back','قبلی','آهنگ قبلی']}))if(words.includes(s))return cmd;
 return ''
}
