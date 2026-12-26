// Shared reference for the admin lab and the future Android implementation.
// Input is normalized by the local extractor. No network, DOM or device state.
export const signalNames=['dateTrust','timely','playable','fast','unique','structured','relevant'];
export const dateRules={revision:1,weights:[35,25,15,10,5,5,5],verified:['official','catalog','recording'],weak:['page','archive','url','firstSeen'],ignored:['modified','title','bitrate','upload'],future:'exclude',agreementDays:1};
export function calendarDay(input){
 const text=String(input??'').trim().replace(/[۰-۹٠-٩]/g,d=>d.charCodeAt(0)&15);
 const pattern=/^(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})$/;
 const parts=pattern.exec(text);
 if(!parts)return null;
 const [y,m,d]=parts.slice(1).map(Number);
 if(m<1||m>12||d<1||d>31)return null;
 if(y>=1300&&y<1500){
  const fmt=new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn',{timeZone:'UTC',year:'numeric',month:'numeric',day:'numeric'});
  for(const start of [20,21,22]){
   const ts=Date.UTC(y+621,2,start+(m-1)*30+Math.min(6,m-1)+d-1);
   const v=Object.fromEntries(fmt.formatToParts(ts).map(p=>[p.type,+p.value]));
   if(v.year===y&&v.month===m&&v.day===d)return ts/86400000;
  }
  return null;
 }
 if(y<1900||y>2200)return null;
 const ts=Date.UTC(y,m-1,d),dt=new Date(ts);
 return dt.getUTCMonth()===m-1&&dt.getUTCDate()===d?ts/86400000:null;
}
export function resolveDate(t,today) {
 const evidence=(t.evidence||[]).filter(e=>e.edition===t.edition&&e.edition&&e.origin)
  .map(e=>({...e,day:calendarDay(e.date)})).filter(e=>e.day!==null);
 const strong=evidence.filter(e=>dateRules.verified.includes(e.kind)).sort((a,b)=>a.day-b.day);
 const weak=evidence.filter(e=>dateRules.weak.includes(e.kind)&&e.day<=today);
 if(!strong.length)return {tier:0,day:null,confidence:0,reason:weak.length?'page-only':'unknown'};
 const first=strong[0],last=strong.at(-1);
 if(first.day>today)return {tier:-1,day:null,confidence:0,reason:'future'};
 const conflict=last.day-first.day>dateRules.agreementDays;
 const older=weak.some(e=>['page','archive'].includes(e.kind)&&e.day<first.day-1&&e.sameRecording===true);
 const corroborated=new Set(strong.filter(e=>e.day<=today&&e.day-first.day<=1).map(e=>e.origin)).size>=2;
 const official=strong.some(e=>e.kind==='official'&&e.day===first.day);
 if(conflict||older)return {tier:1,day:first.day,confidence:35,reason:'conflict'};
 if(official||corroborated)return {tier:3,day:first.day,confidence:official?100:95,reason:official?'official':'agreement'};
 return {tier:2,day:first.day,confidence:first.kind==='catalog'?85:70,reason:'single'};
}
export function rankFresh(candidates,mode,today,ageDays=30){
 if(![7,14,30,60,90].includes(ageDays))throw Error("ageDays");
 if(!Number.isInteger(today)||!['newest','genre','exact','popular','old'].includes(mode))throw Error('rank input');
 const grouped=new Map();
 for(const t of candidates){
  if(!t.edition||!t.matches||t.complete===false||t.playable===false)continue;
  const prev=grouped.get(t.edition);
  grouped.set(t.edition,{...(prev&&prev.match>t.match?prev:t),evidence:[...(prev?.evidence||[]),...(t.evidence||[])]});
 }
 const rows=[];
 for(const t of grouped.values()){
  const time=resolveDate(t,today);
  if(time.tier<0)continue;
  const age=time.day===null?0:100/(1+(today-time.day)/ageDays);
  const values=[age,t.match,time.confidence,t.fit,t.trust,t.playable?100:50,t.metadata];
  const score=dateRules.weights.reduce((total,w,i)=>total+w*Math.max(0,Math.min(100,values[i]??50)),0)/100;
  rows.push({...t,time,score});
 }
 const cmp=(a,b)=>b.time.tier-a.time.tier||(b.time.day??-Infinity)-(a.time.day??-Infinity);
 return rows.sort((a,b)=>{
  const tie=()=>b.match-a.match||a.edition.localeCompare(b.edition);
  if(mode==='newest'){
   // Verified works in the same lane sort by actual date, then confidence.
   const lane=t=>Math.min(t.time.tier,2);
   return lane(b)-lane(a)||(b.time.day??-Infinity)-(a.time.day??-Infinity)||b.score-a.score||tie();
  }
  if(mode==='old')return (b.time.tier>=2)-(a.time.tier>=2)||(a.time.day??Infinity)-(b.time.day??Infinity)||tie();
  if(mode==='exact')return tie();
  if(mode==='popular')return (b.popularity||0)-(a.popularity||0)||tie();
  return b.score-a.score||cmp(a,b)||tie();
 });
}

// The caller resolves the artist and edition, and supplies explicit mode for a user-selected sort.
export function classifyTime(query,context={}){
 const q=String(query||'').normalize('NFKC').replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[\u064B-\u065F]/gu,'').replace(/‌/g,' ').toLowerCase();
 const remix=/ریمیکس|ریمکس|\bremix\b/.test(q);
 const recent=/جدید|تازه|تازۀ|آخرین|اخرین|\b(new|latest|newest)\b/.test(q);
 const old=/قدیمی|نوستالژی|دهه|\bold\b/.test(q);
 if(context.sort)return context.sort;
 if(context.namedTrack&&!context.explicitEdition)return 'exact';
 if(remix&&recent)return 'newest';
 if(old)return 'old';
 if(/محبوب|پرطرفدار|پربازدید|\bpopular\b/.test(q))return 'popular';
 if(recent)return 'newest';
 return context.category||/پاپ|رپ|نوحه|مداحی|محرم|عاشورا|رمضان|سنتی|\b(pop|rap)\b/.test(q)?'genre':'exact';
}
