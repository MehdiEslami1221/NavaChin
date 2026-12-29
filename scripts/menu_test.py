"""Check mixed-script picker labels, spacing, selection and virtual scrolling."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME') or None)
    p = browser.new_page(viewport={'width': 360, 'height': 780},has_touch=True,is_mobile=True)
    errors=[]
    p.set_default_timeout(3400)
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.add_init_script("""window.calls=[];window.perms={mic:'ask',alerts:'ask'};
      window.Nava={network:()=>'online',api:()=>34,jobs:()=>'[]',shared:()=>'',stats:()=>'{}',
      permissionState:k=>perms[k],managePermission:k=>calls.push(k),
      pick:()=>calls.push('pick'),findSong:()=>calls.push('speech')}""")
    p.goto((root/'app/src/main/assets/index.html').as_uri())
    p.wait_for_selector('body.rendered21')
    ev=p.evaluate
    for rtl in [True,False]:
        ev("rtl=>{en=!rtl;draw();settings()}",rtl)
        for width in [320,380,430]:
            p.set_viewport_size({'width':width,'height':750})
            for key in ['voiceLang','lang','exitMode','quality','parallel','depth','group']:
                p.tap('#'+key)
                p.wait_for_timeout(115)
                data=ev("""()=>[...pane.querySelectorAll('[role=option]')].map(b=>{
                  const label=b.querySelector('bdi').getBoundingClientRect(),mark=b.querySelector('.choiceMark').getBoundingClientRect();
                  const r=b.getBoundingClientRect();
                  return [en?label.left:label.right,mark.left,r.top,r.height,b.scrollWidth-b.clientWidth]
                })""")
                assert len(data)>1 and all(abs(x[0]-data[0][0])<1 and x[1]==data[0][1] and x[4]<=1 for x in data),(rtl,key,data)
                assert abs(data[1][2]-data[0][2]-data[0][3]-8)<1
                assert ev("pane.querySelectorAll('[aria-selected=true]').length===1")
                if os.getenv('PREVIEW') and width==380 and key in ['voiceLang','exitMode']:
                    p.wait_for_timeout(200)
                    p.screenshot(path=key+str(rtl)+'.jpg')
                ev('hidePane()')
        p.tap('#voiceLang')
        p.tap('#choicePane [aria-selected=false]')
        p.tap('#voiceLang')
        assert ev("pane.querySelector('[aria-selected=true]').dataset.option===$('#voiceLang').selectedIndex.toString()")
        ev('hidePane();dialog.close()')
    ev("""()=>{const s=document.createElement('select');s.id='phoneFolder';
      for(let i=0;i<500;i++)s.add(new Option('Folder '+i,i));
      document.body.append(s);optionsFor(s)}""")
    ev("pane.querySelector('.optionRows').scrollTop=28000")
    p.wait_for_timeout(200)
    assert p.locator('[data-option="499"]').count()==1
    p.fill('.choiceSearch','Folder 411')
    p.tap('[data-option="411"]')
    assert ev("$('#phoneFolder').selectedIndex===411")
    assert not errors,errors
    print('Mixed labels, selection, spacing, search and scrolling passed')
