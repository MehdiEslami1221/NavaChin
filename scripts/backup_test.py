"""Exercise both guide languages and the JSON boundary without real user files."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME') or None)
    p = browser.new_page(viewport={'width': 360, 'height': 720})
    p.set_default_timeout(3000)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.add_init_script("""window.Nava={network:()=>'online',api:()=>34,jobs:()=>'[]',
        shared:()=>'',stats:()=>'{}',backup:value=>window.payload=value}""")
    p.goto((Path(os.getenv('NAVA_ASSETS',root/'app/src/main/assets')).resolve()/'index.html').as_uri())
    p.wait_for_selector('body.rendered21')
    p.evaluate("sources=['https://example.org/music?secret=123'];opt.folder='Car';settings('voice')")
    for lang,phrase in [('en-US','Next'),('fa-IR','بعدی')]:
        p.select_option('#voiceLang',lang)
        p.click('[data-a=guide]')
        assert phrase in p.inner_text('.phrases')
        p.click('[data-a=later]')
    p.evaluate("openPref('help')")
    p.click('[data-pref-panel=help] [data-a=about]')
    p.click('#accessDialog [data-a=privacy]')
    assert 'mage.code' in p.inner_text('#accessDialog')
    p.click('[data-a=later]')
    p.evaluate("openPref('backup');save('offlineFolders',[JSON.stringify({layout:'compact',columns:3})])")
    p.click('[data-a=exportPrefs]')
    p.check('#backupChoices input[value=offline]')
    # This fixture has no native knowledge store.
    p.uncheck('#backupChoices input[value=knowledge]')
    p.click('[data-a=allowAccess]')
    assert 'secret' not in p.evaluate('payload')
    assert p.evaluate("JSON.parse(payload).parts.offline.prefs.layout==='compact'")
    p.evaluate("sources=['https://example.com/'];opt.folder='New';save('offlineFolders',['{}'])")
    assert p.evaluate("phonePrefs().layout==='list'")
    bad_layout=p.evaluate("()=>{const v=JSON.parse(payload);v.parts.offline.prefs.layout='unknown';return JSON.stringify(v)}")
    for invalid in ['{}','{"format":"wrong"}','bad json',bad_layout,p.evaluate("payload.replace('https:', 'javascript:')"),p.evaluate("payload.replace('Car','../other')")]:
        p.evaluate('x=>backupResult(x)',invalid)
        assert not p.is_visible('[data-a=allowAccess]')
        p.click('[data-a=later]')
    p.evaluate('backupResult(payload)')
    p.click('[data-a=later]')
    assert p.evaluate("opt.folder==='New'&&sources.length===1")
    p.evaluate("backupResult(payload)")
    p.click('[data-a=allowAccess]')
    for _ in range(100):
        if p.evaluate("opt.folder==='Car' && sources.length===2"): break
        p.wait_for_timeout(50)
    assert p.evaluate("opt.folder==='Car'&&sources.join(',')==='https://example.com/,https://example.org/music'")
    p.reload()
    p.wait_for_selector('body.rendered21')
    assert p.evaluate("opt.folder==='Car'&&sources.length===2 && phonePrefs().layout==='compact'")
    assert not errors,errors
    print('Voice guide, privacy, sanitization, cancel, merge and reload passed')
    browser.close()
