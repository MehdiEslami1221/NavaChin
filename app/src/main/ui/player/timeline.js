let clockTask=0,clockSample=null,clockEpoch=0;
function playerPosition(){
 const ms=Number(now.ms)||0;
 if(!now.playing||!now.ready||!now.sampledAt||!(now.clockRate>0))return ms;
 if(clockSample!==now){
  clockSample=now;
  const age=Date.now()-now.sampledAt;
  clockEpoch=performance.now()-(age>=0&&age<=1250?age:0)
 }
 // Do not run indefinitely if the service or the network stops delivering samples.
 const elapsed=Math.max(0,Math.min(1250,performance.now()-clockEpoch));
 return Math.floor(ms+elapsed*now.clockRate)
}
// The home card shares the native sample and scheduler with both players.
function paintHomeTime(box,position,length){
 const second=Math.floor(position/1000);
 const moving=now.playing&&now.ready&&position<length&&!document.hidden&&canSlide()&&!nova.contrast&&!fxPrefs.eco;
 const step=position-box.position;
 box.classList.toggle('flowing',!!moving);
 // Animate ordinary samples only. A seek or a new track should land immediately.
 if(box.position!==position||box.lengthMs!==length){
  box.classList.toggle('advancing',box.lengthMs===length&&step>0&&step<=1250);
  box.position=position;
  box.style.setProperty('--fraction',length?position/length:0)
 }
 if(box.second===second&&box.lengthMs===length)return;
 const elapsed=box.firstElementChild,remaining=box.lastElementChild;
 const tick=box.second!=null&&second===box.second+1&&box.lengthMs===length;
 // Reserve both time columns from the duration, even across 10:00 and 1:00:00.
 if(box.lengthMs!==length)box.style.setProperty('--time-slot',clock(length).length*.65+'em');
 box.second=second;box.lengthMs=length;
 elapsed.textContent=length?digits(clock(second*1000)):'–:––';
 remaining.textContent=length?'−'+digits(clock(Math.max(0,Math.floor(length/1000)-second)*1000)):'–:––';
 if(tick&&moving)
  remaining.animate([{opacity:.78},{opacity:1}],{duration:160,easing:'ease-out'})
}
function paintClock(full=false){
 clearTimeout(clockTask);clockTask=0;
 const length=Math.max(0,Number(now.duration)||0);
 const wait=seekPending&&seekPending.key===now.key&&performance.now()<seekPending.until;
 if(!wait||Math.abs(now.ms-seekPending.ms)<750)seekPending=null;
 const position=Math.max(0,Math.min(length,previewSeek??seekPending?.ms??playerPosition()));
 const second=Math.floor(position/1000);
 const progress=(length?position*100/length:0)+'%';
 if(full)syncLines(position);
 const screen=dialog.open&&dialog.classList.contains('screen');
 const dock=!dockPanel.hidden&&!dialog.open;
 const homeTime=tab===0&&!dialog.open&&$('#homeTime');
 if(homeTime)paintHomeTime(homeTime,position,length);
 if(dock||full)dockPanel.style.setProperty('--played',progress);
 for(const box of document.querySelectorAll('.timeline')){
  const slider=box.querySelector('input');
  if(!full&&(slider.id==='seek'?!screen:!dock))continue;
  if(full){
   slider.disabled=!length||!now.ready;
   if(+slider.max!==(length||1))slider.max=length||1
  }
  if(+slider.value!==position)slider.value=position;
  slider.style.setProperty('--pos',progress);
  if(!full&&box.clockSecond===second)continue;
  box.clockSecond=second;
  const formatted=digits(clock(position)),total=digits(clock(length));
  const value=length?formatted+L(' از ',' of ')+total:L('زمان نامشخص','Unknown duration');
  if(slider.getAttribute('aria-valuetext')!==value)slider.setAttribute('aria-valuetext',value);
  if(slider.id==='seek')updateSeekTip(box,position,length,formatted);
  const set=(selector,text)=>{const label=box.querySelector(selector);if(label.textContent!==text)label.textContent=text};
  set('.passed',formatted);
  set('.length',length?total:'–:––');
  set('.remaining',length?'−'+digits(clock(Math.max(0,Math.floor(length/1000)-second)*1000)):'–:––')
 }
 if(!document.hidden&&(screen||dock||homeTime)&&now.ready&&now.playing&&now.sampledAt&&now.clockRate>0&&
    previewSeek===null&&!seekPending&&position<length&&performance.now()-clockEpoch<1250){
  const toSecond=(1000-position%1000)/now.clockRate;
  const step=(!screen&&!dock)||nova.calm||reduced.matches?1000:motionEco||fxPrefs.eco?160:60;
  clockTask=setTimeout(paintClock,Math.max(12,Math.min(step,Math.ceil(toSecond))))
 }
}
function seekTo(ms){
 if(!now.duration||!now.ready)return;
 const target=Math.round(Math.max(0,Math.min(now.duration,ms)));
 seekPending={key:now.key,ms:target,until:performance.now()+1200};
 previewSeek=null;
 Nava.music('seek',String(target));syncClocks()
}
document.addEventListener('input',e=>{
 if(!e.target.matches('.scrubber'))return;
 previewSeek=+e.target.value;syncClocks()
});
document.addEventListener('change',e=>{if(e.target.matches('.scrubber'))seekTo(+e.target.value)});
document.addEventListener('pointercancel',e=>{if(e.target.matches('.scrubber')){previewSeek=null;syncClocks()}});
function showPlayer(){if(guardMode||!now.title)return;
 keepPlayerRoute();playerOrigin=null;
 dialog.removeAttribute('data-resumed');
 previewSeek=null;
 const switching=dialog.open&&dialog.classList.contains('screen');
 const fromMode=switching?tabOrigin(dialog.querySelector('.chosenMode')):null;
 dialog.setAttribute("aria-label",L("پخش‌کننده","Player"));dialog.className='screen'+(car?' driving':'')+(opt.hideCover?' noCover603':'');
 const mode=`<div class="switcher" role="group" aria-label="${L('حالت پخش','Player mode')}">
 ${btn('normal',icon('note')+L('عادی','Normal'),!car?'chosenMode':'')}
 ${btn('drive',icon('car')+L('ماشین','Car'),car?'chosenMode':'')}</div>`;
 const controls=`<div class="transport" dir="ltr">
 ${car?'':musicBtn('shuffle','shuffle',L('تصادفی','Shuffle'))}
 ${musicBtn('prev','prev',L('قبلی','Previous'))}
 ${musicBtn('toggle','play',L('پخش یا مکث','Play or pause'),'primary')}
 ${musicBtn('next','next',L('بعدی','Next'))}
 ${car?'':musicBtn('repeat','repeat',L('تکرار آهنگ','Repeat track'))}
 </div>`;
 const ab=btn('loop15','<bdi dir="ltr">A↔B</bdi>','mini ab16','',L('تکرار بخشی از آهنگ','Loop a section'));
 const tools=car?voicePanel():
 `<div class="playerTools">
 ${btn('timer',icon('clock')+'<span id="sleepLabel"></span>','mini timerKey','',L('تایمر خواب','Sleep timer'))}
 ${mini('voice','mic',L('فرمان صوتی','Voice command'))}
 ${mini('extras','list',L('صف پخش','Up next'))}
 ${ab}<span id="saveSong"></span>
 ${musicBtn('stop','close',L('توقف پخش','Stop playback'))}
 </div>`;
 dialog.innerHTML=`<div class="playerHead">
 ${car?mini('bluetooth','bluetooth',L('صدای ماشین','Car audio')):mini('studio','settings',L('اکولایزر و جلوه‌ها','Sound & effects'))}${mode}
 ${guardButton()}
 </div>
 <section id="${car?'carPlayer':'player'}" class="playerBody">
 <div class="artBox${car?' roadArt':''}"><div class="sleeve"><div class="disc"></div>${recordCover(null,'plainRecord')}</div>${car?'':window.Ramadan?.frame()||''}</div>
 <div class="trackInfo"><div class="songHeading">${car?ab:""}${car?'':lyricsButton()}<h2 aria-live="polite"><button type="button" data-a="fullTitle" id="songtitle" dir="auto"></button></h2><span id="listPlus"></span></div><button type="button" data-a="infoTrack" id="trackBy"><bdi></bdi>${icon("info")}</button><span class="sourceGroup"><small id="source"></small> <span class="playOrder" dir="ltr"></span></span></div>
 ${timeline('seek')}${controls}${tools}
 <small class="voiceHint"></small><button type="button" class="homeGrip" aria-label="${L('بازگشت به صفحهٔ قبل','Back to previous screen')}"></button></section>`;
 bindGrip($('.playerBody .homeGrip'));
 dialog.querySelectorAll('.switcher button').forEach(b=>b.setAttribute('aria-pressed',String(b.classList.contains('chosenMode'))));
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;lockPage();
 if(switching){
  slideTab(fromMode,$('.chosenMode'));
  revealPanel($('.playerBody'))
 }
 paint(true)
}
function mount(s){
 if(replayTarget&&(s.key!==replayTarget.key||s.index!==replayTarget.index))hidePane();
 if(!s.title||s.error)playerOrigin=null;
 if(s.title)resumePoint=null;
 if(s.tags?.hasLyrics)markLyrics9(s.key);
 if(now.key!==s.key){clearPulse();previewSeek=null;seekPending=null}
 const refreshMarks=now.key!==s.key||now.index!==s.index||now.playing!==s.playing||!!now.title!==!!s.title;
 const resetDock=now.playing!==s.playing||!s.title||!now.title;
 const updateQueue=dialog.open&&$('.queuePanel')&&s.title&&now.index!==s.index;
 now=s;queueLyricLookup();Themes.apply();syncScreen();if(refreshMarks){refreshRows16();updateJump()}
 if(updateQueue){
  const queue=$('.queuePanel .shelfList');
  if(queue?.refreshQueue)queue.refreshQueue();else playerExtras()
 }
 if(tab===0&&$('#homeMix')){const el=$('#homeMix'),k=JSON.stringify([s.key,s.title,s.playing,s.cover,playingName(s),homeArtist(s)]);if(el.dataset.last!==k){el.innerHTML=horizon();el.dataset.last=k}}
 if(resetDock)expandDock();
 const dock=$('#dock');
 dock.hidden=!s.title||!get('mini15',false);document.body.classList.toggle('hasPlayer',!dock.hidden);
 if(!s.title){clearTimeout(clockTask);clockSample=null;dock.innerHTML='';return}
 if(!$('#miniSeek'))dock.innerHTML=`${btn('expandDock','<span class="miniDisc"></span><span class="miniStatus"></span>','bubble','',L('باز کردن مینی‌پلیر','Expand mini player'))}<div class="dockRow">
 ${musicBtn('toggle','play',L('پخش یا مکث','Play or pause'),'primary')}
 <span id="dockTimer" hidden>${icon('clock')}</span>${btn('fullPlayer','<span id="miniArt"></span><span class="miniCopy"><bdi></bdi><small></small></span>','text fill')}
 ${musicBtn('next','next',L('بعدی','Next'))}
 ${musicBtn('stop','close',L('توقف','Stop'))}</div>${timeline('miniSeek')}`;
 $('#dock bdi').innerHTML=badge9(s)+esc(playingName(s));
 $('#dock .miniCopy small').textContent=firstLabel(s.tags?.artist,s.artist,tracks.get(s.key)?.artist)||(s.local?L('روی گوشی','On device'):L('آنلاین','Online'));
 const art=recordCover(s,'miniRecord');
 updatePart($('#miniArt'),art);updatePart($('#dock .miniDisc'),art);
 $('#dock .miniStatus').innerHTML=icon(s.playing?'pause':'play');
 $('#dock [data-v=toggle]').innerHTML=icon(s.playing?'pause':'play');
 paint(true)
}
