// Run from the repository root with node scripts/season_colors_test.js
const assert=require('node:assert/strict');
const css=require('node:fs').readFileSync('app/src/main/assets/themes.css','utf8');
function light(hex){
 const [r,g,b]=hex.match(/../g).map(pair=>{
  const v=parseInt(pair,16)/255;
  return v<=.04045?v/12.92:((v+.055)/1.055)**2.4
 });
 return .2126*r+.7152*g+.0722*b+.05
}
for(const season of ['spring','summer','autumn']){
 for(const phase of ['morning','sunny','late','sunset','night',...(season==='spring'?['blossom','meadow']:[]),...(season==='autumn'?['golden','rainy']:[])]){
  const id='html[data-palette='+season+'][data-daylight='+phase+']';
  const block=css.split(id)[1]?.split('}')[0];
  assert(block,id);
  const c=Object.fromEntries([...block.matchAll(/--(\w+):#([0-9a-f]{6})/gi)].map(m=>[m[1],light(m[2])]));
  const dark=Math.min(c.sunlit,c.bloom)/Math.max(c.dusk,c.coast,c.grove);
  const day=Math.min(c.mist,c.foam)/Math.max(c.pine,c.iris);
  assert(Math.min(dark,day)>=4.5,id);
  console.log(season,phase,dark.toFixed(2),day.toFixed(2))
 }
}
