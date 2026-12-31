"""Use synthetic pages by default, optionally replay locally captured HTML and sizes."""
from pathlib import Path
import json,os
from playwright.sync_api import sync_playwright
origin='https://4zarb.com/'
url=origin+'6590/آلبوم-سروش-هیچکس-جنگل-آسفالت/'
page='<h1>دانلود آلبوم سروش هیچکس به نام جنگل آسفالت</h1>'
search='<h2><a href="'+url+'">دانلود آلبوم سروش هیچکس به نام جنگل آسفالت</a></h2>'
sizes={}
for i in range(1,13):
 file=f'{i:02} - song{i}.mp3'
 page+=f'<p>آهنگ قطعه {i} از هیچکس</p><p><a href="http://dl.4zarb.com/{file}">دانلود</a></p><audio><source src="http://dl.4zarb.com/online/{file}?_={i}"></audio>'
 sizes['https://dl.4zarb.com/'+file.replace(' ','%20')]=65000
if os.getenv('ALBUM_CAPTURE'):
 page=Path('zarb.html').read_text()
 search=Path('zsearch.html').read_text()
 sizes=json.loads(Path('sizes496.json').read_text())
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME') or None)
 p=b.new_page(viewport={'width':360,'height':750})
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.add_init_script("""window.calls=[];window.Nava={jobs:()=>'[]',local:()=>'[]',stats:()=>'{}',network:()=>'online',shared:()=>'',api:()=>34,
 music:(op,value)=>{if(op==='start')window.payload=JSON.parse(value)},
 request:(id,url,probe)=>{
 calls.push(url);const u=decodeURIComponent(url);
 let data=u===albumURL?page:u==='https://4zarb.com/?s=جنگل آسفالت'?searchPage:'';
 if(probe){
  if(useFallback&&url.includes('01%20-'))data=url.includes('/online/')?'mp3|790528':'';
  else data=sizes[url]?'mp3|'+sizes[url]:''
 }
 setTimeout(()=>answer(id,data,data?'':'network'),url.includes('01%20-')?65:3)
 }}""")
 for source in [True,False]:
  p.goto((Path(__file__).resolve().parents[1]/'app/src/main/assets/index.html').as_uri())
  p.wait_for_selector('body.rendered21')
  ev=p.evaluate
  ev("""args=>{[window.albumURL,window.page,window.searchPage,window.sizes,window.useFallback]=args;tracks.clear();if(useFallback){site=albumURL;begin(false)}else{go(1);webListening=true;voiceResult('آلبوم جنگل آسفالت از هیچکس')}}""",[url,page,search,sizes,source])
  for _ in range(130):
   p.wait_for_timeout(100)
   if not ev('run!==null'):break
  assert ev('!run&&visible().length===12&&visible().every((t,i)=>t.order===i+1&&t.album==="جنگل آسفالت")'),(errors,ev('[calls,visible().length]'))
  assert ev("calls.every(u=>u.startsWith('https://'))")
  ev('playKeys(selection())')
  assert ev("payload.songs.length===12&&payload.songs[0].url.includes('/online/')===useFallback&&payload.songs.every(s=>s.url.startsWith('https://'))")
  assert not errors,errors
  print('Passed', 'direct page with forced fallback' if source else 'album voice search',ev("payload.songs.map(s=>s.title).slice(0,3)"))
 b.close()
