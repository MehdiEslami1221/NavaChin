"""Offline checks for the two Eco files and a compact Persian layout."""
import os
from playwright.sync_api import sync_playwright
from graphite_test import bridge, assets, player

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'))
    for width in (320, 360, 390, 412):
        page = browser.new_page(viewport=dict(width=width, height=780), is_mobile=True, offline=True)
        page.add_init_script(bridge)
        page.goto((assets.resolve()/'index.html').as_uri())
        page.wait_for_selector('body.rendered21')
        ev = page.evaluate
        ev("document.fonts.ready")
        assert ev("""[...document.fonts].filter(f=>f.family==='IRANSansX'&&f.status==='loaded').length===2""")
        assert ev("""document.body.scrollWidth<=innerWidth &&
           [...document.querySelectorAll('nav button,.tools13 button')].every(b=>b.scrollWidth<=b.clientWidth+1)""")
        ev(player)
        for car_mode in (False, True):
            ev("v=>{car=v;showPlayer()}", car_mode)
            page.wait_for_timeout(340)
            assert ev("""getComputedStyle($('#songtitle')).fontWeight==='600' &&
              getComputedStyle($('.chosenMode')).fontWeight==='600' &&
              getComputedStyle($('.switcher button:not(.chosenMode)')).fontWeight==='500' &&
              dialog.scrollWidth<=innerWidth+1""")
        ev("dialog.close();settings('player')")
        assert ev("parseFloat(getComputedStyle($('.prefName small')).fontSize)>=12 && dialog.scrollWidth<=innerWidth+1")
        print('Typography passed',width)
        page.close()
    browser.close()
