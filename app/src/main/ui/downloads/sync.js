let jobsRevision=0,progressOnly=false;
function syncJobs(){
 progressOnly=false;
 if(!Nava.changes){
  const next=Nava.jobs();
  if(next===JSON.stringify(jobs))return false;
  jobs=JSON.parse(next);queueDirty=true;return true
 }
 const raw=Nava.changes(jobsRevision);
 if(!raw)return false;
 const [stamp,full,changed]=JSON.parse(raw);
 jobsRevision=stamp;
 if(full){
  if(jobsRevision&&jobs.length&&changed.some(j=>j.state==='done')){
   const active=new Set(jobs.filter(j=>j.state!=='done').map(j=>j.id));
   for(const j of changed)if(j.state==='done'&&active.has(j.id))Knowledge5.downloaded(j)
  }
  jobs=changed
 }else{
  progressOnly=changed.every(row=>{
   const j=jobs[row.position];
   return j&&j.id===row.id&&j.state===row.state&&j.size===row.size&&j.error===row.error&&j.downloadHost===row.downloadHost
  });
  for(const row of changed){
   const old=jobs[row.position];
   if(row.state==='done'&&old.state!=='done'&&row.id===old.id)Knowledge5.downloaded({...old,...row});
   Object.assign(old,row)
  }
 }
 if(full||!progressOnly)queueDirty=true;
 return full||changed.length>0
}
function currentJobs(){syncJobs();return jobs}
$('#brandTap').onclick=animateBrand;
// The native launch view and the local page cover the same viewport. Read the
// actual SVG after layout so RTL, tablet gutters and short screens all line up.
