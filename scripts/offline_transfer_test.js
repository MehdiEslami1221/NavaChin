const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=name=>fs.readFileSync(__dirname+'/../app/src/main/assets/'+name+'.js','utf8')
const app=require('./ui-source.cjs')('app.js'),archive=read('backup').split('function archivePrefs')[0].replace('return {export(){choose','return {entries,export(){choose')
const extract=(a,b)=>app.slice(app.indexOf(a),app.indexOf(b,app.indexOf(a)))
const ctx={assert,console,setTimeout}
vm.runInNewContext(archive+'\n'+extract('function reconcilePhone','function phonePlay')+'\n'+'\n('+test.toString()+')()',ctx)
function test(){
 const pending={},calls=[],key='file:old',id='track.mp3|7711|901000'
 Object.assign(globalThis,{fav:new Set(),lists:[],get:(k,d)=>pending[k]||d,save:(k,v)=>pending[k]=v,readNova:()=>({}),phoneScores:{},phoneRecent:{},deviceRows:[],Nava:{remapDevice:s=>calls.push(...JSON.parse(s)),network:()=>'offline'},opt:{},historyStats:()=>({}),phoneAllowed:()=>true,songList:()=>[],norm:s=>s})
 const rule={name:'Local',path:'',rules:[['fav',''],['length','10']],source:'both',order:'title',any:false}
 const bundle=SettingsArchive.entries({offline:{prefs:{columns:3,tree:true},songs:[[key,id,0,0,[10000,901000]]]},favorites:{items:[key],refs:[[key,id]]},playlists:{items:[{name:'a',keys:[key]}],refs:[[key,id]],smart:[JSON.stringify(rule)]}})
 assert.equal(JSON.parse(bundle.offlineFolders[0]).layout,undefined)
 for(const layout of ['list','compact','grid','cards']){
  const data=SettingsArchive.entries({offline:{prefs:{layout,columns:2},songs:[]}})
  assert.deepEqual(JSON.parse(data.offlineFolders[0]),{columns:2,layout})
 }
 assert.throws(()=>SettingsArchive.entries({offline:{prefs:{layout:'unknown'},songs:[]}}),/Invalid settings/)
 assert.equal(bundle.fav.length,0);assert.equal(bundle.playlists[0].keys.length,0);assert.equal(bundle.smart2.length,1)
 lists=bundle.playlists;pending.offlineRestore=bundle.offlineRestore
 const file={key:'file:new',title:'a',duration:901000,fingerprint:id}
 deviceRows=[file,{...file,key:'file:other'}];reconcilePhone()
 assert(!fav.size&&!calls.length)
 deviceRows.pop();reconcilePhone()
 assert(fav.has(file.key)&&!fav.has(key));assert.equal(calls[0][3][0],10000)
 assert.equal(lists[0].keys[0],file.key)
 assert.deepEqual(JSON.parse(bundle.smart2[0]),rule)
 fav.clear()
 assert.equal(SettingsArchive.entries({favorites:['legacy']}).fav[0],'legacy')
 console.log('Offline remap, ambiguous match, favorites, playlists, resume and legacy rule preservation passed')
}
