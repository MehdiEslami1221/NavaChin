let now={},lastPlayer='',opening=false,resumePoint=null;
if(!nova.privateMode&&Nava.resumeHint){
 const last=JSON.parse(Nava.resumeHint()||'null');
 if(last?.key&&Number.isInteger(last.ms)&&last.ms>0)resumePoint=last
}
function exitPrompt(){
 if(['background','quit'].includes(opt.exitMode)){persist();Nava.exit(opt.exitMode==='quit');return}
 const active=currentJobs().some(j=>j.state==='running'||j.state==='waiting')||now.title;
 pop(L('از نواچین خارج می‌شی؟','Leave NavaChin?'),`
 <p>${active?L('با خروج کامل، پخش قطع می‌شه و دانلودها مکث می‌کنن. بعداً می‌تونی از صف دانلود ادامه‌شون بدی.','Exit stops playback and pauses downloads. You can resume them later.'):L('آهنگ‌ها و تنظیماتت ذخیره می‌مونن.','Your library and settings will be saved.')}${run?L(' بررسی فعلی سایت متوقف می‌شه.',' The current scan will stop.'):''}</p>
 ${active?btn('dismiss',L('ادامه در پس‌زمینه','Keep running in background'),'primary wide'):''}
 ${btn('quit',L('خروج کامل','Exit app'),'wide')}${btn('close',L('برگشت به برنامه','Stay here'),'wide text')}`)
}
function startMusic(v,offline,single=false){
 const done=currentJobs().filter(j=>j.state==='done');
 const map=new Map(done.map(j=>[j.key,j]));
 const asLocal=j=>({id:j.id,title:j.title,key:j.key});
 let songs=offline?done.map(asLocal):visible().map(t=>map.has(t.key)?asLocal(map.get(t.key)):{key:t.key,title:[t.artist,t.title].filter(Boolean).join(' – '),url:t.links[best(t)]});
 if(!offline&&!songs.some(song=>song.key===v))songs=resolveKeys([v]).filter(Boolean);
 const index=songs.findIndex(s=>offline?s.id===v:s.key===v);
 const first=tracks.get(songs[0]?.key);
 const ordered=!offline&&!single&&!!first?.album&&songs.every(s=>{
  const t=tracks.get(s.key);return t?.order!=null&&t.album===first.album&&t.artist===first.artist
 });
 launchList(songs,index,single,ordered)
}
function openTimer(){
 const options=[1,15,30,45,60,90];
 pop(L('تایمر خواب','Sleep timer'),`<section class="sleepPanel">
 <div class="timerState" id="timerState"></div>
 <div class="presets">${options.map(n=>btn('sleep',num(n)+L(' دقیقه',' min'),n===30?'primary':'',n)).join('')}</div>
 <label for="sleepMinutes">${L('زمان دلخواه به دقیقه','Custom minutes')}</label>
 <div class="row"><input class="fill" type="text" inputmode="numeric" id="sleepMinutes" min="1" max="720" dir="ltr" placeholder="${L('از ۱ تا ۷۲۰','1 to 720')}">${btn('setTimer',L('تنظیم','Set'),'primary')}</div>
 <p hidden id="sleepError" class="warning">${L('یه عدد بین ۱ تا ۷۲۰ وارد کن.','Enter 1 to 720 minutes.')}</p>
 ${btn('sleep',L('پایان همین آهنگ','End of this track'),'wide',-1)}
 <p>${L('اگه برای پخش زمان تعیین کنی، در ۸ ثانیهٔ آخر صدا کم‌کم پایین میاد و بعد پخش متوقف می‌شه.','Timed playback fades over the final 8 seconds, then pauses.')}</p>
 ${btn('sleep',L('خاموش کردن تایمر','Turn timer off'),'wide',0)}
 ${btn('fullPlayer',L('برگشت به پخش','Back to player'),'wide text')}
 </section>`);
 syncClocks()
}
function timerText(){
 return now.stopAtEnd?L('پایان آهنگ','Track end'):now.sleep>0?clock(Math.ceil(now.sleep/1000)*1000):''
}
// Keep the values aligned with the playback service's PlayOrder.
function mode18(){
 return now.repeatMode??(now.single?3:now.repeat?2:0)
}
function message18(m){
 return [L('تکرار خاموش شد','Repeat is off'),L('تکرار همهٔ آهنگ‌ها','Repeating all songs'),
  L('تکرار همین آهنگ','Repeating current song'),L('توقف بعد از این آهنگ','Stopping after current track')][m]
}
function paintRepeat18(){
 const button=$('#player .transport [data-v=repeat]');
 if(!button)return;
 const m=mode18();
 button.dataset.mode=String(m);
 button.setAttribute('aria-label',L('حالت پخش، ','Playback mode, ')+message18(m));
 button.setAttribute('aria-description',L('لمس برای تغییر حالت','Tap to change mode'));
 button.innerHTML=m===3?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12h11m-4-4 4 4-4 4"/><rect x="16" y="8" width="7" height="8" rx="1" fill="currentColor" stroke="none"/></svg>':
 m===2?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12V8a3 3 0 0 1 3-3h14m-3-3 3 3-3 3m4 4v4a3 3 0 0 1-3 3H4m3-3-3 3 3 3M10.5 10.5 12.5 9v6"/></svg>':icon('repeat')
}
function cycle18(){
 const m=(mode18()+1)%4;
 Nava.music('repeat',String(m));
 now={...now,repeatMode:m,repeat:m===2,single:m===3,pointA:-1,pointB:-1};
 paint(true);toast(message18(m))
}
const musicBtn=(op,i,t,c='')=>mini('music',i,t,op,c);
const clock=ms=>{
 const t=Math.max(0,Math.floor((ms||0)/1000));
 const pad=x=>String(x).padStart(2,'0');
 return (t>=3600?Math.floor(t/3600)+':'+pad(Math.floor(t/60)%60):Math.floor(t/60))+':'+pad(t%60)
};
