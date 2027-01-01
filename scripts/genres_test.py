"""Check home genre artwork, accessible labels and discovery targets offline."""
from graphite_test import assets, bridge, os, sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME') or None)
    for width in (320, 360, 390, 600):
        for english in (False, True):
            page = browser.new_page(viewport=dict(width=width, height=850), is_mobile=True, has_touch=True)
            page.route('https://**', lambda r: r.abort())
            page.add_init_script(bridge + "localStorage.en='" + str(english).lower() + "'")
            page.goto((assets.resolve()/'index.html').as_uri())
            page.wait_for_selector('body.rendered21')
            page.evaluate("document.fonts.ready")
            page.evaluate("async()=>{const img=new Image();img.src='genres.webp';await img.decode()}")
            buttons = page.locator('.genre13')
            assert buttons.count() == 6
            labels = (['Pop','Instrumental','Folk','Traditional','Remix','Maddahi']
                      if english else ['پاپ','بی‌کلام','محلی','سنتی','ریمیکس','مداحی'])
            expected = (['Pop','Instrumental','Folk','Traditional','Remix','Nohe']
                        if english else ['پاپ','بی کلام','محلی','سنتی','ریمیکس','نوحه'])
            assert buttons.locator('b').all_text_contents() == labels
            assert buttons.evaluate_all("bs=>bs.map(b=>b.dataset.v)") == expected
            assert buttons.evaluate_all("""bs=>bs.every(b=>b.dataset.a==='discover11' &&
              b.innerText.trim() && b.clientWidth>=48 && b.clientHeight>=48 &&
              b.scrollWidth<=b.clientWidth+1 && b.scrollHeight<=b.clientHeight+1 &&
              getComputedStyle(b.firstChild,'::before').backgroundImage.includes('genres.webp'))""")
            if os.getenv('UI_SHOTS_DIR'):
                page.locator('.covers13').evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
                page.wait_for_timeout(350)
                page.locator('.covers13').screenshot(path=f"{os.environ['UI_SHOTS_DIR']}/genres-{width}-{english}.png")
            if width == 360:
                page.evaluate("Nava.network=()=>'offline'")
                for i,term in enumerate(expected):
                    buttons.nth(i).tap()
                    page.wait_for_selector('#modeBody #q')
                    assert page.locator('#modeBody #q').input_value() == term
                    assert page.evaluate('query') == term
                    assert page.evaluate('(run || result).info5.category') == [0,2,3,4,1,5][i]
                    page.evaluate('go(0)')
            page.close()
            print('PASS', width, english)
    browser.close()
