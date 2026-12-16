'use strict';
// A single reusable Hann-windowed FFT, using only the player's own session.
class PulseMeter {
 constructor(){this.reset()}
 reset(){
  this.peak=.14;this.prevBass=0;this.prevRms=0;this.time=null;this.avg=.06;this.low=.025;this.last=-1000;
  this.kick=0;this.power=0;this.bands=new Float32Array(24)
 }
 init(n){
  this.n=n;this.re=new Float32Array(n);this.im=new Float32Array(n);
  this.window=new Float32Array(n);this.rev=new Uint16Array(n);
  for(let i=0;i<n;i++){
   this.window[i]=.5-.5*Math.cos(2*Math.PI*i/(n-1));
   this.rev[i]=(this.rev[i>>1]>>1)|((i&1)?n>>1:0)
  }
 }
 read(frame,time,sensitivity){
  const cut=frame.indexOf(':'),rate=Number(frame.slice(0,cut));
  if(cut<1||!(rate>0))return null;
  const samples=atob(frame.slice(cut+1)),n=samples.length;
  if(n<64||n>8192||(n&(n-1)))return null;
  if(n!==this.n)this.init(n);
  const x=this.re,y=this.im;
  let mean=0,power=0;
  for(let i=0;i<n;i++)mean+=samples.charCodeAt(i);
  mean/=n;y.fill(0);
  for(let i=0;i<n;i++){
   const v=(samples.charCodeAt(i)-mean)/128;
   power+=v*v;x[this.rev[i]]=v*this.window[i]
  }
  for(let len=2;len<=n;len*=2){
   const c=Math.cos(-2*Math.PI/len),s=Math.sin(-2*Math.PI/len);
   for(let start=0;start<n;start+=len){
    let a=1,b=0;
    for(let i=start;i<start+len/2;i++){
     const j=i+len/2,r=x[j]*a-y[j]*b,h=x[j]*b+y[j]*a;
     x[j]=x[i]-r;y[j]=y[i]-h;x[i]+=r;y[i]+=h;
     const next=a*c-b*s;b=b*c+a*s;a=next
    }
   }
  }
  let bass=0;
  for(let i=1;i<=Math.max(1,Math.floor(180*n/rate));i++)bass+=x[i]*x[i]+y[i]*y[i];
  bass=Math.sqrt(bass)*2.31/n;
  const dt=Math.max(1,Math.min(250,time-(this.time??time-40)));
  const decay=Math.exp(-dt/45),rms=Math.sqrt(power/n);
  // A slow reference preserves phrase dynamics. A fast envelope follows each transient.
  this.peak=Math.max(.035,rms,this.peak*Math.exp(-dt/14000));
  let flux=0;
  for(let i=0;i<24;i++){
   const first=Math.max(1,Math.round(45*Math.pow(350,i/24)*n/rate));
   const last=Math.min(n/2,Math.max(first+1,Math.round(45*Math.pow(350,(i+1)/24)*n/rate)));
   let energy=0;
   for(let k=first;k<last;k++)energy+=x[k]*x[k]+y[k]*y[k];
   const amplitude=Math.sqrt(energy)*2.31/n;
   const value=Math.min(1,Math.pow(amplitude/this.peak,.72)*sensitivity*(1+i*.025));
   flux+=Math.max(0,value-this.bands[i]);
   this.bands[i]=Math.max(decay*this.bands[i],value)
  }
  return this.update(rms,bass,time,sensitivity,flux)
 }
 update(rms,bass,time,sensitivity,flux=null){
  const dt=Math.max(10,Math.min(180,time-(this.time??time-40)));this.time=time;
  const ref=flux===null?Math.max(.15,this.avg,rms):this.peak;
  const rise=Math.max(0,bass-this.prevBass,rms-this.prevRms)/ref;
  const onset=Math.max(0,bass-this.low,rms-this.avg)/ref;
  const impact=sensitivity*(rise*.75+onset*.55);
  const beat=rms>.005&&rise>.055&&impact>.22&&(flux===null||flux>.2)&&time-this.last>145;
  const mix=1-Math.exp(-dt/310);
  this.avg+=(rms-this.avg)*mix;this.low+=(bass-this.low)*mix;
  this.prevBass=bass;this.prevRms=rms;
  const target=Math.min(1,sensitivity*(.95*rms+.05*bass)/ref);
  this.power=Math.max(target,this.power*Math.exp(-dt/45));
  this.kick=beat?Math.min(1,impact*1.35):this.kick*Math.exp(-dt/104);
  if(beat)this.last=time;
  return {beat,power:this.power,kick:this.kick,bands:this.bands}
 }
}
