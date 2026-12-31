'use strict';
// Run the production formatter and card builder with synthetic metadata only.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=file=>fs.readFileSync(__dirname+'/../app/src/main/assets/'+file,'utf8');
const app=require('./ui-source.cjs')('app.js'),discovery=read('discovery.js');
function section(src,begin,end){
 const start=src.indexOf(begin),limit=src.indexOf(end,start);
 assert(start>=0&&limit>start);
 return src.slice(start,limit)
}
const context={
 tracks:new Map(),L:fa=>fa,tab:0,
 recordCover:()=>'<i></i>',badge9:()=>'<i class="flag"></i>',rowArrow:()=>'',
 btn:(a,body)=>body,searchSite:()=>assert.fail('horizontal cards must not request source labels')
};
vm.runInNewContext([
 section(discovery,'const norm=','const matches='),
 section(app,'const esc=','\n'),
 section(app,'function clean15(','function download15('),
 section(app,'function cleanLabel(','function tidyFile('),
 section(app,'function pickLabels(','function resumeCandidate(')
].join('\n'),context);
context.tracks.set('download',{title:'Koshte Shod',artist:'Reza Peyrovi',source:'https://file.musico.ir'});
for(const tab of [0,1]){
 context.tab=tab;
 for(const [row,title,artist] of [
  [{key:'download',id:'1',title:'002 - Reza Peyrovi - Koshte Shod'},'Koshte Shod','Reza Peyrovi'],
  [{key:'cached',id:'2',title:'Singer - Title [file.musico.ir]'},'Title','Singer'],
  [{key:'file:3',title:'Ashegh',artist:'Siavash Ghomeyshi @'},'Ashegh','Siavash Ghomeyshi'],
  [{key:'file:4',title:'هنرمند – عنوان (زنده)',artist:'هنرمند'},'عنوان (زنده)','هنرمند'],
  [{key:'file:5',title:'A - B',artist:'[example.ir]'},'A – B',''],
  [{key:'file:6',title:'Title <live>',artist:'Art & Co.'},'Title &#60;live&#62;','Art &#38; Co.']
 ]){
  const before=JSON.stringify(row),html=context.row13(row);
  assert(html.includes('<span class="pickCopy"><b><bdi>'+title+'</bdi></b><small><bdi>'+artist+'</bdi></small></span>'),html);
  assert(!/searchSite|file\.musico\.ir|data-url/.test(html));
  assert.equal(JSON.stringify(row),before)
 }
}
console.log('Home and search cards show just the track and artist below the artwork');
