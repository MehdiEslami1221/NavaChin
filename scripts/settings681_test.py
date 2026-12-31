"""Run from the repo root with CHROME and optionally NAVA_ASSETS."""
from search678_test import isolated, sync_playwright, os

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROME'))
    with isolated(browser) as p:
        p.set_default_timeout(3500)
        js = p.evaluate
        # Inspect the exact moment the WebView exposes the modal, before timers run.
        snapshot = js("""()=>{
            const original=dialog.showModal, permission=Nava.permissionState;
            let calls=0, first;
            Nava.permissionState=()=>{calls++;return 'ask'};
            dialog.showModal=function(){
                original.call(this);
                const home=this.querySelector('[data-pref-panel=home]');
                first=[this.querySelector('h1').textContent,home.hidden,
                       home.querySelectorAll('.pref').length, calls,
                       getComputedStyle(home).opacity,getComputedStyle(this).opacity];
            };
            try {document.getElementById("info").click();return [...first,calls]}
            finally {dialog.showModal=original;Nava.permissionState=permission}
        }""")
        assert snapshot == ['تنظیمات', False, 8, 0, '1', '1', 0], snapshot
        assert js("prefNav.index.length===0")
        assert js("prefNav.id==='home' && prefNav.stack.length===0")
        p.click('.prefTop [data-a=close]')
        assert js("!dialog.open")
        for attempt in range(3):
            p.click('#info')
            assert p.locator('.prefTop h1').inner_text() == 'تنظیمات'
            assert p.locator('[data-pref-panel=home] .pref:visible').count() == 8
            if attempt < 2:
                js("back()")
                assert not js("dialog.open")
        js("back();settings(new Event('click'))")
        assert js("prefNav.id==='home' && !prefNav.stack.length")
        p.click('[data-a=prefFind]')
        p.fill('#prefQuery','اینترنت')
        p.click('#prefMatches button')
        assert js("prefNav.id==='downloads'")
        js("back();back();back();settings('player')")
        assert js("prefNav.id==='player' && !dialog.querySelector('[data-pref-panel=player]').hidden")
        js("back()")
        js("openPref('privacy');openPref('access')")
        assert js("!!$('#state-mic').textContent")
        js("back();back()")
        assert p.locator('[data-pref-panel=home] .pref').count() == 8
        assert p.locator('#prefScroll [id]').evaluate_all('a=>new Set(a.map(x=>x.id)).size===a.length')
        for lang in (0, 1):
            js("""v=>{const s=document.querySelector('#lang');s.value=v;
               s.dispatchEvent(new Event('change',{bubbles:true}));back()}""",lang)
            assert js("document.documentElement.dir") == ('ltr' if lang else 'rtl')
            assert js("getComputedStyle(dialog.querySelector('[data-v=downloads] small')).direction===document.documentElement.dir")
            for width in (320, 412):
                p.set_viewport_size(dict(width=width,height=600))
                for key in js("Object.keys(prefNav.names)"):
                    assert js("""key=>{showPref(key);const s=document.querySelector('#prefScroll');
                       return s.scrollWidth<=s.clientWidth+1&&!!document.querySelector('.prefTop h1').textContent}""",key), (key,width)
        js("showPref('home');back()")
        p.click('#info')
        assert p.locator('.prefTop h1').inner_text() == 'Settings'
        assert p.locator('[data-pref-panel=home] .pref:visible').count() == 8
        p.click('[data-pref-panel=home] [data-v=downloads]')
        assert js("prefNav.id") == 'downloads'
        p.fill('#folder','bad/name')
        p.click('#wifi')
        assert js("opt.wifi && !opt.folder && !$('#folder').value")
        p.fill('#folder','Songs')
        js("back()")
        assert js("opt.folder==='Songs' && prefNav.id==='home'")
        p.click('[data-a=prefFind]')
        p.fill('#prefQuery','mini')
        p.click('#prefMatches button')
        assert js("prefNav.id") == 'player'
        p.click('#mini15')
        js("back()")
        assert js("prefNav.id==='find' && $('#prefQuery').value==='mini'")
        js("back();openPref('player');openPref('long')")
        p.click('#keepLong2')
        assert js("$('#longOptions2').hidden && opt.keepLong2===false")
        js("back();back();openPref('privacy')")
        p.click('#privateMode')
        assert js("nova.privateMode && $('#contribute5').disabled")
        p.click('#privateMode')
        js("back();openPref('player')")
        p.click('#autoLyrics651')
        assert js("accessDialog.open && !get('autoLyrics651',false)")
        p.click('[data-a=later]:visible')
        assert js("!$('#autoLyrics651').checked")
        js("back();back();settings()")
        assert js("$('#mini15').checked && $('#wifi').checked && $('#folder').value==='Songs'")
        assert js("!$('#keepLong2').checked && !nova.privateMode")
    browser.close()
print('Settings OK')
