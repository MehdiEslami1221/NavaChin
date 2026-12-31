clickHandlers.push(function controlsActions({a,v,i,t,el,e,inSheet,sheetKey}){
 switch(a){
 case 'drive':if(!dialog.classList.contains('driving')||!dialog.open)drive();break;
 case 'streamDrive':launchList(songList(),0);break;
 case 'continue600':{
  const previous=resumeCandidate();
  if(previous)launchList([previous],0,false,true,resumePoint.ms);
  else{resumePoint=null;draw();toast(L('آهنگ در دسترس نیست','Track unavailable'))}
  break
 }
 case 'mixPlay':{
  const songs=songList(true);car=false;save('car',false);
  if(!songs.length){shelfMode='all';musicShelf();break}
  for(let n=songs.length-1;n>0;n--){const k=Math.floor(Math.random()*(n+1));[songs[k],songs[n]]=[songs[n],songs[k]]}
  launchList(songs,0,false,true);break
 }
 case 'topShelf':shelfMode='hits';musicShelf();break;
 case 'loop15':showLoop15();break;
 case 'theme15':design15();break;
 case 'choose15':save('design15',v);dialog.close();if($('#homeMix'))$('#homeMix').innerHTML=horizon();break;
 case 'loopMark':
  if(v==='b'&&(!(now.pointA>=0)||now.ms-now.pointA<1000)){toast(L('اول A رو بزن و حداقل یک ثانیه صبر کن.','Set A and wait at least one second.'));break}
  Nava.music('loopMark',v);break;
 case 'syncCover':syncCover();break;
 case 'coverStyle':if(save('skin',v)){skin();if(pane.open)paintBeat({power:.21,kick:0,beat:false,bands:quietBands});$('#fxPreview').scrollIntoView({block:'nearest'})}break;
 case 'coverSettings':closeAccess();settings('player');$('#reactAudio')?.scrollIntoView({block:'center'});break;
 case 'studio':if(now.ready)studio();else toast(L('صبر کن آهنگ آماده بشه','Wait for playback to load'));break;
 case 'normal':if(!car)break;car=false;save('car',false);showPlayer();break;
 case 'bluetooth':outputPanel();break;
 case 'pair':Nava.bluetoothSettings();break;
 case 'askMusic':askMusic();break;
 case 'voiceSearch':explainOnce('speech',()=>{searchVoice=true;beginVoice(en?'en-US':'fa-IR',true)});break;
 case 'themes':Themes.open(el);break;
 case 'guide':voiceGuide();break;
 case 'privacy':privacyPanel();break;
 case 'exportPrefs':archivePrefs();break;
 case 'restorePrefs':explain('folder',L('انتخاب پشتیبان','Choose backup'),L('فایل JSON نواچین رو انتخاب کن. قبل از تغییر تنظیمات ازت تأیید می‌گیریم.','Select a NavaChin JSON file. Review before applying.'),L('انتخاب فایل','Choose file'),()=>Nava.backup(''));break;
 default:return false;
 }
});
