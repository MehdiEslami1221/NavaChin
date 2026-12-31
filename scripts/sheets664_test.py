"""Offline DOM retention, late metadata and player command regression checks."""
from graphite_test import bridge, assets, results_fixture, os, sync_playwright

live_batch = """async () => {
    const add=i=>{
        const key='s'+i;
        tracks.set(key,{key,title:'نمونه '+i,artist:'Artist',links:{128:'https://example.test/'+i+'.mp3'},sizes:{128:2048000}});
        scope.add(key);result.ranks.set(key,i>=39?200:99)
    };
    for(let i=6;i<39;i++)add(i);
    result.local13=folders.slice(0,4);results();toggleResult('s1');
    const flush=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    await flush();
    const old=[...document.querySelectorAll('.songs .song')],rail=$('.pick9'),list=$('.songs');
    const arrows=old.map(row=>row.querySelector('.rowArrow')),check=$('.chosen .markTrack');
    for(let i=39;i<42;i++){add(i);results(true);await flush()}
    return [old.length,old.filter((row,i)=>row===list.children[i]).length,
        arrows.every(el=>el.isConnected),check.isConnected&&check.getAttribute('aria-checked')==='true',
        rail.isConnected, list.isConnected, selected.size, list.children.length, resultCount]
}"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME') or None)
    for width, english in [(320, True), (390, False)]:
        page = browser.new_page(viewport=dict(width=width, height=800), is_mobile=True, has_touch=True)
        page.set_default_timeout(4000)
        page.add_init_script(bridge + """
            window.calls=[];window.reads=[];
            Nava.music=(...a)=>calls.push(a);Nava.resultTags=(...a)=>reads.push(a);
            localStorage.en=""" + str(english).lower() + ";")
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.route('https://**', lambda r: r.abort())
        page.goto((assets.resolve() / 'index.html').as_uri())
        page.wait_for_selector('body.rendered21')
        ev = page.evaluate
        ev(results_fixture)
        retained = ev(live_batch)
        assert retained == [39, 39, True, True, True, True, 1, 40, 42], retained
        ev("toggleResult('s1');startPhone()")
        page.locator('[data-a=phoneInfo]').first.tap()
        assert ev("pane.open&&reads[0][1].startsWith('file:')&&reads[0][2]===''")
        assert ev("!!pane.querySelector('button[data-dismiss][aria-label] svg')&&!!pane.querySelector('.trackFacts')")
        ev("renderTags(JSON.stringify({request:reads[0][0],composer:'Test A',sampleRate:44100}))")
        assert 'Test A' in page.inner_text('#factData')
        ev('back()')
        page.wait_for_selector('#choicePane[open]',state='detached')
        assert ev("dialog.open&&!!$('#phoneRows')")
        ev("dialog.close();details(tracks.get('s1'),null)")
        assert ev("reads[1][1]===''&&reads[1][2].startsWith('https://example.test/')")
        ev("renderTags(JSON.stringify({request:reads[0][0],composer:'STALE'}))")
        assert 'STALE' not in page.inner_text('#factData')
        assert ev("$('.sheetBody').scrollWidth<=$('.sheetBody').clientWidth+1")
        page.touchscreen.tap(width//2, 20)
        page.wait_for_selector('#choicePane[open]',state='detached')
        ev("""window.sampleJob={id:'a',key:'s1',state:'done',title:'Example',quality:128,size:1234567};
              Nava.jobs=()=>JSON.stringify([sampleJob]);syncJobs();itemDetails('a',null)""")
        assert page.locator('#choicePane [data-a=rowDetails]').count() == 1
        ev("hidePane();sampleJob.state='waiting';syncJobs();itemDetails('a',null)")
        assert ev("pane.menuTrack.id===''")
        ev("hidePane();Nava.jobs=()=>'[]';syncJobs()")
        for playing, choice, command in [(True, 'continue', None), (False, 'continue', 'resumeCurrent'),
                                         (True, 'restart', 'restartCurrent'), (True, 'change', None)]:
            ev("""playing=>{
              if(dialog.open)dialog.close();
              calls.length=0;
              mount({key:'s1',title:'Example',playing,ready:true,duration:238000,ms:128000,index:1,count:3});
              $('.songs .track[data-v=s1]').click()
            }""", playing)
            assert ev("pane.open&&!!$('.replayPosition')&&!calls.length")
            if choice == 'change':
                ev("mount({...now,key:'s2',index:2})")
            else:
                ev("document.querySelector('[data-v="+choice+"]').click()")
            assert not ev("pane.open")
            actions = ev("calls.map(([op,v])=>[op,JSON.parse(v)])")
            assert actions == ([[command, {'key':'s1','index':1}]] if command else []), actions
        assert not errors, errors
        print('39 retained rows, 42 results, sheet, metadata and replay checks passed', width)
        page.close()
    browser.close()
