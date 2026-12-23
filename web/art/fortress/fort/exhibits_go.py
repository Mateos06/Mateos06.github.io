"""Joins every exhibit part into one mesh, bakes ambient occlusion into its vertices and renders a contact sheet. Usage: exhibits_go.py -- <here> <textures>"""
import bpy,sys,math,time,numpy as np,mathutils
a=sys.argv[sys.argv.index('--')+1:];here,ph=a[0],a[1];sys.path.insert(0,here);sys.path.insert(0,here+'/../doom')
import exhibits;from lib import cycles;from looks import MATS
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;mats=MATS(ph)
def flat(n,c,r,m=0):
    q=bpy.data.materials.new(n);q.use_nodes=True;b=q.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m;mats[n]=dict(m=q,scale=1/.6,smooth=38)
flat('bark',(.10,.065,.040),.85);flat('greenglass',(.02,.22,.12),.06);flat('rose',(.42,.06,.13),.3)
k=exhibits.build();obs=k.objects(mats);groups={}
for (r,m),o in obs.items():groups.setdefault(r,[]).append(o)
cycles(32,8,8);tot=0
for g,os in groups.items():
    bpy.ops.object.select_all(action='DESELECT')
    for o in os:o.select_set(True)
    bpy.context.view_layer.objects.active=os[0]
    if len(os)>1:bpy.ops.object.join()
    J=bpy.context.object;J.name='ex_'+g;J.data.name=J.name;groups[g]=J;tot+=sum(len(p.vertices)-2 for p in J.data.polygons)
sc.world=bpy.data.worlds.new('w');sc.world.light_settings.distance=.30;t=time.time()
for g,J in groups.items():
    for o in groups.values():o.hide_render=o is not J
    J.data.color_attributes.new('AO','BYTE_COLOR','CORNER');J.data.color_attributes.active_color=J.data.color_attributes['AO'];bpy.ops.object.select_all(action='DESELECT');J.select_set(True);bpy.context.view_layer.objects.active=J;bpy.ops.object.bake(type='AO',target='VERTEX_COLORS')
for o in groups.values():o.hide_render=False
print('EXHIBITS',len(groups),'tris',tot,'AO',round(time.time()-t,1),flush=True);bpy.ops.wm.save_as_mainfile(filepath=here+'/exhibits.blend',compress=True)
for i,(g,J) in enumerate(groups.items()):J.location=((i%8)*2.1,(i//8)*3.2,(i//8)*2.1)
sc.world.use_nodes=True;bg=sc.world.node_tree.nodes['Background'];bg.inputs[0].default_value=(.30,.36,.35,1);bg.inputs[1].default_value=.5
for p,t_,sz,e,c in(((9,-9,12),(7,3,2),6,3600,(1,.88,.72)),((-6,-4,7),(6,3,2),6,1700,(.5,1,.75))):
    l=bpy.data.lights.new('a','AREA');l.energy=e;l.size=sz;l.color=c;o=bpy.data.objects.new('a',l);sc.collection.objects.link(o);o.location=p;o.rotation_euler=(mathutils.Vector(t_)-mathutils.Vector(p)).to_track_quat('-Z','Y').to_euler()
cycles(48,1920,900);cam=bpy.data.objects.new('c',bpy.data.cameras.new('c'));sc.collection.objects.link(cam);sc.camera=cam;cam.data.type='ORTHO';cam.data.ortho_scale=17;cam.location=(7.3,-20,10);cam.rotation_euler=(mathutils.Vector((7.3,3.2,3.3))-cam.location).to_track_quat('-Z','Y').to_euler();sc.render.filepath=here+'/exhibits.png';bpy.ops.render.render(write_still=True)
