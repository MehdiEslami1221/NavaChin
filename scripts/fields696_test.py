"""Measure the rendered theme edge of each type of editor with no network access."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from graphite_test import bridge

assets = Path(os.environ["NAVA_ASSETS"]).resolve()


def check_field(page, selector):
    result = page.locator(selector).evaluate("""async input=>{
      const box=input.closest('.bar,.sourceField,.sourceSearch,.create17')||input;
      const probe=document.createElement('span');
      box.parentNode.append(probe);
      const size=[box.offsetWidth,box.offsetHeight].join('/');
      const stages=[];
      for (const active of [false,true]) {
        if(active)input.focus();else document.activeElement.blur();
        await new Promise(requestAnimationFrame);
        probe.style.color='color-mix(in srgb, var(--purple) '+(active?38:17)+'%, transparent)';
        const s=getComputedStyle(box),inner=getComputedStyle(input);
        stages.push({color:s.borderColor,target:getComputedStyle(probe).color,
          edge:s.borderWidth,outline:inner.outlineStyle,shadow:s.boxShadow,
          nested:input!==box&&inner.borderWidth!=='0px',active:document.activeElement===input,
          stable:size===[box.offsetWidth,box.offsetHeight].join('/')});
      }
      probe.remove();return stages
    }""")
    for active, state in enumerate(result):
        assert state['color'] == state['target'] and state['edge'] == '1px', (selector, state)
        assert state['active'] == bool(active) and state['stable'], (selector, state)
        assert not state['nested'] and state['shadow'] == state['outline'] == 'none', (selector, state)
    return result[0]['color']


def exercise(browser, english, theme):
    page = browser.new_page(viewport=dict(width=320, height=660), is_mobile=True, has_touch=True, offline=True)
    page.set_default_timeout(4400)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.add_init_script(bridge + 'Nava.playerPalette=()=>{};')
    page.goto((assets / 'index.html').as_uri())
    page.wait_for_selector('body.rendered21')
    ev = page.evaluate
    ev("""([english,theme])=>{
      en=english;sources=['https://example.test/music'];
      Object.assign(opt,{styleMode:'custom',theme,hue:32});go(1);
    }""", [english, theme])
    assert ev("""()=>{
      const b=$('.findHead .collectionLists'),s=getComputedStyle(b,'::before');
      return b.offsetHeight>=44 && b.querySelector('svg').clientHeight===16 &&
        parseFloat(s.height)<=34 && parseFloat(s.top)>=5 && parseFloat(s.bottom)>=5
    }""")
    accent = check_field(page, '#q')
    ev("opt.hue=187;Themes.apply()")
    assert accent != check_field(page, '#q')
    ev('go(2,false)')
    check_field(page, '#site')
    check_field(page, '#sourceFilter')
    ev('go(4)')
    check_field(page, '#filter')
    page.tap('.libraryPage [data-a=lists]')
    check_field(page, '#listName')
    ev('dialog.close();go(3)')
    page.tap('[data-a=qFind]')
    check_field(page, '#qSearch')
    page.fill('#qSearch', 'test')
    page.tap('#qTools .clearCollection')
    assert ev("queueTerm===''&&document.activeElement===$('#qSearch')")
    page.tap('[data-a=qMore]')
    page.tap('[data-a=qSettings]')
    assert ev("!pane.open&&prefNav.id==='downloads'")
    check_field(page, '#folder')
    page.tap('[data-a=prefFind]')
    check_field(page, '#prefQuery')
    assert not errors, errors
    page.close()
    print("Source target, theme change, composite and standalone fields passed", english, theme)


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROME') or None)
        exercise(browser, False, 'dark')
        exercise(browser, True, 'light')
        browser.close()
