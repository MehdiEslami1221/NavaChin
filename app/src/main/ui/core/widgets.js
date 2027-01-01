let widgetListening=false;
function publishWidgets(){
 Nava.widgetLists?.(en,JSON.stringify(lists.map(p=>({name:p.name,count:p.keys.length}))))
}
function pinHelp(){
 explain('home',L('افزودن ویجت','Add a widget'),L('روی فضای خالی صفحهٔ اصلی گوشی نگه دار، «ویجت‌ها» رو بزن و NavaChin رو پیدا کن.','Long-press a blank spot on your home screen, choose Widgets and find NavaChin.'),L('باشه','OK'),()=>{})
}
function widgetOpen(action){
 if(accessDialog.open)closeAccess();
 if(dialog.open)dialog.close();
 if(run)run.autoSong=false;
 if(action==='voice'){
  const listen=()=>{widgetListening=true;searchVoice=false;beginVoice(en?'en-US':'fa-IR',true)};
  if(get('widgetVoiceConsent',false))listen();
  else explain('mic',L('اسم آهنگ رو بگو','Say a song name'),L('اول توی آهنگ‌های نواچین می‌گردم. اگه پیدا نشد، عبارت رو برای جست‌وجو به منابع اینترنتی می‌فرستم و اولین نتیجهٔ مرتبط رو پخش می‌کنم. سرویس گفتار گوشی هم ممکنه صدا رو آنلاین پردازش کنه. این انتخاب رو می‌تونی از تنظیمات تغییر بدی.','I’ll check your library first. If there is no match, I’ll send the query to online sources and play a matching result. Your speech provider may process audio online. You can change this in Settings.'),L('موافقم، شروع کن','Allow and start'),()=>{
   save('widgetVoiceConsent',true);listen()
  });
  return
 }
 if(action==='lists'){listMenu();return}
 if(action.startsWith('play:')||action.startsWith('open:')){
  const index=lists.findIndex(p=>p.name===action.slice(5));
  if(index<0)listMenu();
  else if(action.startsWith('play:')&&lists[index].keys.length)playKeys(lists[index].keys);
  else openList(index);
  return
 }
 pollPlayer();
 if(!now.title){musicShelf();return}
 showPlayer();
 if(action==='timer')openTimer()
}
function voiceMatches(term,rows,info=Knowledge5.analyze(term)){
 const i=info.intent;
 if(info.category>=0||i&&i.kind!=='song')return [];
 const wanted=i?.title||info.q,r={term:info.q,words:musicWords(info.q),info5:info,intent:i};
 const choices=[];
 for(const raw of rows){
  const t=searchLabels(raw);
  if(i?.artist&&artistId(t.artist)!==artistId(i.artist))continue;
  if(recordingVariant(wanted)!==recordingVariant(t.title)||titleAffinity(wanted,t.title)!==3)continue;
  const score=intentRank(r,t);
  if(score>=94)choices.push({raw,score,id:recordingId(t.artist,t.title)})
 }
 choices.sort((a,b)=>b.score-a.score||Number(!!b.raw.id)-Number(!!a.raw.id));
 // Multiple copies are safe, different performers for the same title are not.
 if(choices.some(x=>x.id!==choices[0].id))return [];
 return choices.map(x=>x.raw)
}
function widgetVoiceResult(raw){
 widgetListening=false;
 if(!raw||raw==='#missing'){toast(raw==='#missing'?L('تشخیص گفتار در دسترس نیست','Speech unavailable'):L('دوباره امتحان کن','Try again'));return}
 const q=raw.trim().replace(/^(?:play |search for |پخش کن |جستجو کن )/i,'').replace(/ (?:رو |را )?پخش کن$/,'').trim();
 if(!q||!norm(q)||q.includes('://')){toast(L('فقط اسم آهنگ رو بگو','Say a song title'));return}
 if(run)stopSearch();
 const online=Nava.network()!=='offline',info=Knowledge5.analyze(q);
 const broad=info.category>=0||info.intent&&info.intent.kind!=='song';
 const local=broad?[]:localVoiceRows(online);
 const matches=voiceMatches(q,local,info);
 if(matches.length){launchList(matches,0,false,true);return}
 // Keep local ambiguity visible instead of resolving it by network arrival order.
 const ambiguous=!broad&&!info.intent?.artist&&local.some(t=>titleAffinity(info.intent?.title||info.q,searchLabels(t).title)===3);
 query=q;begin(true,false,null,false,online&&!broad&&!ambiguous?q:null)
}
function localVoiceRows(online){
 readShelf();
 return shelfSource.filter(t=>online||t.id)
}
function widgetChoice(r){
 if(!r.autoSong||r!==run||document.hidden||tab!==1||dialog.open||accessDialog.open||query!==r.query)return null;
 const rows=[...r.hits].map(key=>tracks.get(key)).filter(t=>t&&!r.hiddenKeys?.has(t.key));
 return voiceMatches(r.query,rows,r.info5)[0]
}

function receive(){if(guardMode)return;
 const s=Nava.shared()||'';
 if(s)trackLinkSequence++;
 if(s.startsWith('#track:')){openTrackLink(s.slice(7),trackLinkSequence);return}
 if(s.startsWith("#widget:")){widgetOpen(s.slice(8));return}if(s==='#player'){pollPlayer();if(now.title)showPlayer();return}if(s==='#queue')go(3);
 const url=s.match(/https:\/\/\S+/);if(url){site=url[0];go(2,false)}
}
function refreshAvailability(){
 const box=dialog.open?dialog.querySelector('[data-a=playList].track'):$('#results .availability');
 if(!box)return;
 const changed15=syncJobs();if(!changed15&&dialog.open)return;
 const done=new Set(jobs.filter(j=>j.state==='done').map(j=>j.key));
 if(dialog.open){
  for(const button of dialog.querySelectorAll('[data-a=playList].track')){
   const key=lists[activeList].keys[+button.dataset.v];
   if(done.has(key))button.querySelector('.listState').textContent=L('دانلود شده','Downloaded')
  }
 }else{
  const map=new Map(jobs.map(x=>[x.key,x]));
  for(const node of document.querySelectorAll('#results .availability')){
   const j=map.get(node.closest('.track').dataset.v);
   if(node.closest('.song').dataset.job15!==(j?.state||'')){results(true);return}
   if(j?.state==='running'&&changed15){
    const bar=node.querySelector('progress'),pct=downloadPercent(j);
    if(!bar)continue;
    if(pct==null)bar.removeAttribute('value');
    else if(!bar.hasAttribute('value')||bar.value!==pct)bar.value=pct;
    qText(node.querySelector('.rowPercent'),downloadLabel15(j,pct))
   }
  }
 }
}
