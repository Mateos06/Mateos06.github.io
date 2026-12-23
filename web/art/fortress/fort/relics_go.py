import bpy,sys,json,math,time,numpy as np,mathutils
a=sys.argv[sys.argv.index('--')+1:];here,ph=a[0],a[1];maes=[float(v) for v in a[2].split(',')];sys.path.insert(0,here);sys.path.insert(0,here+'/../doom')
import relics;from lib import cycles;from looks import MATS
import rig as RG
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;mats=MATS(ph)
def flat(n,c,r,m=0,e=None,al=1,sm=38,like=None):
    if like:mats[n]=dict(mats[like],smooth=sm);return
    q=bpy.data.materials.new(n);q.use_nodes=True;b=q.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m
    if al<1:b.inputs['Transmission Weight'].default_value=.8
    mats[n]=dict(m=q,scale=1/.3,smooth=sm)
flat('ivory',(.62,.55,.42),.42);flat('ebony',(.020,.017,.015),.28);flat('copper',(.62,.30,.16),.34,1);flat('enamel',(.008,.085,.048),.16);flat('bark',(.10,.065,.040),.85);flat('leaf',(.045,.16,.040),.5);flat('soil',(.030,.019,.012),.95);flat('stem',(.10,.17,.05),.55);flat('greenglass',(.02,.22,.12),.06);flat('rose',(.42,.06,.13),.3);flat('pageL',(.62,.56,.45),.8);flat('pageR',(.62,.56,.45),.8);flat('steel_flat',0,0,like='steel',sm=12)
for n in('steel','gunmetal','iron','gold','wood','stone'):mats[n]=dict(mats[n],scale=mats[n]['scale']*2.4)
k=relics.build(maes);obs=k.objects(mats);groups={}
for (r,m),o in obs.items():groups.setdefault(r,[]).append(o)
# the altar holds the same iron mask the figure wears
mk=RG.append(here+'/../doom/mask.blend',['mask'])['mask'];RG.apply_decimate(mk,15000);RG.outward(mk);co=np.empty(len(mk.data.vertices)*3,np.float32);mk.data.vertices.foreach_get('co',co);co=co.reshape(-1,3);c=(co.min(0)+co.max(0))/2;s=.31/np.ptp(co[:,2]);co=(co-c)*s;co[:,2]+=.245;co[:,1]-=.02;mk.data.vertices.foreach_set('co',co.ravel());mk.data.update()
relics.box_uv(mk.data,1/.45);mk.data.materials.clear();mk.data.materials.append(mats['steel']['m'])
while len(mk.data.uv_layers)>1:mk.data.uv_layers.remove(mk.data.uv_layers[0])
mk.data.uv_layers[0].name='UV0';mk.data.shade_smooth();groups['doom'].append(mk)
cycles(24,8,8);tot=0
for g,os in groups.items():
    bpy.ops.object.select_all(action='DESELECT')
    for o in os:o.select_set(True)
    bpy.context.view_layer.objects.active=os[0]
    if len(os)>1:bpy.ops.object.join()
    J=bpy.context.object;J.name='relic_'+g;J.data.name=J.name;groups[g]=J;n=sum(len(p.vertices)-2 for p in J.data.polygons);tot+=n
print('RELICS',len(groups),'tris',tot,{g:sum(len(p.vertices)-2 for p in o.data.polygons) for g,o in groups.items()},flush=True)
sc.world=bpy.data.worlds.new('w');sc.world.light_settings.distance=.12;t=time.time()
for g,J in groups.items():
    for o in groups.values():o.hide_render=o is not J
    J.data.color_attributes.new('AO','BYTE_COLOR','CORNER');J.data.color_attributes.active_color=J.data.color_attributes['AO'];bpy.ops.object.select_all(action='DESELECT');J.select_set(True);bpy.context.view_layer.objects.active=J;bpy.ops.object.bake(type='AO',target='VERTEX_COLORS')
print('AO',round(time.time()-t,1),flush=True)
for o in groups.values():o.hide_render=False
bpy.ops.wm.save_as_mainfile(filepath=here+'/relics.blend',compress=True)
# contact sheet
for i,(g,J) in enumerate(groups.items()):J.location=((i%7)*.62,(i//7)*1.4,(i//7)*.62)
sc.world.use_nodes=True;bg=sc.world.node_tree.nodes['Background'];bg.inputs[0].default_value=(.30,.36,.35,1);bg.inputs[1].default_value=.45
for p,t_,sz,e,c in(((3.4,-3,4.4),(1.8,1.6,.8),2.2,420,(1,.88,.72)),((-2.5,-1,2.5),(1.5,1.5,.8),2,190,(.5,1,.75)),((2,5,5),(1.8,2,1),2.5,240,(.8,1,.95))):
    l=bpy.data.lights.new('a','AREA');l.energy=e;l.size=sz;l.color=c;o=bpy.data.objects.new('a',l);sc.collection.objects.link(o);o.location=p;o.rotation_euler=(mathutils.Vector(t_)-mathutils.Vector(p)).to_track_quat('-Z','Y').to_euler()
cycles(64,1920,1290);cam=bpy.data.objects.new('c',bpy.data.cameras.new('c'));sc.collection.objects.link(cam);sc.camera=cam;cam.data.type='ORTHO';cam.data.ortho_scale=4.45;cam.location=(1.86,-6,3.0);cam.rotation_euler=(mathutils.Vector((1.86,2.2,1.32))-cam.location).to_track_quat('-Z','Y').to_euler();sc.render.filepath=here+'/relics.png';bpy.ops.render.render(write_still=True)
