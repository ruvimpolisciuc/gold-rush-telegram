from PIL import Image, ImageDraw, ImageEnhance
import numpy as np
import math, random, pathlib, sys
# Usage: python tools/render-mine4948.py /path/to/approved-pixel-mine.png [--preview].
# Art source: approved six-gallery static pixel-art reference, 1024 x 1536.
ROOT=pathlib.Path(__file__).resolve().parents[1]
if len(sys.argv)<2:raise SystemExit("Pass the approved 1024x1536 source PNG")
SRC=pathlib.Path(sys.argv[1])
source=Image.open(SRC).convert('RGB')
W,H=480,270
A=396
NEAR=Image.Resampling.NEAREST
# Keep the approved pixel art as the terrain vocabulary. Sampling whole distinct
# rooms, then assembling rock, tunnels and veins independently for each depth,
# gives the world matching materials without repainting machinery into the art.
bands=[(427,589,616),(610,772,802),(800,958,982),(980,1129,1154),(1155,1296,1323),(1323,1479,1514)]
# Original natural rock fragments, not rail/platform bands.
rng=random.Random(49348)
rock=Image.new('RGB',(A,352))
patches=[source.crop((0,430,113,584)),source.crop((0,625,112,767)),source.crop((0,360,220,426)),source.crop((732,366,840,432))]
def stone_column(i):
    patch=patches[i%len(patches)]
    col=Image.new('RGB',(74,352))
    y=0
    while y<352:
        shift=rng.randrange(0,3)
        if patch.height>100: top=rng.randrange(0,patch.height-91);piece=patch.crop((0,top,patch.width,top+90))
        else:piece=patch
        tile=piece.resize((74,65+shift*10),NEAR)
        if rng.randrange(2):tile=tile.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
        if rng.randrange(2):tile=tile.transpose(Image.Transpose.FLIP_TOP_BOTTOM)
        col.paste(tile,(0,y));y+=tile.height
    # Desaturate slightly and darken as natural dense stone, avoiding orange wall bands.
    return ImageEnhance.Color(col).enhance(.57)
for i,x in enumerate(range(-18,A,62)):
    col=stone_column(i)
    mask=Image.new('L',col.size,255);md=ImageDraw.Draw(mask)
    for y in range(352):
        edge=7+int(4*math.sin(y*.11+i))
        for xx in range(edge):md.point((xx,y),fill=int(255*xx/max(1,edge)))
    rock.paste(col,(x,0),mask)
soil=source.crop((0,281,845,424)).resize((A,108),NEAR)
rootsoil=source.crop((0,180,845,310)).resize((A,60),NEAR)
shaft=source.crop((843,180,1024,598)).resize((W-A,196),NEAR)
shaft_top=source.crop((843,0,1024,181)).resize((W-A,130),NEAR)
# Natural texture strips are indexed by global depth, not restarted for each image.
def mirror_slice(im,y,h):
    arr=np.asarray(im); tall=arr.shape[0]
    rows=np.arange(y,y+h)%(2*tall-2);rows=np.where(rows<tall,rows,2*tall-2-rows)
    return Image.fromarray(arr[rows].copy())
def underground(y,h):
    a=np.asarray(mirror_slice(rock,y,h)).astype(np.float32)
    b=np.asarray(mirror_slice(soil,y,h)).astype(np.float32)
    t=np.clip((np.arange(y,y+h)-210)/1050,0,1)[:,None,None]
    t=t*t*(3-2*t)
    rgb=b*(1-t)+a*t
    # progressively darker without changes in hue, preserving original rocky stone colors
    shade=np.clip(.94-(np.arange(y,y+h)/27270)*.18,.76,.94)[:,None,None]
    return Image.fromarray(np.clip(rgb*shade,0,255).astype('uint8'))
def apply_room(im,n,r):
    # Original architecture is composed into each floor: every cut has its own
    # geometry and selected wall sections. The opaque walkable ground aligns at y=210.
    # Use randomly paired gallery halves with varying breadth. Blend in dark
    # tunnel center, where the masonry meets organically.
    early=n<=5
    available=[0,1] if n<=17 else [0,1,2,3] if n<=39 else list(range(6))
    # Paired variant choice and slightly changing cut windows generate clearly
    # differing entrances and depth silhouettes while keeping the same hand art.
    ia=available[(n*7+r.randrange(len(available)))%len(available)]
    ib=available[(n*3+r.randrange(len(available)))%len(available)]
    height=r.randrange(130,166)
    if early:height=110+n*7
    # Extract source floor with walkable rail exactly at the expected height.
    def chamber(i,variant):
        top,rail,bot=bands[i]
        left=(205 if i>=4 else 110 if i>=2 else 82)+r.randrange(0,36)
        right=843-r.randrange(0,20)
        # ore and rocks in the leftmost source are not reused; add matching depth-specific
        # ore in the world separately. Exclude the shaft on the right of source.
        crop=source.crop((left,top,right,bot))
        ww=A; upper=height; lower=26
        a=crop.crop((0,0,crop.width,rail-top)).resize((ww,upper),NEAR)
        b=crop.crop((0,rail-top,crop.width,bot-top)).resize((ww,lower),NEAR)
        full=Image.new('RGB',(A,upper+lower));full.paste(a,(0,0));full.paste(b,(0,upper))
        # far right wall in the gallery, blending into shaft
        
        if variant:full=full.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
        return full
    first=chamber(ia,n%3==0)
    second=chamber(ib,n%4==0)
    h=height+26
    ar=np.asarray(first).astype(np.float32);br=np.asarray(second).astype(np.float32)
    mid=r.randrange(170,240)
    fade=np.clip((np.arange(A)-mid+12)/24,0,1)[None,:,None]
    mix=ar*(1-fade)+br*fade
    # Natural inhomogeneous earth/stone, no saturated color grading. Depth is darkened lightly.
    mix*=1-(n/100)*.20
    if early:
        z=(6-n)*.045
        mix=mix*(1-z)+np.array([105,69,44],dtype=np.float32)*z
    room=Image.fromarray(np.clip(mix,0,255).astype('uint8'))
    y=210-height
    # Irregular threshold and overlap between gallery and enclosing rock.
    mask=Image.new('L',(A,h),0);d=ImageDraw.Draw(mask)
    top_edge=[]
    for x in range(0,A+1,8):
        value=int(3+5*math.sin(x*.055+n*1.2)+r.randrange(0,5))
        top_edge.append((x,max(0,value)))
    # leave left border of natural mineral rock breaking into the cave, not a square panel.
    points=top_edge+[(A,h-4),(A-12,h-2),(A-36,h),(28,h),(12,h-6),(0,h-9)]
    d.polygon(points,fill=255)
    im.paste(room,(0,y),mask)
    # A consistent rail surface; place thin rail on floor and rustic sleepers, not on grass.
    d=ImageDraw.Draw(im)
    for x in range(4,A-4,10):
        d.rectangle((x,208,x+6,211),fill=(73,48,34))
        d.line((x+1,208,x+6,208),fill=(159,111,75),width=1)
    d.line((3,209,A-2,209),fill=(182,169,149),width=1)
    d.line((3,211,A-2,211),fill=(81,77,72),width=1)
    # Mix native source rock ore into an exposed left wall. Hand-pixel mineral
    # facets use dark outlines and restrained bright facets, never color the cave.
    ore_bands=[
      ((87,79,73),(121,115,101),(178,167,143)),
      ((45,43,43),(75,74,73),(117,113,108)),
      ((90,66,49),(150,92,51),(230,155,83)),
      ((83,83,80),(139,141,141),(206,209,205)),
      ((83,62,32),(157,114,39),(236,186,78)),
      ((64,76,62),(86,133,96),(172,211,155)),
      ((70,69,84),(105,122,161),(181,209,237)),
      ((73,61,87),(118,98,147),(199,172,220)),
      ((85,49,49),(152,75,67),(227,135,109)),
      ((100,79,52),(182,143,78),(255,225,151))
    ]
    c0,c1,c2=ore_bands[min(9,(n-1)//10)]
    x0=19+r.randrange(0,30); y0=y+r.randrange(18,max(19,height-21)); count=min(8,2+n//18)
    for k in range(count):
        x=x0+r.randrange(-12,16);yy=y0+r.randrange(-17,17)
        s=r.randrange(3,8)+n//35
        # angular mineral embedded in stone with darker lower plane
        pts=[(x-s,yy-1),(x-s//2,yy-s),(x+s//2,yy-s-2),(x+s,yy-1),(x+s//2,yy+s),(x-s//2,yy+s-1)]
        d.polygon(pts,fill=(35,29,30));d.polygon([(px,py+1) for px,py in pts[1:]],fill=c0)
        d.polygon([(x-s+1,yy-1),(x-s//2,yy-s+1),(x+s//2,yy-s-1),(x+1,yy+1)],fill=c1)
        d.polygon([(x-s//2,yy-s+1),(x+s//2,yy-s-1),(x+s//2-1,yy-s+2),(x-2,yy-2)],fill=c2)
        d.point((x,yy-2),fill=c2)
    # Subtle individual stone fragments on the floor.
    for k in range(6+n%7):
        x=r.randrange(8,A-8);yy=r.randrange(212,226)
        d.line((x,yy,x+r.randrange(1,5),yy),fill=(101+r.randrange(0,29),80,66),width=1)

def make_level(n):
    r=random.Random(n*9191+4948)
    global_y=n*H
    im=Image.new('RGB',(W,H))
    if n==0:
        # Put the actual grassy surface at 210, matching character footing.
        landscape=source.crop((0,0,1024,180)).resize((W,122),NEAR)
        sky_col=tuple(int(v) for v in np.asarray(landscape)[2,210])
        d=ImageDraw.Draw(im)
        for y in range(89):
            d.line((0,y,W,y),fill=tuple(max(0,min(255,x+int((89-y)*-.07))) for x in sky_col))
        # flowing cloud details from the reference sky are embedded into the extended upper sky.
        im.paste(landscape,(0,88))
        im.paste(rootsoil,(0,210))
        im.paste(mirror_slice(shaft,0,60),(A,210))
    else:
        im.paste(underground(global_y,H),(0,0))
        apply_room(im,n,r)
        im.paste(mirror_slice(shaft,global_y-210,H),(A,0))
    return im

if '--preview' in sys.argv:
    out=Image.new('RGB',(W*3,H*3))
    for i,n in enumerate([0,1,2,9,10,11,39,40,41]):
        group=i//3;row=i%3
        out.paste(make_level(n),(group*W,row*H))
    out.save(ROOT/'mine4948-preview.png')
else:
    world=Image.new('RGB',(W,H*101))
    preview=Image.new('RGB',(96*11,54*10),(23,18,16))
    out_dir=ROOT/'assets'
    for group in range(11):
        count=min(10,101-group*10)
        sheet=Image.new('RGB',(W*min(5,count),H*math.ceil(count/5)))
        for j in range(count):
            n=group*10+j
            im=make_level(n)
            world.paste(im,(0,n*H))
            sheet.paste(im,((j%5)*W,(j//5)*H))
            preview.paste(im.resize((96,54),NEAR),(n%11*96,n//11*54))
        sheet.save(out_dir/f'mine-panorama-group-{group}-4948.webp',quality=87,method=5)
    preview.save(out_dir/'mine-panorama-preview-4948.webp',quality=82,method=5)
    world.save(ROOT.parent/'GOLD_RUSH_NATURAL_PANORAMA_0-100.png',compress_level=6)
