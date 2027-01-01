"""Offline interaction checks for the compact queue, using packaged WebView assets."""
import os
from playwright.sync_api import sync_playwright
from graphite_test import bridge, assets

fixture = """
window.calls=[];
window.queueTracks=Array.from({length:322},(_,i)=>({...folders[i%8],key:'file:'+i}));
Nava.queueInfo=()=>JSON.stringify(queueTracks);
Nava.queueView=()=>JSON.stringify(queueTracks.map(t=>t.title));
Nava.music=(...args)=>calls.push(args);
"""

def scenario(browser, width, height, english):
    page=browser.new_page(viewport=dict(width=width,height=height),is_mobile=True,has_touch=True,offline=True)
    page.set_default_timeout(5000)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.add_init_script(bridge+fixture+"localStorage.en='"+str(english).lower()+"';")
    page.goto((assets.resolve()/'index.html').as_uri())
    page.wait_for_selector('body.rendered21')
    ev=page.evaluate
    ev("""opt.styleMode='carbon';opt.theme=en?'light':'dark';go(0);
        car=false;mount({...queueTracks[140],index:140,count:322,ms:42000,playing:false,
        ready:true,local:true,pointA:-1,pointB:-1});showPlayer()""")
    page.tap('#player [data-a=extras]')
    assert ev("""dialog.scrollWidth<=innerWidth && dialog.scrollHeight<=innerHeight+1 &&
        !dialog.querySelector('h2 button,[data-a=single],[data-a=timer],[data-a=fullPlayer]') &&
        $('.queuePanel').getBoundingClientRect().top<=80 &&
        $('.shelfList').scrollHeight===322*62 && document.querySelectorAll('.playEntry').length<40""")
    ev("$('.shelfList').scrollTop=0")
    page.wait_for_selector('[data-index16="0"]')
    page.tap('.queuePage [data-a=currentJump]')
    page.wait_for_selector('[data-index16="140"].current16')
    assert ev("$('.current16.playEntry').getBoundingClientRect().top<innerHeight-60")
    more='.queuePage [data-a=queueOptions]'
    page.tap(more)
    page.tap('[data-a=putCue]')
    assert ev("!pane.open&&readNova('cues',{})[now.key]===42000")
    page.tap(more)
    page.tap('[data-a=goCue]')
    assert ev("!!$('#player')&&calls.at(-1).join()==='seek,42000'")
    page.tap('#player [data-a=extras]')
    page.tap(more)
    page.tap('[data-a=multi][data-v=queue]')
    page.tap('.bulkRow input[data-index="0"]')
    page.tap('.removeNow')
    assert ev("!calls.some(([a])=>a==='dropQueue')")
    page.tap('#accessDialog [data-a=allowAccess]')
    assert ev("calls.at(-1).join()==='dropQueue,[0]'&&!!$('#player')")
    ev('queueTracks=queueTracks.slice(0,1);mount({...now,index:0,count:1,key:"file:0"});playerExtras()')
    page.tap(more)
    assert ev("!pane.querySelector('[data-a=multi],[data-a=goCue]')")
    ev('hidePane();back()')
    assert page.is_visible('#player')
    page.tap('#player [data-a=timer]')
    assert page.is_visible('.sleepPanel [data-a=sleep][data-v="-1"]')
    assert not errors,errors
    page.close()
    print('Queue passed',width,height,english)

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROME') or None)
        for args in [(380,800,False),(320,620,True),(680,325,False)]:
            scenario(browser,*args)
        browser.close()
