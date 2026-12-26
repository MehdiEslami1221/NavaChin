// One random, rotating contribution key per installation per 14-day UTC window.
// These are untrusted observations, never proof of distinct users.
export const dayNow = () => Math.floor(Date.now()/86400000);
export function validFeedback(x, data) {
  return x && Object.keys(x).every(k=>['version','consent','window','key','items'].includes(k))
    && x.consent === true && typeof x.key==='string' && /^[a-f0-9]{32}$/.test(x.key)
    && Number.isSafeInteger(x.window) && Array.isArray(x.items)
    && x.items.length>0 && x.items.length<=8
    && x.items.every(i=>i && Object.keys(i).every(k=>['host','hits','trials'].includes(k))
      && data.hosts.includes(i.host) && !data.disabled.includes(i.host)
      && Number.isInteger(i.trials) && i.trials>=12 && i.trials<=1000
      && Number.isInteger(i.hits) && i.hits>=0 && i.hits<=i.trials)
    && new Set(x.items.map(i=>i.host)).size===x.items.length;
}

export async function collect(x, request, env, data, day=dayNow()) {
  if (x.version!==data.version || x.window!==Math.floor(day/14)) return 'refresh';
  if(env.LEARN!=='1' || !env.DB || !env.GATE) return 'retry';
  // The network address is used only by the edge limiter, never sent to D1.
  const gate=await env.GATE.limit({key:request.headers.get('CF-Connecting-IP')||'unknown'});
  if(!gate.success) return 'limited';
  const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(x.window+':'+x.key));
  const tag=Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('');
  const items=x.items.map(({host,hits,trials})=>[host,Math.round(10*hits/trials)]);
  // One indexed seek per submission. D1 serializes each INSERT ... SELECT.
  const saved=await env.DB.prepare(`INSERT INTO observations(tag,day,slot,payload)
    SELECT ?,?,next,? FROM (SELECT coalesce(max(slot),0)+1 AS next FROM observations WHERE day=?)
    WHERE next<=950 AND (next<=700 OR ? >=24) AND (next<=850 OR ? >=48) ON CONFLICT(tag) DO NOTHING`).bind(tag,day,JSON.stringify(items),day,...Array(2).fill(Math.max(...x.items.map(i=>i.trials)))).run();
  if(saved.meta.changes===1) return 'received';
  return await env.DB.prepare('SELECT 1 FROM observations WHERE tag=?').bind(tag).first()
    ? 'duplicate' : 'limited';
}

// Grouped histogram bounds transfer to 11 bins per source, regardless of report volume.
export const histogram = `SELECT json_extract(i.value,'$[0]') host,
  json_extract(i.value,'$[1]') bin, count(*) n,group_concat(DISTINCT o.day) days,
  sum(CASE WHEN o.day>=? THEN 1 ELSE 0.5 END) AS weight
  FROM observations o,json_each(o.payload) i WHERE o.day BETWEEN ? AND ?
  GROUP BY host,bin ORDER BY host,bin`;

export function estimate(rows,data) {
  const groups=new Map();
  for(const row of rows) {
    if(!data.hosts.includes(row.host)||data.disabled.includes(row.host)) continue;
    if(!groups.has(row.host)) groups.set(row.host,[]);
    groups.get(row.host).push(row);
  }
  const scores={};
  for(const [host,bins] of groups) {
    const total=bins.reduce((a,b)=>a+b.n,0);
    if(total<5) continue;
    let seen=0;
    const median=bins.find(b=>(seen+=b.n)>=total/2).bin;
    // Reject distant reports and withhold polarized or thin evidence.
    const days=new Set();
    let count=0, evidence=0, hits=0;
    for(const b of bins) if(Math.abs(b.bin-median)<=2) {
      for(const d of (b.days||'').split(','))if(d)days.add(d);
      count+=b.n;
      evidence+=b.weight;
      hits+=b.weight*b.bin/10;
    }
    if(count<5 || count/total<0.7) continue;
    // Regularized Bernoulli mean with fractional observations and 6 prior votes.
    const prior=data.quality[host]??50;
    const mean=(6*prior+100*hits)/(6+evidence);
    const score=Math.round(Math.max(prior-10,Math.min(prior+10,mean)));
    if(Math.abs(score-prior)>=3) scores[host]={score,count,excluded:total-count,days:days.size};
  }
  return scores;
}

export async function train(db,data,day=dayNow()) {
  const {results}=await db.prepare(histogram).bind(day-7,day-14,day-1).all();
  const candidates=estimate(results,data);
  await db.prepare(`INSERT OR REPLACE INTO suggestions(day,base,model,payload)
    VALUES(?,?,'source-mean-v1',?)`).bind(day,data.version,JSON.stringify(candidates)).run();
  await db.prepare('DELETE FROM observations WHERE day < ?').bind(day-14).run();
  await db.prepare('DELETE FROM suggestions WHERE day < ?').bind(day-30).run();
}
