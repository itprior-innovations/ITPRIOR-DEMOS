import sys,glob,os,re
from PIL import Image
d=sys.argv[1]
js=open('main.js').read()
add=[]
for f in sorted(glob.glob(d+'/*.webp')):
    n=os.path.basename(f)[:-5]
    slug=n.lower()
    out=f'assets/img/gen/{slug}.webp'
    im=Image.open(f).convert('RGB').resize((640,640),Image.LANCZOS); im.save(out,'WEBP',quality=80)
    name=n.replace('_',' ')
    if f"'{name}'" not in js.split('const PHOTOS = {')[1].split('};')[0]:
        add.append(f"    '{name}': '{out}',\n"); print('wired',name)
if add:
    js=js.replace('  const PHOTOS = {\n','  const PHOTOS = {\n'+''.join(add),1); open('main.js','w').write(js)
