from pathlib import Path
from playwright.sync_api import sync_playwright
from shutil import which
root=Path('app/src/main/assets')
js=(root/'app.js').read_text()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=which('google-chrome') or which('chromium'),args=['--no-sandbox'])
 for direction,theme in [('rtl','dark'),('ltr','light')]:
  p=b.new_page(viewport=dict(width=360,height=740),device_scale_factor=2)
  errors=[]
  p.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None)
  p.set_content(f'<html dir="{direction}" data-theme="{theme}"><body><div id="themeBody"><div id="fxPreview" style="display:none"></div><div class="coverChoices"></div></div></body></html>')
  for f in ['style.css','themes.css']:p.add_style_tag(content=(root/f).read_text())
  p.add_script_tag(content=js[js.index('function coverModes()'):js.index('const pulseMeter=')]+js[js.index('function coverMiniature('):js.index('function coverControls()')])
  p.evaluate("""()=>{window.L=(a,b)=>document.dir==='rtl'?a:b;
   document.querySelector('.coverChoices').innerHTML=coverModes().map(([v,t])=>'<button data-a="coverStyle">'+coverMiniature(v)+t+'</button>').join('')}""")
  grid=p.locator('.coverChoices')
  icons=grid.locator('.swatch[aria-hidden=true] svg')
  assert icons.count()==16 and len(set(icons.evaluate_all('els=>els.map(e=>e.innerHTML)')))==16
  assert icons.evaluate_all('els=>els.every(e=>e.clientWidth===26 && e.clientHeight===26 && e.getBBox().width>30)')
  assert grid.evaluate('e=>e.scrollWidth<=e.clientWidth')
  assert not errors,errors
  grid.screenshot(path='/tmp/cover676-'+theme+'.png')
 b.close()
