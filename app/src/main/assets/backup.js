'use strict';
// Each section owns a fixed set of fields. File keys never become storage keys.
const SettingsArchive=(()=>{
 const labels={
  plan:['سایت‌های من و وضعیت منابع','My sites & search sources'],
  sites:['لینک‌های ذخیره‌شده','Saved links'],
  theme:['تم، رنگ و فصل','Theme, colour & season'],
  wall:['پس‌زمینه','Backdrop'],
  cover:['کاور و جلوه‌ها','Cover & effects'],
  player:['پلیر، مینی‌پلیر و جای آن','Player & mini player position'],
  sound:['صدا و تنظیمات اکولایزر','Sound & equalizer presets'],
  downloads:['دانلود، کیفیت و پوشه‌بندی','Downloads, quality & folders'],
  general:['جست‌وجو، مرتب‌سازی و خروج','Search, sorting & exit'],
  language:['زبان برنامه و فرمان صوتی','App & voice languages'],
  access:['کاهش حرکت و کنتراست','Motion & contrast'],
  privacy:['حریم خصوصی، کلیپ‌بورد و جست‌وجوی خودکار ویجت','Privacy, clipboard & automatic widget search'],
  playlists:['پلی‌لیست‌ها','Playlists'],
  favorites:['علاقه‌مندی‌ها','Favorites'],
  marks:['نشان‌های زمانی','Bookmarks'],
  library:['فهرست و لینک آهنگ‌های آنلاین','Online track index & links'],
  history:['جست‌وجوهای اخیر','Recent searches']
 };
 function snapshot(){
  const wall=get('wall4','');
  return {
   plan:readPlan(),sites:backupSites(sources),theme:{theme:opt.theme,...Themes.clean(opt)},
   wall:wall.startsWith('personal/')?'personal':wall,
   cover:{skin:get('skin','plain'),fx:fxPrefs,hideCover:!!opt.hideCover,reactAudio},
   player:{car,mini:get('mini15',true),positions,design:get('design15','auto'),keepScreen:!!opt.keepScreen,keep:nova.keep},
   sound:{mix:JSON.parse(Nava.savedSound?.()||'{}'),profiles:Object.fromEntries(Object.keys(localStorage)
    .filter(k=>k.startsWith('studioPreset:')).map(k=>[k,get(k,{})]))},
   downloads:{quality:opt.quality,group:opt.group,folder:opt.folder,parallel:opt.parallel,wifi:opt.wifi,numbered:opt.numbered},
   general:{depth:opt.depth,exitMode:opt.exitMode||'ask',vpnWarning:opt.vpnWarning!==false,order:get('shelfOrder','plays')},
   language:{en,voiceLang},access:{calm:nova.calm,contrast:nova.contrast},
   privacy:{privateMode:nova.privateMode,suggestSite:get('suggestSite',false),widgetVoiceConsent:get('widgetVoiceConsent',false)},
   playlists:lists,favorites:[...fav],marks:readNova('cues',{}),history:historyList,
   get library(){return [...tracks.values()].map(t=>({key:t.key,title:t.title,artist:t.artist||'',album:t.album||'',cat:t.cat,
    custom:t.custom||'',source:cleanURL(t.source||'').split('?')[0],links:Object.fromEntries(Object.entries(t.links).filter(([,v])=>cleanURL(v))
     .map(([k,v])=>[k,cleanURL(v).split('?')[0]]))})).filter(t=>Object.keys(t.links).length)}
  }
 }
 function check(ok){if(!ok)throw Error('Invalid settings')}
 function obj(v){check(v&&typeof v==='object'&&!Array.isArray(v));return v}
 function array(v,n){check(Array.isArray(v)&&v.length<=n);return v}
 function str(v,n=1024){check(typeof v==='string'&&v.length<=n);return v}
 function one(v,choices){check(choices.includes(v));return v}
 const bool=v=>one(v,[false,true]);
 function range(v,min,max){check(Number.isFinite(v)&&v>=min&&v<=max);return v}
 function strings(v,n){return [...new Set(array(v,n).map(k=>str(k,4096)))]}
 function backupSites(list){
  return [...new Set(array(list,30).map(s=>{const url=cleanURL(str(s,3000));check(url);return url.split('?')[0]}))]
 }
 function plan(v){
  const hosts=(a,n)=>strings(a,n).map(h=>{check(h&&safeHost(h)===h);return h});
  const result={custom:hosts(v.custom,20),removed:hosts(v.removed,2000),off:hosts(v.off,2000)};
  check(hostList(result).some(h=>sourceOn(result,h)));return result
 }
 function mix(v){
  obj(v);
  return {vol:range(v.vol??100,0,100),pan:range(v.pan??0,-100,100),speed:range(v.speed??100,75,150),
   pitch:range(v.pitch??0,-6,6),bass:range(v.bass??0,0,100),on:bool(v.on??false),
   bands:array(v.bands??[],64).map(x=>range(x,-10,10))}
 }
 function decode(file){
  if(file.format==='NavaChin/1'){
   const o=obj(file.opt);
   return {sites:file.sites,language:{en:file.en,voiceLang:file.voiceLang},theme:{theme:o.theme,...Themes.clean(o)},
    downloads:o,general:{depth:o.depth,exitMode:o.exitMode||'ask',vpnWarning:o.vpnWarning!==false},
    player:{keepScreen:!!o.keepScreen},cover:{hideCover:!!o.hideCover}}
  }
  check(file.format==='NavaChin/2');return obj(file.parts)
 }
 function entries(parts,token,review=false){
  const out={},options={},extra={};
  for(const [key,v] of Object.entries(parts)){
   check(Object.prototype.hasOwnProperty.call(labels,key));
   switch(key){
    case 'sites':{
     const urls=[...new Set([...sources,...backupSites(v)])];
     if(!review&&urls.length>30)throw Error('sites');out.sources=urls;break
    }
    case 'plan':{
     const incoming=plan(v),current=readPlan();
     const retained=current.custom.filter(h=>!incoming.custom.includes(h)&&!incoming.removed.includes(h));
     if(!review&&incoming.custom.length+retained.length>20)throw Error('plan');
     out.sourcePlan8={...incoming,custom:[...incoming.custom,...retained],
      off:[...new Set([...incoming.off,...retained.filter(h=>current.off.includes(h))])]};
     break
    }
    case 'downloads':
     check(validFolder(v.folder));
     Object.assign(options,{folder:v.folder,quality:one(v.quality,['128','256','320']),group:one(v.group,['cat','artist','album']),
      parallel:one(v.parallel,[1,2,3,4,5]),wifi:bool(v.wifi),numbered:bool(v.numbered)});break;
    case 'general':
     Object.assign(options,{depth:one(v.depth,[30,100,300,1000]),exitMode:one(v.exitMode,['background','quit','ask']),vpnWarning:bool(v.vpnWarning)});
     if(v.order!==undefined)out.shelfOrder=one(v.order,['plays','artist','title','album']);break;
    case 'language':out.en=bool(v.en);out.voiceLang=one(v.voiceLang,['fa-IR','en-US']);break;
    case 'access':extra.calm=bool(v.calm);extra.contrast=bool(v.contrast);break;
    case 'privacy':
     extra.privateMode=bool(v.privateMode);out.suggestSite=bool(v.suggestSite);out.widgetVoiceConsent=bool(v.widgetVoiceConsent);break;
    case 'theme':{
     const cleaned=Themes.clean(v);
     for(const k in cleaned)check(cleaned[k]===v[k]);
     Object.assign(options,cleaned,{theme:one(v.theme,['system','dark','light'])});break
    }
    case 'wall':
     if(v==='personal'){
      check(typeof token==='string'&&token.length===36&&Nava.finishPhoto);
      out.myWall4=out.wall4='personal/'+Date.now()
     }else out.wall4=one(v,['','0','1','2','3','4','5']);
     break;
    case 'cover':
     options.hideCover=bool(v.hideCover);
     if(v.skin!==undefined){
      out.skin=one(v.skin,coverModes().map(x=>x[0]));
      out.reactAudio=bool(v.reactAudio)&&permission('mic')==='on';
      const f=v.fx;
      out.fxPrefs={auto:bool(f.auto),eco:bool(f.eco)};
      for(const k of ['motion','glow','response','sensitivity'])out.fxPrefs[k]=range(f[k],0,100)
     }
     break;
    case 'player':
     options.keepScreen=bool(v.keepScreen);
     if(v.car!==undefined){
      out.car=bool(v.car);out.mini15=bool(v.mini);extra.keep=bool(v.keep);
      out.design15=one(v.design,['auto','tape','bars','record']);out.dockPositions={};
      for(const k of ['bar','bubble']){
       const pos=obj(v.positions)[k];
       if(pos)out.dockPositions[k]={x:range(pos.x,0,1),y:range(pos.y,0,1)}
      }
     }
     break;
    case 'sound':
     mix(v.mix);
     for(const [k,value] of Object.entries(obj(v.profiles))){
      check(/^studioPreset:[0-9.-]{0,400}$/.test(k));out[k]=mix(value)
     }
     break;
    case 'playlists':{
     const merged=lists.map(l=>({...l,keys:l.keys.slice()}));
     for(const l of array(v,5000)){
      const name=str(l.name,128),keys=strings(l.keys,50000);check(name.trim());
      const old=merged.find(x=>x.name===name);
      if(old)old.keys=[...new Set([...old.keys,...keys])];else merged.push({name,keys})
     }
     out.playlists=merged;break
    }
    case 'favorites':out.fav=[...new Set([...fav,...strings(v,50000)])];break;
    case 'marks':{
     const marks=Object.entries(obj(v));check(marks.length<=300);
     for(const [k,n] of marks){str(k,4096);range(n,0,2147483647)}
     out['nova6.cues']={...readNova('cues',{}),...v};break
    }
    case 'history':out.history=[...new Set([...strings(v,12),...historyList])].slice(0,12);break;
    case 'library':{
     const all=new Map(tracks);
     for(const t of array(v,50000)){
      const k=str(t.key,4096),links={};
      for(const [q,raw] of Object.entries(obj(t.links))){
       check(/^[a-zA-Z0-9._-]{1,24}$/.test(q)&&q!=='__proto__');
       const url=cleanURL(str(raw,3000));check(url);links[q]=url.split('?')[0]
      }
      check(k&&Object.keys(links).length);
      if(!all.has(k))all.set(k,{key:k,title:str(t.title),artist:str(t.artist),album:str(t.album),
       source:str(t.source,3000),cat:range(t.cat,0,11),custom:str(t.custom),links,sizes:{}})
     }
     out.tracks=[...all.values()];break
    }
   }
  }
  if(Object.keys(options).length)out.options={...opt,...options};
  if(Object.keys(extra).length)out['nova6.options']={...nova,...extra};
  return out
 }
 function apply(parts,token){
  let out;
  try{out=entries(parts,token)}catch(e){
   if(token)Nava.finishPhoto?.(token,false);
   return detailsPanel(L('ظرفیت منابع کافی نیست. حداکثر ۲۰ سایت و ۳۰ لینک مجاز است.','Capacity exceeded. A maximum of 20 sites and 30 links is supported.'),'')
  }
  const old=Object.keys(out).map(k=>[k,localStorage.getItem(k)]);
  try{
   for(const [k,v] of Object.entries(out))localStorage.setItem(k,JSON.stringify(v));
   if(out.myWall4)check(Nava.finishPhoto(token,true))
  }catch(e){
   for(const [k,value] of old)value===null?localStorage.removeItem(k):localStorage.setItem(k,value);
   return detailsPanel(L('بازیابی انجام نشد. فضای ذخیره‌سازی و فایل را بررسی کن.','Restore failed. Check storage and file.'),'')
  }
  if(token&&!out.myWall4)Nava.finishPhoto?.(token,false);
  Object.assign(opt,out.options);Object.assign(nova,out['nova6.options']);Object.assign(fxPrefs,out.fxPrefs);
  if(parts.privacy){Nava.privateHistory?.(nova.privateMode);if(nova.privateMode){cache6.clear();resumePoint=null}}
  if(out.sources)sources=out.sources;
  if(out.sources||out.sourcePlan8)cache6.clear();
  if(out.tracks){for(const row of out.tracks)tracks.set(row.key,row);libraryDirty=false}
  if(out.playlists){lists=out.playlists;refreshSaved17()}
  if(out.fav)fav=new Set(out.fav);
  if(out.history)historyList=out.history;
  en=out.en??en;voiceLang=out.voiceLang??voiceLang;car=out.car??car;reactAudio=out.reactAudio??reactAudio;
  if(out.dockPositions){
   delete positions.bar;delete positions.bubble;Object.assign(positions,out.dockPositions);
   dockPanel.hidden=!now.title||!out.mini15;document.body.classList.toggle('hasPlayer',!dockPanel.hidden);placeDock()
  }
  if(parts.sound){
   const value=JSON.stringify(mix(parts.sound.mix));
   Nava.restoreSound?.(value);if(now.title)Nava.music('sound',value)
  }
  publishWidgets();syncScreen();dialog.close();reset();draw();translateNumbers(document.body);
  toast(L('بخش‌های انتخابی بازیابی شدند','Selected sections restored'))
 }
 function choose(parts,restoring,token){
  const keys=Object.keys(labels).filter(k=>Object.prototype.hasOwnProperty.call(parts,k));
  check(keys.length);
  const selected=new Set(keys.filter(k=>restoring||!['library','history','privacy','playlists','favorites','marks'].includes(k)&&!(k==='wall'&&parts.wall==='personal')));
  const note=restoring?L('فقط فایل مطمئن را تأیید کن. تنظیمات انتخابی جایگزین و لیست‌ها و لینک‌ها ادغام می‌شوند. سایت‌های انتخابی ممکن است جست‌وجوها را دریافت کنند.','Use trusted files only. Selected settings replace current values. Lists and links merge. Selected sources may receive searches.'):
   L('تنظیمات ذخیره‌شده در فایل JSON بدون رمز ذخیره می‌شوند. فایل آهنگ‌ها و مجوزها منتقل نمی‌شوند.','Saved settings go into an unencrypted JSON file. Audio files and permissions are excluded.');
  let confirmed=false;
  explain('folder',restoring?L('بازیابی انتخابی','Choose what to restore'):L('پشتیبان‌گیری انتخابی','Choose what to back up'),note,
   restoring?L('بازیابی','Restore'):L('انتخاب محل ذخیره','Choose destination'),()=>{
    confirmed=true;
    const chosen=Object.fromEntries([...selected].map(k=>[k,parts[k]]));
    if(restoring)apply(chosen,token);else Nava.backup(JSON.stringify({format:'NavaChin/2',parts:chosen}))
   });
  if(token)accessDialog.addEventListener('close',()=>{if(!confirmed)Nava.finishPhoto?.(token,false)},{once:true});
  const box=document.createElement('section');box.id='backupChoices';
  const action=accessDialog.querySelector('[data-a=allowAccess]');
  action.before(box);
  const row=(id,label)=>'<label><input type="checkbox" value="'+id+'"><span>'+label+'</span></label>';
  box.innerHTML=row('all',L('انتخاب همه','Select all'))+'<div>'+keys.map(k=>row(k,L(...labels[k])+
   (k==='wall'&&parts.wall==='personal'?L(' (عکس شخصی)',' (personal photo)'):'')+
   (k==='plan'&&parts.plan.custom.length?'<small dir="ltr">'+esc(parts.plan.custom.join(', '))+'</small>':''))).join('')+'</div>';
  const all=box.querySelector('input');
  function refresh(){
   all.checked=keys.length===selected.size;all.indeterminate=!!selected.size&&!all.checked;
   for(const item of box.querySelectorAll('div input'))item.checked=selected.has(item.value);
   action.disabled=!selected.size
  }
  box.onchange=e=>{
   const field=e.target;
   for(const k of field===all?keys:[field.value])field.checked?selected.add(k):selected.delete(k);
   refresh()
  };
  refresh();accessDialog.scrollTop=0
 }
 return {export(){choose(snapshot(),false)},load(raw){
  const file=JSON.parse(raw),parts=decode(file);
  try{entries(parts,file.photoToken,true)}catch(e){if(file.photoToken)Nava.finishPhoto?.(file.photoToken,false);throw e}
  choose(parts,true,file.photoToken)
 }}
})();
function archivePrefs(){SettingsArchive.export()}
function backupResult(raw){
 if(raw==='ok')return detailsPanel(L('پشتیبان ذخیره شد','Backup saved'),'');
 try{SettingsArchive.load(raw)}
 catch{detailsPanel(L('فایل نامعتبر است یا ظرفیت کافی نیست','Invalid file or insufficient capacity'),'')}
}
