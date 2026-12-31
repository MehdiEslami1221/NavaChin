let artHue='',colorKey='',liveAudio=false,coverRequest=false;
function artColor(key=dialog.dataset.cover||''){
 if(colorKey===key)return;
 colorKey=key;artHue='';
 if(!key)return;
 const image=new Image();
 image.onload=()=>{
  if(key!==colorKey)return;
  try{
   const c=document.createElement('canvas');c.width=c.height=12;
   const ctx=c.getContext('2d');ctx.drawImage(image,0,0,12,12);
   const pixels=ctx.getImageData(0,0,12,12).data;
   let score=0;
   for(let i=0;i<pixels.length;i+=4){
    const rgb=[pixels[i],pixels[i+1],pixels[i+2]],max=Math.max(...rgb),min=Math.min(...rgb);
    if(max-min>score+1){
     score=max-min;
     artHue=score<28?'':'rgb('+rgb.map(v=>Math.round(95+160*(v-min)/score)).join(',')+')'
    }
   }
  }catch{artHue=''}
  refreshCover630()
 };
 image.src='cover/'+key
}
function coverMenu(){
 if(guardMode||opt.hideCover||!dialog.open||!$('.playerBody .artBox')||accessDialog.open)return;
 save('coverLearn15',true);
 if(!pane.open)Themes.open($('.playerBody .artBox .sleeve'),true)
}
// Static miniatures for the picker only. Coordinates are centered on the record.
function coverMiniature(mode){
 const a='var(--purple)',b='var(--cyan)',c='var(--petal)',ink='var(--bg)';
 const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
 const turn=(deg,body)=>`<g transform="rotate(${deg})">${body}</g>`;
 const dot=(x,y,r,color)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
 const line=(d,color,width=2)=>`<path d="${d}" stroke="${color}" stroke-width="${width}"/>`;
 const ring=(r,color,width=2)=>`<circle r="${r}" stroke="${color}" stroke-width="${width}"/>`;
 const glint=(x,y,s,color)=>`<path transform="translate(${x} ${y}) scale(${s})" fill="${color}" d="M0-9Q1-1 8 0Q1 1 0 9Q-1 1-8 0Q-1-1 0-9"/>`;
 const record=dot(0,0,14,'var(--disc)')+dot(0,0,5,a)+dot(0,0,1.8,ink);
 const rays=(n,r,h,color)=>repeat(n,i=>turn(i*360/n,line('M0 -'+r+'v-'+h(i),color(i),2.6)));
 let art=record;
 switch(mode){
  case 'radial':
   art+=ring(16,a)+rays(28,20,i=>3+i%4, i=>i%3?a:b)+dot(19,-17,4,b)+dot(-19,17,4,a);break;
  case 'comets':
   art+=repeat(3,i=>turn(i*120,`<path fill="${[a,b,c][i]}" d="M-23-6Q-15-30 6-26L5-20Q-11-25-23-6"/>`+dot(6,-23,4.6,[a,b,c][i])+dot(6,-23,2,ink)));break;
  case 'tides':
  case 'aurora': {
   const silk=mode==='tides';
   art+=repeat(silk?3:6,i=>turn(i*(silk?26:14),`<path opacity="${silk?.95:.48}" stroke="${i%2?a:b}" stroke-width="${silk?2.3:4}" d="M0-26C13-26 13-16 21-9S29 12 16 15S6 28-8 25S-14 15-23 7S-25-10-15-14S-11-26 0-26Z"/>`));
   if(!silk)art+=glint(14,-17,1.2,b);
   break
  }
  case 'stars':
   art+=glint(14,-15,1.6,a)+glint(-18,10,1.1,b)+glint(-14,-16,.8,c)+glint(10,19,.9,a)+dot(-3,24,2,c)+dot(22,4,2,b)+dot(-24,-4,2,a);break;
  case 'notes':
   art+=repeat(3,i=>turn(i*120,`<g transform="translate(0 -21) rotate(${-i*120-12})">${line('M-3 5V-6L7-8V3',[a,b,c][i],3)+dot(-6,5,4,[a,b,c][i])+dot(4,3,4,[a,b,c][i])}</g>`))+dot(-20,-12,2,b)+dot(19,-9,2,c);break;
  case 'orbit':
   art+=ring(17,b)+ring(25,a,1.6)+dot(18,-17,5,b)+dot(-17,18,4,c);break;
  case 'halo':
   art+='<g opacity=".18">'+ring(21,a,13)+'</g>'+ring(21,a,4)+line('M-21 0A21 21 0 0 1 0-21',b,4);break;
  case 'vinyl':
   art=dot(0,0,26,'#242338')+ring(25,'#9095be')+ring(19,'#66688e')+ring(14,'#55587a')+dot(0,0,10,c)+dot(0,0,3,'#242338')+line('M-20-9L-13-6M13 6L20 9','#ccd4ff',3);break;
  case 'pulse':
   art+=rays(32,16,i=>[4,7,12,8,6,3,6,9][i%8],i=>i%8<4?a:b);break;
  case 'solar':
   art=dot(0,0,17,'var(--sun)')+line('M-16 5H16M-12 11H12',ink,2.5)+rays(20,21,i=>i%2?3:7,i=>i%2?c:'var(--sun)');break;
  case 'spectrum':
   art=repeat(11,i=>{const h=[5,10,16,8,13,24,18,9,14,7,4][i];return line('M'+(i*5-25)+' -'+h+'v'+2*h,`hsl(${183+i*15},78%,var(--tone))`,3.6)});break;
  case 'prism':
   art+=repeat(3,i=>turn(i*20,line('M0-28L24-14V14L0 28L-24 14V-14Z',[a,b,c][i],2.2)));break;
  case 'eclipse':
   art=dot(0,0,23,b)+dot(-4,3,22,'#202339')+ring(23,a,1.4)+glint(16,-17,1.5,a);break;
  case 'petals':
   art+=repeat(9,i=>turn(i*40,`<path fill="${[c,a,b][i%3]}" d="M0-16Q-10-29 0-27Q10-29 0-16"/>`));break;
  case 'plain':
   art='<rect x="-22" y="-22" width="44" height="44" rx="9" fill="var(--disc)"/>'+ring(14,a)+dot(0,0,4,b);break
 }
 return `<span class="swatch" aria-hidden="true"><svg viewBox="-32 -32 64 64" fill="none" stroke-linecap="round" stroke-linejoin="round" focusable="false">${art}</svg></span>`
}
function coverControls(){
 const slider=(key,label)=>'<label class="fxRange"><span>'+label+'</span><input type="range" dir="ltr" min="0" max="100" step="1" aria-label="'+label+'" data-fxp="'+key+'" value="'+fxPrefs[key]+'" style="--level:'+fxPrefs[key]+'%"><output>'+num(fxPrefs[key])+'</output></label>';
 const flag=(key,label)=>'<label class="fxFlag">'+label+'<input type="checkbox" role="switch" data-fxp="'+key+'" '+(fxPrefs[key]?'checked':'')+'></label>';
 return `
 <small class="tip15">${L("تغییرات کاور بلافاصله ذخیره می‌شن و تم برنامه رو عوض نمی‌کنن.","Cover changes save instantly without changing the app theme.")}</small><div id="fxPreview" aria-hidden="true"><div class="artBox"><div class="sleeve"><div class="disc"></div></div></div></div>
 <button type="button" data-a="syncCover" id="syncCover">${icon('wave')}<span></span></button>
 <div class="coverChoices">${coverModes().map(([v,t])=>btn('coverStyle',coverMiniature(v)+t,'',v)).join('')}</div>
 <div class="fxPanel">${slider('response',L('واکنش کاور به صدا','Cover response'))}${slider('sensitivity',L('حساسیت ضرب','Sensitivity'))}${slider('glow',L('شدت نور','Glow'))}${slider('motion',L('تپش کاور','Pulsation'))}
 ${flag('auto',L('رنگ از تصویر آهنگ','Match artwork'))}${flag('eco',L('حالت کم‌مصرف','Battery saver'))}</div>`
}
function syncState(){
 const b=$('#syncCover');if(!b)return;
 const text=nova.calm||reduced.matches?L('کاهش حرکت فعاله','Reduced motion is on'):
 !reactAudio?L('پیش‌نمایش نمونه · فعال‌سازی هماهنگی با آهنگ','Demo · Enable music sync'):
 !now.playing?L('هماهنگی فعاله · پخش متوقفه','Sync on · Paused'):
 liveAudio?L('هماهنگ با آهنگ · خاموش کردن','Synced · Turn off'):L('سیگنال در دسترس نیست · خاموش کردن','No signal · Turn off');
 if(b.lastElementChild.textContent!==text)b.lastElementChild.textContent=text;
 b.disabled=nova.calm||reduced.matches;b.setAttribute('aria-pressed',String(reactAudio))
}
function syncCover(){
 if(!reactAudio&&permission('mic')!=='on'){
  closeAccess();
  explain('wave',L('هماهنگی با آهنگ','Music sync'),L('اندروید برای تحلیل صدای همین پلیر مجوز میکروفون می‌خواد. نواچین صدای محیط رو ضبط نمی‌کنه.','Android requires microphone permission to analyze this player’s output. Ambient sound is not recorded.'),L('ادامه','Continue'),()=>{
   coverRequest=true;
   if(permission('mic')==='settings')window.addEventListener('focus',()=>setTimeout(()=>{if(coverRequest){refreshAccess();coverRequest=false;coverMenu()}},300),{once:true});
   Nava.managePermission('mic')
  });return
 }
 reactAudio=!reactAudio;save('reactAudio',reactAudio);
 if($('#reactAudio'))$('#reactAudio').checked=reactAudio;
 clearPulse();syncState()
}
document.addEventListener('input',e=>{
 const field=e.target,key=field.dataset.fxp;if(!key)return;
 fxPrefs[key]=field.type==='checkbox'?field.checked:+field.value;
 if(field.type==='range'){
  field.style.setProperty('--level',field.value+'%');
  field.nextElementSibling.textContent=num(field.value)
 }
 save('fxPrefs',fxPrefs);
 refreshCover630()
});
let coverHold;
function cancelCover(){
 if(!coverHold)return;
 clearTimeout(coverHold.timer);coverHold.box.classList.remove('holding');coverHold=null
}
dialog.addEventListener('pointerdown',e=>{
 const box=e.target.closest('.playerBody .artBox .sleeve');
 cancelCover();
 if(!box||guardMode||opt.hideCover||pane.open||!e.isPrimary||e.button!==0)return;
 box.setPointerCapture?.(e.pointerId);
 box.classList.add('holding');
 coverHold={box,id:e.pointerId,x:e.clientX,y:e.clientY,timer:setTimeout(()=>{
  cancelCover();
  if(box.isConnected&&!document.hidden)coverMenu()
 },3000)}
});
dialog.addEventListener('pointermove',e=>{
 const h=coverHold;
 if(h&&e.pointerId===h.id&&Math.hypot(e.clientX-h.x,e.clientY-h.y)>12)cancelCover()
});
for(const event of ['pointerup','pointercancel','lostpointercapture','close'])dialog.addEventListener(event,cancelCover,true);
dialog.addEventListener('contextmenu',e=>{if(e.target.closest('.playerBody .artBox'))e.preventDefault()});
dialog.addEventListener('keydown',e=>{
 if(e.target.closest('.playerBody .artBox .sleeve')&&['Enter',' '].includes(e.key)){e.preventDefault();coverMenu()}
});
// The cover radius is 100 design units. Keep motion independent of microphone access.
function coverResolution(canvas){
 const eco=motionEco||fxPrefs.eco;
 return Math.min(eco?660:1440,Math.ceil(canvas.clientWidth*(devicePixelRatio||1)*(eco?1:1.28)))
}
function drawCover630(canvas,fx,t,level,bands){
 const ctx=canvas.getContext('2d'),tau=2*Math.PI;
 const size=coverResolution(canvas);
 if(!size)return;
 if(canvas.width!==size)canvas.width=canvas.height=size;
 ctx.setTransform(size/320,0,0,size/320,size/2,size/2);
 ctx.clearRect(-160,-160,320,320);
 const css=getComputedStyle(canvas),light=document.documentElement.dataset.theme==='light';
 const ink=css.getPropertyValue('--purple').trim(),sky=css.getPropertyValue('--cyan').trim();
 const a=(fxPrefs.auto&&!['muharram','ramadan'].includes(opt.styleMode)&&document.documentElement.dataset.theme!=='light'&&artHue)||Themes.accent()||ink,b=Themes.accent(20)||sky;
 const c=opt.styleMode==='ramadan'?b:light?'#81518b':'#ffbee1',white=opt.styleMode==='ramadan'?a:light?'#382a63':'#fff7ee';
 const palette=[a,b,c,white],sin=Math.sin,cos=Math.cos;
 const gradient=ctx.createLinearGradient(-94,-92,90,104);
 gradient.addColorStop(0,b);gradient.addColorStop(.5,a);gradient.addColorStop(1,c);
 const motion=fxPrefs.motion/100,power=level*motion;
 // Use different parts of the spectrum around the rim, joining the seam smoothly.
 const sound=q=>motion*sampleBand(bands,.5-.5*cos(q));
 ctx.lineCap='round';ctx.lineJoin='round';
 function line(color,w,opacity){
  ctx.strokeStyle=color;ctx.lineWidth=w;ctx.globalAlpha=opacity;ctx.stroke()
 }
 function arc(r,start,len,color,w,alpha){
  ctx.beginPath();ctx.arc(0,0,r,start,start+len);line(color,w,alpha)
 }
 function point(x,y,r,color,alpha=1){
  ctx.globalAlpha=alpha;ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill()
 }
 function glint(x,y,r,color,alpha){
  ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,y);ctx.fillStyle=color;
  ctx.beginPath();ctx.moveTo(0,-r);
  for(let k=0;k<4;k++){ctx.quadraticCurveTo(0,0,r,0);ctx.rotate(tau/4)}
  ctx.fill();ctx.restore()
 }
 function note(variant){
  ctx.beginPath();ctx.ellipse(-3,5,3.6,2.35,-.42,0,tau);ctx.fill();
  ctx.beginPath();ctx.moveTo(0,4);ctx.lineTo(0,-8);
  if(variant===1)ctx.bezierCurveTo(0,-5,7,-5,4,1);
  if(variant>=2){
   ctx.lineTo(8,-10);ctx.lineTo(8,2);ctx.moveTo(0,-6);ctx.lineTo(8,-8);
   if(variant===3){ctx.moveTo(0,-3);ctx.lineTo(8,-5)}
  }
  ctx.stroke();
  if(variant>=2){ctx.beginPath();ctx.ellipse(5,3,3.6,2.35,-.42,0,tau);ctx.fill()}
 }
 if(fx==='notes'||fx==='petals'){
  const notes=fx==='notes',n=notes?12:23;
  for(let i=0;i<n;i++){
   const u=(i*.618+t*(.14+.017*(i%4)))%1;
   const angle=i*2.4+.15*sin(t*.82+i)+u*.17;
   const r=104+u*32+power*5+sound(angle)*8,s=(.64+.21*sin(i*7)+power*.22+sound(angle)*.34)*(notes?1:.85);
   ctx.save();ctx.translate(cos(angle)*r,sin(angle)*r-4*u);ctx.rotate(notes?.35*sin(i+t):angle+t*.56);
   ctx.scale(s,notes?s:s*(.72+.26*sin(i+t*1.6)));
   ctx.globalAlpha=Math.pow(sin(Math.PI*u),.68);
   ctx.fillStyle=ctx.strokeStyle=palette[i%4];ctx.lineWidth=1.65;
   if(notes)note(i%4);
   else{
    ctx.beginPath();ctx.moveTo(0,7);ctx.bezierCurveTo(-7,0,-5,-10,0,-6);ctx.bezierCurveTo(5,-10,7,0,0,7);ctx.fill();
    ctx.beginPath();ctx.moveTo(0,6);ctx.quadraticCurveTo(1,0,0,-4);line(white,.55,ctx.globalAlpha*.75)
   }
   ctx.restore()
  }
 }else if(fx==='radial'){
  const first=(fxPrefs.auto&&!['muharram','ramadan'].includes(opt.styleMode)&&document.documentElement.dataset.theme!=='light'&&artHue)||css.getPropertyValue('--pA').trim()||a;
  const last=css.getPropertyValue('--pB').trim()||b;
  const rim=ctx.createLinearGradient(-90,-68,88,65);
  rim.addColorStop(0,first);rim.addColorStop(1,last);
  arc(102,0,tau,rim,.85,.82);
  arc(140,0,tau,rim,.7,.11);
  arc(129,0,tau,rim,.65,.24);
  for(let i=0;i<116;i++){
   const q=i*tau/116-Math.PI/2;
   const breathing=motion*(1.8*sin(5*q-t*1.6)+1.2*cos(11*q+t)+sin(18*q-t*2));
   const r=Math.min(125,115+breathing+sound(q)*9+power*2);
   ctx.beginPath();ctx.moveTo(106*cos(q),106*sin(q));ctx.lineTo(r*cos(q),r*sin(q));
   line(rim,1.55,.84+.15*power)
  }
  for(let i=0;i<2;i++){
   const q=t*.16*motion-1.06+i*3;
   const color=i?last:first;
   arc(123,q+.04,1.01,color,.78,.37);
   arc(129,q-1.66,1.66,color,1,.95);
   const x=129*cos(q),y=129*sin(q);
   point(x,y,5+power*2,color,fxPrefs.glow*.003);
   point(x,y,1.85,color)
  }
 }else if(fx==='orbit'){
  const rim=ctx.createLinearGradient(-84,-100,84,108);
  const first=(fxPrefs.auto&&!['muharram','ramadan'].includes(opt.styleMode)&&document.documentElement.dataset.theme!=='light'&&artHue)||css.getPropertyValue('--pA').trim()||a;
  const last=css.getPropertyValue('--pB').trim()||b;
  rim.addColorStop(0,first);rim.addColorStop(1,last);
  arc(102,0,tau,rim,.8,.68);
  arc(140,0,tau,rim,.7,.13);
  arc(129,0,tau,rim,.55,.24);
  for(let i=0;i<116;i++){
   const q=i*tau/116,r=112+sound(q)*13+power*2;
   ctx.beginPath();ctx.moveTo(106*cos(q),106*sin(q));ctx.lineTo(r*cos(q),r*sin(q));
   line(rim,1.55,.76+.22*power)
  }
  for(let i=0;i<2;i++){
   const q=t*.18*motion-.99+i*Math.PI;
   const color=i?last:first;
   arc(129,q-1.68,1.68,color,1,.92);
   const x=129*cos(q),y=129*sin(q);
   point(x,y,5+power*2,color,fxPrefs.glow*.0025);
   point(x,y,1.85,color)
  }
 }else if(fx==='comets'){
  // Sweep a tapered ribbon backwards from each moving head.
  const glow=fxPrefs.glow/100;
  for(let k=0;k<3;k++){
   const head=t*(.54+.047*k)+k*tau/3-.72;
   const beat=sound(head),r=108+k*10+2*power+3*beat;
   const span=1.65-k*.18+beat*.24,color=k===1?b:a;
   ctx.save();ctx.rotate(head);
   const tail=ctx.createLinearGradient(r*cos(span),-r*sin(span),r,0);
   tail.addColorStop(0,'transparent');tail.addColorStop(.58,color);tail.addColorStop(1,white);
   for(const wide of [true,false]){
    if(wide&&!glow)continue;
    ctx.beginPath();
    for(const side of [1,-1])for(let n=0;n<=40;n++){
     const u=side===1?n/40:1-n/40,q=(u-1)*span;
     const radius=r+side*u*u*(wide?3.7:1.04)*(1+beat*.4);
     ctx.lineTo(cos(q)*radius,sin(q)*radius)
    }
    ctx.closePath();ctx.fillStyle=tail;ctx.globalAlpha=wide?.22*glow:.96;ctx.fill()
   }
   for(let n=1;n<=8;n++){
    const u=(t*.55+n*.618+k*.21)%1,q=-span*u;
    const d=r+sin(n*8+k)*u*9;
    point(cos(q)*d,sin(q)*d,1.05-u*.64,color,(1-u)*.74)
   }
   const flare=ctx.createRadialGradient(r,0,0,r,0,11);
   flare.addColorStop(0,color);flare.addColorStop(1,'transparent');
   point(r,0,11,flare,.8*glow);
   point(r,0,2.7+beat,color);point(r,0,1.65+power,white);
   ctx.restore()
  }
 }else if(fx==='stars'){
  for(let i=0;i<38;i++){
   const q=t*.09+i*2.4,r=107+22*(.5+.5*cos(i*3.7+t*.35)),v=Math.min(1,.46+.34*sin(i*7+t*1.7)+sound(q)*.7);
   const x=r*cos(q),y=r*sin(q);
   if(i%3)point(x,y,.48+v,palette[i%4],v);
   else glint(x,y,2+v*4+power*2,palette[i%4],.4+.6*v)
  }
 }else if(fx==='tides'||fx==='aurora'||fx==='prism'){
  const silk=fx==='tides',prism=fx==='prism',n=prism?3:silk?4:13;
  for(let k=0;k<n;k++){
   ctx.beginPath();
   const steps=prism?9:144;
   for(let i=0;i<=steps;i++){
    const q=tau*i/steps,theta=prism?q+(k%2?-1:1)*t*.13+k*.27:q;
    const band=sound(theta+k*.08);
    const r=prism?111+4*k+power*5+band*9:113+power*5+band*8+(silk?6:7)*sin(q*3+t*.82+k*.32)+4*cos(q*5-t*.69+k*.21)+k*.6;
    ctx.lineTo(cos(theta)*r,sin(theta)*r)
   }
   ctx.closePath();line(prism?palette[k]:silk?gradient:k<6?a:b,prism?.86:silk?.75:1.4,prism?.78:silk?.7:.12+.16*sin(k*.34))
  }
 }else{
  const eclipse=fx==='eclipse',solar=fx==='solar';
  const q=t*(solar?.19:.32),r=104+power*5;
  arc(r,0,tau,gradient,.72,.6);
  if(solar){
   for(let i=0;i<72;i++){
    const theta=q+i*tau/72,h=3+4*(1+cos(i*2.88+t))+6*power+sound(theta)*10;
    ctx.beginPath();ctx.moveTo(cos(theta)*108,sin(theta)*108);ctx.lineTo(cos(theta)*(108+h),sin(theta)*(108+h));
    line(light?'#ac592e':'#ffcd86',.85,.78)
   }
  }else if(eclipse){
   // A shadowed limb, a moving crescent and one bright point on the rim.
   const glow=fxPrefs.glow/100,phase=q-1.08,peak=sound(phase);
   ctx.save();ctx.rotate(phase);
   const corona=ctx.createRadialGradient(0,0,100,0,0,134);
   corona.addColorStop(0,a);corona.addColorStop(.34,b);corona.addColorStop(1,'transparent');
   arc(117,0,tau,corona,34,.24*glow);
   for(let i=0;i<96;i++){
    const angle=i*tau/96,weight=Math.pow((1+cos(angle))/2,3);
    const len=5+(8+6*sin(7*angle-t)+4*sin(11*angle+t))*weight+peak*5;
    ctx.beginPath();ctx.moveTo(102*cos(angle),102*sin(angle));
    ctx.lineTo((102+len)*cos(angle),(102+len)*sin(angle));
    line(i%2?a:b,.8,glow*(.07+.22*weight))
   }
   const rim=ctx.createLinearGradient(-104,0,106,0);
   rim.addColorStop(0,'transparent');rim.addColorStop(.52,a);rim.addColorStop(.94,b);rim.addColorStop(1,white);
   const shift=4.5+1.3*sin(t*.65)+2*power;
   ctx.beginPath();ctx.arc(shift,0,102+shift,0,tau);ctx.arc(0,0,102,0,tau,true);
   ctx.fillStyle=rim;ctx.globalAlpha=.92;ctx.fill('evenodd');
   const x=102+2*shift,halo=ctx.createRadialGradient(x,0,0,x,0,24);
   halo.addColorStop(0,white);halo.addColorStop(.25,b);halo.addColorStop(1,'transparent');
   point(x,0,24,halo,glow*.84);
   glint(x,0,10+peak*5+sin(t*1.6),white,.96);point(x,0,2.5,white);
   ctx.restore()
  }else{
   for(let k=0;k<3;k++){
    const start=q+k*tau/3;
    arc(r+4,start,1.62,gradient,1,.9);
    point(cos(start)*(r+4),sin(start)*(r+4),1.55,white)
   }
   for(let i=0;i<60;i++){
    const theta=tau*i/60-q*.25,v=.55+.4*sin(theta*5+t*1.3);
    const radius=r+8+sound(theta)*9;
    point(cos(theta)*radius,sin(theta)*radius,.45+v*.56+power*.6,gradient,v)
   }
  }
 }
 ctx.globalAlpha=1
}
let pendingCover630=0;
function refreshCover630(){
 if(pendingCover630)return;
 let last=0,phase=0;
 function paint(ms){
  pendingCover630=0;
  const preview=$('#fxPreview .fine630');
  const canvas=preview||(!pane.open&&dialog.open&&!opt.hideCover&&$('.playerBody .fine630'));
  if(!canvas||document.hidden||dialog.hasAttribute('data-pulling')||!canvas.clientWidth)return;
  const active=(preview||now.playing)&&!nova.calm&&!reduced.matches;
  if(active)pendingCover630=requestAnimationFrame(paint);
  if(last&&active&&ms-last<(motionEco||fxPrefs.eco?65:16))return;
  if(last&&active)phase+=Math.min(.1,(ms-last)*.001)*(1+(canvas.parentElement.energy630||0)*fxPrefs.motion*.017);
  last=ms;
  const sleeve=canvas.parentElement;
  drawCover630(canvas,sleeve.parentElement.dataset.fx,phase,active?(sleeve.energy630||0):0,active&&sleeve.bands630||quietBands)
 }
 pendingCover630=requestAnimationFrame(paint)
}
document.addEventListener('visibilitychange',refreshCover630);

function skin(){
 const box=$('.playerBody .artBox');if(!box&&!$('#fxPreview'))return;
 const fx=coverSkin(get('skin','plain'));
 for(const b of document.querySelectorAll('[data-a=coverStyle]')){
  b.classList.toggle('active',fx===b.dataset.v);b.setAttribute('aria-pressed',String(fx===b.dataset.v))
 }
 for(const target of [box,$('#fxPreview .artBox')]){
  if(!target)continue;

  const sleeve=target.querySelector('.sleeve');
  if(target!==box){
   target.parentElement.classList.toggle('spinning',!!now.playing);
   const key=/^[a-f0-9-]{36}$/.test(now.cover||'')?now.cover:'';
   artColor(key);
   target.parentElement.classList.toggle('withArt',!!key);
   target.style.setProperty('--art',key?'url("cover/'+key+'")':'')
  }
  if(target.dataset.fx===fx)continue;
  target.dataset.fx=fx;
  sleeve.querySelector('.fine630,.fftRing')?.remove();
  sleeve.style.removeProperty('scale');sleeve.style.removeProperty('box-shadow');sleeve.energy630=0;sleeve.bands630=null;
  const fine=!['pulse','spectrum','plain','vinyl'].includes(fx);
  target.classList.toggle('fineStyle630',fine);
  if(['pulse','spectrum'].includes(fx))sleeve.insertAdjacentHTML('beforeend','<canvas class="fftRing" aria-hidden="true"></canvas>');
  else if(fine)sleeve.insertAdjacentHTML('beforeend','<canvas class="fine630" aria-hidden="true"></canvas>');
  if(target===box&&!opt.hideCover){
   sleeve.tabIndex=0;sleeve.setAttribute('role','button');
   sleeve.setAttribute('aria-label',L('برای تغییر جلوه، کاور رو سه ثانیه نگه دار','Hold cover for 3 seconds to change effects'))
  }
 }
 refreshCover630();if(!now.playing)clearPulse();syncState()
}
function clearPulse(){
 pulseMeter.reset();liveAudio=false;
 for(const el of document.querySelectorAll('.artBox .sleeve,.roadArt .sleeve')){
  el.style.removeProperty('scale');el.style.removeProperty('box-shadow');
  el.energy630=0;el.bands630=null;
  const c=el.querySelector('.fftRing');if(c)c.width=c.width
 }
 syncState()
}
function sampleBand(b,t){
 const index=t*(b.length-1),lo=Math.floor(index);
 return b[lo]+(b[Math.min(lo+1,b.length-1)]-b[lo])*(index-lo)
}
// Soft saturation preserves dynamics near peaks. Never amplify the shared waveform.
const coverBands=new Float32Array(24);
function coverFrame(frame){
 const boost=Math.max(0,Math.min(100,Number(fxPrefs.response)||0))*.027;
 if(!boost||!frame.power&&!frame.kick)return frame;
 const shape=x=>x*(1+boost)/(1+x*boost);
 for(let i=0;i<coverBands.length;i++)coverBands[i]=shape(frame.bands[i]||0);
 return {...frame,power:shape(frame.power),kick:shape(frame.kick),bands:coverBands}
}
