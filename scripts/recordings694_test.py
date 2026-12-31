"""Offline regression for player queues embedded in a single recording page."""
import os
from playwright.sync_api import sync_playwright
from search678_test import isolated, wait_until

fixture = r"""() => {
 const home='https://behmusics.com/', url=home+'post/first/';
 const entry=(id,t,a)=>({id,t,a,url:home+'post/'+id+'/',src128:'/media/'+id+'[128].mp3',src320:'/media/'+id+'[320].mp3'});
 const song=entry('first','شب روشن (بی کلام)','هنرمند اول');
 const more=entry('second','روز آبی (بی‌کلام)','هنرمند دوم');
 const unrelated=Array.from({length:20},(_,i)=>entry('other-'+i,'ترانه '+i,'نام '+i));
 const button=item=>"<button data-bm-playtrack='"+JSON.stringify(item)+"'></button>";
 const queue=items=>'<script id="bm-player-data">'+JSON.stringify({queue:items})+'</script>';
 const schema=o=>'<script type="application/ld+json">'+JSON.stringify(o)+'</script>';
 const record=item=>({'@type':'MusicRecording',name:item.t,byArtist:[{name:item.a}],audio:{contentUrl:item.src320,bitrate:320}});
 const detail=item=>schema(record(item))+'<h1>'+item.t+'</h1>'+button(item)+button(item)+
  button(unrelated[0])+button(more)+queue(unrelated);
 const term='موسیقی بی کلام';
 const read=(html,location=url,q=term)=>pageTracks(html,location,q).found;
 const main=read(detail(song)), listing=read(button(song)+button(more)+queue(unrelated),home+'?s=test');
 const fromSchema=read(schema(record(more)));
 const mix=read(schema(record(song))+'<a data-track-url="/media/other.mp3" data-track-artist="سوم" data-track-title="قطعه سوم"></a>',url,'');
 const categories=read('<a rel="category tag">بی کلام</a><a href="/Test - Vocal.mp3">x</a><a href="/Test - Echo (Bikalam).mp3">x</a>',home+'?s=test');
 const cases=[main.length===1&&main[0].title===song.t&&main[0].artist===song.a&&Object.keys(main[0].links).length===2,
  listing.length===2&&listing[1].title===more.t,read(queue(unrelated),home+'?s=test','').length===0,
  read(detail(song),url,'').length===1,fromSchema.length===1&&fromSchema[0].artist===more.a,
  mix.some(t=>t.title==='قطعه سوم'&&t.artist==='سوم')&&mix.some(t=>t.title===song.t),
  categories.length===1&&categories[0].title.includes('Echo'),
  !genreMatch13(term,'Piano feat. Guest')&&['Bikalam','بی‌کلام','Instrumental','بدون کلام'].every(k=>genreMatch13(term,k))];
 const base=Nava.request;
 Nava.request=(id,u,probe)=>{
  const path=new URL(u);
  if(probe||path.hostname!=='behmusics.com')return base(id,u,probe);
  const html=path.pathname==='/'?'<h2><a href="/post/first/">شب روشن بی کلام</a></h2><h2><a href="/post/second/">روز آبی بی کلام</a></h2>'+queue(unrelated):
   path.pathname==='/post/first/'?detail(song):path.pathname==='/post/second/'?detail(more):'';
  setTimeout(()=>answer(id,html,'','html'),3)
 };
 query=term;begin(true);
 return {cases,main:main.length}
}"""

if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROME") or None)
        with isolated(browser) as p:
            summary = p.evaluate(fixture)
            print(summary)
            assert all(summary['cases']), summary
            wait_until(p, '!!result&&!run')
            rows = p.evaluate("visible().map(t=>[t.title,t.artist,t.cat,Object.keys(t.links).length])")
            assert sorted(rows) == sorted([['شب روشن (بی کلام)','هنرمند اول',10,2],['روز آبی (بی‌کلام)','هنرمند دوم',10,2]]), rows
            assert p.evaluate("audit.requests.filter(x=>x.probe).length===4")
            print("Two recordings, four unique quality probes, no background queue", rows)
        browser.close()
