import bpy, math, random, sys, os
from mathutils import Vector
from math import sin,cos,pi
from pathlib import Path
OUT=Path(os.environ.get("GOLD_RUSH_RENDER_DIR", "/tmp/gr4918"));OUT.mkdir(parents=True,exist_ok=True)
random.seed(917)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
S=bpy.context.scene
S.render.engine='CYCLES';S.cycles.samples=24;S.cycles.use_denoising=False;S.cycles.max_bounces=3
S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGBA';S.render.film_transparent=True
S.render.resolution_x=1152;S.render.resolution_y=1152;S.render.resolution_percentage=100
S.render.threads_mode='FIXED';S.render.threads=8
S.world.color=(.25,.25,.25)
S.view_settings.view_transform='AgX';S.view_settings.exposure=.50
# physically shaded materials
def mat(name,color,rough=.46,metal=0,pattern=None):
 m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True
 n=m.node_tree.nodes;l=m.node_tree.links;p=n.get('Principled BSDF');p.inputs['Base Color'].default_value=(*color,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
 if pattern:
  tex=n.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value=pattern[0];tex.inputs['Detail'].default_value=2.0;coords=n.new('ShaderNodeTexCoord')
  vector=coords.outputs['Generated']
  if name.startswith('Wood'):
   stretch=n.new('ShaderNodeVectorMath');stretch.operation='MULTIPLY';stretch.inputs[1].default_value=(4,4,.18);l.new(vector,stretch.inputs[0]);vector=stretch.outputs[0]
  l.new(vector,tex.inputs['Vector']);r=n.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.15;r.color_ramp.elements[0].color=(*(c*.58 for c in color),1);r.color_ramp.elements[1].position=.85;r.color_ramp.elements[1].color=(*(min(1,c*1.3) for c in color),1);l.new(tex.outputs['Fac'],r.inputs[0]);l.new(r.outputs['Color'],p.inputs['Base Color'])
  bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.19;bump.inputs['Distance'].default_value=pattern[1];l.new(tex.outputs['Fac'],bump.inputs['Height']);l.new(bump.outputs[0],p.inputs['Normal'])
 return m
wood=mat('Wood honey',(.51,.24,.085),.41,0,(10,.018));darkwood=mat('Wood walnut',(.24,.082,.03),.48,0,(9,.012));edge=mat('Wood trim',(.69,.37,.14),.42,0,(12,.01));teal=mat('Teal woven',(.035,.36,.39),.75,0,(115,.009));lightteal=mat('Teal piping',(.075,.52,.54),.7,0,(95,.005));cream=mat('Cream linen',(.85,.74,.52),.8,0,(100,.007));gold=mat('Antique brass',(.84,.49,.12),.31,.6);stone=mat('Warm stone',(.52,.28,.15),.68,0,(25,.025));brick=mat('Brick',(.45,.14,.066),.8,0,(20,.02));black=mat('Cast iron',(.035,.027,.024),.46,.23);green=mat('Leaf',(.12,.35,.075),.55);green2=mat('New leaf',(.3,.55,.10),.58);red=mat('Rose',(.67,.055,.09),.55);blue=mat('Glass blue',(.06,.38,.48),.2,.22);white=mat('Ivory',(.89,.83,.69),.43);violet=mat('Book violet',(.26,.13,.42),.7);orange=mat('Apricot',(.82,.29,.06),.5);pink=mat('Pink',(.74,.23,.31),.58);glass=mat('Mirror',(.37,.66,.72),.16,.60);cloth=mat('Teal checked wool',(.055,.4,.43),.8,0,(100,.005))
# woven plaid shader layered onto the base color
n=cloth.node_tree.nodes;l=cloth.node_tree.links;p=n.get('Principled BSDF');co=n.new('ShaderNodeTexCoord');checker=n.new('ShaderNodeTexChecker');checker.inputs['Color1'].default_value=(.045,.37,.41,1);checker.inputs['Color2'].default_value=(.10,.48,.52,1);checker.inputs['Scale'].default_value=9;l.new(co.outputs['Generated'],checker.inputs['Vector']);l.new(checker.outputs['Color'],p.inputs['Base Color'])
# Blend approved reference swatches into the physically lit wood/fabric shader.
def reference_texture(m,name,weight):
 n=m.node_tree.nodes;l=m.node_tree.links;p=n.get('Principled BSDF');link=p.inputs['Base Color'].links[0];source=link.from_socket;l.remove(link)
 tex=n.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(str(OUT/(name+'.png')));tex.projection='BOX';tex.projection_blend=.2;tex.extension='REPEAT';co=n.new('ShaderNodeTexCoord');l.new(co.outputs['Generated'],tex.inputs['Vector'])
 mix=n.new('ShaderNodeMixRGB');mix.blend_type='MIX';mix.inputs[0].default_value=weight;l.new(source,mix.inputs[1]);l.new(tex.outputs['Color'],mix.inputs[2]);l.new(mix.outputs['Color'],p.inputs['Base Color'])
reference_texture(wood,'wood',.32);reference_texture(edge,'wood',.23);reference_texture(teal,'woven',.26);reference_texture(cloth,'plaid',.30)
bookmats=[red,violet,teal,cream,green2,orange,blue]
parent=None
def attach(o,m):
 o.parent=parent
 if m:o.data.materials.append(m)
 return o
def box(x,y,z,w,d,h,m,bevel=.045):
 bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z));o=bpy.context.object;o.dimensions=(w,d,h);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if bevel:
  mod=o.modifiers.new('Soft edges','BEVEL');mod.width=min(bevel,w*.22,d*.22,h*.22);mod.segments=2
  o.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
 return attach(o,m)
def ell(x,y,z,rx,ry,rz,m):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=8,location=(x,y,z));o=bpy.context.object;o.scale=(rx,ry,rz)
 for p in o.data.polygons:p.use_smooth=True
 return attach(o,m)
def cyl(x,y,z,r,h,m,r2=None,vertices=20):
 bpy.ops.mesh.primitive_cone_add(vertices=vertices,radius1=r,radius2=r if r2 is None else r2,depth=h,location=(x,y,z));o=bpy.context.object
 for p in o.data.polygons:p.use_smooth=True
 return attach(o,m)
def leg(x,y,h=.42):
 cyl(x,y,h*.48,.075,h,darkwood,.055,12);ell(x,y,h*.18,.083,.083,.10,wood)
def rod(a,b,r,m):
 a,b=Vector(a),Vector(b);mid=(a+b)/2;o=cyl(*mid,r,(b-a).length,m,vertices=10);o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler();return o
def panel(x,y,z,w,h):
 box(x,y,z,w,.08,h,darkwood,.024);box(x,y-.054,z,w-.12,.04,h-.12,wood,.02)
def drawer(x,y,z,w,h):
 panel(x,y,z,w,h);ell(x,y-.095,z,.057,.046,.057,gold)
def feet(w,d,h=.42):
 for x in [-w*.41,w*.41]:
  for y in [-d*.39,d*.39]:leg(x,y,h)
def sofa(w=3.05,d=1.35,h=1.47,chair=False):
 feet(w,d,.36);box(0,0,.37,w,d,.24,wood,.10);box(0,0,.59,w,d,.34,teal,.14)
 count=1 if chair else 3
 box(0,d*.36,1.08,w,.33,1.0,teal,.13)
 for i in range(count):
  x=(i-(count-1)/2)*(w-.44)/count
  box(x,-.09,.81,(w-.48)/count-.035,d-.44,.23,cloth,.13)
  box(x,d*.24,1.22,(w-.43)/count-.03,.29,.71,cloth,.15)
 for x in [-w*.43,w*.43]:
  box(x,-.02,1.0,.36,d-.07,.61,teal,.16);box(x,-.04,1.31,.34,d-.10,.115,lightteal,.055)
 if not chair:
  o=box(-w*.29,.05,1.11,.47,.23,.49,cream,.12);o.rotation_euler[1]=-.20
  o=box(w*.28,.10,1.11,.44,.23,.45,cream,.12);o.rotation_euler[1]=.20
def bench(w=2.35,d=1.0,pouf=False):
 feet(w,d,.32);box(0,0,.35,w,d,.20,wood,.06);box(0,0,.61,w,d,.40,cloth,.14)
 for x in [-w*.25,0,w*.25]:
  ell(x,0,.817,.038,.038,.016,lightteal)
def bed():
 w,d=2.45,3.05
 feet(w,d,.31);box(0,0,.34,w,d,.32,wood,.05);box(0,0,.63,w-.12,d-.14,.32,cream,.12)
 for y,h in [(d/2,1.60),(-d/2,1.05)]:
  box(0,y,h/2,w,.17,h,wood,.06);panel(0,y-.11,h*.54,w-.27,h*.56)
  for x in [-w/2,w/2]:box(x,y,(h+.13)/2,.17,.17,h+.13,edge,.05);ell(x,y,h+.17,.125,.125,.125,gold)
  box(0,y,h-.05,w+.12,.24,.13,edge,.04)
 box(0,-.39,.86,w-.12,2.09,.20,cloth,.095);box(0,-1.355,.73,w-.09,.15,.44,teal,.04)
 for x in [-.59,.59]:box(x,.95,.90,.99,.66,.19,cream,.13)
def shelf():
 w,d,h=2.02,.72,3.16
 feet(w,d,.19);box(0,.32,1.64,w,.10,3.0,darkwood)
 for x in [-.96,.96]:box(x,0,1.65,.15,d,3.05,wood);box(x,-.02,1.65,.035,d+.025,2.83,edge,.014)
 for z in [.26,1.01,1.76,2.51,3.1]:box(0,0,z,w,d,.12,wood)
 box(0,0,3.17,w+.15,d+.17,.13,edge)
 for x in [-.45,.45]:drawer(x,-.40,.48,.84,.30)
 for j,z in enumerate([1.06,1.81,2.56]):
  for i in range(9):
   x=-.80+i*.18;h=random.uniform(.29,.57);m=random.choice(bookmats)
   o=box(x,-.07,z+h/2,.145,.45,h,m,.015);o.rotation_euler[1]=random.uniform(-.07,.07)
   box(x,-.303,z+h*.79,.14,.011,.035,gold,.005)
def table(desk=False,cabinet=False):
 w,d,h=(2.65,1.11,1.52) if desk else (2.06,.97,1.30) if cabinet else (1.80,1.22,1.12)
 feet(w,d,h-.15 if not cabinet else .31)
 if cabinet:
  box(0,0,.78,w,d,.96,wood)
  for z in [.48,.81,1.13]:drawer(0,-d/2-.045,z,w-.13,.29)
 elif desk:
  box(0,0,h-.22,w-.09,d-.08,.34,wood)
  for x in [-w*.30,0,w*.30]:drawer(x,-d/2-.035,h-.22,w/3-.04,.27)
  # ornate vanity mirror in reference shape
  box(0,d*.38,h+.07,w-.10,.18,.19,edge)
  e=ell(0,d*.34,h+.60,.50,.06,.55,gold);ell(0,d*.276,h+.60,.43,.044,.47,glass)
  for x in [-.53,.53]:cyl(x,d*.35,h+.42,.055,.72,wood)
 else:
  box(0,0,h-.17,w-.11,d-.12,.20,darkwood);drawer(0,-d/2,h-.18,w*.64,.17)
 box(0,0,h,w+.13,d+.13,.15,edge,.06)
def pot(r=.37,h=.49,m=teal):
 cyl(0,0,h/2,r*.77,h,m,r);cyl(0,0,h-.02,r*1.08,.10,gold);cyl(0,0,h+.03,r*.83,.045,darkwood)
def plant(kind='plant'):
 pot(.39 if kind=='plant' else .28,.58 if kind=='plant' else .40)
 if kind=='cactus':
  ell(0,0,.96,.24,.22,.66,green)
  for x in [-.25,.24]:ell(x,0,.82,.13,.13,.35,green2)
  for i in range(12):
   a=i*pi/6;rod((.22*cos(a),.22*sin(a),.70),(.22*cos(a),.22*sin(a),1.20),.012,cream)
 elif kind=='plant':
  for i in range(4):
   a=i*pi/2;rod((0,0,.55),(.16*cos(a),.16*sin(a),1.54),.055,wood)
  for i in range(44):
   a=random.uniform(0,2*pi);z=random.uniform(1.09,2.08);r=random.uniform(.18,.68)
   o=ell(r*cos(a),r*sin(a),z,.28,.105,.055,green if i%3 else green2);o.rotation_euler=(0,random.uniform(-.8,.8),a)
 else:
  for i in range(7):
   a=i*2*pi/7;r=random.uniform(.05,.30);x,y=r*cos(a),r*sin(a);z=random.uniform(.84,1.37)
   rod((0,0,.40),(x,y,z),.028,green)
   for j in range(5):
    b=j*2*pi/5;ell(x+.095*cos(b),y+.095*sin(b),z,.09,.085,.063,red if i%2 else pink)
   ell(x,y,z+.07,.055,.055,.04,gold)
def lamp():
 cyl(0,0,.07,.34,.14,wood);cyl(0,0,.15,.24,.09,gold);cyl(0,0,1.06,.052,1.77,wood)
 for z in [.26,.46,1.46]:ell(0,0,z,.09,.09,.15,gold)
 cyl(0,0,1.96,.40,.57,teal,.28);cyl(0,0,1.69,.42,.05,gold);cyl(0,0,2.25,.30,.05,gold)
 for i in range(18):
  a=i*2*pi/18;rod((.405*cos(a),.405*sin(a),1.69),(.29*cos(a),.29*sin(a),2.24),.009,lightteal)
def hearth():
 w,d,h=2.57,.84,2.20
 box(0,0,.10,w+.20,d+.16,.20,stone,.05);box(0,.35,1.04,w,.15,1.9,brick)
 for x in [-1.03,1.03]:
  box(x,0,1.02,.52,d,1.8,stone)
  for z in [.43,.72,1.01,1.30,1.59]:box(x,-.45,z,.53,.05,.015,darkwood,.002)
 box(0,0,1.82,w,d,.37,stone);box(0,0,2.05,w+.23,d+.17,.19,edge)
 box(0,.18,.68,1.45,.12,1.18,black)
 for x in [-.73,.73]:box(x,-.405,.67,.13,.18,1.13,brick)
 for z in [1.23,1.38]:box(0,-.43,z,1.56,.13,.13,brick)
 for i in range(3):rod((-.50,-.18,.24+i*.085),(.50,-.22,.24+i*.085),.08,darkwood)
def clock():
 box(0,0,.17,.78,.52,.32,wood);box(0,0,1.33,.60,.42,2.32,wood)
 panel(0,-.25,1.12,.46,1.32);box(0,-.29,1.10,.34,.025,1.03,black)
 rod((0,-.32,1.56),(0,-.32,.84),.025,gold);ell(0,-.34,.83,.13,.041,.13,gold)
 box(0,0,2.45,.83,.55,.50,wood,.12)
 ell(0,-.30,2.46,.31,.05,.31,gold);ell(0,-.35,2.46,.268,.035,.268,cream)
 rod((0,-.39,2.46),(.13,-.39,2.59),.018,black);rod((0,-.39,2.46),(-.075,-.39,2.54),.02,black)
def radio():
 feet(1.43,.63,.25);box(0,0,.58,1.43,.68,.76,wood,.13)
 box(0,-.35,.63,1.28,.055,.60,cream,.06);box(-.23,-.385,.63,.66,.035,.41,darkwood,.09)
 for z in [.49,.57,.65,.73]:box(-.23,-.41,z,.59,.014,.025,gold,.005)
 for x in [.26,.47]:ell(x,-.40,.48,.085,.052,.085,gold)
 box(.32,-.39,.78,.39,.036,.13,black,.025)
def aquarium():
 feet(1.9,.72,.32);box(0,0,.35,1.9,.80,.19,wood);box(0,0,.83,1.8,.70,.78,blue,.055)
 box(0,-.37,.83,1.67,.026,.64,mat('Water face',(.065,.32,.34),.24,.13),.01)
 for x,y in [(-.64,-.395),(.21,-.395),(.59,-.395)]:
  z=random.uniform(.6,1.08);ell(x,y,z,.13,.027,.07,orange);o=box(x-.13,y,z,.09,.036,.12,orange,.015);o.rotation_euler[1]=.65
 for x in [-.60,.5]:rod((x,-.39,.48),(x+.1,-.39,.83),.026,green2)
 box(0,0,1.25,1.9,.80,.12,wood)
def tiny(kind):
 if kind=='books':
  for i in range(4):
   x=random.uniform(-.06,.06);box(x,0,.07+i*.14,.72-i*.06,.49,.13,bookmats[i],.018);box(x, -.255,.07+i*.14,.61-i*.06,.012,.075,cream,.005)
 elif kind=='gems':
  for x,y,z,r in [(-.2,0,.15,.18),(.18,.03,.20,.22),(0,-.18,.17,.16)]:
   bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=r,location=(x,y,z));o=bpy.context.object;o.scale.z=1.5;attach(o,blue if x<0 else violet)
 elif kind=='presents':
  for x,y,s,m in [(-.25,0,.45,red),(.23,.08,.34,teal),(.17,-.25,.28,violet)]:
   box(x,y,s/2,s,s,s,m,.035);box(x,y,s/2,s*.16,s+.013,s+.012,gold,.006);box(x,y,s/2,s+.013,s*.16,s+.012,gold,.006);ell(x-.07,y,s+.03,.09,.055,.039,gold);ell(x+.07,y,s+.03,.09,.055,.039,gold)
 elif kind=='globe':
  cyl(0,0,.09,.29,.18,wood);ell(0,0,.40,.30,.30,.30,glass);ell(0,-.05,.35,.14,.14,.19,white);ell(0,-.10,.52,.09,.09,.09,white);ell(0,-.18,.53,.035,.05,.025,orange)
 elif kind=='cake':
  cyl(0,0,.06,.39,.09,cream);cyl(0,0,.22,.32,.25,pink);cyl(0,0,.35,.33,.10,cream)
  for i in range(8):
   a=2*pi*i/8;ell(.25*cos(a),.25*sin(a),.425,.055,.055,.04,red)
  cyl(0,0,.48,.023,.22,gold);ell(0,0,.61,.04,.04,.07,orange)
 elif kind=='lantern':
  cyl(0,0,.08,.27,.16,wood);cyl(0,0,.39,.22,.55,glass)
  ell(0,0,.38,.08,.08,.20,orange)
  for i in range(6):a=2*pi*i/6;rod((.24*cos(a),.24*sin(a),.13),(.24*cos(a),.24*sin(a),.66),.025,gold)
  cyl(0,0,.68,.30,.14,gold,.16);ell(0,0,.79,.055,.055,.08,gold)
def tent():
 w,d,h=1.68,1.38,1.36
 box(0,0,.12,w,d,.17,wood)
 for x in [-.72,.72]:box(x,0,.47,.11,d,.80,teal)
 box(0,.61,.48,w,.12,.80,teal);box(0,-.62,.46,w,.12,.78,teal);box(0,-.695,.36,.57,.02,.66,black,.14)
 for x in [-.43,.43]:
  o=box(x,0,1.04,1.04,d+.14,.09,cloth,.035);o.rotation_euler[1]=(-1 if x<0 else 1)*.57
def rug():
 cyl(0,0,.03,1.05,.06,teal,vertices=48);cyl(0,0,.07,.92,.024,cloth,vertices=48)
 for i in range(48):
  a=i*2*pi/48;rod((1.01*cos(a),1.01*sin(a),.03),(1.12*cos(a),1.12*sin(a),.025),.014,lightteal)
def chandelier():
 cyl(0,0,1.65,.08,.48,gold);ell(0,0,1.39,.17,.17,.16,gold);cyl(0,0,1.18,.07,.44,gold)
 for i in range(5):
  a=i*2*pi/5;x,y=.58*cos(a),.58*sin(a);rod((0,0,1.02),(x,y,1.1),.045,gold);cyl(x,y,1.20,.10,.13,gold);cyl(x,y,1.33,.052,.20,cream);ell(x,y,1.47,.047,.047,.085,orange)
  ell(x,y,1.00,.08,.08,.14,glass)
 ell(0,0,.87,.09,.09,.17,glass)
funcs={'sofa':lambda:sofa(),'chair':lambda:sofa(1.46,1.35,1.47,True),'bench':lambda:bench(),'pouf':lambda:bench(.91,.89,True),'bed38':bed,'shelf38':shelf,'desk':lambda:table(True),'table':lambda:table(),'cabinet':lambda:table(False,True),'hearth':hearth,'lamp38':lamp,'plant':plant,'cactus':lambda:plant('cactus'),'bouquet':lambda:plant('bouquet'),'flowers':lambda:plant('flowers'),'clock':clock,'radio':radio,'aquarium':aquarium,'tent':tent,'rug':rug,'chandelier4915':chandelier}
for k in ['books','gems','presents','globe','cake','lantern']:funcs[k]=lambda k=k:tiny(k)
names=list(funcs)
# Camera plane grid: all models have independent uniform screen scale, no shadows between models
camera_pos=Vector((10,-10,5.81));forward=camera_pos.normalized();right=Vector((0,0,1)).cross(forward).normalized();up=forward.cross(right).normalized()
cam_data=bpy.data.cameras.new('Camera');cam=bpy.data.objects.new('Camera',cam_data);S.collection.objects.link(cam);cam.location=camera_pos.normalized()*40;cam.rotation_euler=(-forward).to_track_quat('-Z','Y').to_euler();cam_data.type='ORTHO';cam_data.ortho_scale=24;S.camera=cam
parents=[]
for i,k in enumerate(names):
 parent=bpy.data.objects.new(k,None);S.collection.objects.link(parent);funcs[k]();bpy.context.view_layer.update()
 pts=[Vector(v) if False else o.matrix_world@Vector(c) for o in parent.children for c in o.bound_box];mi=Vector(tuple(min(p[n] for p in pts) for n in range(3)));ma=Vector(tuple(max(p[n] for p in pts) for n in range(3)));center=(mi+ma)/2
 # center geometry in each cell then scale to fit tightest view
 for o in parent.children:o.location-=center
 scale=2.90/max((ma-mi).length,0.1);parent.scale=(scale,)*3
 col,row=i%6,i//6;parent.location=right*((col-2.5)*4)+up*((2.5-row)*4)
 parents.append(parent)
# sunlight and broad soft fill keep each grid tile equally lit
for name,rot,power,angle in [('Key',(math.radians(24),math.radians(-32),math.radians(-32)),2.4,.25),('Fill',(math.radians(55),math.radians(25),math.radians(135)),.85,.5),('Rim',(math.radians(55),math.radians(-25),math.radians(155)),1.0,.3)]:
 ld=bpy.data.lights.new(name,'SUN');ld.energy=power;ld.angle=angle;lo=bpy.data.objects.new(name,ld);S.collection.objects.link(lo);lo.rotation_euler=rot
(OUT/'names.txt').write_text('\n'.join(names))
for n in range(4):
 for o in parents:o.rotation_euler.z=n*pi/2
 S.render.filepath=str(OUT/f'view{n}.png');bpy.ops.render.render(write_still=True)
