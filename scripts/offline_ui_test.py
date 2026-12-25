import os
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['CHROME'],args=['--no-sandbox'])
 p=b.new_page(viewport={'width':390,'height':820},is_mobile=True,has_touch=True)
 errors=[]
 p.on('pageerror',lambda e: (errors.append(str(e)),print(e.stack[:420])))
 p.set_default_timeout(3400)
 p.add_init_script("""window.files=[];window.calls=[];window.rows=Array.from({length:45},(_,i)=>({key:'file:'+i,title:['بی علی بی خدایی','از خرابه دیگه بیزارم','بوی گندم','هوای گریه','باران','خیبر شکن','دریا'][i%7],artist:['محمد حسین حدادیان','حسین ستوده','داریوش','همایون شجریان','ناصر عبداللهی','محمود کریمی','سهراب پاکزاد'][i%7],folder:['Download/','Music/','مداحی/','Telegram/','Recordings/','Bluetooth/'][i%6],filename:'Track '+i+'.mp3',volume:'external_primary',added:i*100000,duration:245000,size:4000000}));
 window.Nava={network:()=>'online',shared:()=>'',jobs:()=>'[]',stats:()=>'{}',local:()=>JSON.stringify(files),permissionState:()=>'on',deviceFile:(...v)=>calls.push(v),music:(...v)=>calls.push(v),scanPhone:()=>phonePage(JSON.stringify([true,rows])),savePhone:keys=>{const set=new Set(JSON.parse(keys));files=rows.filter(d=>set.has(d.key));phoneSaved('ok')}}""")
 p.goto((Path(os.getenv('NAVA_ASSETS','app/src/main/assets')).resolve()/'index.html').as_uri())
 p.wait_for_selector('body.rendered21')
 ev=p.evaluate
 click=lambda a:p.locator('[data-a='+a+']').first.click()
 def shot(name):
  p.wait_for_timeout(500);p.screenshot(path='ui-'+name+'.png')
 click('phoneMusic')
 shot('folders')
 print(ev('[phoneGroups.length,deviceFiltered.length,dialog.scrollWidth]'))
 click('deviceOpen');shot('inside')
 ev("phoneNavigate('songs')");shot('songs')
 click('phoneInfo');shot('details')
 click('later')
 click('deviceSort');shot('sort')
 click('later')
 assert not errors,errors
