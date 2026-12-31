"""Synthetic providers, consent and sync bridge. No production endpoint or audio."""
import os,json
from pathlib import Path
from playwright.sync_api import sync_playwright
assets=Path(os.environ.get("NAVA_ASSETS","app/src/main/assets")).resolve()
base=json.loads((assets/"knowledge-base.json").read_text())
assert len(set(base["hosts"]))==len(base["hosts"])==35
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME') or None)
 p=b.new_page(viewport={'width':320,'height':660},is_mobile=True,has_touch=True)
 errors=[]
 p.on('pageerror',lambda e:errors.append(e.stack))
 p.set_default_timeout(8000)
 p.add_init_script('window.fixture='+json.dumps(base)+';'+r"""
 window.report=[];window.web=[];window.play=[];window.events5=[];window.offline=false;
 window.send5=(tag,id,obj)=>window.postMessage('nc5:'+tag+':'+id+':'+JSON.stringify(obj),'*');
 window.refresh5=(id,pack)=>send5('state',id,{version:pack.version,pack,last:Date.now(),consent:window.optIn||false,busy:false});
 window.oneHost=(host,id='gisomusic.com',rev=1,rules={})=>({...fixture,version:rev,hosts:[host],profiles:{[host]:{id,rev,rules,search:'/find?q={q}'}},aliases:[['darioush','داریوش']]});
 window.reply=oneHost('gisomusic.com');
 window.Nava={network:()=>offline?'offline':'online',stats:()=>'{}',jobs:()=>'[]',shared:()=>'',local:()=>'[]',
  music:(op,arg)=>{if(op==='start')play.push(JSON.parse(arg))},
  knowledge:(id,op,text)=>{
   events5.push([op,id]);
   if(op==='boot'||op==='manual'){window.ticket=id;setTimeout(()=>refresh5(id,reply),20)}
   if(op==='observe')report.push(JSON.parse(text));
   if(op==='consent')window.optIn=text==='yes';
   if(op==='export')send5('transfer',id,{ok:true,chain:[]});
   if(op==='validate'||op==='restore')send5('transfer',id,{ok:true})
  },
  backup:raw=>window.output=JSON.parse(raw),
  request:(id,url,probe)=>{
   web.push(url);
   const html=probe?'mp3|80000':window.pageHtml||'<h1>داریوش - بوی گندم</h1><a href="/داریوش - بوی گندم.mp3"></a>';
   setTimeout(()=>answer(id,html,window.fail5||''),5)
  }
 };
 """)
 p.goto((assets/'index.html').as_uri())
 p.wait_for_selector('body.rendered21')
 def wait(expression):
  for _ in range(180):
   if p.evaluate(expression):return
   p.wait_for_timeout(40)
  raise AssertionError((expression,errors))
 wait("Knowledge5.pack().hosts.length===1")
 ev=p.evaluate
 def search(q):
  ev("q=>{cache6.clear();query=q;begin(true)}",q)
  wait('!run')
  return ev('visible().map(x=>x.title)')
 assert ev("hostList(readPlan())")==['gisomusic.com']
 assert ev("defaultSites.join()===fixture.hosts.join()")
 assert ev("['بوی گندوم','دَاريُوش  بوي‌ گندوم','darioush'].map(q=>Knowledge5.corrected(q))")==['بوی گندم','داریوش بوی گندم','داریوش']
 phrases=['داریوش بوی گندم','داریوش بوی گندوم','Dariush Booye Gandom','بی علی بی خدایی','آهنگ جدید پاپ','پاپ ایرانی','آهنگ سنتی','رپ جدید','نوحه جدید محرم','مداحی جدید','ریمیکس جدید','آهنگ قدیمی','جدیدترین آهنگ ایرانی','جدیدترین آهنگ داریوش']
 intents=ev("list=>list.map(q=>{const a=Knowledge5.analyze(q);return [a.mode,a.style,a.intent?.kind]})",phrases)
 assert [a[0] for a in intents]==['exact']*4+['newest']*7+['old','newest','newest'],intents
 assert [a[1] for a in intents][4:11]==['pop','pop','traditional','rap','religious','religious','remix']
 assert intents[-1][-1]=='artist'
 print("14 intent fixtures passed")
 for i in range(10):
  rows=search(phrases[i%3])
  assert rows==['بوی گندم'],(i,rows,ev('web.slice(-4)'))
 for i in range(10):
  ev("i=>{launchList([{key:'file:'+i,id:'file:'+i,title:'Fixture '+i}],0,true,true);dialog.close()}",i)
 assert ev("play.length===10&&events5.length===1&&events5[0][0]==='boot'&&!web.some(u=>u.includes('navachin.mehdieslami.ir'))")
 assert ev("web.some(u=>u.startsWith('https://gisomusic.com/find?q='))")
 print('10 searches and 10 local play commands. 0 sync requests. Source calls including synthetic probes',ev('web.length'))
 # The knowledge service can be unreachable while direct music sources are fine.
 initial=ev("JSON.parse(Store5.read('sourceLearning5')[0]).success")
 ev("""window.clock5=Date.now();Date.now=()=>clock5;
   send5('state',ticket,{version:1,pack:reply,error:'server',last:clock5,consent:false,busy:false})""")
 for day in range(7):
  ev('clock5+=86400000')
  assert search(phrases[0])==['بوی گندم']
 assert ev("events5.length===1&&!report.length&&Knowledge5.pack().version===1")
 assert ev("JSON.parse(Store5.read('sourceLearning5')[0]).success")==initial+7
 ev("Store5.openDisk().then(db=>db.load()).then(x=>x.profile.byteLength)")
 p.reload()
 p.wait_for_selector('body.rendered21')
 wait("Knowledge5.pack().hosts.length===1")
 assert ev("JSON.parse(Store5.read('sourceLearning5')[0]).success")==initial+7
 assert ev("events5.length===1&&events5[0][0]==='boot'&&!web.length")
 assert ev("""()=>{const b=Knowledge5.backup(),m=b.learning[0].metrics.fast;
   if(m.mean>100||m.day>Math.floor(Date.now()/86400000))return false;
   m.mean=100.5;try{Knowledge5.restore(b);return false}catch{return true}}""")
 ev("nova.privateMode=true; Knowledge5.consent(true)")
 assert search(phrases[0])==['بوی گندم']
 assert ev("JSON.parse(Store5.read('sourceLearning5')[0]).success")==initial+7
 assert ev("!report.length")
 ev("nova.privateMode=false; Knowledge5.consent(false)")
 print("Seven days of independent learning, IndexedDB reopen and private search with consent enabled passed")
 ev("web.length=0;offline=true")
 assert search('داریوش بوی گندم')==['بوی گندم'] and not ev('web.length')
 ev('offline=false;settings();Knowledge5.sync();Knowledge5.sync()')
 wait("!document.querySelector('[data-a=syncKnowledge]').disabled")
 assert ev("events5.filter(x=>x[0]==='manual').length")==1
 for lang in [False,True]:
  for theme in ['light','dark']:
   ev("([lang,theme])=>{en=lang;opt.theme=theme;draw();settings('advanced');document.querySelector('#knowledgeStatus').scrollIntoView({block:'center',behavior:'instant'})}",[lang,theme])
   p.wait_for_timeout(350)
   assert ev("""()=>{let b=document.querySelector('[data-a=syncKnowledge]');return b.scrollWidth<=b.clientWidth+1&&dialog.scrollWidth<=dialog.clientWidth+1&&document.getElementById('knowledgeLocal').textContent.length>10}""")
   if os.getenv('V5_SHOTS'):p.screenshot(path=os.getenv('V5_SHOTS')+'/ui-'+str(lang)+theme+'.png')
 ev('dialog.close();Knowledge5.consent(true)')
 print('Offline saved matches, manual double tap, RTL/LTR and 320 px settings passed')
 ev("""reply=oneHost('newmusic.ir','gisomusic.com',2,{title:'.songtitle',artist:'#singer',published:'json:datePublished',cover:'meta:og:image',track:'a.song'});
 pageHtml='<h1 class="songtitle">بوی گندم</h1><span id="singer">داریوش</span><meta property="og:image" content="/cover.jpg"><script type="application/ld+json">'+JSON.stringify({'@type':'MusicRecording',name:'بوی گندم',byArtist:{name:'داریوش'},datePublished:'1990-04-04'})+'</script><a href="/123.mp3">دانلود</a><a href="https://music-new.ir/song" class="song">آهنگ</a>';refresh5(ticket,reply)""")
 wait("Knowledge5.pack().version===2")
 assert search(phrases[0])==['بوی گندم']
 assert ev("!web.some(u=>u.includes('music-new.ir'))&&report.some(r=>r.rows.some(x=>x.kind==='discover'&&x.candidate==='music-new.ir'))")
 assert ev("JSON.parse(Store5.read('sourceLearning5')[0]).success>=11")
 assert ev("visible()[0].coverHint5==='https://newmusic.ir/cover.jpg'")
 ev("""reply=oneHost('newmusic.ir','gisomusic.com',3,{title:'.missing',artist:'.missingArtist'});refresh5(ticket,reply)""")
 wait("Knowledge5.pack().version===3")
 for i in range(3):assert search(phrases[0])==['بوی گندم']
 assert ev("""()=>{const p=readPlan();Knowledge5.select(p);return p.extractors['newmusic.ir'].rev===2&&p.public5.version===3}""")
 assert ev("report.slice(-3).every(x=>x.rows[0].kind==='regression'&&!JSON.stringify(x).includes('داریوش'))")
 print('Profile adapter, discovery without fetch, stable ID, rollback of one pattern only passed')
 ev("save('sourcePlan8',{custom:['extra-music.org'],off:['gisomusic.com'],removed:[]})")
 assert ev("Knowledge5.order(readPlan(),Knowledge5.analyze('پاپ ایرانی'))")==['extra-music.org']
 ev("save('sourcePlan8',{custom:[],off:[],removed:[]});window.fail5='rate:'+String(Date.now()+7200000)")
 search('هیچکس')
 assert ev("JSON.parse(Store5.read('sourceLearning5')[0]).next>Date.now()+7000000")
 assert ev("Knowledge5.order(readPlan(),Knowledge5.analyze('پاپ ایرانی')).length===0")
 ev("""window.fail5='';window.optIn=false;Knowledge5.consent(false);nova.privateMode=true;settings();archivePrefs()""")
 p.locator('[data-a=allowAccess]').click()
 wait("!!window.output")
 assert ev("""()=>{const a=JSON.stringify(output.parts.knowledge);return output.parts.knowledge.learning.length===1&&!/candidate|attempts|consent|window|lastIssue|badRev|ticket|next|rules/.test(a)}""")
 assert not errors,errors
 print('Disabled ID, private sites, source Retry-After, selective portable backup passed')
 ev("""dialog.close();nova.privateMode=false;window.fail5='';
    reply=oneHost('files.music-test.org','files.music-test.org',4);
    pageHtml='<title>Index of /</title><h1>Index of /</h1><pre><a href="/music/">music/</a></pre>';
    web.length=0;refresh5(ticket,reply)""")
 wait("Knowledge5.pack().version===4")
 search('پاپ ایرانی')
 assert ev("web.length===1 && !Knowledge5.order(readPlan(),Knowledge5.analyze('پاپ ایرانی')).length"),ev("web.length")
 assert ev("sourceOn(readPlan(),'files.music-test.org')")
 ev("""reply=oneHost('files.music-test.org','files.music-test.org',5);
    pageHtml='<div role="dialog" aria-hidden="true"><form><input type="password"></form></div><h1>داریوش - بوی گندم</h1><a href="/داریوش - بوی گندم.mp3"></a>';
    refresh5(ticket,reply)""")
 wait("Knowledge5.pack().version===5")
 assert search(phrases[0])==['بوی گندم']
 assert ev("""()=>{const check=s=>pageTracks(s,'https://files.music-test.org/','پاپ',null,null);
   return check('<form><input type="password"></form>').restricted &&
     check('<div id="challenge-form"></div>').restricted &&
     check('<title>Access denied</title><div hidden><input type="password"></div>').restricted &&
     !check(pageHtml).restricted}""")
 for language in [False,True]:
  ev("lang=>{en=lang;draw();privacyPanel()}",language)
  assert ev("!/(Google|Bing|Radio Javan|MusicBrainz|گوگل|رادیو جوان)/i.test(accessDialog.textContent)")
  assert ev("/NavaChin|نواچین/.test(accessDialog.textContent) && /14|۱۴/.test(accessDialog.textContent)")
  ev('accessDialog.close()')
 assert not errors,errors
 print('Directory cooldown, profile refresh, optional login dialog, restricted pages and bilingual privacy passed')
 b.close()
