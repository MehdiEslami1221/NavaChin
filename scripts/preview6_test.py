"""Selective JSON round-trip and edge-of-screen player checks on packaged assets."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

assets=Path(os.environ.get('NAVA_ASSETS',Path(__file__).resolve().parents[1]/'app/src/main/assets'))
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME') or None)
    p=browser.new_page(viewport={'width':360,'height':740},is_mobile=True,has_touch=True)
    p.set_default_timeout(3000)
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.add_init_script("""window.Nava={network:()=>'online',api:()=>34,jobs:()=>'[]',
        shared:()=>'',stats:()=>'{}',backup:value=>window.payload=value}""")
    p.goto((assets.resolve()/'index.html').as_uri())
    p.wait_for_selector('body.rendered21')
    ev=p.evaluate
    ev("""en=false;opt.folder='Music';opt.styleMode='custom';opt.hue=139;
    save('sourcePlan8',{custom:['example.org'],off:['example.org'],removed:[]});
    save('studioPreset:60-230-910',{vol:63,bands:[1,2,-1]});lists=[{name:'One',keys:['a']}];fav=new Set(['a']);save('skin','orbit');
    sources=['https://example.org/song?secret=private'];
    tracks.set('a',{title:'Example',key:'a',links:{128:'https://example.org/song.mp3?private=1'},cat:0});
    settings();archivePrefs()""")
    ok='#accessDialog [data-a=allowAccess]'
    all_box='#backupChoices input[value=all]'
    p.check(all_box)
    p.click(ok)
    assert 'private=1' not in ev('payload') and 'secret' not in ev('payload')
    assert ev('Object.keys(JSON.parse(payload).parts).length')==17
    ev("""opt.folder='Keep';opt.hue=39;lists=[];sources=[];fav.clear();tracks.clear();
      save('sourcePlan8',{custom:[],off:[],removed:[]});save('skin','plain');backupResult(payload)""")
    p.uncheck(all_box)
    assert p.is_disabled(ok)
    p.check('#backupChoices input[value=theme]')
    p.click(ok)
    assert ev("opt.hue===139&&opt.folder==='Keep'&&!lists.length&&!sources.length&&!readPlan().custom.length&&get('skin')==='plain'&&!tracks.size")
    ev('settings();backupResult(payload)')
    p.click(ok)
    assert ev("opt.folder==='Music'&&readPlan().custom[0]==='example.org'&&readPlan().off[0]==='example.org'&&lists[0].keys[0]==='a'&&fav.has('a')&&get('skin')==='orbit'&&tracks.has('a')"),errors
    ev("settings();archivePrefs()")
    p.check(all_box)
    p.uncheck(all_box)
    p.check('#backupChoices input[value=plan]')
    p.click(ok)
    assert ev("Object.keys(JSON.parse(payload).parts).join()==='plan'")
    ev("""backupResult(payload.replace('example.org','file:///bad'))""")
    assert not p.is_visible(ok)
    ev("""closeAccess();backupResult(JSON.stringify({format:'NavaChin/1',opt,en,voiceLang,sites:[]}))""")
    assert p.is_visible(ok)
    ev("""closeAccess();window.oldFolder=opt.folder;window.previous=localStorage.getItem('options');
        const set=Storage.prototype.setItem;let fail=true;
        Storage.prototype.setItem=function(k,v){if(fail&&k==='options'){fail=false;throw Error('quota')}return set.call(this,k,v)};
        backupResult(JSON.stringify({format:'NavaChin/2',parts:{language:{en:!en,voiceLang},downloads:{...opt,folder:'Different'}}}))""")
    p.click(ok)
    assert ev("opt.folder===oldFolder&&localStorage.getItem('options')===previous&&get('en')===en")
    ev("closeAccess();dialog.close()")
    p.wait_for_timeout(150)
    p.tap('#brandTap')
    assert ev("$('#brandTap svg').getAnimations().length===1&&$('#brandTap svg').getBoundingClientRect().width<48")
    ev("mount({key:'a',title:'One',duration:126000,ms:125000,ready:true,playing:false,local:true,count:1,index:0});showPlayer()")
    for mode in [True,False]:
        ev("m=>{car=m;showPlayer()}",mode)
        for pos in (0,125999):
            ev("pos=>{let s=$('#seek');s.value=pos;s.dispatchEvent(new Event('input',{bubbles:true}))}",pos)
            assert ev("""(()=>{const t=$('.seekTip'),r=t.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.height<32&&t.scrollWidth<=t.clientWidth+1})()""")
        assert ev("Math.abs($('.gripLight').getBoundingClientRect().bottom-innerHeight)<1")
        assert ev("getComputedStyle($('.homeGrip'),'::after').animationName==='gripBreathe'")
    assert not errors,errors
    print('17 sections, selective export/restore, legacy, malformed host, logo, seek, glow passed')
    browser.close()
