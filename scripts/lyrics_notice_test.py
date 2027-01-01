"""Render the production lyrics dialog with a local-only, synthetic bridge."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

assets = Path(os.getenv('NAVA_ASSETS', Path(__file__).resolve().parents[1] / 'app/src/main/assets')).resolve()
shots = os.getenv('UI_SHOTS_DIR')
fixture = """
window.Nava={network:()=>'online',api:()=>34,jobs:()=>'[]',shared:()=>'',stats:()=>'{}',
  local:()=>'[]',music:()=>{},cancelLyrics:()=>{}};
localStorage.setItem('autoLyrics651','true');
window.requests=[];
window.Nava.request=(id,url,kind)=>{requests.push({id,url,kind})};
"""


def scenario(browser, width, height, english, theme):
    p = browser.new_page(viewport=dict(width=width, height=height), is_mobile=True, has_touch=True)
    p.set_default_timeout(6500)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.route('https://**', lambda r: r.abort())
    p.route('http://**', lambda r: r.abort())
    p.add_init_script(fixture + 'localStorage.setItem("en","' + str(english).lower() + '");')
    ev = p.evaluate

    def wait_count(count):
        for _ in range(120):
            if ev('requests.length') == count:
                return
            p.wait_for_timeout(40)
        raise AssertionError((count, ev('requests.length'), errors))

    def shot(name):
        if shots:
            p.screenshot(path=str(Path(shots) / (name + '-' + str(width) + '.png')))

    def check_field(selector):
        field = p.locator(selector)
        size = field.evaluate('el => [el.offsetWidth, el.offsetHeight]')
        field.tap()
        if selector == '#lyTitle':
            field.fill('')
            shot('search')
        # A separate outline gets clipped by the scroll container on both sides.
        assert field.evaluate("""(el, size) => {
          const s = getComputedStyle(el), r = el.getBoundingClientRect();
          const box = document.querySelector('#lyLines').getBoundingClientRect();
          return document.activeElement === el && s.outlineStyle === 'none' &&
            s.borderTopWidth === '1px' && s.boxShadow === 'none' && s.borderTopStyle === 'solid' &&
            r.left >= box.left && r.right <= box.right &&
            el.offsetWidth === size[0] && el.offsetHeight === size[1];
        }""", size), selector

    try:
        p.goto((assets / 'index.html').as_uri())
        p.wait_for_selector('body.rendered21')
        ev("""([english,theme])=>{
          en=english;car=false;
          Object.assign(opt,{theme,styleMode:theme==='light'?'custom':'classic',hue:166});
          draw();
          window.item={title:'Beem',artist:'Test Group',key:'file:01',album:'Box',duration:180000,
              ms:35500,playing:true,count:1,index:0,ready:true,pointA:-1,pointB:-1};
          const rows=Array.from({length:6},(_,i)=>'Sample row '+i+' with text for recording agreement check '+String.fromCharCode(i+65));
          window.matchFixture={id:345,trackName:item.title,artistName:item.artist,albumName:item.album,duration:180,
            syncedLyrics:rows.map((s,i)=>'[0'+(i>>1)+':'+(i%2?'30':'00')+'.00]'+s).join('\\n')};
          mount(item);showPlayer()
        }""", [english, theme])
        assert ev("!!$('#lyGuide') && get('lyricGuideSeen',false) && !$('#lyFound')")
        wait_count(1)
        assert ev("!$('#lyFound') && requests[0].kind==='lyrics'")
        ev("answer(requests[0].id,JSON.stringify(matchFixture),'')")
        p.wait_for_selector('#lyFound')
        p.wait_for_timeout(410)
        shot('found')
        assert ev("!$('#lyGuide') && document.querySelectorAll('.lyricNotice').length===1")
        assert ev("""()=>{
          const a=$('.lyrics8').getBoundingClientRect(),b=$('#lyFound').getBoundingClientRect();
          return b.left>=0 && b.top>=0 && b.right<=innerWidth && b.bottom<=innerHeight &&
            Math.abs(b.right-24-a.left-a.width/2)<3 && (b.bottom<=a.top+4||b.top>=a.bottom-4) &&
            getComputedStyle($('#lyFound button')).backgroundImage.includes('linear-gradient')
        }""")
        assert ev("$('#lyFound').innerText.trim()") == ('Lyrics found' if english else 'متن آهنگ پیدا شد')
        p.tap('#lyFound button')
        p.wait_for_selector('#lyLines.hasLines')
        p.wait_for_timeout(480)
        shot('lyrics')
        assert ev("""()=>{
         const tools=$('#lyTools'),box=tools.getBoundingClientRect(),keys=Array.from(tools.children);
         return !$('#lyFound') && requests.length===1 && keys.length===5 && tools.scrollWidth<=tools.clientWidth+1 &&
          keys.every(b=>b.offsetHeight>=44 && b.scrollWidth<=b.clientWidth+1 &&
           b.getBoundingClientRect().left>=box.left && b.getBoundingClientRect().right<=box.right &&
           b.querySelector('svg path').getAttribute('d')!=='undefined') &&
           $('#lyOrigin').textContent==='LRCLIB' && $('#lyHead').scrollWidth<=$('#lyHead').clientWidth+1
        }""")
        ev("$('#lyName').textContent='عنوان طولانی برای بررسی عرض پنجره '.repeat(5)")
        assert ev("$('#lyHead').scrollWidth<=$('#lyHead').clientWidth+1")
        p.tap('#lyTools [data-v="search:"]')
        check_field('#lyTitle')
        check_field('#lyArtist')
        p.tap('#lyTools [data-v="link:"]')
        check_field('#lyLink')
        p.tap('#lyTools [data-v="edit:"]')
        check_field('#lyEdit')
        p.tap('#lyHead [data-a=later]')
        ev("paint(true);presentLyricNotice()")
        assert ev("!$('#lyFound')")
        if width == 360:
            ev("mount({...item,key:'file:02'});")
            wait_count(2)
            ev("mount({...item,key:'file:03'});answer(requests[1].id,JSON.stringify(matchFixture),'')")
            assert ev("!$('#lyFound')")
            wait_count(3)
            ev("answer(requests[2].id,'','HTTP 429')")
            p.wait_for_timeout(150)
            assert ev("!$('#lyFound')")
        assert not errors, errors
    except Exception:
        shot('error')
        raise
    finally:
        if errors:
            print('Page errors', errors)
        p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROME') or None)
        for args in [(360, 800, False, 'dark'), (320, 620, True, 'light'),
                     (390, 844, False, 'light'), (740, 360, True, 'dark')]:
            scenario(browser, *args)
            print('Checked lyrics at', *args)
        browser.close()
