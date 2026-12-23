"""Quick looks at the building from the tour's own standing positions. preview.py -- <here> <textures> <samples> <views> [out]"""
import bpy,sys,json,mathutils,time
a=sys.argv[sys.argv.index('--')+1:];here,ph=a[0],a[1];out=a[4] if len(a)>4 else here;sys.path.insert(0,here);sys.path.insert(1,here+'/../fortress/fort');sys.path.insert(2,here+'/../fortress/doom')
import plan;from lib import cycles;from looks import MATS,lights
from collections import Counter
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;mats=MATS(ph);t=time.time();k=plan.build();miss={m for _,m in k.parts}-set(mats);print('MISSING',miss);obs=k.objects(mats);tri=Counter();mt=Counter()
for (r,m),o in obs.items():n=sum(len(p.vertices)-2 for p in o.data.polygons);tri[r]+=n;mt[m]+=n
print('TRIS',dict(tri),sum(tri.values()),dict(mt),round(time.time()-t,1),flush=True);json.dump(plan.A,open(out+'/anchors.json','w'))

for (r,m),o in obs.items():
    if m=='clear':o.hide_render=True
lights(sc);cycles(int(a[2]),960,540);sc.cycles.max_bounces=6;sc.view_settings.view_transform='Khronos PBR Neutral';sc.view_settings.exposure=.9
def ball(p,r,c):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=p,segments=32,ring_count=16);o=bpy.context.object;bpy.ops.object.shade_smooth();m=bpy.data.materials.new('b');m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Metallic'].default_value=1;b.inputs['Roughness'].default_value=.3;o.data.materials.append(m)
ball((-3.9,-8.2,1.48),.2,(.5,.03,.03));ball((13.3,8.6,1.32),.17,(.6,.6,.6));ball((0,10.9,2.62),.8,(.3,.4,.5))
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam'));sc.collection.objects.link(cam);sc.camera=cam;cam.data.clip_start=.02
V={'door':((0,-13.2,1.7),(0,6,2.1),22),'helmet':((-1.5,-10.3,1.62),(-3.9,-8.2,1.5),26),'reactor':((0,6.4,1.7),(0,12,2.5),24),'arm':((-1.4,2.6,1.7),(-5.0,4.8,1.3),24),'vault':((10.2,8.6,1.62),(13.6,8.6,1.6),26),'arch':((11.9,7.1,1.62),(17.2,8.8,1.8),22),'lab':((13.1,3.6,1.68),(13.1,-6,1.4),20),'lect':((13.5,.3,1.62),(15.85,2.0,1.45),24),'award':((4.6,-10.6,1.62),(8,-11.7,1.4),24),'jarvis':((2.0,-5.3,1.62),(0,-2.6,1.4),24),'back':((1.2,9.0,1.7),(-2.5,-6,1.6),20),'lake':((-5.6,-3.4,1.7),(-12.5,-1.0,1.5),22),'bench':((1.6,.6,1.62),(5.2,2.0,1.1),24)}
for n in (V if a[3]=='all' else a[3].split(',')):
    p,tg,l=V[n];cam.location=p;cam.rotation_euler=(mathutils.Vector(tg)-mathutils.Vector(p)).to_track_quat('-Z','Y').to_euler();cam.data.lens=l;sc.render.filepath=out+f'/v_{n}.png';bpy.ops.render.render(write_still=True)
print('DONE',round(time.time()-t,1))
