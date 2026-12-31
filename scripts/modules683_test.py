"""Run against APK assets with CHROME and NAVA_ASSETS. Synthetic bridge only."""
from search678_test import isolated, sync_playwright, os

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROME'))
    with isolated(browser) as page:
        page.evaluate("""() => {
          window.fireAction=(a,v='')=>{
            const b=document.createElement('button');
            b.dataset.a=a; b.dataset.v=v;
            document.body.append(b); b.click(); b.remove();
          };
          Nava.permissionState=()=>'on';
          Nava.scanPhone=()=>phonePage('[true,[]]');
          Nava.action=(op,id)=>audit.operations.push(op+'-'+id);
        }""")
        js = page.evaluate
        assert js("fireAction('go','3');tab===3")
        assert js("fireAction('qFind');queueSearch")
        assert js("back();!queueSearch && tab===3")
        assert js("fireAction('pause','test');audit.operations.includes('pause-test')")
        assert js("fireAction('go','0');tab===0")
        assert js("fireAction('phoneMusic');dialog.open && !!$('#phoneRows') && !phoneBusy")
        assert js("dialog.querySelectorAll('[data-a=deviceView]')[1].click();phoneCfg.view==='folders'")
        js("back()")
        assert js("now={key:'fixture',title:'Fixture',artist:'Test',duration:120000};fireAction('fullPlayer');dialog.open && dialog.classList.contains('screen')")
        assert js("dialog.querySelector('[data-a=drive]').click();car && dialog.classList.contains('driving')")
        assert js("dialog.querySelector('[data-a=normal]').click();!car && !dialog.classList.contains('driving')")
    browser.close()
print('Download actions, Back, phone folders and both player modes passed')
