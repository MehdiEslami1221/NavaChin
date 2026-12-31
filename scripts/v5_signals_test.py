"""Offline DOM + synthetic network test. Each bridge call remains in this page."""
import json,os
from pathlib import Path
from playwright.sync_api import sync_playwright
assets=Path(os.environ.get("NAVA_ASSETS","app/src/main/assets")).resolve()
base=json.loads((assets/"knowledge-base.json").read_text())
host='gisomusic.com'
base.update(version=14,hosts=[host],profiles={host:base['profiles'][host]})
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME') or None)
 p=b.new_page(viewport={"width":320,"height":680},is_mobile=True,has_touch=True)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.route('https://**',lambda route:route.abort())
 p.add_init_script('window.fixture='+json.dumps(base)+';'+r"""
 window.pages=[];window.requests=[];window.actions=[];window.preference={consent:true,live:false,structure:false};
 window.push=()=>window.postMessage('nc5:state:'+window.token+':'+JSON.stringify({...preference,pack:fixture,version:fixture.version,busy:false,last:Date.now()}),'*');
 window.Nava={network:()=>window.offline?'offline':'online',stats:()=>'{}',jobs:()=>'[]',shared:()=>'',local:()=>'[]',
  knowledge:(id,op,text)=>{
   actions.push(op);
   if(op==='boot'){window.token=id;push()}
   if(op==='page5')pages.push(JSON.parse(text));
   if(['consent','live','structure'].includes(op))preference[op]=text==='yes'
  },
  request:(id,url,probe)=>{
   requests.push(url);
   const item=window.response;
   setTimeout(()=>{if(probe)answer(id,'mp3|80000','','');
     else{answer(id,item.html,item.error,item.tag);answer(id,item.html,item.error,item.tag)}},1)
  }};
 window.host='gisomusic.com';
 window.startFixture=()=>{
   const plan=readPlan();Knowledge5.select(plan);
   run={plan,consent5:Knowledge5.epoch(),priority:[host],query:'عبارت خصوصی',observations:new Map(),
    details5:new Set(),directPages:new Set(),hits:new Set(),info5:{style:'pop'},blocked13:new Set()};
   return run
 };
 window.receivePage=async(path,html,tag='html',error='',expected=true)=>{
  const r=startFixture(),url='https://'+host+path,receipt={};window.response={html,error,tag};
  if(expected)r.details5.add(url);
  let result;
  try{
   const body=await rpc(url,false,r,receipt);
   result=pageTracks(body,url,'',null,r,receipt);
   // A repeated callback or parse cannot add another observation.
   pageTracks(body,url,'',null,r,receipt);
  }catch(e){if(!error)throw e;Knowledge5.refused(r,url,receipt)}
  await new Promise(resolve=>setTimeout(resolve,20));
  run=null;
  return {found:result?.found.map(t=>[t.title,t.artist,t.release4,t.date]),sample:r.observations.get(host)||{}}
 };
 """)
 p.goto((assets/'index.html').as_uri())
 p.wait_for_selector('body.rendered21')
 p.wait_for_function('Knowledge5.pack().version===14')
 ev=p.evaluate
 ev("settings('advanced')")
 assert ev("!structure5.checked&&!live5.checked&&contribute5.checked&& !structure5.disabled && !live5.disabled")
 def click(name):
  ev("id=>document.getElementById(id).click()",name)
  if ev('accessDialog.open'):
   p.click('#accessDialog [data-a=allowAccess]')
 def page(path,html='',tag='html',error='',expected=True):
  return ev('a=>receivePage(...a)',[path,html,tag,error,expected])
 def track(i,with_audio=True):
  title,artist=[('سراب','سهیل غنی پور'),('آه من الفراق','مرتضی باب'),('ریمیکس آنا جان','ماهان خادمی')][i]
  data={'@type':'MusicRecording','name':title,'byArtist':{'name':artist}}
  link=f'<a href="https://cdn.gisomusic.com/private-{i}.mp3">پخش</a>' if with_audio else ''
  return '<body class="single-post"><h1>'+title+'</h1><script type="application/ld+json">'+json.dumps(data)+'</script>'+link+'</body>'
 paths=['/سهیل-غنی-پور-سراب/','/آه-من-الفراق-مرتضی-باب/','/دانلود-ریمیکس-ماهان-خادمی-آنا-جان/']
 page('/before/',track(0))
 assert ev('!pages.length')
 click('structure5');click('live5')
 assert ev('structure5.checked&&live5.checked')
 for i,path in enumerate(paths):page(path,track(i,i!=2))
 assert ev('pages.filter(e=>e.outcome!==undefined).map(e=>e.outcome)')==[2,2,1],ev('pages')
 samples=ev('pages.filter(e=>e.sample).map(e=>e.sample)')
 assert len(samples)==3 and len({s['page'] for s in samples})==3 and len({s['value'] for s in samples})==3
 assert all(s['kind']=='track' and s['rules']==dict(title='json:name',artist='json:byArtist') for s in samples)
 assert ev("requests.length===4 && actions.filter(a=>['boot','manual'].includes(a)).length===1 && !requests.some(u=>u.includes('navachin.mehdieslami.ir'))")
 assert not any(word in json.dumps(ev('pages'),ensure_ascii=False) for word in ('سراب','مرتضی','https','عبارت','/','<','private-','cdn.','cookie'))
 assert ev("!JSON.stringify(Knowledge5.backup()).includes(pages[1].sample.page)")
 assert ev("Object.keys(Knowledge5.pack().profiles[host].rules).length===0")
 ev('window.pages=[]')
 page(paths[0],track(0))
 page('/304/','','','HTTP 304')
 page('/cached/',track(0),'')
 page('/unknown/','<main>متن ساده</main>','html','',False)
 ev('offline=true')
 page('/offline/',track(1))
 ev('offline=false')
 assert ev('pages.length===0'),ev('pages')
 print('Three Persian details, 3/3/2, stable markers, duplicate callbacks, memory + HTTP cache, 304, offline, unknown and no cloud RPC passed')
 def listing(label):
  return f'<body class="{label}"><h1>فهرست ریمیکس</h1><meta property="article:published_time" content="2026-03-21"><article><h2><a href="/post/1">اثر یک</a></h2></article><article><h2><a href="/post/2">اثر دو</a></h2></article></body>'
 for path,kind in [('/remix/','remix'),('/category/pop/','category'),('/search/pop/','search')]:
  result=page(path,listing('archive'))
  assert not result['found'] and not result['sample'].get('suspect')
  assert ev('pages.at(-1).sample.kind')==kind
  assert ev('pages.at(-1).sample.rules')=={'title':'h1'}
 page('/category/empty/','<body class="archive"><h1>فهرست خالی</h1></body>')
 page('/remix/page/7/','<body class="archive"><h1>تیتر فهرست</h1><meta property="article:published_time" content="2026-03-21"><article><a href="/Artist-Song.mp3">دانلود</a></article></body>')
 assert ev('pages.length===3&&pages.every(x=>!("outcome" in x))'),ev('pages')
 result=page('/song/detail/','<body class="single-post"><meta property="article:published_time" content="2026-03-21"><h1>عنوان</h1><a href="/Artist%20-%20Song.mp3">پخش</a></body>')
 assert result['found'][0][2]==0 and result['found'][0][3]>0
 print('Remix archive, category, search, empty list, remix recording and weak page date passed')
 ev('window.pages=[]')
 for i,e in enumerate(['HTTP 401','HTTP 403','rate:1980000000000','HTTP 503','dns','timeout','cancelled']):
  row=page('/blocked/'+str(i),'','http' if i<4 else '',e)
  assert not row['sample'].get('badPattern') and not row['sample'].get('suspect')
 for i,html in enumerate(['<form><input type=password></form>','<div id="challenge-form"></div>','<title>Just a moment</title>']):
  row=page('/login/'+str(i),html)
  assert row['sample']['incident']=='restricted'
 assert ev('pages.length===7&&pages.every(x=>x.outcome===0&&!x.sample)'),ev('pages')
 page('/remix/ignored/','', 'http','HTTP 403',False)
 assert ev('pages.length===7')
 print('401/403/429/503 and login/challenge are access failures only. DNS, timeout and cancellation excluded')
 # The server's synthetic 403 is kept out of the handset path. The worker fixture
 # independently covers that response in cloudflare/admin-test.mjs.
 ev('window.pages=[]')
 def scan(path,html,error='',cancel=False):
  return ev("""async ([path,html,error,cancel])=>{
    const r=startFixture(),origin='https://'+host,url=origin+path,n=requests.length;
    Object.assign(r,{todo:[url],seeds:new Set([origin]),queued:new Set([url]),pages:0,errors:0,visited:new Set(),
       urls:new Set(),probes:[],formsTried:new Set(),max:1,limit13:1,words:musicWords(r.query)});
    r.details5.add(url);window.response={html,error,tag:error?'http':'html'};
    const work=scan13(r);
    if(cancel){r.cancelled5=true;run=null}
    await work;await new Promise(resolve=>setTimeout(resolve,30));
    run=null;return [requests.length-n,r.pages,r.errors,!!r.blocked13.size]
  }""",[path,html,error,cancel])
 for i in range(3):
  assert scan('/post/real-'+str(i),track(i,i!=2))==[1,1,0,False]
 assert ev("pages.filter(x=>'outcome' in x).map(x=>x.outcome)")==[2,2,1]
 assert ev('pages.filter(x=>x.sample).length===3')
 assert scan('/post/refused','','HTTP 403')==[1,1,1,True]
 assert ev('pages.length===7&&pages.at(-1).outcome===0')
 assert scan('/post/cancel',track(1),'',True)==[1,1,0,False]
 assert ev("pages.length===7&&!requests.some(u=>u.includes('navachin.mehdieslami.ir'))")
 print('scan13 with synthetic source: 3 fresh pages, 2 parsed, HTTP refusal, cancellation and exactly one request per page passed')
 ev('window.pages=[];nova.privateMode=true')
 page('/private/',track(0))
 ev("nova.privateMode=false; fixture.disabled=[host];push()")
 p.wait_for_function("Knowledge5.pack().disabled.length===1")
 page('/disabled/',track(0))
 ev("fixture.disabled=[];fixture.acceptReports=false;push()")
 p.wait_for_function('!Knowledge5.pack().acceptReports')
 page('/consent/',track(0))
 assert not ev('pages.length')
 ev('fixture.acceptReports=true;push()')
 p.wait_for_function('Knowledge5.pack().acceptReports')
 assert ev("""()=>{const t={origins:{128:'https://gisomusic.com'},links:{128:'https://cdn.gisomusic.com/file.mp3'}};
 const song={url:t.links[128]};return Knowledge5.playbackSource(t,song).sourceHost5===host &&
  !Knowledge5.playbackSource(t,{id:'file:1'}).sourceHost5&&!Knowledge5.playbackSource({...t,origins:{}},song).sourceHost5}""")
 click('structure5')
 page('/liveonly/',track(0))
 assert ev("pages.length===1&&pages[0].outcome===2&&!pages[0].sample")
 click('live5');click('structure5')
 page('/structureonly/',track(1))
 assert ev("pages.length===2&&!!pages[1].sample&&pages[1].outcome===undefined")
 click('contribute5')
 page('/withdrawn/',track(2))
 assert ev("pages.length===2&&!structure5.checked&&!live5.checked&&structure5.disabled&&live5.disabled")
 for en in [False,True]:
  for theme in ['light','dark']:
   ev("([lang,theme])=>{en=lang;opt.theme=theme;draw();settings('advanced');structure5.scrollIntoView({block:'center',behavior:'instant'})}",[en,theme])
   assert ev("dialog.scrollWidth<=dialog.clientWidth+1&&structure5.getAttribute('aria-label').length>10&&live5.getAttribute('aria-label').length>10")
   if os.getenv('SIGNAL_SHOTS'):
    p.wait_for_timeout(250)
    p.screenshot(path=os.getenv('SIGNAL_SHOTS')+'/options-'+('en' if en else 'fa')+'-'+theme+'.png')
 assert not errors,errors
 print('Separate default-off consents, signed disable, original site not CDN, opt-out, bilingual 320px layout passed')
 b.close()
