"""Static checks for RemoteViews resources. Does not emulate a launcher."""
import re
from pathlib import Path
import xml.etree.ElementTree as ET
main=Path(__file__).resolve().parents[1]/'app/src/main'
res=main/'res'
a='{http://schemas.android.com/apk/res/android}'
ids=set()
for name,cols,rows in [('deck',4,2),('lists',4,1),('voice',3,1)]:
 provider=ET.parse(res/'xml'/('widget_'+name+'.xml')).getroot()
 assert [int(provider.get(a+k)) for k in ['targetCellWidth','targetCellHeight']]==[cols,rows]
 for attr,folder,suffix in [('previewImage','drawable-nodpi','.png'),('previewLayout','layout','.xml'),('initialLayout','layout','.xml')]:
  assert (res/folder/(provider.get(a+attr).split('/')[1]+suffix)).is_file()
 root=ET.parse(res/'layout'/('widget_'+name+'.xml')).getroot()
 content=next(el for el in root if el.get(a+'id')=='@+id/w_root')
 assert content.get(a+'layout_height')=='wrap_content'
 preview=ET.parse(res/'layout'/('preview_'+name+'.xml')).getroot()
 assert preview.get(a+'src')==provider.get(a+'previewImage')
 names=[x.get(a+'id').split('/')[1] for x in root.iter() if x.get(a+'id')]
 assert len(names)==len(set(names))
 assert all(k in names for k in ('w_root','w_sub','w_title'))
 if name=='deck':
  assert all('w_seek'+str(i) in names for i in range(11))
  assert [int(child.get(a+'layout_height')[:-2]) for child in content if child.tag=='LinearLayout']==[44,30,46,40]
 else:
  assert content[0].get(a+'layout_height')=='46dp'
 ids.update(names)
java=next(main.glob('java/**/Widgets.java')).read_text()
assert set(re.findall(r'R\.id\.(w_\w+)',java))==ids
print('Three widgets, previews, layouts, IDs and 11 seek points checked')
