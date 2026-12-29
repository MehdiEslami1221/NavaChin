"""Check the menu, glyph space and selection without replacing the list."""
from graphite_test import bridge, assets, results_fixture, os, sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME') or None)
    for width in (320, 390):
        page = browser.new_page(viewport=dict(width=width, height=800), is_mobile=True, has_touch=True)
        page.add_init_script(bridge)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto((assets.resolve() / 'index.html').as_uri())
        page.wait_for_selector('body.rendered21')
        ev = page.evaluate
        ev(results_fixture)
        ev("""Array.from(tracks.values()).forEach((t,i)=>{
            t.title=i%2?'گوگوش':'Googoosh'; t.artist=i%2?'Googoosh':'گوگوش'
        });go(4)""")
        page.wait_for_selector('.songs .rowArrow')
        assert ev("""[...document.querySelectorAll('.songs :is(.rowName,.rowArtist) bdi')].every(
            e=>e.scrollWidth<=e.clientWidth+1&&e.scrollHeight<=e.clientHeight+1)""")
        key = ev("window.rowsBefore=$('.songs');$('.songs .song').dataset.song16")
        page.locator('.songs .rowArrow').first.tap()
        for action in ('one','addSong','rowDetails'):
            assert page.locator('#choicePane [data-a='+action+']').is_visible(), action
        page.tap('#choicePane [data-a=rowDetails]')
        assert ev("dialog.open&&dialog.dataset.key") == key
        ev("dialog.close();toggleResult(visible()[0].key)")
        assert ev("rowsBefore===$('.songs')&&$('.songs .chosen .markTrack').ariaChecked==='true'")
        assert not errors, errors
        print('Rows and actions passed', width)
        page.close()
    browser.close()
