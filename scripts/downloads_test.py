"""Downloads UI, synthetic counters only. No media or external requests."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
fixture = """
const MB=1048576;
window.rows=Array.from({length:34},(_,i)=>{
 const state=i<3?'running':i<11?'waiting':i===11?'paused':'done';
 const title=['سیاوش قمیشی - نقاب','محسن یگانه - رگ خواب','فرهاد - جمعه','داریوش - به من نگو دوست دارم','شب','ترانه'][i%6];
 let size=(i%3+4)*MB;
 return {id:String(i),key:'k'+i,state,title,size,quality:i%2?'128':'320',folder:'پاپ',
  downloadHost:['biamusic.ir','file.musico.ir','dl.mytehranmusic.com'][i%3],
  speed:state==='running'?[2.4,1.9,1.3][i]*MB:0,bytes:state==='done'?size:state==='running'?Math.floor([.78,.52,.26][i]*size):0}
});
window.events=[];window.dirty=true;window.stamp=1;
window.Nava={network:()=>'online',api:()=>34,jobs:()=>JSON.stringify(rows),local:()=>'[]',shared:()=>'',stats:()=>'{}',music:()=>{},
 changes:r=>{if(!r||dirty){dirty=false;return JSON.stringify([++stamp,true,rows.map((j,position)=>({...j,position}))])}
  return JSON.stringify([stamp,false,rows.map((j,position)=>({...j,position})).filter(j=>j.state==='running')])},
 downloadMode:v=>events.push(v),action:(a,v)=>events.push([a,v]),
 downloadStats:show=>JSON.stringify({speed:5.6*MB,average:4.7*MB,peak:7.8*MB,open:3,limit:3,
  points:[.5,.9,1.5,2.7,3.8,3.4,3.2,4.6,4.7,4.1,3.6,3.3,4.7,5.3,5.2,4.9,4.4,4.2,5.8,6.3,5.9,4.2,5.8,6.1,6.8,7.8,6.6,6.1,6.5,6.8,5.7,5.2,4.1,4.3,4.8,4.1,3.9,5.1,5.3,5.6].map(n=>n*MB),
  sources:show?rows.slice(0,3).map(j=>({host:j.downloadHost,speed:j.speed})):[]})};
"""
def check_filters(p):
    ev=p.evaluate
    active='#qFilters button[aria-pressed=true]'
    tab=p.locator(active).bounding_box()
    p.mouse.move(tab['x']+8,tab['y']+12)
    p.mouse.down()
    p.wait_for_timeout(175)
    assert ev("""()=>{const b=$('#qFilters button:active'),s=getComputedStyle(b);
     return s.transform==='none'&&s.boxShadow==='none'&&s.borderInlineWidth==='0px'&&
      getComputedStyle($('#qFilters')).borderBottomWidth==='0px'}""")
    p.mouse.up()
    # Seek the indicator instead of assuming a particular frame rate on CI.
    assert ev("""()=>{
     const strip=$('#qFilters'),list=$('#qRows'),key=v=>strip.querySelector('[data-v='+v+']');
     const center=b=>b.getBoundingClientRect().left+b.offsetWidth/2;
     const indicator=b=>center(b)+new DOMMatrixReadOnly(getComputedStyle(b,'::before').transform).m41;
     const start=center(key('all')),next=key('waiting'),last=key('paused');
     next.click();
     next.tabMotion.pause();next.tabMotion.currentTime=47;
     const x=indicator(next),intro=list.reveal;
     if((x-start)*(x-center(next))>=0||!intro||managerRows.length!==8)return false;
     last.click();
     last.tabMotion.pause();last.tabMotion.currentTime=0;
     if(Math.abs(indicator(last)-x)>1||intro.playState!=='idle'||next.tabMotion.playState!=='idle')return false;
     const latest=list.reveal;
     last.tabMotion.finish();latest.finish();
     const first=list.firstElementChild;
     last.click();refresh();
     return list.reveal===latest&&list.firstElementChild===first&&managerRows.length===1&&
      managerFilter==='paused'&&strip.querySelectorAll('[aria-pressed=true]').length===1
    }""")
    p.emulate_media(reduced_motion='reduce')
    ev("$('#qFilters [data-v=all]').click()")
    assert ev("managerFilter==='all'&&!$('#qRows').getAnimations().length&&!$('#qFilters').getAnimations({subtree:true}).length")
    p.emulate_media(reduced_motion='no-preference')

def check_saved_queue(p):
    # Switch between the virtual list of 58 saved tracks and empty filters.
    ev=p.evaluate
    ev("""()=>{rows=Array.from({length:58},(_,i)=>({...rows[i%34],id:String(i),
      state:'done',bytes:rows[i%34].size,speed:0}));dirty=true;refresh()}""")
    for key in ('running','all','waiting','paused','done'):
        p.tap('#qFilters [data-v='+key+']')
        assert ev("$('#qFilters [aria-pressed=true]').dataset.v")==key
        if key in ('all','done'):
            assert ev("managerRows.length===58&&$('#qRows .rowSpace')&&$('#qRows').scrollTop===0")
            ev("$('#qRows').scrollTop=560")
        else:
            assert ev("!managerRows.length&&!!$('#qRows .empty')")
    p.wait_for_timeout(330)
    assert ev("""()=>{const b=$('#qFilters [aria-pressed=true]').getBoundingClientRect(),
      r=$('#qFilters').getBoundingClientRect();
      return b.left>=r.left-1&&b.right<=r.right+1&&$('#qRows').scrollTop===560}""")

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME') or None)
    for w,h,en,theme in [(390,840,False,'dark'),(320,555,False,'light'),(640,320,True,'dark'),(360,780,True,'light')]:
        p=browser.new_page(viewport=dict(width=w,height=h),is_mobile=True,has_touch=True)
        p.set_default_timeout(3900)
        errors=[]
        p.on('pageerror',lambda e: errors.append(str(e)))
        p.route('https://**',lambda route:route.abort())
        p.add_init_script(fixture)
        p.goto((Path(os.getenv('NAVA_ASSETS',root/'app/src/main/assets')).resolve()/'index.html').as_uri())
        p.wait_for_selector('body.rendered21')
        ev=p.evaluate
        ev("""([english,theme])=>{en=english;Object.assign(opt,{showSources:true,styleMode:'custom',theme,hue:28});
         rows.forEach(j=>tracks.set(j.key,{key:j.key,artist:j.title.split(' - ')[0],title:j.title.split(' - ')[1],links:{}}));go(3)}""",[en,theme])
        def shot(name):
            p.wait_for_timeout(300)
            if os.getenv('UI_SHOTS_DIR'):
                p.screenshot(path=str(Path(os.getenv('UI_SHOTS_DIR'))/(str(w)+'-'+name+'.png')))
        shot('downloads')
        assert not errors,errors
        assert ev("document.fonts.check('14px IRANSansX')&&[...document.fonts].some(x=>x.family==='IRANSansX'&&x.status==='loaded')")
        assert ev("Array.from(document.querySelectorAll('#downloads654 *')).every(n=>getComputedStyle(n).fontFamily.startsWith('IRANSansX'))")
        assert ev("$('#qRows').clientHeight>=78&&document.body.scrollWidth<=innerWidth+2"),(w,ev("$('#qRows').clientHeight"))
        assert ev("$('#qBars').getAttribute('aria-valuenow')==='68'"),ev("$('#qBars').getAttribute('aria-valuenow')")
        assert ev("$('#qRows .qPick').dataset.v==='0'&&$('#qFilters [data-v=waiting] span').textContent===num(8)")
        check_filters(p)
        assert ev("""()=>{const el=$('#qRows .qItem');rows[0].bytes=rows[0].size*.88;refresh();
         return el===$('#qRows .qItem')&&el.querySelector('.qPct').textContent===pctLabel(88)}""")
        p.tap('.qWave')
        shot('stats')
        assert ev("$('#qHosts').textContent.includes('biamusic.ir')&&$('#qCurve').getAttribute('points').split(' ').length===40")
        assert ev("$('#qStatOpen').textContent===num(3)&&$('#qStatLimit').textContent===num(3)")
        assert ev("Array.from(document.querySelectorAll('.qStatsPane *')).every(n=>getComputedStyle(n).fontFamily.startsWith('IRANSansX'))")
        ev("opt.showSources=false;refresh()")
        assert not ev("$('#qHosts').textContent.includes('music.ir')")
        ev("back()")
        p.tap('#queueMode')
        p.tap('#choicePane [data-option="5"]')
        assert ev("opt.parallel===5&&events.at(-1)===5")
        p.tap('#queueMode')
        p.tap('#choicePane [data-option="0"]')
        assert ev("opt.parallel===0&&events.at(-1)===0")
        p.tap('#qRows .qControl')
        assert ev("events.at(-1).join()==='pause,0'")
        p.tap('[data-a=pauseAll]')
        assert ev("events.at(-1).join()==='pause,'")
        ev("rows[0].size=-1;refresh()")
        assert ev("!$('#qBars').hasAttribute('aria-valuenow')&&!$('#qPercent').textContent&&!$('#qSize').textContent.includes('/')")
        ev("rows[0].size=4*1048576;dirty=true;refresh()")
        p.tap('#qFilters [data-v=paused]')
        p.tap('[data-a=resume]')
        assert ev("events.at(-1).join()==='resume,11'")
        p.tap('#qFilters [data-v=waiting]')
        p.tap('#qRows .qPick')
        p.tap('#choicePane [data-a=first]')
        assert ev("!pane.open&&events.at(-1).join()==='first,3'")
        p.tap('#qFilters [data-v=all]')
        box=p.locator('#qRows .qPick').first.bounding_box()
        p.mouse.move(box['x']+8,box['y']+12);p.mouse.down()
        p.wait_for_timeout(700);assert not ev("selectingDownloads")
        p.wait_for_timeout(400);p.mouse.up()
        assert ev("selectingDownloads&&managerPicked.size===1&&!pane.open")
        shot('select')
        assert ev("""()=>{
          const r=$('#qRows').getBoundingClientRect(), f=$('#qFoot').getBoundingClientRect();
          return r.height>=78 && (r.bottom<=f.top+1 || r.right<=f.left+1 || f.right<=r.left+1)
        }"""),(w,ev("$('#qRows').clientHeight"))
        ev('back()')
        assert ev('tab===3&&!selectingDownloads')
        check_saved_queue(p)
        assert not errors,errors
        p.close()
    browser.close()
    print('Queue controls, filter motion, reduced motion, saved queue, live updates, smart/manual, sizes, sources, font and RTL/LTR layouts passed')
