"""Exercise the actual widget search result in Playwright. See settings681_test.py."""
from search678_test import isolated, sync_playwright, os

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROME'))
    for lang, theme, reduced in [(False, 'dark', False), (True, 'light', True)]:
        with isolated(browser) as p:
            p.set_default_timeout(4000)
            p.set_viewport_size(dict(width=320 if lang else 412, height=740))
            p.emulate_media(reduced_motion='reduce' if reduced else 'no-preference')
            p.evaluate("([lang,theme])=>{en=lang;opt.theme=theme;draw()}", [lang, theme])
            p.click('#info')
            p.click('[data-a=prefFind]')
            p.fill('#prefQuery', 'Automatic web' if lang else 'خودکار وب')
            p.click('#prefMatches button')
            row = p.locator('.prefHit:has(#widgetConsent)')
            row.wait_for()
            p.wait_for_timeout(240)
            rect = row.bounding_box()
            assert row.evaluate("""e=>{
                const style=getComputedStyle(e), tint=getComputedStyle(e,'::before');
                return style.outlineStyle==='none' && tint.pointerEvents==='none' &&
                    +tint.opacity>0 && +tint.opacity<0.25 && e.closest('#prefScroll').scrollWidth<=innerWidth
            }""")
            if reduced:
                assert row.evaluate("e=>getComputedStyle(e,'::before').animationName==='none'")
            if os.environ.get('PREF_PREVIEW'):
                p.screenshot(path=theme+'.png')
            p.evaluate('back()')
            assert p.locator('.prefHit').count() == 0
            p.click('#prefMatches button')
            row.wait_for()
            p.wait_for_selector('.prefHit',state='detached')
            assert p.locator('.pref:has(#widgetConsent)').bounding_box() == rect
            assert not p.is_checked('#widgetConsent')
    browser.close()
print('Search highlight OK')
