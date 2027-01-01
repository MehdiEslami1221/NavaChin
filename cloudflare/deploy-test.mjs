import assert from 'node:assert/strict';
import {deploy} from './deploy.mjs';
let blocked=true, ready=false, writes=0, creates=0;
async function mock(path,method='GET',body,token){
  if(method!=='GET') writes++;
  if(path.startsWith('/zones?'))return [{name:'mehdieslami.ir',id:'zone',account:{id:'acct'},status:'active'}];
  if(path.includes('/domains?'))return ready?[{service:'navachin-sync',hostname:'navachin.mehdieslami.ir',zone_id:'zone'}]:[];
  if(path.includes('/dns_records?'))return blocked?[{}]:[];
  if(path.endsWith('/secrets'))return [{name:'NC_SIGNING'}];
  if(path.endsWith('/scripts'))return ready?[{id:'navachin-sync',tags:['navachin-sync-v1']}]:[];
  if(path.includes('/database?'))return ready?[{name:'navachin-feedback',uuid:'db'}]:[];
  if(path.endsWith('/database')){creates++;return {uuid:'db'}}
  if(path.endsWith('/db/query')&&body.sql.startsWith('SELECT version,payload'))return [{success:true,results:[]}];
  if(path.endsWith('/db/query')&&body.sql.startsWith('INSERT INTO editions'))return [{success:true,meta:{changes:1}}];
  if(path.endsWith('/db/query'))return [{success:true,results:Array(6).fill({})}];
  if(path.endsWith('/assets-upload-session')){
    assert.deepEqual(Object.keys(body.manifest),['/share','/.well-known/assetlinks.json']);
    return ready?{jwt:'complete',buckets:[]}:{jwt:'upload',buckets:[Object.values(body.manifest).map(i=>i.hash)]};
  }
  if(path.endsWith('/assets/upload?base64=true')){
    assert.equal(token,'upload');
    assert.equal([...body.keys()].length,2);
    return {jwt:'complete'};
  }
  if(path.endsWith('/navachin-sync')){
    const {assets}=JSON.parse(await body.get('metadata').text());
    assert.equal(assets.jwt,'complete');
    assert.equal(assets.config.run_worker_first,false);
    assert.equal(JSON.parse(await body.get('metadata').text()).bindings[0].id,'db');
    assert.match(await body.get('worker.js').text(),/export default/);return;
  }
  if(path.endsWith('/schedules')){if(method==='GET')return {schedules:[{cron:'17 2 * * *'}]};assert.equal(body[0].cron,'17 2 * * *');return}
  if(path.endsWith('/subdomain'))return;
  if(path.endsWith('/domains')){ready=true;return}
  assert.fail(path);
}
await assert.rejects(deploy(mock),/Existing DNS/);
assert.equal(writes,0);
blocked=false;
await deploy(mock);
await deploy(mock);
assert.equal(creates,1);
