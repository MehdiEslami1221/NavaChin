'use strict';
// The original query, aliases, recording identifiers and stored titles remain
// authoritative. Pronunciations are local retrieval hints, not identity keys.
const Finglish=(()=>{
 const data=typeof finglishData==='undefined'?null:finglishData;
 // Loanwords are indivisible. Generic variants such as oo -> ou must
 // never rewrite a known English spelling, even inside a Persian title.
 const loanwords=new Map(Object.entries({
  دانلود:'download',داونلود:'download',دانلد:'download',موزیک:'music',موزیکال:'musical',میوزیک:'music',
  البوم:'album',البومها:'albums',ریمیکس:'remix',ریمکس:'remix',میکس:'mix',میکستپ:'mixtape',کاور:'cover',
  لایو:'live',کنسرت:'concert',اکوستیک:'acoustic',انپلاگد:'unplugged',استودیو:'studio',دیجی:'dj',
  پاپ:'pop',رپ:'rap',راک:'rock',جاز:'jazz',بلوز:'blues',کلاسیک:'classical',متال:'metal',
  الکترونیک:'electronic',ترنس:'trance',تکنو:'techno',هاوس:'house',هیپ:'hip',هاپ:'hop',هیپهاپ:'hiphop',
  دیسکو:'disco',ترپ:'trap',رگی:'reggae',فانک:'funk',لاتین:'latin',لوفای:'lofi',پادکست:'podcast',
  پلیلیست:'playlist',تراک:'track',سینگل:'single',دیسکوگرافی:'discography',
  پیانو:'piano',گیتار:'guitar',ویولن:'violin',ویولون:'violin',فلوت:'flute',درامز:'drums',
  ویدیو:'video',ویدئو:'video',فیلم:'film',تریلر:'trailer',ساندترک:'soundtrack',کارائوکه:'karaoke',
  اورجینال:'original',اوریجینال:'original',دمو:'demo',ورژن:'version',فول:'full',
  بیس:'bass',بیت:'beat',ریمستر:'remaster',پارتی:'party',فیت:'feat',فیتینگ:'featuring',
  اسپاتیفای:'spotify',یوتیوب:'youtube',اینستاگرام:'instagram',تیکتاک:'tiktok',ترند:'trend',هیت:'hit',
  انلاین:'online',افلاین:'offline',رادیو:'radio',پلیر:'player',فایل:'file',لینک:'link'
 }));
 // Colloquial forms, names, and pronunciations common in music catalogs.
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
  موسیقی:'moosighi musighi',سنتی:'sonnati sonati',کلام:'kalam',جدید:'jadid',قدیمی:'ghadimi ghadimy',
  معین:'moein moin',قمیشی:'ghomayshi ghomeishi',همایون:'homayoun homayoon',قربانی:'ghorbani ghorbany',
  علیرضا:'alireza',عقیلی:'aghili',کوروش:'kourosh koorosh',یغمایی:'yaghmaei',
  حامیم:'haamim hamim',یزدانی:'yazdani',ماکان:'macan makan',
  یگانه:'yeganeh yegane',شاکر:'shaker',شکیلا:'shakila',مازندرانی:'mazandarani',محلی:'mahali mahalli',
  احمدوند:'ahmadvand',گلزار:'golzar',شهاب:'shahab',جهانی:'jahani',شیرازی:'shirazi',فرزین:'farzin',
  مازنی:'mazani',بندری:'bandari',هوروش:'hoorosh',گلاب:'golab',مجید:'majid',مهستی:'mahasti',
  شاد:'shad',غمگین:'ghamgin',بیکلام:'bikalam',ترانه:'taraneh',خواننده:'khanandeh'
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
 // Only query words absent from our lexicons may invoke the auxiliary
 // reader. Keep its caches inside this call, including in private mode.
 let helper;
 function auxiliary(word){
  if(!/^[ابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهی]{3,10}$/.test(word))return '';
  try{
   helper??=makePinglishReader();
   const value=helper.wordToPinglish(word,{budget:24}).replace(/aa/g,'a').replace(/ee/g,'i');
   return /^[a-z]{2,28}$/.test(value)&&/[aeiou]/.test(value)?value:''
  }catch{return ''}finally{helper?.clearWordCache()}
 }
 function readings(word,guess=true,reserve=null){
  if(loanwords.has(word))return [loanwords.get(word)];
  const text=lookup(word);
  let [main,...alternatives]=text.split(' ');
  if(!main&&guess){
   if(data&&word.length>=2&&word.length<=32)[main,...alternatives]=predict(word);
   if(reserve&&reserve.left>0&&word.length>=3&&word.length<=10){
    reserve.left--;
    const extra=auxiliary(word);
    if(extra&&!main)main=extra;
    else if(extra&&main!==extra&&!alternatives.includes(extra))alternatives.push(extra)
   }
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
 function options(text,reserve){
  const tokens=musicText(text).split(' ').filter(Boolean);
  return tokens.map(token=>{
   const pieces=token.split(/([اآبپتثجچحخدذرزژسشصضطظعغفقکگلمنوهی]+)/);
   const forms=pieces.map((s,i)=>i%2?readings(s,true,reserve):[s]);
   const count=Math.max(...forms.map(f=>f.length));
   return Array.from({length:count},(_,i)=>forms.map(f=>f[i]||f[0]).join(''))
  })
 }
 function expand(phrase){
  if(!data||phrase.length>240||!/[ء-غف-يچگکپژی]/.test(phrase))return [];
  const normalized=musicText(phrase).replace(/(?:^| )(?:دی جی|پلی لیست|هیپ هاپ|لو فای|تیک تاک)(?= |$)/g,
   m=>(m.startsWith(' ')?' ':'')+m.replaceAll(' ',''));
  if(!normalized||normalized.split(' ').length>32)return [];
  const parts=options(normalized,{left:3});
  if(parts.length===1)return parts[0].filter(s=>/^[a-z0-9]{1,240}$/.test(s)).slice(0,4);
  const join=index=>parts.map(row=>row[index]||row[0]).join(' ');
  const primary=join(0),second=join(1),variants=new Set();
  for(const candidate of [primary,second]){
   if(!/^[a-z0-9]+(?: [a-z0-9]+)*$/.test(candidate)||candidate.length>240)continue;
   for(const separator of [' ','-','_'])variants.add(candidate.replaceAll(' ',separator))
  }
  // Up to eight distinct phrases, without a Cartesian product.
  for(let k=1;k<=3;k++)for(let i=0;i<parts.length&&variants.size<8;i++){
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
 return {expand,matches,loanword:word=>loanwords.get(word)}
})();

// BEGIN GENERATED persian-to-pinglish 0.6.0 (scripts/vendor_pinglish.mjs)
/*
MIT License

Copyright (c) 2020 jd1378

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
function makePinglishReader(){
// vaj.ts
const module0=(()=>{
const aM = 'َ';
const oM = 'ُ';
const eM = 'ِ';
const shortMosavets = {
    [aM]: 'm',
    [oM]: 'm',
    [eM]: 'm'
};
const longMosavetLetters = [
    'و',
    'ا',
    'ی'
];
const mosavets = {
    ا: 'm',
    ...shortMosavets,
    و: 'u',
    ی: 'u'
};
function getVaj(letter) {
    return {
        type: mosavets[letter] || 's',
        letter
    };
}
function getStrVajPattern(normStr, wordMode = false) {
    const pattern = normStr.split('').map(getVaj);
    if (pattern[0].type === 'u' && [
        'ی',
        'و'
    ].includes(normStr.charAt(0))) {
        pattern[0].type = 's';
    }
    if (pattern.length > 1 && !wordMode) {
        if (pattern[1].type === 'u' && [
            'ی',
            'و'
        ].includes(normStr.charAt(1))) {
            pattern[1].type = 'm';
        }
    }
    return pattern;
}
return { aM, eM, getStrVajPattern, getVaj, longMosavetLetters, mosavets, oM, shortMosavets };
})();
// letter.ts
const module1=(()=>{
const alifbaLetters = 'آابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهیئء';
const zwnj = '\u200c';
const tashdid = 'ّ';
return { alifbaLetters, tashdid, zwnj };
})();
// charmap.ts
const module2=(()=>{
const { aM, eM, oM }=module0;
const { zwnj }=module1;
const confident = {
    آ: 'aa',
    ب: 'b',
    پ: 'p',
    ت: 't',
    ط: 't',
    ث: 's',
    س: 's',
    ص: 's',
    ج: 'j',
    چ: 'ch',
    ح: 'h',
    خ: 'kh',
    د: 'd',
    ذ: 'z',
    ز: 'z',
    ض: 'z',
    ظ: 'z',
    ر: 'r',
    ش: 'sh',
    ق: 'q',
    غ: 'q',
    ف: 'f',
    ک: 'k',
    گ: 'g',
    ل: 'l',
    م: 'm',
    ن: 'n',
    ژ: 'zh',
    ع: ''
};
const uncertain = {
    ا: 'a',
    ی: 'y',
    و: 'v',
    ه: 'h'
};
const mosavet = {
    ا: 'aa',
    ی: 'ee',
    و: 'oo',
    [aM]: 'a',
    [oM]: 'o',
    [eM]: 'e'
};
const all = {
    ...confident,
    ...uncertain
};
const compound = {
    ['ه' + zwnj + 'ی']: 'eye'
};
const uncertainAtFirst = {
    ه: 'ha',
    ا: 'a',
    ی: 'ya',
    و: 'va'
};
const uncertainAtSecond = {
    ه: 'e',
    ا: 'aa',
    ی: 'i',
    و: 'oo'
};
const uncertainAtBoth = {
    ه: {
        ه: 'he',
        ا: 'haa',
        ی: 'hi',
        و: 'hoo'
    },
    ا: {
        ه: 'aah',
        ا: 'aa',
        ی: 'ay',
        و: 'oo'
    },
    ی: {
        ه: 'ye',
        ا: 'ya',
        ی: 'i',
        و: 'yoo'
    },
    و: {
        ه: 've',
        ا: 'vaa',
        ی: 'vi',
        و: 'oo'
    }
};
const uncertainAtBothComplementary = {
    ه: {
        ه: 'e',
        ا: 'aa',
        ی: 'i',
        و: 'oo'
    },
    ا: {
        ه: 'h',
        ا: 'aa',
        ی: 'y',
        و: 'oo'
    },
    ی: {
        ه: 'e',
        ا: 'aa',
        ی: 'i',
        و: 'oo'
    },
    و: {
        ه: 'e',
        ا: 'aa',
        ی: 'i',
        و: 'oo'
    }
};
function getUncertainAtFirst(letter) {
    return uncertainAtFirst[letter] ?? '';
}
function getUncertainAtSecond(letter) {
    return uncertainAtSecond[letter] ?? '';
}
function getUncertainAtBoth(firstLetter, secondLetter) {
    return uncertainAtBoth[firstLetter]?.[secondLetter] ?? '';
}
function getUncertainAtBothComplementary(firstLetter, secondLetter) {
    return uncertainAtBothComplementary[firstLetter]?.[secondLetter] ?? '';
}
return { all, compound, confident, getUncertainAtBoth, getUncertainAtBothComplementary, getUncertainAtFirst, getUncertainAtSecond, mosavet, uncertain };
})();
// heja.ts
const module3=(()=>{
const { eM, getStrVajPattern, longMosavetLetters, shortMosavets }=module0;
const { all: allCharMaps, mosavet }=module2;
const invalidClosingPairs = new Set([
    'چر',
    'بب',
    'بپ',
    'بد',
    'پب',
    'پپ',
    'پد',
    'دب',
    'دپ',
    'دد',
    'تژ',
    'چل',
    'چر'
]);
function isValidHeja(pattern) {
    if (pattern.length < 2 || pattern.length > 4) return false;
    if (pattern[0].type !== 's') return false;
    if (pattern[1].type !== 'm') return false;
    if (pattern.length === 3 && pattern[2].type !== 's') return false;
    if (pattern.length === 4) {
        if (pattern[3].type !== 's') return false;
        if (invalidClosingPairs.has(pattern[2].letter + pattern[3].letter)) {
            return false;
        }
        if (pattern[3].letter === 'م' && pattern[2].letter === 'ز' && pattern[1].letter === 'ا') {
            return false;
        }
    }
    return true;
}
function emptyShortMosavet() {
    return {
        type: 'm',
        letter: '',
        short: true
    };
}
function endsWithVowelHeh(heja, iter) {
    if (heja[heja.length - 1].letter !== 'ه') return false;
    const before = heja[heja.length - 2];
    if (before.type !== 'm') return true;
    if (before.letter === 'ا') return false;
    if (longMosavetLetters.includes(before.letter)) return iter !== 0;
    return true;
}
function getNextHeja(normStr, take, iter) {
    if (normStr.length < take) return undefined;
    const returnWord = normStr.substring(take);
    if (returnWord.length === 0 && normStr.length === 1) return undefined;
    const vajPattern = getStrVajPattern(normStr.substring(0, take));
    if (vajPattern.length === 4 && vajPattern[1].type === 'm' && vajPattern[2].type === 'u' && vajPattern[1].letter === vajPattern[2].letter) {
        return undefined;
    }
    if (vajPattern.length > 1 && vajPattern[1].type === 's') {
        vajPattern.splice(1, 0, emptyShortMosavet());
    } else if (vajPattern.length === 1) {
        vajPattern.push(emptyShortMosavet());
    }
    if (!isValidHeja(vajPattern)) return undefined;
    if (returnWord.length === 0 && vajPattern.length === 4 && vajPattern[3].letter === 'ن') {
        return undefined;
    }
    if (returnWord.length === 0 && endsWithVowelHeh(vajPattern, iter)) {
        if (vajPattern.length === 4) {
            return undefined;
        }
        if (vajPattern.length === 3 && iter !== 0) {
            vajPattern.splice(2);
            vajPattern[1].letter = eM;
        }
    }
    return [
        vajPattern,
        returnWord
    ];
}
const DEFAULT_SPLIT_BUDGET = 4096;
function getPossibleHejaSplits(normStr, budget = DEFAULT_SPLIT_BUDGET) {
    return splitRecursive(normStr, 0, {
        left: budget
    });
}
function splitRecursive(normStr, iter, budget) {
    const words = [];
    for(let take = 1; take <= 4; take++){
        if (budget.left <= 0) break;
        const next = getNextHeja(normStr, take, iter);
        if (!next) continue;
        const [heja, rest] = next;
        if (!rest) {
            budget.left--;
            words.push([
                heja
            ]);
            continue;
        }
        for (const tail of splitRecursive(rest, iter + 1, budget)){
            words.push([
                heja,
                ...tail
            ]);
        }
    }
    return words;
}
function cloneHeja(heja) {
    return heja.map((vaj)=>({
            ...vaj
        }));
}
function generatePossibleHejaShortMosavets(heja) {
    if (longMosavetLetters.includes(heja[1].letter)) {
        return [
            heja
        ];
    }
    return Object.keys(shortMosavets).map((sM)=>{
        const copy = cloneHeja(heja);
        copy[1].letter = sM;
        copy[1].short = true;
        return copy;
    });
}
function toPinglishVajs(heja, isOnlyHeja = false) {
    return heja.map((vaj)=>{
        if (vaj.type === 'm') {
            if (vaj.letter === 'و' && heja.length === 2 && isOnlyHeja) return 'o';
            return mosavet[vaj.letter] ?? '';
        }
        return allCharMaps[vaj.letter] ?? '';
    });
}
return { cloneHeja, DEFAULT_SPLIT_BUDGET, generatePossibleHejaShortMosavets, getNextHeja, getPossibleHejaSplits, isValidHeja, toPinglishVajs };
})();
// word-templates/arabic.ts
const module4=(()=>{
const { aM, eM, oM }=module0;
const arabic = [
    {
        swingAr: 'فاعل',
        swing: 'fa el',
        frequency: 0,
        pattern: [
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: 'ا'
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: eM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ]
        ]
    },
    {
        swingAr: 'مَفعول',
        swing: 'maf ool',
        frequency: 0,
        pattern: [
            [
                {
                    type: 's',
                    letter: 'م'
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: 'و'
                },
                {
                    type: 's',
                    letter: ''
                }
            ]
        ]
    },
    {
        swingAr: 'فعیل',
        swing: 'fa eel',
        frequency: 1,
        pattern: [
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: 'ی'
                },
                {
                    type: 's',
                    letter: ''
                }
            ]
        ]
    },
    {
        swingAr: 'مفعِل',
        swing: 'maf el',
        frequency: 0,
        pattern: [
            [
                {
                    type: 's',
                    letter: 'م'
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: eM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ]
        ]
    },
    {
        swingAr: 'فَعَل',
        swing: 'fa al',
        frequency: 0,
        pattern: [
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ]
        ]
    },
    {
        swingAr: 'فعلان',
        swing: "fe' lan",
        frequency: 0,
        pattern: [
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: eM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: 'ا'
                },
                {
                    type: 's',
                    letter: 'ن'
                }
            ]
        ]
    },
    {
        swingAr: 'فَعل',
        swing: "fa'l",
        frequency: 1,
        pattern: [
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 's',
                    letter: ''
                }
            ]
        ]
    },
    {
        swingAr: 'فَعّال',
        swing: "fa' aal",
        frequency: 0,
        pattern: [
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ],
            [
                {
                    type: 's',
                    letter: '',
                    dupe: true
                },
                {
                    type: 'm',
                    letter: 'ا'
                },
                {
                    type: 's',
                    letter: ''
                }
            ]
        ]
    },
    {
        swingAr: 'فعّیل',
        swing: "fe' eel",
        frequency: 0,
        pattern: [
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: eM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ],
            [
                {
                    type: 's',
                    letter: '',
                    dupe: true
                },
                {
                    type: 'm',
                    letter: 'ی'
                },
                {
                    type: 's',
                    letter: ''
                }
            ]
        ]
    },
    {
        swingAr: 'فَعِل',
        swing: 'fa el',
        frequency: 0,
        pattern: [
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: eM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ]
        ]
    },
    {
        swingAr: 'فعول',
        swing: 'fa ool',
        frequency: 0,
        pattern: [
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: 'و'
                },
                {
                    type: 's',
                    letter: ''
                }
            ]
        ]
    },
    {
        swingAr: 'افعل',
        swing: 'af al',
        frequency: 0,
        pattern: [
            [
                {
                    type: 's',
                    letter: 'ء'
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ]
        ]
    },
    {
        swingAr: 'فعلی',
        swing: "fo' laa",
        frequency: 0,
        pattern: [
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: oM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: 'ا'
                }
            ]
        ]
    },
    {
        swingAr: 'مِفعَل',
        swing: 'mef al',
        frequency: 0,
        pattern: [
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: eM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ]
        ]
    },
    {
        swingAr: 'مِفْعَلَة',
        swing: 'mef a la',
        frequency: 0,
        pattern: [
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: eM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                }
            ]
        ]
    },
    {
        swingAr: 'مفْعال',
        swing: 'mef aal',
        frequency: 0,
        pattern: [
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: eM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: 'ا'
                },
                {
                    type: 's',
                    letter: ''
                }
            ]
        ]
    },
    {
        swingAr: 'افعال',
        swing: 'af a la',
        frequency: 0,
        pattern: [
            [
                {
                    type: 's',
                    letter: 'ء'
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: ''
                }
            ]
        ]
    },
    {
        swingAr: 'یُفعِلُ',
        swing: 'yof e lo',
        frequency: 0,
        pattern: [
            [
                {
                    type: 's',
                    letter: 'ی'
                },
                {
                    type: 'm',
                    letter: oM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: eM,
                    short: true
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: ''
                }
            ]
        ]
    },
    {
        swingAr: 'افعِل',
        swing: 'af el',
        frequency: 0,
        pattern: [
            [
                {
                    type: 's',
                    letter: 'ء'
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: eM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ]
        ]
    },
    {
        swingAr: 'افعال',
        swing: 'ef aal',
        frequency: 0,
        pattern: [
            [
                {
                    type: 's',
                    letter: 'ء'
                },
                {
                    type: 'm',
                    letter: eM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: 'ا'
                },
                {
                    type: 's',
                    letter: ''
                }
            ]
        ]
    },
    {
        swingAr: 'انفَعَل',
        swing: 'en fa a la',
        frequency: 0,
        pattern: [
            [
                {
                    type: 's',
                    letter: 'ء'
                },
                {
                    type: 'm',
                    letter: eM,
                    short: true
                },
                {
                    type: 's',
                    letter: 'ن'
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                }
            ]
        ]
    },
    {
        swingAr: 'یَنفَعِلُ',
        swing: 'yan fa e lo',
        frequency: 0,
        pattern: [
            [
                {
                    type: 's',
                    letter: 'ی'
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                },
                {
                    type: 's',
                    letter: 'ن'
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: eM,
                    short: true
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: oM,
                    short: true
                }
            ]
        ]
    },
    {
        swingAr: 'انفَعِل',
        swing: 'en fa el',
        frequency: 0,
        pattern: [
            [
                {
                    type: 's',
                    letter: 'ء'
                },
                {
                    type: 'm',
                    letter: eM,
                    short: true
                },
                {
                    type: 's',
                    letter: 'ن'
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: eM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ]
        ]
    },
    {
        swingAr: 'انفعال',
        swing: 'en fe aal',
        frequency: 0,
        pattern: [
            [
                {
                    type: 's',
                    letter: 'ء'
                },
                {
                    type: 'm',
                    letter: eM,
                    short: true
                },
                {
                    type: 's',
                    letter: 'ن'
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: eM,
                    short: true
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: 'ا'
                },
                {
                    type: 's',
                    letter: ''
                }
            ]
        ]
    },
    {
        swingAr: 'افتَعَلَ',
        swing: 'ef ta a la',
        frequency: 0,
        pattern: [
            [
                {
                    type: 's',
                    letter: 'ء'
                },
                {
                    type: 'm',
                    letter: eM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ],
            [
                {
                    type: 's',
                    letter: 'ت'
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                }
            ]
        ]
    },
    {
        swingAr: 'یَفتَعِلُ',
        swing: 'yaf ta e lo',
        frequency: 0,
        pattern: [
            [
                {
                    type: 's',
                    letter: 'ی'
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ],
            [
                {
                    type: 's',
                    letter: 'ت'
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: eM,
                    short: true
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: oM,
                    short: true
                }
            ]
        ]
    },
    {
        swingAr: 'افتَعِل',
        swing: 'ef ta el',
        frequency: 0,
        pattern: [
            [
                {
                    type: 's',
                    letter: 'ء'
                },
                {
                    type: 'm',
                    letter: eM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ],
            [
                {
                    type: 's',
                    letter: 'ت'
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: eM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ]
        ]
    },
    {
        swingAr: 'افتعال',
        swing: 'ef te aal',
        frequency: 0,
        pattern: [
            [
                {
                    type: 's',
                    letter: 'ء'
                },
                {
                    type: 'm',
                    letter: eM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ],
            [
                {
                    type: 's',
                    letter: 'ت'
                },
                {
                    type: 'm',
                    letter: eM,
                    short: true
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: 'ا'
                },
                {
                    type: 's',
                    letter: ''
                }
            ]
        ]
    },
    {
        swingAr: 'استفعَلَ',
        swing: 'es taf a la',
        frequency: 0,
        pattern: [
            [
                {
                    type: 's',
                    letter: 'ء'
                },
                {
                    type: 'm',
                    letter: eM,
                    short: true
                },
                {
                    type: 's',
                    letter: 'س'
                }
            ],
            [
                {
                    type: 's',
                    letter: 'ت'
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                }
            ]
        ]
    },
    {
        swingAr: 'یَستَفعِلُ',
        swing: 'yas taf e lo',
        frequency: 0,
        pattern: [
            [
                {
                    type: 's',
                    letter: 'ی'
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                },
                {
                    type: 's',
                    letter: 'س'
                }
            ],
            [
                {
                    type: 's',
                    letter: 'ت'
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: eM,
                    short: true
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: oM,
                    short: true
                }
            ]
        ]
    },
    {
        swingAr: 'استَفعِل',
        swing: 'es taf el',
        frequency: 0,
        pattern: [
            [
                {
                    type: 's',
                    letter: 'ء'
                },
                {
                    type: 'm',
                    letter: eM,
                    short: true
                },
                {
                    type: 's',
                    letter: 'س'
                }
            ],
            [
                {
                    type: 's',
                    letter: 'ت'
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: eM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ]
        ]
    },
    {
        swingAr: 'استفعال',
        swing: 'es tef aal',
        frequency: 0,
        pattern: [
            [
                {
                    type: 's',
                    letter: 'ء'
                },
                {
                    type: 'm',
                    letter: eM,
                    short: true
                },
                {
                    type: 's',
                    letter: 'س'
                }
            ],
            [
                {
                    type: 's',
                    letter: 'ت'
                },
                {
                    type: 'm',
                    letter: eM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: 'ا'
                },
                {
                    type: 's',
                    letter: ''
                }
            ]
        ]
    },
    {
        swingAr: 'فَعَّلَ',
        swing: "fa' a la",
        frequency: 0,
        pattern: [
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ],
            [
                {
                    type: 's',
                    letter: '',
                    dupe: true
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                }
            ]
        ]
    },
    {
        swingAr: 'یُفَعِّلُ',
        swing: "yo fa' e lo",
        frequency: 0,
        pattern: [
            [
                {
                    type: 's',
                    letter: 'ی'
                },
                {
                    type: 'm',
                    letter: oM,
                    short: true
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ],
            [
                {
                    type: 's',
                    letter: '',
                    dupe: true
                },
                {
                    type: 'm',
                    letter: eM,
                    short: true
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: oM,
                    short: true
                }
            ]
        ]
    },
    {
        swingAr: 'فَعِّل',
        swing: "fa' el",
        frequency: 0,
        pattern: [
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ],
            [
                {
                    type: 's',
                    letter: '',
                    dupe: true
                },
                {
                    type: 'm',
                    letter: eM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ]
        ]
    },
    {
        swingAr: 'تفعیل',
        swing: 'taf eel',
        frequency: 0,
        pattern: [
            [
                {
                    type: 's',
                    letter: 'ت'
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: 'ی'
                },
                {
                    type: 's',
                    letter: ''
                }
            ]
        ]
    },
    {
        swingAr: 'تَفَعَلَ',
        swing: "ta fa' a la",
        frequency: 0,
        pattern: [
            [
                {
                    type: 's',
                    letter: 'ت'
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ],
            [
                {
                    type: 's',
                    letter: '',
                    dupe: true
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                }
            ]
        ]
    },
    {
        swingAr: 'یَتَفَعَّلَ',
        swing: "ya ta fa' a lo",
        frequency: 0,
        pattern: [
            [
                {
                    type: 's',
                    letter: 'ی'
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                }
            ],
            [
                {
                    type: 's',
                    letter: 'ت'
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ],
            [
                {
                    type: 's',
                    letter: '',
                    dupe: true
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: oM,
                    short: true
                }
            ]
        ]
    },
    {
        swingAr: 'تَفَعَّل',
        swing: "ta fa' al",
        frequency: 0,
        pattern: [
            [
                {
                    type: 's',
                    letter: 'ت'
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ],
            [
                {
                    type: 's',
                    letter: '',
                    dupe: true
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ]
        ]
    },
    {
        swingAr: 'تَفَعُّل',
        swing: "ta fa' ol",
        frequency: 0,
        pattern: [
            [
                {
                    type: 's',
                    letter: 'ت'
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ],
            [
                {
                    type: 's',
                    letter: '',
                    dupe: true
                },
                {
                    type: 'm',
                    letter: oM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ]
        ]
    },
    {
        swingAr: 'تَفاعَلَ',
        swing: 'ta faa a la',
        frequency: 0,
        pattern: [
            [
                {
                    type: 's',
                    letter: 'ت'
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: 'ا'
                },
                {
                    type: 's',
                    letter: ''
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                }
            ]
        ]
    },
    {
        swingAr: 'یَتَفاعَلُ',
        swing: 'ya ta faa a lo',
        frequency: 0,
        pattern: [
            [
                {
                    type: 's',
                    letter: 'ی'
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                }
            ],
            [
                {
                    type: 's',
                    letter: 'ت'
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: 'ا'
                },
                {
                    type: 's',
                    letter: ''
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: oM,
                    short: true
                }
            ]
        ]
    },
    {
        swingAr: 'تَفاعَل',
        swing: 'ta faa al',
        frequency: 0,
        pattern: [
            [
                {
                    type: 's',
                    letter: 'ت'
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: 'ا'
                },
                {
                    type: 's',
                    letter: ''
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ]
        ]
    },
    {
        swingAr: 'تَفاعُل',
        swing: 'ta faa ol',
        frequency: 0,
        pattern: [
            [
                {
                    type: 's',
                    letter: 'ت'
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: 'ا'
                },
                {
                    type: 's',
                    letter: ''
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: oM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ]
        ]
    },
    {
        swingAr: 'فاعَلَ',
        swing: 'faa a la',
        frequency: 0,
        pattern: [
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: 'ا'
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                }
            ]
        ]
    },
    {
        swingAr: 'یُفاعَلَ',
        swing: 'yo faa e lo',
        frequency: 0,
        pattern: [
            [
                {
                    type: 's',
                    letter: 'ی'
                },
                {
                    type: 'm',
                    letter: oM,
                    short: true
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: 'ا'
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: eM,
                    short: true
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: oM,
                    short: true
                }
            ]
        ]
    },
    {
        swingAr: 'مُفاعَلَ',
        swing: 'mo faa a la',
        frequency: 0,
        pattern: [
            [
                {
                    type: 's',
                    letter: 'م'
                },
                {
                    type: 'm',
                    letter: oM,
                    short: true
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: 'ا'
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                }
            ]
        ]
    }
];
return { arabic };
})();
// word-templates/persian.ts
const module5=(()=>{
const { aM, eM, oM }=module0;
const persian = [
    {
        swingAr: 'مُفاعَلَ',
        swing: 'mo faa a la',
        frequency: 1,
        pattern: [
            [
                {
                    type: 's',
                    letter: 'م'
                },
                {
                    type: 'm',
                    letter: oM,
                    short: true
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: 'ا'
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: eM,
                    short: true
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: eM,
                    short: true
                }
            ]
        ]
    },
    {
        swingAr: 'فَل',
        swing: 'fal',
        frequency: 1,
        pattern: [
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ]
        ]
    },
    {
        swingAr: 'فِ',
        swing: 'fe',
        frequency: 1.5,
        pattern: [
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: eM,
                    short: true
                }
            ]
        ]
    },
    {
        swingAr: 'مَفعول',
        swing: 'maf ool',
        frequency: 0.3,
        pattern: [
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: 'و'
                },
                {
                    type: 's',
                    letter: ''
                }
            ]
        ]
    },
    {
        swingAr: 'مَفعِلَت',
        swing: 'maf e lat',
        frequency: 0.1,
        pattern: [
            [
                {
                    type: 's',
                    letter: 'م'
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                },
                {
                    type: 's',
                    letter: ''
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: eM,
                    short: true
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                },
                {
                    type: 's',
                    letter: 'ت'
                }
            ]
        ]
    },
    {
        swingAr: 'فَشْتْی',
        swing: 'fash ti',
        frequency: 0.1,
        pattern: [
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: aM,
                    short: true
                },
                {
                    type: 's',
                    letter: 'ش'
                }
            ],
            [
                {
                    type: 's',
                    letter: 'ت'
                },
                {
                    type: 'm',
                    letter: 'ی'
                }
            ]
        ]
    },
    {
        swingAr: 'فول',
        swing: 'fool',
        frequency: 0.1,
        pattern: [
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: 'و'
                },
                {
                    type: 's',
                    letter: ''
                }
            ]
        ]
    },
    {
        swingAr: 'فیلا',
        swing: 'fi la',
        frequency: 0.1,
        pattern: [
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: 'ی'
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: 'ا'
                }
            ]
        ]
    },
    {
        swingAr: 'فیل',
        swing: 'fil',
        frequency: 0.1,
        pattern: [
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: 'ی'
                },
                {
                    type: 's',
                    letter: ''
                }
            ]
        ]
    },
    {
        swingAr: 'فاعِله',
        swing: 'faa le',
        frequency: 0,
        pattern: [
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: ''
                },
                {
                    type: 's',
                    letter: ''
                }
            ],
            [
                {
                    type: 's',
                    letter: ''
                },
                {
                    type: 'm',
                    letter: eM,
                    short: true
                }
            ]
        ]
    }
];
const persianPrefix = [
    {
        pattern: [
            [
                {
                    type: 's',
                    letter: 'م'
                },
                {
                    type: 'm',
                    letter: 'ی'
                }
            ]
        ]
    },
    {
        pattern: [
            [
                {
                    type: 's',
                    letter: 'ب'
                },
                {
                    type: 'm',
                    letter: eM,
                    short: true
                }
            ]
        ]
    }
];
const persianSuffix = [
    {
        pattern: [
            [
                {
                    type: 's',
                    letter: 'ی'
                },
                {
                    type: 'm',
                    letter: eM,
                    short: true
                }
            ]
        ]
    },
    {
        pattern: [
            [
                {
                    type: 's',
                    letter: 'ا'
                },
                {
                    type: 'm',
                    letter: 'ی'
                }
            ]
        ]
    }
];
return { persian, persianPrefix, persianSuffix };
})();
// word-templates/generic.ts
const module6=(()=>{
const longVowelShapes = [
    [
        {
            type: 's',
            letter: ''
        },
        {
            type: 'm',
            letter: ''
        }
    ],
    [
        {
            type: 's',
            letter: ''
        },
        {
            type: 'm',
            letter: ''
        },
        {
            type: 's',
            letter: ''
        }
    ],
    [
        {
            type: 's',
            letter: ''
        },
        {
            type: 'm',
            letter: ''
        },
        {
            type: 's',
            letter: ''
        },
        {
            type: 's',
            letter: ''
        }
    ]
];
const GENERIC_CONFIDENCE = 0.7;
const MAX_GENERIC_HEJAS = 3;
function buildLongVowelTemplates() {
    let patterns = [
        []
    ];
    const templates = [];
    for(let hejaCount = 1; hejaCount <= MAX_GENERIC_HEJAS; hejaCount++){
        patterns = patterns.flatMap((pattern)=>longVowelShapes.map((shape)=>[
                    ...pattern,
                    shape
                ]));
        for (const pattern of patterns){
            templates.push({
                swingAr: '',
                swing: pattern.map((heja)=>'f'.padEnd(heja.length, 'l')).join(' '),
                frequency: -1,
                confidence: GENERIC_CONFIDENCE,
                pattern
            });
        }
    }
    return templates;
}
const generic = buildLongVowelTemplates();
return { generic };
})();
// word-templates/index.ts
const module7=(()=>{
const { arabic }=module4;
const { persian }=module5;
const { generic }=module6;
const { cloneHeja }=module3;
function calculatePatternScore(pattern) {
    let score = 0;
    for (const heja of pattern){
        for (const vaj of heja){
            if (vaj.letter) score++;
            if (vaj.type && vaj.type !== 'u') score++;
        }
    }
    return score;
}
const CONTRADICTION = -1000;
function calculateHejaFitScore(actual, templateHeja, prevHeja) {
    if (actual.length !== templateHeja.length) return 0;
    let actualScore = 0;
    for(let i = 0; i < actual.length; i++){
        const a = actual[i];
        const t = templateHeja[i];
        if (a.type && t.type) {
            if (a.type === t.type) {
                actualScore++;
                if (a.short !== t.short) actualScore += CONTRADICTION;
            } else {
                actualScore--;
            }
        }
        if (a.letter && t.letter) {
            if (a.letter === t.letter) {
                actualScore++;
            } else if (a.type === 's' && a.type === t.type) {
                actualScore += CONTRADICTION;
            } else {
                actualScore--;
            }
        }
        if (t.dupe && prevHeja) {
            const prev = prevHeja[prevHeja.length - 1];
            actualScore += prev.letter === a.letter ? 1 : -1;
        }
    }
    return actualScore;
}
function calculateWordFitScore(actualWord, templatePattern) {
    let wordScore = 0;
    for(let i = 0; i < actualWord.length && i < templatePattern.length; i++){
        wordScore += calculateHejaFitScore(actualWord[i], templatePattern[i], i > 0 ? actualWord[i - 1] : undefined);
    }
    return wordScore;
}
function getWordFitScore(actualWord, templatePattern) {
    const templateScore = calculatePatternScore(templatePattern);
    if (actualWord.length !== templatePattern.length || templateScore === 0) {
        return {
            score: 0,
            rate: 0
        };
    }
    const wordScore = calculateWordFitScore(actualWord, templatePattern);
    return {
        score: wordScore,
        rate: wordScore / templateScore
    };
}
function getScoredTemplate(actualWord, wordTemplate) {
    const fit = getWordFitScore(actualWord, wordTemplate.pattern);
    const confidence = wordTemplate.confidence ?? 1;
    return {
        word: actualWord,
        ...wordTemplate,
        score: fit.score,
        rate: fit.rate > 0 ? fit.rate * confidence : fit.rate
    };
}
function compareFits(a, b) {
    if (a.rate !== b.rate) return b.rate - a.rate;
    if (a.score !== b.score) return b.score - a.score;
    if (a.frequency !== b.frequency) return b.frequency - a.frequency;
    return Number(b.persian ?? false) - Number(a.persian ?? false);
}
const templatesByHejaCount = new Map();
for (const template of persian){
    const marked = {
        ...template,
        persian: true
    };
    const bucket = templatesByHejaCount.get(template.pattern.length) ?? [];
    bucket.push(marked);
    templatesByHejaCount.set(template.pattern.length, bucket);
}
for (const template of arabic){
    const marked = {
        ...template,
        arabic: true
    };
    const bucket = templatesByHejaCount.get(template.pattern.length) ?? [];
    bucket.push(marked);
    templatesByHejaCount.set(template.pattern.length, bucket);
}
for (const template of generic){
    const bucket = templatesByHejaCount.get(template.pattern.length) ?? [];
    bucket.push(template);
    templatesByHejaCount.set(template.pattern.length, bucket);
}
function getBestFitTemplate(actualWord) {
    const candidates = templatesByHejaCount.get(actualWord.length);
    if (!candidates) return undefined;
    let best;
    for (const template of candidates){
        const result = getScoredTemplate(actualWord, template);
        if (result.score === 0) continue;
        if (!best || compareFits(result, best) < 0) best = result;
    }
    return best;
}
function applyTemplate(fit) {
    const word = fit.word.map(cloneHeja);
    for(let i = 0; i < fit.pattern.length && i < word.length; i++){
        const templateHeja = fit.pattern[i];
        const heja = word[i];
        for(let j = 0; j < templateHeja.length && j < heja.length; j++){
            if (templateHeja[j].letter && !heja[j].letter) {
                heja[j].letter = templateHeja[j].letter;
            }
        }
    }
    return word;
}
return { applyTemplate, arabic, calculateHejaFitScore, calculatePatternScore, compareFits, generic, getBestFitTemplate, getScoredTemplate, getWordFitScore, persian };
})();
// affix.ts
const module8=(()=>{
const prefixes = [
    'ءا',
    'ء',
    'ءنی',
    'ءنو',
    'ءنا',
    'ءبر',
    'ءبی',
    'ءپا',
    'ءپی',
    'ءرتا',
    'ءردا',
    'ءرد',
    'ءس',
    'ز',
    'س',
    'ءف',
    'ءف',
    'ءمی',
    'ءم',
    'ءندر',
    'ءوباز',
    'ءوبا',
    'ءوپا',
    'ب',
    'با',
    'باز',
    'بر',
    'بس',
    'بل',
    'بی',
    'بیش',
    'پاد',
    'پت',
    'پار',
    'پری',
    'پیرار',
    'پرا',
    'پارا',
    'پس',
    'پسا',
    'پیرا',
    'پر',
    'پیش',
    'ترا',
    'تک',
    'در',
    'دژ',
    'دش',
    'دی',
    'سر',
    'فر',
    'فرا',
    'فرو',
    'نا',
    'ن',
    'وا',
    'ور',
    'هم',
    'هن',
    'ان',
    'هو',
    'خ',
    'خو'
];
const suffixes = [
    'ءاسا',
    'گین',
    'ئاگین',
    'او',
    'و',
    'ومند',
    'ور',
    'ا',
    'اد',
    'اده',
    'ار',
    'اک',
    'ال',
    'اله',
    'وله',
    'م',
    'ان',
    'انه',
    'یک',
    'ین',
    'ینه',
    'بار',
    'باز',
    'بان',
    'بد',
    'پد',
    'تر',
    'ترین',
    'چه',
    'ژه',
    'زه',
    'یزه',
    'یژه',
    'یژک'
];
function byLengthDesc(a, b) {
    return b.length - a.length;
}
const sortedPrefixes = [
    ...new Set(prefixes)
].sort(byLengthDesc);
const sortedSuffixes = [
    ...new Set(suffixes)
].sort(byLengthDesc);
function* possibleBoundaries(normalizedStr) {
    const seen = new Set();
    const offer = function*(at) {
        if (at < 1 || at > normalizedStr.length - 1 || seen.has(at)) return;
        seen.add(at);
        yield at;
    };
    for (const prefix of sortedPrefixes){
        if (normalizedStr.startsWith(prefix)) yield* offer(prefix.length);
    }
    for (const suffix of sortedSuffixes){
        if (normalizedStr.endsWith(suffix)) {
            yield* offer(normalizedStr.length - suffix.length);
        }
    }
    const middle = Math.floor(normalizedStr.length / 2);
    for(let offset = 0; offset <= normalizedStr.length; offset++){
        yield* offer(middle - offset);
        yield* offer(middle + offset);
    }
}
return { possibleBoundaries, prefixes, suffixes };
})();
// lexicon.ts
const module9=(()=>{
const defaultLexicon = {
    پدر: 'pedar',
    مادر: 'maadar',
    برادر: 'baraadar',
    خواهر: 'khaahar',
    فرزند: 'farzand',
    همسر: 'hamsar',
    دختر: 'dokhtar',
    پسر: 'pesar',
    مرد: 'mard',
    زن: 'zan',
    بچه: 'bache',
    کودک: 'koodak',
    دوست: 'doost',
    مردم: 'mardom',
    چشم: 'cheshm',
    دست: 'dast',
    سر: 'sar',
    دل: 'del',
    دهان: 'dahaan',
    گوش: 'goosh',
    خانه: 'khaane',
    مدرسه: 'madrese',
    دانشگاه: 'daaneshgaah',
    فروشگاه: 'forooshgaah',
    کتابخانه: 'ketaabkhaane',
    بیمارستان: 'beemaarestaan',
    شهر: 'shahr',
    روستا: 'roostaa',
    خیابان: 'kheeyaabaan',
    کشور: 'keshvar',
    جهان: 'jahaan',
    ایران: 'eeraan',
    تهران: 'tehraan',
    کتاب: 'ketaab',
    دفتر: 'daftar',
    قلم: 'qalam',
    میز: 'meez',
    پنجره: 'panjere',
    تلفن: 'telefon',
    ماشین: 'maasheen',
    دوچرخه: 'docharkhe',
    کلید: 'kaleed',
    پول: 'pool',
    کلمه: 'kalame',
    جمله: 'jomle',
    نامه: 'naame',
    عکس: 'aks',
    فیلم: 'feelm',
    آهنگ: 'aahang',
    خبر: 'khabar',
    نان: 'naan',
    برنج: 'berenj',
    گوشت: 'goosht',
    میوه: 'meeve',
    سبزی: 'sabzee',
    شکر: 'shekar',
    نمک: 'namak',
    چای: 'chaay',
    قهوه: 'qahve',
    شیر: 'sheer',
    آب: 'aab',
    غذا: 'qazaa',
    امروز: 'emrooz',
    فردا: 'fardaa',
    دیروز: 'deerooz',
    صبح: 'sobh',
    ظهر: 'zohr',
    عصر: 'asr',
    شب: 'shab',
    هفته: 'hafte',
    ماه: 'maah',
    سال: 'saal',
    ساعت: 'saaat',
    دقیقه: 'daqeeqe',
    ثانیه: 'saaneeye',
    زمان: 'zamaan',
    وقت: 'vaqt',
    بزرگ: 'bozorg',
    کوچک: 'koochak',
    بلند: 'boland',
    کوتاه: 'kootaah',
    سفید: 'sefeed',
    سیاه: 'seeyaah',
    قرمز: 'qermez',
    سبز: 'sabz',
    زرد: 'zard',
    آبی: 'aabee',
    گرم: 'garm',
    سرد: 'sard',
    تازه: 'taaze',
    کهنه: 'kohne',
    خوشحال: 'khoshhaal',
    ناراحت: 'naaraahat',
    زیبا: 'zeebaa',
    آسان: 'aasaan',
    سخت: 'sakht',
    رفتن: 'raftan',
    آمدن: 'aamadan',
    گفتن: 'goftan',
    شنیدن: 'shaneedan',
    دیدن: 'deedan',
    خواندن: 'khaandan',
    نوشتن: 'neveshtan',
    خوردن: 'khordan',
    دادن: 'daadan',
    گرفتن: 'gereftan',
    کردن: 'kardan',
    شدن: 'shodan',
    بودن: 'boodan',
    داشتن: 'daashtan',
    توانستن: 'tavaanestan',
    دانستن: 'daanestan',
    خواستن: 'khaastan',
    ساختن: 'saakhtan',
    آموختن: 'aamookhtan',
    زندگی: 'zendegee',
    عشق: 'eshq',
    کار: 'kaar',
    ورزش: 'varzesh',
    بازی: 'baazee',
    آموزش: 'aamoozesh',
    دانش: 'daanesh',
    فرهنگ: 'farhang',
    هنر: 'honar',
    موسیقی: 'mooseeqee',
    داستان: 'daastaan',
    شعر: 'sher',
    خبرگزاری: 'khabargozaaree',
    آتش: 'aatash',
    اسم: 'esm',
    شیوه: 'sheeve',
    روش: 'ravesh',
    برنامه: 'barnaame',
    درباره: 'darbaare',
    مقاله: 'maqaale',
    نسخه: 'noskhe',
    صفحه: 'safhe',
    بخش: 'bakhsh',
    گروه: 'goroh',
    که: 'ke',
    را: 'raa',
    از: 'az',
    با: 'baa',
    به: 'be',
    در: 'dar',
    بر: 'bar',
    این: 'een',
    آن: 'aan',
    ما: 'maa',
    شما: 'shomaa',
    من: 'man',
    تو: 'to',
    او: 'oo',
    اما: 'ammaa',
    اگر: 'agar',
    هم: 'ham',
    هر: 'har',
    همه: 'hame',
    هیچ: 'heech',
    چه: 'che',
    چرا: 'cheraa',
    کجا: 'kojaa',
    چگونه: 'chegoone',
    بله: 'bale',
    نه: 'na',
    یک: 'yek',
    دو: 'do',
    سه: 'se',
    چهار: 'chahaar',
    پنج: 'panj',
    شش: 'shesh',
    هفت: 'haft',
    هشت: 'hasht',
    ده: 'dah',
    صد: 'sad',
    هزار: 'hezaar'
};
return { defaultLexicon };
})();
// utils.ts
const module10=(()=>{
function cartesianProduct(data) {
    if (data.length === 1) return data[0].map((el)=>[
            el
        ]);
    return data.reduce((a, b)=>a.flatMap((x)=>b.map((y)=>[
                    ...x,
                    y
                ])), [
        []
    ]);
}
return { cartesianProduct };
})();
// heuristic.ts
const module11=(()=>{
const { all, confident, getUncertainAtBoth, getUncertainAtBothComplementary, getUncertainAtFirst, getUncertainAtSecond, uncertain }=module2;
function convert(_word) {
    if (!_word) {
        return '';
    }
    let word = `${_word}`;
    let cWord = '';
    let lastLetter = '';
    do {
        if (word.length === 1) {
            if (_word.length <= 1) {
                return all[word] || '';
            }
            if (lastLetter in confident) {
                if (word in uncertain) {
                    cWord += getUncertainAtSecond(word);
                } else if (_word.length > 3) {
                    cWord += 'a';
                    cWord += all[word];
                } else {
                    cWord += all[word];
                }
            } else {
                if (word in confident) {
                    cWord += all[word];
                } else {
                    cWord += getUncertainAtBothComplementary(lastLetter, word);
                }
            }
            word = '';
        } else if (word.length > 1) {
            const fl = word.charAt(0);
            const sl = word.charAt(1);
            if (lastLetter.length && lastLetter in confident) {
                if (fl in uncertain) {} else {
                    cWord += 'a';
                }
            }
            if (fl in uncertain && sl in uncertain) {
                cWord += getUncertainAtBoth(fl, sl);
            } else if (fl in uncertain) {
                if (!lastLetter) {
                    cWord += getUncertainAtFirst(fl);
                } else {
                    cWord += getUncertainAtSecond(fl);
                }
                cWord += all[sl] || '';
            } else if (sl in uncertain) {
                const eq = getUncertainAtSecond(sl);
                cWord += all[fl] || '';
                cWord += eq;
            } else {
                cWord += all[fl] || '';
                cWord += 'a';
                cWord += all[sl] || '';
            }
            lastLetter = sl;
            word = word.substr(2);
        }
    }while (word.length)
    return cWord;
}
return convert;
})();
// word.ts
const module12=(()=>{
const { cloneHeja, DEFAULT_SPLIT_BUDGET, generatePossibleHejaShortMosavets, getPossibleHejaSplits, toPinglishVajs }=module3;
const { applyTemplate, compareFits, getBestFitTemplate }=module7;
const { possibleBoundaries }=module8;
const { defaultLexicon }=module9;
const { cartesianProduct }=module10;
const convert=module11;
const { aM, eM }=module0;
const { zwnj }=module1;
const xRegex1 = /(خو)(ا|ی)(هر|هش|ب|ش|ن)/g;
const xRegex2 = /^ا/g;
const xRegex3 = /آ/g;
const xRegex4 = /^([^ردذزژوظطضص])ه$/g;
function normalizeStr(str) {
    return str.replace(xRegex1, 'خ$2$3').replace(xRegex2, 'ء').replace(xRegex3, 'ءا').replace(xRegex4, '$1' + eM);
}
function getPossibleWords(normStr, budget = DEFAULT_SPLIT_BUDGET) {
    return getPossibleHejaSplits(normStr, budget);
}
function getPossibleDiacriticedWords(normStr) {
    return getPossibleWords(normStr).flatMap(generatePossibleWordShortMosavets);
}
function generatePossibleWordShortMosavets(word) {
    return cartesianProduct(word.map(generatePossibleHejaShortMosavets));
}
function fillMissingMosavets(word) {
    for (const heja of word){
        for (const vaj of heja){
            if (vaj.type === 'm' && !vaj.letter) {
                vaj.letter = aM;
                vaj.short = true;
            }
        }
    }
    return word;
}
function getBestWordMatch(persianWordStr, budget = DEFAULT_SPLIT_BUDGET) {
    const nStr = normalizeStr(persianWordStr);
    if (nStr.length <= 1) {
        return {
            kind: 'heuristic',
            letters: [
                convert(nStr)
            ],
            score: 0,
            rate: 0
        };
    }
    const words = getPossibleWords(nStr, budget);
    if (!words.length) {
        return {
            kind: 'heuristic',
            letters: Array.from(convert(nStr)),
            score: 0,
            rate: 0
        };
    }
    let best;
    for (const word of words){
        const fit = getBestFitTemplate(word);
        if (fit && (!best || compareFits(fit, best) < 0)) best = fit;
    }
    if (!best) {
        return {
            kind: 'word',
            word: fillMissingMosavets(words[0].map(cloneHeja)),
            score: 0,
            rate: 0
        };
    }
    return {
        kind: 'template',
        ...best,
        word: fillMissingMosavets(applyTemplate(best))
    };
}
function toPinglishHejas(match) {
    if (match.kind === 'heuristic') return [
        match.letters
    ];
    return match.word.map((heja)=>toPinglishVajs(heja, match.word.length === 1));
}
const ezafeYehTail = /[او]ی$/;
const MIN_EZAFE_STEM = 3;
const ezafeYeh = 'ی' + eM;
function ezafeStem(nStr) {
    if (!ezafeYehTail.test(nStr)) return undefined;
    const stem = nStr.slice(0, -1);
    return stem.length >= MIN_EZAFE_STEM && isReadable(stem) ? stem : undefined;
}
function isReadable(part) {
    return getPossibleWords(normalizeStr(part), 1).length > 0;
}
const MAX_COMPOSITION_DEPTH = 3;
function matchToString(match) {
    return toPinglishHejas(match).flat().join('');
}
function wordToPinglish(word, options = {}) {
    const budget = options.budget ?? DEFAULT_SPLIT_BUDGET;
    const known = options.lexicon?.[word] ?? (options.useDefaultLexicon === false ? undefined : defaultLexicon[word]);
    if (known !== undefined) return known;
    const key = `${budget}:${word}`;
    const cached = cache.get(key);
    if (cached !== undefined) return cached;
    const parts = word.split(zwnj).filter(Boolean);
    const last = parts.length - 1;
    if (parts.length > 1 && parts[last] === 'ی') parts[last] = ezafeYeh;
    const result = parts.map((part)=>convertPart(part, budget, 0)).join('');
    remember(key, result);
    return result;
}
function convertPart(part, budget, depth) {
    const nStr = normalizeStr(part);
    if (nStr.length > 1 && depth < MAX_COMPOSITION_DEPTH && !isReadable(nStr)) {
        const stem = ezafeStem(nStr);
        if (stem) {
            return convertPart(stem, budget, depth) + convertPart(ezafeYeh, budget, depth);
        }
        const composed = convertComposition(nStr, budget, depth);
        if (composed !== undefined) return composed;
    }
    return matchToString(getBestWordMatch(part, budget));
}
function convertComposition(nStr, budget, depth) {
    for (const at of possibleBoundaries(nStr)){
        const left = nStr.slice(0, at);
        const right = nStr.slice(at);
        if (!isReadable(left)) continue;
        if (right.length > 1 && !isReadable(right)) continue;
        return convertPart(left, budget, depth + 1) + convertPart(right, budget, depth + 1);
    }
    return undefined;
}
const MAX_CACHE_ENTRIES = 1000;
const cache = new Map();
function remember(key, pinglish) {
    if (cache.size >= MAX_CACHE_ENTRIES) {
        const oldest = cache.keys().next();
        if (!oldest.done) cache.delete(oldest.value);
    }
    cache.set(key, pinglish);
}
function clearWordCache() {
    cache.clear();
}
return { clearWordCache, fillMissingMosavets, generatePossibleWordShortMosavets, getBestWordMatch, getPossibleDiacriticedWords, getPossibleWords, normalizeStr, toPinglishHejas, wordToPinglish };
})();
return module12;
}
