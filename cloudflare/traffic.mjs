// Tehran calendar boundaries. Store only server-generated counters and numeric metadata.
const trafficDay=ms=>Math.floor((ms+12600000)/86400000);
const trafficCap=20000;
export async function noteSync(db,info,response,now=Date.now()){
 const status=response.status;
 const sent=Number(status===200),unchanged=Number(status===204);
 const bytes=response.body?(await response.clone().arrayBuffer()).byteLength:0;
 const requested=Number.isSafeInteger(info.version)&&info.version>=0?info.version:null;
 const served=response.headers.get('X-Knowledge-Version');
 const latest=JSON.stringify({at:now,status,requested,served:served===null?null:Number(served),bytes});
 // Atomic counters and a bounded tail only during the administrator's watch.
 await db.prepare(`INSERT INTO sync_usage(day,sent,unchanged,failed,bytes,latest,recent)
 VALUES(?,?,?,?,?,?,CASE WHEN EXISTS(SELECT 1 FROM sync_watch WHERE started<=? AND expires>?)
 THEN json_array(json(?)) ELSE '[]' END)
 ON CONFLICT(day) DO UPDATE SET sent=sent+excluded.sent,
 unchanged=unchanged+excluded.unchanged, failed=failed+excluded.failed,
 bytes=bytes+excluded.bytes,
 latest=CASE WHEN json_extract(latest,'$.at')>json_extract(excluded.latest,'$.at')
 THEN latest ELSE excluded.latest END,
 recent=CASE WHEN excluded.recent='[]' THEN '[]'
 ELSE json_insert(CASE WHEN json_array_length(recent)>=12 THEN json_remove(recent,'$[0]') ELSE recent END,
 '$[#]',json(excluded.latest)) END
 WHERE sent+unchanged+failed<?`).bind(trafficDay(now),sent,unchanged,1-sent-unchanged,bytes,latest,now,now,latest,trafficCap).run();
}
export async function trafficStats(db,action,now=Date.now()){
 const day=trafficDay(now);
 if(action==='watchStart'){
  await db.prepare('INSERT OR REPLACE INTO sync_watch(id,started,expires) VALUES(1,?,?)').bind(now,now+300000).run();
 }
 if(action==='watchStop'){
  await db.prepare('DELETE FROM sync_watch WHERE id=?').bind(1).run();
  await db.prepare("UPDATE sync_usage SET recent='[]' WHERE recent!='[]' AND day>=?").bind(day-1).run();
  return {stopped:true,now};
 }
 const watch=await db.prepare('SELECT started,expires FROM sync_watch WHERE id=1 AND expires>?').bind(now).first();
 const rows=(await db.prepare('SELECT * FROM sync_usage WHERE day BETWEEN ? AND ? ORDER BY day DESC').bind(day-29,day).all()).results;
 const latest=rows.length?JSON.parse(rows[0].latest):null;
 const recent=watch?rows.flatMap(r=>JSON.parse(r.recent)).filter(e=>e.at>=watch.started&&e.at<watch.expires).sort((a,b)=>b.at-a.at).slice(0,12):[];
 return {day,now,latest,recent,cap:trafficCap,expires:watch?.expires||0,
 days:rows.map(({day,sent,unchanged,failed,bytes})=>({day,sent,unchanged,failed,bytes}))};
}
