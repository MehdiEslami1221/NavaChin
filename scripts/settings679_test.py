"""Run from the repo root with CHROME and optionally NAVA_ASSETS."""
from search678_test import isolated, sync_playwright, os

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROME'))
    with isolated(browser) as p:
        p.set_default_timeout(3500)
        js = p.evaluate
        js("settings()")
        assert p.locator('[data-pref-panel=home] .pref').count() == 8
        assert p.locator('#prefScroll [id]').evaluate_all('a=>new Set(a.map(x=>x.id)).size===a.length')
        for lang in (0, 1):
            js("""v=>{const s=document.querySelector('#lang');s.value=v;
               s.dispatchEvent(new Event('change',{bubbles:true}));back()}""",lang)
            assert js("document.documentElement.dir") == ('ltr' if lang else 'rtl')
            for width in (320, 412):
                p.set_viewport_size(dict(width=width,height=600))
                for key in js("Object.keys(prefNav.names)"):
                    assert js("""key=>{showPref(key);const s=document.querySelector('#prefScroll');
                       return s.scrollWidth<=s.clientWidth+1&&!!document.querySelector('.prefTop h1').textContent}""",key), (key,width)
        js("showPref('home')")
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
