'use strict';
// The original query, aliases, recording identifiers and stored titles remain
// authoritative. Pronunciations are local retrieval hints, not identity keys.
const Finglish=(()=>{
 const data=typeof finglishData==='undefined'?null:finglishData;
 // Common colloquial spellings, particles and names whose written forms
 // admit multiple readings. The corpus uses more formal connected speech.
 const common={
  و:'o va',ای:'ey',به:'be',نه:'na ne',چه:'che',که:'ke',از:'az',یه:'ye yeh',رو:'ro roo',تو:'to too',
  ها:'ha',های:'haye hay',هایی:'hayi',می:'mi',نمی:'nemi',کن:'kon',شو:'sho',برو:'boro',توی:'tooye toye',
  روی:'rooye roye',برای:'baraye',با:'ba',بی:'bi',اگه:'age ageh',واسه:'vase vaseh',منو:'mano manoo',
  تویی:'toyi toee',دلم:'delam',دوستت:'dooset doostat',دوست:'doost dust',خونه:'khooneh khoone',
  خدام:'khodam',قلب:'ghalb qalb',شبای:'shabaye',چشات:'cheshat',چشمات:'cheshmat',چشام:'chesham',
  اهنگ:'ahang',عید:'eid eyd',اغوش:'aghoosh',لبخند:'labkhand',پروردگار:'parvardegar parvardgar',
  درخت:'derakht darakht',بوی:'booye booyeh',عطر:'atr atre',جمعه:'jomeh jome',بارون:'baroon baroun',
  محسن:'mohsen',محمد:'mohammad',محمدرضا:'mohammadreza',حسین:'hossein hosein hoseyn',
  مهدی:'mehdi mahdi',ابوالفضل:'abolfazl',ابراهیم:'ebrahim',
  مداحی:'maddahi madahi',نوحه:'nohe noheh',روضه:'rozeh roze',محرم:'moharam moharram',
  زینب:'zeynab zeinab zainab',رقیه:'roghayeh roqayeh',زهرا:'zahra',کربلا:'karbala',عباس:'abbas',
  شجریان:'shajarian shajariyan',تتلو:'tataloo tatalou',داریوش:'dariush daryoush',
  یاس:'yas',چاوشی:'chavoshi chavooshi',بهنام:'behnam',ابی:'ebi',شادمهر:'shadmehr',
  زند:'zand zanad',بنی:'bani beni',مشهد:'mashhad',همنفس:'hamnafas',نفس:'nafas nafs',چکاوک:'chakavak',
  نوا:'nava',نواچین:'navachin',نره:'nare nareh',خاطره:'khatereh khatere',بارد:'barad bared',
  موسیقی:'moosighi musighi',ریمیکس:'remix',ریمکس:'remix',لایو:'live',پاپ:'pop',رپ:'rap'
 };
 // Reuse the app's single-name stage aliases without expanding them to an
 // artist's full name inside unrelated phrases.
 for(const group of artistForms){
  const name=group.find(s=>/^[a-z0-9]+$/.test(s));
  if(name&&faScript.test(group[0])&&!group[0].includes(' '))common[musicText(group[0])]??=name
 }
 const latin={C:'ch',S:'sh',Z:'zh',x:'kh',q:'gh',u:'oo'};
 let network;
 function weights(){
  if(!network){
   network=data.model.tensors.map(([scale,str])=>{
    const bytes=atob(str);
    return Float32Array.from(bytes,c=>{
     const x=c.charCodeAt(0);
     return scale*(x<128?x:x-256)
    })
   })
  }
  return network
 }
 // A position uses just seven rows of the first layer (one per character).
 // Weights are decoded only for the first word absent from the lexicon.
 function predict(word){
  const {base,width,radius,choices}=data.model;
  const alphabet=' '+Object.keys(base).join('');
  const ids=Array.from(word,c=>alphabet.indexOf(c));
  if(ids.includes(-1))return [];
  const [input,bias,output,offset]=weights(),hidden=new Float32Array(width);
  const segments=[],changes=[];
  for(let i=0;i<word.length;i++){
   hidden.set(bias);
   for(let j=-radius;j<=radius;j++){
    const start=((j+radius)*alphabet.length+(ids[i+j]||0))*width;
    for(let k=0;k<width;k++)hidden[k]+=input[start+k]
   }
   const c=word[i];
   let best=-Infinity,second=-Infinity,reading='',runnerUp='';
   for(let n=0;n<choices.length;n++){
    const sound=choices[n];
    const valid=c==='و'?/^(u|o|v[aeo]?)$/.test(sound)||(!sound&&word.slice(i-1,i+2)==='خوا'):
     c==='ی'?/^(i|i?y[aeo]?)$/.test(sound):
     c==='ه'&&i===word.length-1?!sound||sound==='H':
     c==='ا'&&!(i===0&&/[وی]/.test(word[1]))?/^[aeo]$/.test(sound):/^[aeo]?$/.test(sound);
    if(!valid)continue;
    let score=offset[n];
    for(let k=0;k<width;k++)if(hidden[k]>0)score+=hidden[k]*output[k*choices.length+n];
    if(score>best){
     second=best;runnerUp=reading;
     best=score;reading=sound
    }else if(score>second){second=score;runnerUp=sound}
   }
   const segment=s=>s==='H'?'eh':base[c]+s;
   segments.push(segment(reading));
   if(best-second<=3)changes.push({i,gap:best-second,value:segment(runnerUp)})
  }
  // Only vary the least certain positions, one at a time.
  const spell=(index,value)=>segments.map((s,i)=>i===index?value:s).join('').replace(/[CSZxqu]/g,c=>latin[c]);
  const choicesByGap=changes.sort((a,b)=>a.gap-b.gap).slice(0,2);
  return [spell(),...choicesByGap.map(x=>spell(x.i,x.value))].filter(s=>/[aeiou]/.test(s))
 }
 function lookup(word){
  if(common[word])return common[word];
  if(alternateSpelling.has(word))return alternateSpelling.get(word);
  if(!data||word.length<2)return '';
  const block=data.blocks[word.slice(0,2)];
  if(!block)return '';
  const key=' '+word.slice(2)+':',at=block.indexOf(key);
  if(at<0)return '';
  const start=at+key.length;
  return block.slice(start,block.indexOf(' ',start))
 }
 function readings(word,guess=true){
  const text=lookup(word);
  let [main,...alternatives]=text.split(' ');
  if(!main&&guess){
   if(data&&word.length>=2&&word.length<=32)[main,...alternatives]=predict(word);
   if(!main)main=Array.from(word,c=>roman[c]||'').join('')
  }
  if(!main)return [];
  if(word.endsWith('های')&&word.length>3){
   const root=lookup(word.slice(0,-3)).split(' ')[0];
   if(root){alternatives.push(main);main=root+'haye'}
  }
  // Informal Finglish often omits y before a vowel after i (e.g. -iat).
  let short=main.replace(/iy(?=[ao])/g,'i');
  if(word.length>3&&word.endsWith('ای'))short=short.replace(/ay$/,'aye');
  const alternativesSet=new Set([short,main,...alternatives,short.replace(/ey/g,'ei'),
   short.replace(/oo/g,'ou'),short.replace(/eh$/,'e'),short.replace(/gh/g,'q'),
   short.replace(/oo/g,'u'),short.replace(/([a-z])\1/g,'$1')]);
  return [...alternativesSet].filter(Boolean)
 }
 function options(text){
  const tokens=musicText(text).split(' ').filter(Boolean);
  return tokens.map(token=>{
   const pieces=token.split(/([اآبپتثجچحخدذرزژسشصضطظعغفقکگلمنوهی]+)/);
   const forms=pieces.map((s,i)=>i%2?readings(s):[s]);
   const count=Math.max(...forms.map(f=>f.length));
   return Array.from({length:count},(_,i)=>forms.map(f=>f[i]||f[0]).join(''))
  })
 }
 function expand(phrase){
  if(!data||!/[ء-غف-يچگکپژی]/.test(phrase)||phrase.length>240)return [];
  const parts=options(phrase);
  if(!parts.length||parts.length>32)return [];
  if(parts.length===1)return parts[0].filter(s=>/^[a-z0-9]{1,240}$/.test(s)).slice(0,4);
  const join=index=>parts.map(row=>row[index]||row[0]).join(' ');
  const primary=join(0),second=join(1),variants=new Set();
  for(const candidate of [primary,second]){
   if(!/^[a-z0-9]+(?: [a-z0-9]+)*$/.test(candidate)||candidate.length>240)continue;
   for(const separator of [' ','-','_'])variants.add(candidate.replaceAll(' ',separator))
  }
  // Up to eight distinct phrases, without a Cartesian product.
  for(let k=1;k<=2;k++)for(let i=0;i<parts.length&&variants.size<8;i++){
   if(!parts[i][k])continue;
   const candidate=parts.map((p,j)=>j===i?p[k]:p[0]).join(' ');
   if(/^[a-z0-9]+(?: [a-z0-9]+)*$/.test(candidate)&&candidate.length<=240)variants.add(candidate)
  }
  return [...variants]
 }
 // Reuse only within a single query's word array. Never train on user input
 // or run the network for every foreign word in a result or phone library.
 const memo=new WeakMap();
 function matches(words,a,b){
  if(!data||a.length>40||b.length>40)return false;
  const forward=faScript.test(a);
  if(forward===faScript.test(b))return false;
  const word=forward?a:b,spelling=forward?b:a;
  if(!/^[a-z0-9]+$/.test(spelling))return false;
  if(!forward)return readings(word,false).includes(spelling);
  if(!memo.has(words))memo.set(words,new Map());
  const cache=memo.get(words);
  if(!cache.has(a))cache.set(a,options(a)[0]||[]);
  return cache.get(a).includes(b)
 }
 return {expand,matches}
})();
