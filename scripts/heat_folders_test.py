"""Simulated Android power flags, launch effects, offline folders and launcher resources."""
import os
from pathlib import Path
import shutil
import tempfile
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1] / "app/src/main"
with tempfile.TemporaryDirectory() as directory, sync_playwright() as pw:
    assets = Path(directory) / "assets"
    shutil.copytree(os.getenv("NAVA_ASSETS", root/"assets"), assets)
    samples = assets / "widget-preview"
    samples.mkdir(exist_ok=True)
    for name in ("voice", "deck", "lists"):
        shutil.copyfile(root/f"res/drawable-nodpi/preview_{name}.png", samples/f"{name}.png")
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME") or None)
    for lang, width in [("fa",390), ("en",320)]:
        page = browser.new_page(viewport={"width":width, "height":820}, is_mobile=True,has_touch=True)
        page.set_default_timeout(3900)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.add_init_script("""window.flags=0;window.pinned=[];
          window.rows=['بی کلام','ریمیکس','سایر','سنتی','صلوات حضرت فاطمه','ADM','Samsung Messages','Download','مورد علاقه'].map((f,i)=>({
           folder:f+'/',title:'Track '+i,key:'file:'+i,volume:'external_primary',filename:i+'.mp3',duration:90000,size:3000000}));
          window.Nava={network:()=>'online',api:()=>34,jobs:()=>'[]',stats:()=>'{}',shared:()=>'',
            local:()=>'[]',music:()=>{},powerLimits:()=>flags,permissionState:()=>'on',
            pin:type=>pinned.push(type),scanPhone:()=>phonePage(JSON.stringify([true,rows]))}""")
        page.goto((assets/"index.html").as_uri())
        page.wait_for_selector("body.rendered21")
        ev = page.evaluate

        def shot(name):
            if os.getenv("PREVIEW"):
                page.wait_for_timeout(330)
                page.screenshot(path=f"check9-{lang}-{name}.png")

        def flags(value):
            ev("v=>{window.flags=v;refreshPower6()}", value)

        for value in (1, 2, 4):
            flags(value)
            assert ev("launchBrand(true)")
            ev("launchBrand(false)")
        flags(0)
        assert ev("launchBrand(true)")
        ev("launchBrand(false)")
        ev("v=>{en=v;opt.theme=v?'light':'dark';draw();go(0);settings()}",lang=="en")
        ev("$('#quality').value='320'")
        for value in (0, 2, 4):
            flags(value)
            assert not page.is_visible("#heatNotice") and ev("!heatActive")
        flags(1)
        assert page.is_visible("#heatNotice") and page.is_checked("#heatLimit") and ev("economy6&&!canSlide()")
        shot("hot")
        page.click("#heatLimit")
        assert ev("!motionEco && canSlide() && !economy6 && searchBudget()===28")
        flags(3)
        assert ev("!$('#heatLimit').checked && motionEco && economy6")
        flags(1)
        assert ev("canSlide() && !$('#heatLimit').checked")
        ev("settings()")
        assert not page.is_checked("#heatLimit")
        flags(0)
        assert not page.is_checked("#heatLimit") and ev("!economy6 && !motionEco")
        flags(17)
        assert not page.is_checked("#heatLimit") and ev("canSlide() && searchBudget()===28")
        page.click("#heatLimit")
        assert page.is_checked("#heatLimit") and ev("!canSlide() && searchBudget()===14")
        ev("$('#quality').value='320'")
        flags(0)
        assert page.input_value("#quality")=="320"
        ev("document.querySelector('[data-a=pinWidget]').closest('section').scrollIntoView({block:'start',behavior:'instant'})")
        # Widget artwork now loads on demand in the confirmation dialog.
        assert not page.locator('.widgetSample').count()
        for index,key in enumerate(('voice','deck','lists')):
            page.click(f'[data-a=pinWidget][data-v="{key}"]')
            image=page.locator('#accessDialog .widgetSample')
            image.wait_for(state='visible')
            image.evaluate('img=>img.decode()')
            assert image.evaluate('(img,key)=>img.naturalWidth>0 && img.src.endsWith("/"+key+".png")',key)
            assert ev('pinned.length')==index
            if key=='deck':shot('widgets')
            page.click('#accessDialog [data-a=allowAccess]')
        assert ev("pinned.join(',')==='voice,deck,lists'")
        ev("dialog.close()")
        page.locator("[data-a=phoneMusic]").first.click()
        assert ev("""()=>{
          const key=v=>document.querySelector('.phoneChips [data-v='+v+']');
          key('long').click();
          const first=key('long').tabMotion;
          if(first?.effect.pseudoElement!=='::before'||!$('#phoneRows').reveal)return false;
          first.pause();first.currentTime=85;
          key('liked').click();
          return first.playState==='idle'&&key('liked').tabMotion?.playState==='running'&&
           $('.phoneChips [aria-pressed=true]')===key('liked')&&!deviceFiltered.length
        }""")
        page.emulate_media(reduced_motion="reduce")
        ev("$('.phoneChips [data-v=all]').click()")
        assert ev("!$('.phoneChips [data-v=all]').tabMotion && deviceFiltered.length===9")
        page.emulate_media(reduced_motion="no-preference")
        page.click("[data-a=deviceView][data-v=folders]")
        page.wait_for_selector(".phoneTile")
        shot("grid")
        assert page.locator(".folderBand").count()==3
        assert ev("""[...document.querySelectorAll('.folderBand')].every(b=>b.children.length===3&&
            [...b.children].every(c=>c.querySelector('.tileMore').getBoundingClientRect().bottom<=b.getBoundingClientRect().bottom+1))""")
        assert ev("$('#phoneRows').scrollWidth<=$('#phoneRows').clientWidth && $('.folderArt svg').getBBox().width>800")
        page.locator(".tileMore").first.click()
        page.locator('[data-a=folderOp][data-v^=pin]').first.click()
        assert ev("phoneGroups[0].pin")
        before=ev("getComputedStyle($('#folderFront stop')).stopColor")
        ev("opt.styleMode='ramadan';Themes.apply()")
        assert ev("getComputedStyle($('#folderFront stop')).stopColor")!=before
        shot("accent")
        page.locator(".tileMain").first.click()
        assert ev("!!phoneFolder && deviceFiltered.length===1")
        ev("""rows.push({...rows[0],key:'file:99',volume:'external_card'});
          for(let i=10;i<170;i++)rows.push({...rows[0],key:'file:'+i,folder:'Albums/'+i+'/'});
          startPhone();phoneNavigate('folders')""")
        assert ev("phoneGroups.filter(x=>x.ambiguous).length===2 && $('#phoneRows').scrollHeight>4000")
        ev("$('#phoneRows').scrollTop=99999")
        page.wait_for_timeout(260)
        assert ev("!!document.querySelector('[data-a=deviceOpen][data-v=\"'+(phoneGroups.length-1)+'\"]')")
        ev("phoneCfg.columns=2;filterPhone()")
        assert ev("$('.folderBand').children.length===2")
        assert not errors, errors
        print(lang, "heat cycle, independent power limits, 3 previews, menu, themes, duplicate names and scrolled grids passed")
        page.close()
    browser.close()
