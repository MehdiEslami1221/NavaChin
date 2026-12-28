"""Production WebView assets in Chromium with a manually paced, offline fake bridge."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
assets = Path(os.getenv('NAVA_ASSETS', root / 'app/src/main/assets')).resolve()
base = json.loads((assets / 'knowledge-base.json').read_text())
hosts = [f'songs{i}.example.org' for i in range(1, 13)]
base.update(version=7, hosts=hosts, profiles={
    h: dict(id=h, rev=1, rules={}, search='/find?q={q}') for h in hosts
})
fixture = 'window.fixture=' + json.dumps(base) + ';' + r"""
window.offline=false;window.power=0;window.auto=false;
window.calls=[];window.ops=[];window.cancels=0;
window.fakeTrack='<article><a href="/Shakhsiat_Hazrat_Zeynab.mp3"></a></article>';
window.reply=(req,data,error='')=>answer(req.id,data,error,req.probe?'':'html');
window.emptyReply=req=>reply(req,req.probe?'mp3|80000':'<p>Empty</p>');
window.drain=()=>{auto=true;calls.filter(c=>pending.has(c.id)).forEach(emptyReply)};
window.Nava={
 jobs:()=>'[]',stats:()=>'{}',shared:()=>'',api:()=>34,music:()=>{},
 local:()=>JSON.stringify([{id:'file:1',key:'file:1',title:'شخصیت حضرت زینب'}]),
 network:()=>offline?'offline':'online',powerLimits:()=>power,
 knowledge:(id,op)=>{
  ops.push(op);
  if(op==='boot')setTimeout(()=>window.postMessage('nc5:state:'+id+':'+JSON.stringify({
    version:fixture.version,pack:fixture,last:Date.now(),consent:false,busy:false}),'*'),2)
 },
 request:(id,url,probe)=>{
  const req={id,url,host:new URL(url).hostname,probe:!!probe};calls.push(req);
  if(auto)setTimeout(()=>emptyReply(req),6)
 },
 cancelSearch:()=>cancels++
};
"""


def scenario(browser):
    p = browser.new_page(viewport=dict(width=360, height=740), is_mobile=True, has_touch=True)
    p.set_default_timeout(11000)
    errors, unexpected = [], []
    p.on('pageerror', lambda e: errors.append(e.stack))
    p.route('http://**', lambda route: (unexpected.append(route.request.url), route.abort()))
    p.route('https://**', lambda route: (unexpected.append(route.request.url), route.abort()))
    p.add_init_script(fixture)
    p.goto((assets / 'index.html').as_uri())
    p.wait_for_selector('body.rendered21')
    ev, tap = p.evaluate, p.tap

    def wait(condition):
        for _ in range(250):
            if ev(condition):
                return
            p.wait_for_timeout(40)
        raise AssertionError((condition, errors, ev("calls.slice(-3)")))

    def settled():
        wait("$('#radarSheet').open && !$('.radarPanel').getAnimations().length")

    def closed():
        wait("!$('#radarSheet').open")
        assert ev("""!$('#radarSheet').getAnimations({subtree:true}).length &&
                   !document.documentElement.classList.contains('dialogOpen')""")

    wait('Knowledge5.pack().version===7')
    # V5 can measure a single source with a request owner but no search session.
    assert ev("""()=>{run={hits:new Set()};updateLive();$('#liveOpen').click();run=null;
                  return $('#live').hidden && !$('#radarSheet').open}""")
    ev("go(1);query='شخصیت حضرت زینب';begin(true);window.first=run")
    wait('calls.length===4')
    assert ev("run.pages===4 && run.radar.pages===0 && run.hits.size===0 && run.local13.length===1")
    assert ev("$('#livePages').textContent.startsWith('۰ ') && $('#liveTotal').textContent==='۰ آهنگ'")
    assert ev("$('.searchStatus').offsetHeight<=50 && $('#live [data-a=stop]').offsetHeight>=48")
    ev("""window.strip=$('#liveOpen');strip.focus();window.rail=$('.liveRail').getAnimations({subtree:true})[0];
        window.rewrites=0;new MutationObserver(rec=>rewrites+=rec.length).observe($('#live'),{childList:true,subtree:true});
        refresh();refresh();refresh()""")
    assert ev("""document.activeElement===strip && !rewrites &&
              rail && rail===$('.liveRail').getAnimations({subtree:true})[0]""")
    # Freeze and sample the actual animations. The modal stays in the top
    # layer while exiting, even if Android Back arrives during the entrance.
    frames = ev("""()=>{
        const panel=$('.radarPanel'),dim=$('.radarScrim');
        window.sampleSheet=fraction=>{
          for(const el of [panel,dim]){
           const [a]=el.getAnimations();
           a.pause();a.currentTime=a.effect.getTiming().duration*fraction
          }
          const box=panel.getBoundingClientRect();
          return [(innerHeight-box.top)/box.height,Number(getComputedStyle(dim).opacity)]
        };
        strip.click();
        const frames=[0,.18,.52,1,.34].map(sampleSheet);
        back();back();
        frames.push(...[0,.53,1].map(sampleSheet));
        if(!$('#radarSheet').matches(':modal'))throw Error('Closed before reaching bottom');
        for(const el of [panel,dim])el.getAnimations()[0].play();
        return frames
    }""")
    assert all(abs(y-alpha)<.01 for y,alpha in frames), frames
    y = [pair[0] for pair in frames]
    assert y[0]<.01 and y[0]<y[1]<y[2]<y[3] and y[3]>.99, frames
    assert abs(y[4]-y[5])<.01 and y[5]>y[6]>y[7] and y[7]<.01, frames
    closed()
    assert ev("tab===1 && document.activeElement===strip && run===first && !cancels")
    tap('#liveOpen')
    wait("$('#radarSheet').open && $('#radarPoints').children.length===12")
    assert ev("""run===first && calls.length===4 && !cancels &&
        $('#radarTime').textContent==='نامشخص' && $('#radarMatches').textContent==='نامشخص' &&
        $('#radarSheet').matches(':modal') && $('#radarList').children.length===12""")
    settled()
    assert ev("""$('.radarPanel').getBoundingClientRect().bottom===innerHeight &&
        $('#radarPoints [data-state=active] .radarPulse').getAnimations().length===1 &&
        !$('#radarPoints [data-state=queued] .radarPulse').getAnimations().length""")
    # Choose an actual queued domain, preserving the node and bearing through updates.
    p.locator('#radarPoints g[data-state=queued]').first.tap()
    assert ev("""$('#radarHost').textContent===fixture.hosts[4] && $('#radarStatus').textContent==='در صف'""")
    ev("""window.firstDot=$('#radarPoints').firstElementChild;
        window.halo=false;window.echo=false;window.counterUpdate=false;
        const animate=Element.prototype.animate;
        Element.prototype.animate=function(...args){
         if(this.matches('.radarHalo'))halo=true;
         if(this.matches('.radarEcho'))echo=true;
         if(this.matches('#radarTracks'))counterUpdate=true;
         return animate.apply(this,args)
        };
        reply(calls[0],fakeTrack);reply(calls[1],'<p>Empty</p>');
        reply(calls[2],'','timeout');reply(calls[3],fakeTrack)""")
    wait('calls.filter(c=>c.probe).length===2')
    assert ev("run.hits.size===0 && run.radar.pages===3")
    ev('calls.filter(c=>c.probe).forEach(emptyReply)')
    wait("run.hits.size===1 && $('#radarTracks').textContent==='۱ آهنگ' && halo && echo && counterUpdate")
    assert ev("""firstDot===$('#radarPoints').firstElementChild && $('#radarHost').textContent===fixture.hosts[4] &&
       run.radar.sources.size===12 && [...run.radar.sources.values()].filter(s=>s.keys.size===1).length===2 &&
       run.radar.sources.get(calls[0].host).ms>0 && run.radar.sources.get(calls[2].host).ms===null""")
    ev("window.detailTop=$('#radarDetail').offsetTop")
    tap('#radarDetail')
    assert ev("""!$('#radarList').hidden && $('#radarList button').offsetHeight>=48 &&
        $('.radarDial').inert && !$('.radarSweep').getAnimations().length &&
        detailTop===$('#radarDetail').offsetTop""")
    tap('#radarList button:nth-child(4)')
    assert ev("""$('#radarList').hidden && !$('.radarDial').inert &&
                detailTop===$('#radarDetail').offsetTop && $('#radarHost').textContent===calls[3].host &&
                $('#radarTime').textContent.endsWith(' ms') && $('#radarMatches').textContent==='۱ نتیجه'""")
    ev('window.before=calls.length')
    tap('#radarBackground')
    closed()
    assert ev("""!$('#radarSheet').open && document.activeElement===strip && run===first &&
          !$('#radarSheet').getAnimations({subtree:true}).length && !cancels""")
    tap('nav [data-v="4"]')
    assert ev("tab===4 && run===first && !$('#live').hidden")
    tap('#liveOpen')
    settled()
    ev('back()')
    closed()
    assert ev("tab===4 && !$('#radarSheet').open && run===first")
    tap('#liveOpen')
    settled()
    p.keyboard.press('Escape')
    closed()
    tap('#liveOpen')
    settled()
    p.touchscreen.tap(155,30)
    closed()
    tap('#liveOpen')
    settled()
    rect = p.locator('.radarHead').bounding_box()
    # A short pull springs back; a reversed or cancelled dismissal also returns.
    for moves in [[22],[132,74]]:
        p.mouse.move(170,rect['y']+12)
        p.mouse.down()
        for dy in moves:
            p.mouse.move(170,rect['y']+12+dy,steps=4)
        assert abs(p.locator('.radarHead').bounding_box()['y']-rect['y']-moves[-1])<2
        assert ev("Number(getComputedStyle($('.radarScrim')).opacity)<1")
        p.mouse.up()
        settled()
        assert abs(p.locator('.radarHead').bounding_box()['y']-rect['y'])<1
    p.mouse.move(170, rect['y']+12)
    p.mouse.down()
    p.mouse.move(170, rect['y']+140, steps=6)
    p.mouse.up()
    closed()
    assert ev("!$('#radarSheet').open && !cancels && calls.length===before && run===first")
    print('Full travel, scrim, reversal, repeated Back, cancel, dimmer tap, drag rebound, live effects and fixed source list passed', flush=True)
    tap('nav [data-v="1"]')
    tap('#liveOpen')
    ev('window.oldJobs=calls.filter(c=>pending.has(c.id))')
    tap('#radarSheet [data-a=radarStop]')
    assert ev("""!run && result===first && cancels===1 && result.cancelled5 && result.radar.pages===3 &&
        ![...result.radar.sources.values()].some(s=>s.active) && $('#radarSheet').open""")
    assert ev("!$('#radarClose') && $('#radarBackground').hidden && !$('#radarMore').hidden && $('#radarMore').textContent===$('#live [data-a=continue]').textContent")
    tap('#radarMore')
    closed()
    assert ev('run!==first && run.continuing && run.radar!==first.radar && run.radar.pages===3 && run.hits.size===1')
    ev('window.second=run;oldJobs.forEach(req=>reply(req,fakeTrack));finish(first)')
    assert ev('run===second && run.radar.pages===3 && run.hits.size===1 && !result')
    tap('#liveOpen')
    ev('drain()')
    wait('!run && result===second')
    assert ev("""result.radar.pages>3 && result.hits.size===1 && $('#radarSheet').open &&
          !$('.radarSweep').getAnimations().length && !$('#radarPoints [data-state=active]')""")
    assert ev("$('#radarBackground').hidden && $('#radarMore').hidden===$('#live [data-a=continue]').hidden")
    ev('back()')
    closed()
    ev("filter='nomatch';results();updateLive()")
    assert ev("visible().length===0 && $('#liveTotal').textContent==='۱ آهنگ' && !$('.liveRail').offsetHeight")
    print('Live pages, local, verified and filtered counts, shared hits, transitions, modal controls, tabs, stop and continuation passed', flush=True)

    # Replace a running search and return old bridge callbacks after the new run.
    ev("""auto=false;cache6.clear();query='پنجره بارانی';begin(true);
       window.abandoned=run;window.outdated=calls.filter(c=>pending.has(c.id));query='سفر فردا';begin(true);
       outdated.forEach(req=>reply(req,fakeTrack));finish(abandoned);refresh()""")
    assert ev("run!==abandoned && run.radar.pages===0 && !run.hits.size && !result && cancels===2")
    tap('#live [data-a=stop]')
    assert ev("!run && result.cancelled5 && cancels===3 && !$('#radarSheet').open")
    ev("window.totalCalls=calls.length;offline=true;query='شخصیت حضرت زینب';begin(true)")
    wait('!run && result.offline13')
    assert ev('result.radar.sources.size===0 && calls.length===totalCalls && result.local13.length===1')
    tap('#liveOpen')
    assert ev("""!$('#radarPoints').children.length && $('#radarDetail').hidden &&
      $('#radarNote').textContent.includes('روی گوشی') && !$('.radarSweep').getAnimations().length""")
    assert ev("$('.radarActions').hidden && $('#radarMore').hidden")
    ev('back()')
    closed()
    # A direct file has a source and probe, but no scanned HTML page.
    ev("offline=false;auto=true;site='https://files.example.org/sample.mp3';begin(false)")
    wait("!run && result.tab===2")
    assert ev("result.hits.size===1 && !result.radar.pages && result.radar.sources.size===1")
    # A direct page is counted after parsing; the following check is a file.
    ev("""cache6.clear();tracks.clear();auto=false;site='https://site.test/start';begin(false);
       reply(calls.at(-1),fakeTrack)""")
    wait('calls.at(-1).probe')
    ev('emptyReply(calls.at(-1))')
    wait('!run')
    assert ev("result.hits.size===1 && result.radar.pages===1 && result.radar.sources.get('site.test').keys.size===1")
    print('Stale replies, card Stop, offline results, direct file and direct page passed', flush=True)

    # More than one dial of real planned sources. Domain digits must stay ASCII.
    ev("""nova.privateMode=true;
       const more=Array.from({length:29},(_,i)=>'more'+i+'.example.org');
       const pack=Knowledge5.pack();pack.hosts.push(...more);
       for(const h of more)pack.profiles[h]={id:h,rev:1,rules:{},search:'/find?q={q}'};
       query='ابر باران';begin(true);window.activeSearch=run""")
    tap('#liveOpen')
    settled()
    assert ev("$('#radarPoints').children.length===41 && !$('#radarPaging').hidden")
    tap('#radarNext')
    assert ev("""document.querySelectorAll('#radarPoints g:not(.offPage)').length===5 &&
          $('#radarHost').textContent===Array.from(run.radar.sources.values())[36].host""")
    tap('#radarPrev')
    p.locator('#radarPoints g').nth(1).press('Enter')
    assert ev("$('#radarHost').textContent===Array.from(run.radar.sources.values())[1].host")
    for width,height in [(320,640),(412,840),(740,360)]:
        p.set_viewport_size(dict(width=width,height=height))
        for lang in (False,True):
            for theme in ('light','dark'):
                for mode in ('classic','custom','cover','spring','summer','autumn','winter','muharram','ramadan','contrast'):
                    out = ev("""([lang,theme,mode])=>{
                     en=lang;nova.contrast=mode==='contrast';
                     const season=['spring','summer','autumn','winter'].includes(mode);
                     Object.assign(opt,{theme,styleMode:season?'seasonal':mode,season:mode,hue:40});
                     draw();
                     const box=$('#radarSheet'),btn=$('#radarBackground'),rect=btn.getBoundingClientRect();
                     return [document.documentElement.dir,$('#radarTracks').textContent,
                      [box,$('.radarPanel'),$('.radarBody'),$('#radarDetail'),$('.searchStatus')].every(e=>e.scrollWidth<=e.clientWidth+1),
                      rect.bottom<=innerHeight+1 && rect.top>0,run===activeSearch && box.open]
                    }""",[lang,theme,mode])
                    assert out == ['ltr' if lang else 'rtl','0 tracks' if lang else '۰ آهنگ',True,True,True], (width,lang,theme,mode,out)
    ev("nova.contrast=false;power=0;draw()")
    assert ev("$('.radarSweep').getAnimations().length===1")
    for flag in (1,2,4):
        ev('flag=>{power=flag;refreshPower6();updateLive()}',flag)
        assert ev("!$('.radarSweep').getAnimations().length && !$('.liveRail').getAnimations({subtree:true}).length")
    p.emulate_media(reduced_motion='reduce')
    ev("power=0;draw()")
    assert ev("!$('.radarSweep').getAnimations().length && !$('.liveRail').getAnimations({subtree:true}).length")
    assert ev("""()=>{back();if($('#radarSheet').open)return false;strip.click();
                 return $('#radarSheet').open && !$('#radarSheet').getAnimations({subtree:true}).length}""")
    ev("back();stopSearch()")
    wait("$('#live').hidden")
    assert ev("ops.every(x=>x==='boot')"), ev('ops')
    assert not errors and not unexpected, (errors,unexpected)
    print('120 size/language/theme combinations, contrast, low power, thermal, reduced motion and privacy passed')
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROME') or None)
        scenario(browser)
        browser.close()
