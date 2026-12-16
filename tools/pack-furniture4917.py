"""Pack four actually rendered orthographic views into one static sprite sheet per finish.
Run: GOLD_RUSH_RENDER_DIR=/tmp/gr4917 python tools/pack-furniture4917.py
Before Blender rendering, extract material swatches from materials-4916.webp into the render directory.
"""
import os,json
from pathlib import Path
from PIL import Image,ImageFilter
import numpy as np
ROOT=Path(__file__).resolve().parents[1]
OUT=Path(os.environ.get('GOLD_RUSH_RENDER_DIR','/tmp/gr4917'))
DEST=ROOT/'assets/furniture'
DEST.mkdir(exist_ok=True)
CELL=128
names=(OUT/'names.txt').read_text().splitlines()
views=[Image.open(OUT/f'view{i}.png').convert('RGBA') for i in range(4)]
assert all(im.size==views[0].size for im in views),'Render all 4 orientations first.'
rawcell=views[0].width//6
meta={};tiles={}
for i,k in enumerate(names):
 crops=[]
 for im in views:
  c=im.crop((i%6*rawcell,i//6*rawcell,(i%6+1)*rawcell,(i//6+1)*rawcell))
  bbox=c.getchannel('A').point(lambda n:255 if n>12 else 0).getbbox();assert bbox,k
  c=c.crop(bbox);crops.append(c)
 # align baseline + uniform scale across the four views
 maxw=max(c.width for c in crops);maxh=max(c.height for c in crops);scale=min((CELL-4)/maxw,(CELL-4)/maxh,1.0)
 w=max(1,round(maxw*scale));h=max(1,round(maxh*scale));meta[k]=[i,w,h]
 tiles[k]=[]
 for crop in crops:
  crop=crop.resize((max(1,round(crop.width*scale)),max(1,round(crop.height*scale))),Image.Resampling.LANCZOS)
  tile=Image.new('RGBA',(CELL,CELL))
  tile.alpha_composite(crop,((CELL-crop.width)//2,CELL-2-crop.height))
  tiles[k].append(tile)

def recolor(im,k,tone):
 if tone==1:return im
 arr=np.array(im);rgb=arr[:,:,:3].astype(np.float32)/255
 mx=rgb.max(axis=2);mn=rgb.min(axis=2);ch=mx-mn
 # Teal material (not foliage, trim or brass), hue preserving light/shadow.
 mask=(rgb[:,:,2]>rgb[:,:,0]*1.14)&(rgb[:,:,1]>rgb[:,:,0]*1.15)&(ch>.10)&(arr[:,:,3]>0)
 l=(.299*rgb[:,:,0]+.587*rgb[:,:,1]+.114*rgb[:,:,2])
 pal={0:(1.13,.54,.62),2:(.69,.69,1.15),3:(1.28,.91,.39)}[tone]
 colored=np.stack([np.clip(l*x+(.09 if x>1 else .02),0,1) for x in pal],axis=-1)
 rgb[mask]=colored[mask]
 if k in ['table','desk','cabinet','radio','clock']:
  woodmask=(rgb[:,:,0]>rgb[:,:,1]*1.17)&(rgb[:,:,1]>rgb[:,:,2]*1.14)&(ch>.12)&(arr[:,:,3]>0)
  mult={0:(1.12,.83,.83),2:(.78,.78,1.05),3:(1.1,1.03,.77)}[tone]
  rgb[woodmask]=np.clip(rgb[woodmask]*mult,0,1)
 arr[:,:,:3]=(rgb*255).astype('uint8')
 return Image.fromarray(arr,'RGBA')
for tone in [1]:
 atlas=Image.new('RGBA',(CELL*4,CELL*len(names)))
 for i,k in enumerate(names):
  for j,tile in enumerate(tiles[k]):
   atlas.alpha_composite(recolor(tile,k,tone),(j*CELL,i*CELL))
 atlas.save(DEST/f'room3d-{tone}-4917.webp',quality=84,method=2,exact=False)
(ROOT/'furniture-meta4917.js').write_text('export const spriteCell4917='+str(CELL)+';\nexport const spriteMeta4917='+json.dumps(meta,separators=(',',':'))+';\n')
# preview for QA (not shipped)
canvas=Image.new('RGBA',(CELL*4,CELL*len(names)), '#342b41')
for k,(i,_,_) in meta.items():
 for j,t in enumerate(tiles[k]):canvas.alpha_composite(t,(CELL*j,CELL*i))
canvas.convert('RGB').save(OUT/'sprite-preview.jpg')
