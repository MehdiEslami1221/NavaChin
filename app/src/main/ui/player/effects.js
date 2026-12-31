function paintBeat(frame){
 const moving=!nova.calm&&!reduced.matches;
 if(moving)frame=coverFrame(frame);
 const box=$('#fxPreview .artBox')||$('.playerBody .artBox');
 if(!box||(opt.hideCover&&box.closest('.playerBody')))return;
 const fx=box.dataset.fx,el=box.querySelector('.sleeve');
 const bass=frame.bands[1]*.4+frame.bands[3]*.35+frame.bands[5]*.25;
 const target=moving?Math.min(1,frame.power*.55+bass*.24+frame.kick*.65):0;
 const old=el.energy630||0;
 const energy=moving&&frame.power+frame.kick>.0001?old+(target-old)*(target>old?.54:.24):0;
 el.bands630=moving?frame.bands:null;

 const color=(fxPrefs.auto&&!['muharram','ramadan'].includes(opt.styleMode)&&document.documentElement.dataset.theme!=='light'&&artHue)||Themes.accent()||(fx==='solar'?'#ff9577':fx==='pulse'?'#829de3':'#b59aff');
 const glow=fxPrefs.glow/100*(document.documentElement.dataset.theme==='light'?.45:.76);
 el.style.setProperty('--accent',color);
 if(opt.styleMode==='ramadan'&&box.closest('#player')){
  const pulse=moving&&reactAudio&&now.playing&&!motionEco&&!fxPrefs.eco&&opt.intensity?Math.round(energy*10)/10:0;
  if(box.rmBeat!==pulse){box.rmBeat=pulse;box.style.setProperty('--rmBeat',pulse)}
 }
 el.energy630=energy;
 const fine=box.classList.contains('fineStyle630')||fx==='plain'||fx==='vinyl';
 el.style.scale=String(1+fxPrefs.motion*(fx==='plain'?.00024:fine?.00042:.00062)*energy);
 el.style.boxShadow=glow&&energy?'0 0 '+(glow*(fine?5+energy*17:9+energy*45))+'px '+(glow*energy*(fine?2:10))+'px '+color:'none';
 const c=el.querySelector('.fftRing');
 if(c){
  const size=coverResolution(c);if(!size)return;
  if(c.width!==size)c.width=c.height=size;
  const ctx=c.getContext('2d');ctx.setTransform(size/540,0,0,size/540,size/2,size/2);
  ctx.clearRect(-270,-270,540,540);
  const grad=ctx.createLinearGradient(-230,0,230,0);
  grad.addColorStop(0,color);grad.addColorStop(.55,Themes.accent(19)||'#97aee8');grad.addColorStop(1,Themes.accent(-17)||'#ff93cb');
  ctx.strokeStyle=grad;ctx.lineWidth=fx==='pulse'?5:7;ctx.lineCap='round';
  ctx.beginPath();
  for(let i=0;i<96;i++){
   const angle=i*Math.PI/48,x=Math.sin(angle),y=-Math.cos(angle);
   const t=Math.abs(i/48-1);
   const band=sampleBand(frame.bands,fx==='pulse'?Math.abs(2*t-1):t);
   const wave=fx==='pulse'?band*.73+frame.kick*.26:band;
   const r=206+wave*(22+frame.power*29);
   ctx.moveTo(205*x,205*y);ctx.lineTo(r*x,r*y)
  }
  ctx.stroke()
 }

}
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelCover();clearPulse()}});
function loopReadout(){
 const label=$('#loopReadout');if(!label)return;
 const pos=$('#seek16');
 if(pos&&!pos.matches(':active')){pos.max=now.duration;pos.value=now.ms}
 const toggle=$('#repeat15 [data-a=music]');
 if(toggle&&toggle.dataset.state!==String(now.playing)){
  toggle.dataset.state=String(now.playing);
  toggle.innerHTML=now.playing?icon('pause')+L('مکث','Pause'):icon('play')+L('پخش','Play')
 }
 const mark=t=>t>=0?clock(t):'–';
 label.textContent=digits('A  '+mark(now.pointA)+'    •    '+clock(now.ms)+'    •    B  '+mark(now.pointB));
}
function studio(){
 if(!now.title)return;
 const hz=now.eqOk?now.hz||[]:[];
 const profileKey="studioPreset:"+hz.join("-");
 const base={vol:100,pan:0,speed:100,pitch:0,bass:0,on:false,bands:hz.map(()=>0)};
 const mix={...base,...now.sound};
 mix.bands=hz.map((_,i)=>mix.bands?.[i]||0);
 const range=(key,title,val,min,max,step=1)=>'<label><span>'+title+'</span><input type="range" dir="ltr" data-mix="'+key+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'"><output dir="ltr"></output></label>';
 const curves=[[0,0,0,0,0],[6,4,0,-1,0],[-3,-1,4,3,0],[4,2,-2,2,4],[1,3,4,1,2],[-5,-2,1,0,-4],[2,1,-1,3,2]];
 const miniCurve=i=>'<svg class="presetCurve" viewBox="0 0 42 17" aria-hidden="true"><polyline points="'+curves[i].map((v,j)=>(1+j*10)+','+(9-v*1.25)).join(' ')+'"/></svg>';
 const presets=[L('صاف','Flat'),L('بیس','Bass'),L('وکال','Vocal'),L('راک','Rock'),L('پاپ','Pop'),L('شب','Night'),L('آکوستیک','Acoustic')];
 pagePop(L('صدا و جلوه‌ها','Sound & effects'),'<div id="studio">'+
 '<div class="row">'+btn('fullPlayer',icon('play')+L('پخش‌کننده','Player'),'primary fill')+btn('resetSound',icon('resetMix')+L('بازنشانی','Reset'),'text')+'</div>'+
 '<section class="eqBank"><div class="row">'+icon('wave')+'<h3 class="fill">'+L('اکولایزر','Equalizer')+'</h3>'+(hz.length?btn('eqOn','','',''):'')+'</div>'+
 (hz.length?'<div class="choices genres">'+presets.map((t,i)=>btn('preset',miniCurve(i)+t,'',i)).join('')+'</div></section><div class="eqGraph"><svg viewBox="0 0 300 60" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="lineMix"><stop stop-color="#ffbf75"/><stop offset=".5" stop-color="#ff77aa"/><stop offset="1" stop-color="#a383ff"/></linearGradient></defs><polyline stroke="url(#lineMix)" stroke-width="3"/></svg></div><div class="bands" dir="ltr">'+hz.map((f,i)=>range(i,f>=1000?+(f/1000).toFixed(1)+'k':f+' Hz',mix.bands[i],-10,10)).join('')+'</div>':'<p>'+L('اکولایزر برای این خروجی در دسترس نیست.','Equalizer unavailable on this output.')+'</p></section>')+
 '<div class="mixLevels">'+range('vol',L('بلندی صدا','Volume'),mix.vol,0,100)+range('pan',L('چپ / راست','Balance'),mix.pan,-100,100)+range('speed',L('سرعت','Speed'),mix.speed,75,150,5)+range('pitch',L('زیر و بمی','Pitch'),mix.pitch,-6,6)+(now.bassOk?range('bass',L('تقویت بیس','Bass boost'),mix.bass,0,100,5):'<small>'+L('تقویت بیس روی این خروجی فعال نیست.','Bass boost unavailable on this output.')+'</small>')+'</div><small id="mixNote"></small>'+
 '<div class="row soundSave">'+btn('keepSound',L('ذخیرهٔ تنظیم من','Save my mix'),'fill')+btn('useSound',L('اعمال تنظیم من','Load my mix'),'fill')+'</div><small role="status" id="soundStatus"></small>'+
 '</div>');
 dialog.classList.add('studioPanel');const root=$('#studio');loopReadout();
 function paintMix(){
  root.querySelector('.eqGraph polyline')?.setAttribute('points',mix.bands.map((v,i)=>((i+.5)*300/hz.length)+','+(30-v*2.6)).join(' '));
  root.classList.toggle('enabled',mix.on);
  const toggle=root.querySelector('[data-a=eqOn]');
  if(toggle){toggle.setAttribute('aria-pressed',String(mix.on));toggle.textContent=mix.on?L('روشن','On'):L('خاموش','Off');toggle.classList.toggle('active',mix.on)}
  root.querySelectorAll('input').forEach(el=>{
   const k=el.dataset.mix,v=k in base?mix[k]:mix.bands[k];el.value=v;
   el.nextElementSibling.textContent=digits(k==='pan'?(v===0?L('وسط','Center'):(v<0?'L ':'R ')+Math.abs(v)):k==='speed'?v/100+'×':k==='pitch'?(v>0?'+':'')+v+L(' نیم‌پرده',' st'):k==='vol'||k==='bass'?v+'%':(v>0?'+':'')+v+' dB')
  })
 }
 function send(){paintMix();Nava.music('sound',JSON.stringify(mix))}
 root.oninput=e=>{
  const k=e.target.dataset.mix;if(!k)return;
  if(k in base)mix[k]=+e.target.value;else{mix.bands[k]=+e.target.value;mix.on=true;root.querySelectorAll('[data-a=preset]').forEach(x=>x.classList.remove('active'))}
  paintMix()
 };
 root.onchange=send;
 root.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const {a,v}=b.dataset;
  const status=root.querySelector('#soundStatus');
  status.textContent='';
  if(a==='keepSound'){
   if(save(profileKey,mix))status.textContent=L('تنظیمت روی همین گوشی ذخیره شد.','Saved on this device.');
   return
  }
  if(a==='useSound'){
   const stored=get(profileKey,null);
   if(!stored){status.textContent=L('برای این خروجی هنوز تنظیمی ذخیره نکردی.','No saved mix for this output.');return}
   Object.assign(mix,stored);
   if(!now.bassOk)mix.bass=0;
   root.querySelectorAll('[data-a=preset]').forEach(x=>x.classList.remove('active'));
   status.textContent=L('تنظیم ذخیره‌شده اعمال شد.','Saved mix applied.');
   send();return
  }
  if(a==='preset'||a==='resetSound')root.querySelectorAll('[data-a=preset]').forEach(x=>x.classList.toggle('active',x===b));
  if(a==='eqOn')mix.on=!mix.on;
  else if(a==='resetSound')Object.assign(mix,{...base,bands:hz.map(()=>0)});
  else if(a==='preset'){
   mix.on=true;
   const curve=curves[+v];
   mix.bands=hz.map(f=>curve[f<130?0:f<500?1:f<2000?2:f<7000?3:4])
  }else return;
  send()
 };
 paintMix()
}
