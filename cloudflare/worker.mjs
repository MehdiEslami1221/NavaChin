import data from './knowledge.json' with {type:'json'};
import {validFeedback,collect,train} from './learning.mjs';
const body = JSON.stringify(data);
const hosts = new Set(data.hosts);
const fields = (x, allowed) => x && typeof x === 'object' && !Array.isArray(x)
  && Object.keys(x).every(k => allowed.includes(k));
function reportOK(items) {
  return Array.isArray(items) && items.length > 0 && items.length <= 8
    && items.every(i => fields(i,['host','score','samples']) && hosts.has(i.host)
      && !data.disabled.includes(i.host) && Number.isInteger(i.score)
      && i.score >= 0 && i.score <= 100 && Number.isInteger(i.samples)
      && i.samples >= 8 && i.samples <= 1000
      && Math.abs(i.score - (data.quality[i.host] ?? 50)) >= 15)
    && new Set(items.map(i => i.host)).size === items.length;
}
async function parse(request) {
  const reader = request.body?.getReader();
  if (!reader) throw Error();
  const buf = new Uint8Array(4096);
  let length = 0;
  while (true) {
    const {value,done} = await reader.read();
    if (done) break;
    if (length + value.length > buf.length) {
      await reader.cancel();
      throw Error();
    }
    buf.set(value,length);
    length += value.length;
  }
  return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(buf.subarray(0,length)));
}
const reply = (status, error) => Response.json({error},{status});
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const v2=url.pathname==='/v2/sync';
    if ((!v2 && url.pathname !== '/v1/sync') || url.search) return reply(404,'path');
    if (request.method !== 'POST') return reply(405,'POST');
    if (request.headers.get('content-type')?.split(';')[0] !== 'application/json')
      return reply(415,'json');
    let input;
    try { input = await parse(request); } catch { return reply(400,'body'); }
    if (!fields(input,v2?['version','consent','window','key','items']:['version','batch','reports']) || !Number.isSafeInteger(input.version)
        || input.version < 0) return reply(400,'version');
    let receipt = 'none';
    if (v2 && Object.keys(input).length>1) {
      if (!validFeedback(input,data)) return reply(400,'feedback');
      try { receipt=await collect(input,request,env,data); }
      catch { receipt='retry'; }
    } else if ('reports' in input || 'batch' in input) {
      if (typeof input.batch !== 'string' || !/^[a-f0-9]{32}$/.test(input.batch)
          || !reportOK(input.reports)) return reply(400,'reports');
      receipt = 'retry';
      if (env.ACCEPT_REPORTS === '1' && input.version === data.version) {
        try {
          const saved = await env.DB.prepare(
            'INSERT INTO reports(batch,day,payload) VALUES(?,?,?) ON CONFLICT(batch) DO NOTHING'
          ).bind(input.batch,Math.floor(Date.now()/86400000),JSON.stringify(input.reports)).run();
          if (saved.success) receipt = 'received';
        } catch { /* Leave the batch on the device. Downloads still work. */ }
      }
    }
    const headers = {'Cache-Control':'no-store','X-Report-Status':receipt,
      'X-Knowledge-Version':String(data.version),'Content-Type':'application/json'};
    if(v2) {
      headers['X-Feedback-Window']=String(Math.floor(Date.now()/1209600000));
      headers['X-Source-Model']='source-mean-v1';
    }
    return input.version >= data.version ? new Response(null,{status:204,headers})
      : new Response(body,{headers});
  },
  async scheduled(_event, env) {
    if(env.LEARN==="1") await train(env.DB,data);
    if (env.DB) await env.DB.prepare('DELETE FROM reports WHERE day < ?')
      .bind(Math.floor(Date.now()/86400000)-30).run();
  }
};
