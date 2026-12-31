let reactAudio=get('reactAudio',permission('mic')==='on'),capturing=false;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
reduced.addEventListener?.('change',()=>{if(liveRadar.sheet.open)updateLive()});
function animateWave(){
 if(dialog.hasAttribute("data-pulling"))return;
 const preview=!!$('#fxPreview .artBox');
 const active=now.playing&&reactAudio&&!nova.calm&&!document.hidden&&!reduced.matches&&
  (preview||dialog.open&&dialog.classList.contains('screen')&&!opt.hideCover&&!pane.open);
 if(!active){
  if(capturing){Nava.stopMeter?.();capturing=false}
  if(liveAudio)clearPulse();
  return
 }
 let frame=null;
 const time=performance.now(),gain=.4+fxPrefs.sensitivity*.014;
 if(reactAudio){
  capturing=true;
  if(Nava.audioFrame)frame=pulseMeter.read(Nava.audioFrame(),time,gain);
  else if(Nava.level){
   const value=Nava.level();if(value>=0)frame=pulseMeter.update(value/100,value/100,time,gain)
  }
 }
 if(liveAudio!==!!frame){liveAudio=!!frame;syncState()}

 if(preview){if(frame)paintBeat(frame);return}
 if(dialog.open&&!pane.open)paintBeat(frame||{power:0,kick:0,beat:false,bands:quietBands});
}
const quietBands=new Float32Array(24);
function waveLoop(){
 setTimeout(waveLoop,document.hidden||!now.playing||!reactAudio||nova.calm||reduced.matches||(!dialog.open&&!$('#fxPreview'))?220:(motionEco||fxPrefs.eco)?80:30);
 animateWave()
}
waveLoop();

