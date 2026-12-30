"""Run with blender -b -t 4 --factory-startup -P models/talon.py"""
import bpy, random, os
from math import sin,cos,pi,exp
from mathutils import Vector as V
bpy.ops.wm.read_factory_settings(use_empty=True)
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def vec(x,y,z):return V((x,y,z))
Z=vec(0,0,1)
def mix(a,b,t):return a*(1-t)+b*t
def color(code):
    return V([(int(code[i:i+2],16)/255)**2.2 for i in (0,2,4)])
def mat(name,r):
    m=bpy.data.materials.new(name);m.use_nodes=True
    tree=m.node_tree; p=tree.nodes.get('Principled BSDF')
    v=tree.nodes.new('ShaderNodeVertexColor');v.layer_name='Pigment';v.location=(-350,200)
    tree.links.new(v.outputs['Color'],p.inputs['Base Color']);p.inputs['Roughness'].default_value=r
    return m
materials=[mat('Ochre • skin',.65),mat('Horn',.31),mat('Plumage',.86)]
def surface(rows,n,point,m=0):
    start=len(verts)
    for j in range(rows+1):
        for i in range(n):
            p,c=point(j/rows,2*pi*i/n)
            verts.append(tuple(p))
            if pose:continue
            colors.append((*c,1));uvs.append((cos(2*pi*i/n),j/rows))
            if j:
                a=start+(j-1)*n+i;b=start+(j-1)*n+(i+1)%n
                faces.append((a,b,b+n,a+n));ids.append(m)
def oval(center,x,y,z,tint,n=10):
    def point(t,a):
        s=sin(t*pi)
        return center+s*(cos(a)*x+sin(a)*y)-cos(t*pi)*z,tint*(.81+.19*s)
    surface(6,n,point)
gold=color('eaa635');dark=color('915020');sole=color('bd782d')
def foot(g):
    # Long axis down the toe, dorsal normal follows the joint angles.
    for digit,(yaw,length,width,bend,claw) in enumerate([
        (3.40,2.45,.49,1.11,2.36),(-.79,3.44,.46,1.32,2.07),
        (0,4.66,.394,1.58,1.58),(.80,3.54,.332,1.64,1.32)]):
        rear=digit==0
        angle=yaw if rear else yaw*(1-.56*g)
        f=vec(sin(angle),-cos(angle),0);x=f.cross(Z)*-1
        base=vec([-.32,-.54,0,.54][digit],[.28,-.24,-.43,-.20][digit],0)
        def tilt(t):
            return .04+.16*t+.09*sin(5*pi*t)+g*(.42+bend*(.5-.5*cos(pi*t)))
        def axes(t):
            a=tilt(t)
            return f*cos(a)-Z*sin(a),f*sin(a)+Z*cos(a)
        path=[base]
        for j in range(120):path.append(path[-1]+axes((j+.5)/120)[0]*(length/120))
        def frame(t):
            t=max(0,min(t,.999999));i=int(t*120)
            return (mix(path[i],path[i+1],t*120-i),*axes(t))
        def rad(t):
            return width*(1-.22*t+.13*cos(6*pi*t)+.19*exp(-((t-.92)/.09)**2))
        count=round(length*3.6)
        def skin(t,a):
            p,d,u=frame(t);r=rad(t)
            plate=(sin(pi*((t*count+.14*cos(a)**2)%1))**.4)*max(0,sin(a))**.5
            q=r*(1+.11*plate)*(1-.30*max(0,(t-.94)/.06))
            return p+q*(x*cos(a)+u*sin(a)),mix(sole,gold,.3+.65*plate)*(.79+.21*plate)
        surface(count*6,24,skin)
        # Individual overlapping transverse scutes and granular side scales
        for j in range(count):
            t=(j+.5)/count;p,d,u=frame(t);r=rad(t)
            def scute(v,a):
                w=sin(pi*v)**.46;h=cos(a)*w
                return (p+x*(.89*r*h)+u*r*(1.04-.51*h*h+.115*sin(a)*w)
                        +d*((v-.5)*length/count*1.03+.052*h*h),
                        mix(dark,gold,min(1,.44+w*.51+.14*sin(a)))*(.92+.09*v))
            surface(6,14,scute)
        for j in range(count*2):
            t=(j+.5)/(count*2);p,d,u=frame(t);r=rad(t)
            for side in [-1,1]:
                for ang in [-.31,.04,.39]:
                    a=ang+.06*(j%2);n=x*(side*cos(a))+u*sin(a)
                    oval(p+n*r*.977,d*.081,n.cross(d)*r*.183,n*.037,gold*random.uniform(.64,1),6)
        for t in [.23,.54,.86]:
            p,d,u=frame(t);r=rad(t)
            oval(p-u*.68*r,x*r*.86,u*r*.57,d*length*.152,sole,16)
        # Keratin hook with a wide root, narrow cutting edge and pale growth lines
        p,d,u=frame(1)
        oval(p-d*.09,x*width*.72,u*width*.78,d*.17,gold*.72,16)
        def horn(v,a):
            b=1.93*v+.08
            center=p+d*(claw*.63*(sin(b)-.14))+u*(claw*.63*(cos(b)-.98))
            h=u*cos(b)+d*sin(b)
            size=width*.78*(1-v)**.88
            shade=mix(color('493c30'),color('17171b'),min(1,v*4))
            return center+size*(x*cos(a)*(.79+.12*sin(a))+h*sin(a)),shade*(1+.13*sin(12*a+v)+.1*cos(v*52))
        surface(26,24,horn,1)
def shank():
    X=vec(1,0,0);Y=vec(0,1,0)
    oval(vec(0,0,.03),X*1.07,Y*1.12,Z*.65,gold*.83,32)
    oval(vec(0,.04,-.34),X*.8,Y*.8,Z*.4,sole,24)
    def leg(t,a):
        r=.65+.17*t+.25*t**14+.08*cos(2*a)
        s=(sin(pi*((17*t+.22*cos(a)**2+.12*sin(a*3+26*t))%1))**.38)
        n=vec(cos(a),sin(a),0)
        return vec(0,(1-t)*1.26,8.8*(1-t))+n*r*(.97+.075*s),gold*(.28+.73*s)*min(1,.4+t*1.65)
    surface(170,44,leg)
    for j in range(34):
        t=(j+.5)/34
        for i in range(15):
            a=(i+.5*(j%2))*pi/15
            p,c=leg(t,a)
            n=vec(cos(a),sin(a),0)
            oval(p-n*.03,n.cross(Z)*.093,-Z*.144,n*.048,gold*random.uniform(.53,.93),6)
    # Layered feather vanes with a light shaft and fine barbs
    for j in range(6):
        for i in range(18):
            a=(i+random.random()*.56)*2*pi/18
            n=vec(cos(a),sin(a),0);side=vec(-sin(a),cos(a),0)
            top=vec(0,1.48+j*.08,8.9+j*.55)+n*(.82+j*.16)
            length=random.uniform(3.0,4.7);w=random.uniform(.32,.52)
            shade=mix(color('e8d6b6'),color('534134'),j/6+random.uniform(-.09,.12))
            def feather(t,b):
                h=cos(b);r=sin(t*pi)**.57*(1+.088*sin(68*t+a*121))
                pos=top-Z*t*length-Y*(t*.65)+n*(.62*sin(t*2.4)+.48*t+.065*sin(b)*r-.14*h*h*r)+side*(w*h*r+.19*t*t)
                tint=shade*(.56+.24*sin(15*t+2.2*abs(h))+.08*cos(41*t+4*abs(h))+.29*(abs(h)<.1)+.45*t)
                return pos,tint
            surface(32,12,feather,2)
for name,builder,steps in [('Tarsus',shank,1),('Digits',foot,5)]:
    uvs=[];faces=[];colors=[];ids=[]
    for pose in range(steps):
        random.seed(49);verts=[]
        if steps==1:builder()
        else:builder(pose/4)
        if not pose:
            mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces)
            ob=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(ob)
            for m in materials:mesh.materials.append(m)
            attr=mesh.color_attributes.new(name='Pigment',type='FLOAT_COLOR',domain='POINT')
            for v,c in zip(attr.data,colors):v.color=c
            for poly,m in zip(mesh.polygons,ids):poly.material_index=m;poly.use_smooth=True
            if name=='Tarsus':
                uv=mesh.uv_layers.new()
                for loop in mesh.loops:uv.data[loop.index].uv=uvs[loop.vertex_index]
            mesh.update()
            if steps>1:ob.shape_key_add(name='Open')
        else:
            key=ob.shape_key_add(name='Grip%d'%pose)
            for v,p in zip(key.data,verts):v.co=p
bpy.context.scene.unit_settings.scale_length=.01
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath='/workspace/Goshawk.blend',compress=True)
bpy.ops.export_scene.gltf(filepath=root+'/docs/apps/stoop/foot.glb',export_morph=True,export_morph_normal=True,export_animations=False,export_vertex_color='MATERIAL')
