"""Run blender -b -t 4 -P models/hare.py. Local positions in cm."""
import bpy, math, random, os
from mathutils import Vector as V
from math import sin,cos,pi
bpy.ops.wm.read_factory_settings(use_empty=True)
random.seed(72)
def rgb(s):return V([(int(s[j:j+2],16)/255)**2.2 for j in (0,2,4)])
brown,white,rust,tip,eye,pink=map(rgb,['795139','eedac1','a87648','382822','180e0c','b76f62'])
def material(name,r):
 m=bpy.data.materials.new(name);m.use_nodes=True
 tr=m.node_tree;p=tr.nodes.get('Principled BSDF')
 v=tr.nodes.new('ShaderNodeVertexColor');v.layer_name='Coat'
 tr.links.new(v.outputs['Color'],p.inputs['Base Color']);p.inputs['Roughness'].default_value=r
 return m
coat=material('Agouti',.87);glass=material('Cornea',.17)
def begin():
 global pts,faces,colors
 pts=[];faces=[];colors=[]
def end(name,offset,parent=None,mat=coat):
 mesh=bpy.data.meshes.new(name);mesh.from_pydata(pts,[],faces);mesh.materials.append(mat)
 attr=mesh.color_attributes.new(name='Coat',type='FLOAT_COLOR',domain='POINT')
 for v,c in zip(attr.data,colors):v.color=(*c,1)
 for f in mesh.polygons:f.use_smooth=True
 ob=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(ob)
 ob.parent=parent;ob.location=offset
 begin();return ob
def patch(fn,rows=20,n=32,fur=0):
 start=len(pts)
 for i in range(rows+1):
  for j in range(n):
   p,c=fn(i/rows,j*2*pi/n)
   pts.append(p);colors.append(c*random.uniform(.72,1.15) if fur else c)
   if i:
    a=start+(i-1)*n+j;b=start+(i-1)*n+(j+1)%n
    faces.append((a,b,b+n,a+n))
 if not fur:return
 for _ in range(fur):
  t=random.uniform(.045,.975);a=random.random()*pi*2;p,c=fn(t,a)
  side=(fn(t,a+.01)[0]-p).normalized();d=(fn(t+.001,a)[0]-p).normalized()
  norm=side.cross(d).normalized()
  length=random.uniform(.3,.91)*(1 if fur>3000 else .58)
  j=len(pts);w=side*.092
  pts.extend([p-w-norm*.045,p+w-norm*.045,p+(norm*.48-d*.84+side*random.uniform(-.3,.3))*length])
  base=c*random.uniform(.46,1.23)
  colors.extend([base,base,base*random.choice([.26,.43,1.35,1.65])])
  faces.append((j,j+1,j+2))
def ball(center,size,c,fur=0):
 def fn(t,a):
  r=sin(t*pi)
  return V(center)+V((size[0]*cos(a)*r,size[1]*sin(a)*r,-size[2]*cos(t*pi))),c
 patch(fn,12,18,fur)
def loft(stations,face=False):
 def fn(t,a):
  u=t*(len(stations)-1);j=min(int(u),len(stations)-2);h=u-j
  A,B,C,D=[V(stations[max(0,min(len(stations)-1,k))]) for k in (j-1,j,j+1,j+2)]
  y,z,w,r=(2*B+(C-A)*h+(2*A-5*B+4*C-D)*h*h+(3*B-A-3*C+D)*h**3)*.5
  c=rust.lerp(brown,max(0,sin(a))).lerp(white,max(0,min(1,(-sin(a)-.44)*3.2)))
  if face and t>.7:c=c.lerp(white,(t-.7)*1.55)
  return V((w*cos(a),y,z+r*sin(a))),c
 patch(fn,48,48,4200 if face else 13100)
begin()
loft([(19,0,.05,.1),(17,0,5,6),(11,1,7.6,9),(4,1,7,8.5),(-5,0,6.2,7.3),(-11,.6,6.3,7.8),(-15,3,5,6),(-18,6,3.8,4),(-20,7,.1,.1)])
ball((0,19,1),(2.85,4,3.1),white,950)
body=end('Spine',(0,0,0))
loft([(3,0,.1,.1),(1,1,3.8,4.6),(-2,.6,4.5,5),(-5,-.4,4.1,4.45),(-8,-1,3,3),(-10,-1.6,2,2),(-11,-1.5,.05,.1)],True)
ball((0,-10.75,-1.35),(1.16,.52,.68),tip)
for s in [-1,1]:
 ball((s*1.15,-9.45,-2.32),(1.49,1.43,1.25),white,190)
 ball((s*3.88,-4.65,1.15),(.48,1.56,1.23),rust.lerp(white,.56))
head=end('Head',(0,-16,6.7),body)
for s,k in [(-1,'L'),(1,'R')]:
 ball((s*4.15,-4.82,1.14),(.6,1.17,1.05),eye)
 ball((s*4.68,-5.15,1.58),(.104,.16,.15),rgb('fffbeb'))
 end('Eye'+k,(0,0,0),head,glass)
 for i in range(8):
  base=V((s*2,-9.9,-2.4+random.random()))
  def hair(t,a):
   return base+V((s*t*6,t*(i-5)+t*t*2+.023*cos(a),t*(i-4)*.52+.023*sin(a)*s)),white*.62
  patch(hair,7,4)
 end('Whiskers'+k,(0,0,0),head)
 def ear(t,a):
  w=sin(pi*t)**.52;d=sin(a);u=cos(a)
  c=tip if t>.83+.08*d else (pink if d<-.52 and t>.09 else rust.lerp(white,.55*abs(u)))
  return V((s*t*2.7+2.25*w*u,4*t*t+w*(d*.64-u*u*.88),14.6*t)),c
 patch(ear,38,26,690)
 end('Ear'+k,(s*1.85,-.1,3.2),head)
 for rear in (True,False):
  tag=('Hind' if rear else 'Front')+k
  length=8 if rear else 6
  ball((0,0,-length*.32),(3.55 if rear else 2.2,5.8 if rear else 3.1,length*.81),brown if rear else rust,1600)
  thigh=end(tag,(s*(5 if rear else 4.2),10 if rear else -10,0),body)
  ball((0,0,-4),(1.65 if rear else 1.25,1.95 if rear else 1.3,5.7),rust,470)
  shin=end(tag+'Shin',(0,0,-length),thigh)
  ball((0,-(3.8 if rear else 1.9),0),(1.55,5.6 if rear else 3.4,1.35),white.lerp(rust,.35),420)
  end(tag+'Paw',(0,0,-9),shin)
bpy.context.scene.unit_settings.scale_length=.01
for o in bpy.data.objects:
 if o.name.startswith('Hind'):
  o.rotation_euler.x=1.05 if 'Shin' in o.name else (-.53 if 'Paw' in o.name else -.52)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath='/workspace/Hare.blend',compress=True)
bpy.ops.export_scene.gltf(filepath=os.path.abspath('docs/apps/hare/hare.glb'),export_vertex_color='MATERIAL')
