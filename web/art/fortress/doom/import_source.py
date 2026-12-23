import bpy,sys,math,mathutils,bmesh,numpy as np
src,out=sys.argv[sys.argv.index('--')+1:]
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete()
bpy.ops.import_scene.gltf(filepath=src)
ms=[o for o in bpy.data.objects if o.type=='MESH']
for o in ms:o.select_set(True)
bpy.context.view_layer.objects.active=ms[0];bpy.ops.object.join();o=bpy.context.object
bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM');bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.remove_doubles(threshold=1e-6);bpy.ops.object.mode_set(mode='OBJECT')
me=o.data;print('VERTS',len(me.vertices),'FACES',len(me.polygons))
# connected components
n=len(me.vertices);e=np.empty(len(me.edges)*2,np.int64);me.edges.foreach_get('vertices',e);e=e.reshape(-1,2)
lab=np.arange(n)
while True:
    m=np.minimum(lab[e[:,0]],lab[e[:,1]]);new=lab.copy();np.minimum.at(new,e[:,0],m);np.minimum.at(new,e[:,1],m);new=new[new]
    if (new==lab).all():break
    lab=new
co=np.empty(n*3,np.float32);me.vertices.foreach_get('co',co);co=co.reshape(-1,3)
u,c=np.unique(lab,return_counts=True);order=np.argsort(-c)[:25];print('COMPONENTS',len(u))
for i in order:
    p=co[lab==u[i]];print('COMP',c[i],p.min(0).round(3),p.max(0).round(3))
bpy.ops.wm.save_as_mainfile(filepath=out+'/joined.blend')
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='GPU';pr=bpy.context.preferences.addons['cycles'].preferences;pr.compute_device_type='OPTIX';pr.get_devices()
for d in pr.devices:d.use=True
s.cycles.samples=32;s.cycles.use_denoising=True;s.render.resolution_x=800;s.render.resolution_y=800
m=bpy.data.materials.new('clay');m.use_nodes=True;m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.45,.45,.45,1);m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.55
me.materials.clear();me.materials.append(m)
w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[1].default_value=.35
for r,en in(((.9,.1,.9),3.2),((1.2,0,-1.2),.8)):
    sun=bpy.data.objects.new('s',bpy.data.lights.new('s','SUN'));sun.data.energy=en;sun.data.angle=.05;sun.rotation_euler=r;s.collection.objects.link(sun)
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c'));s.collection.objects.link(cam);s.camera=cam;cam.data.lens=85
def shot(n,ang,t,dist,h=0):
    t=mathutils.Vector(t);p=t+mathutils.Vector((math.sin(ang)*dist,-math.cos(ang)*dist,h));cam.location=p;cam.rotation_euler=(t-p).to_track_quat('-Z','Y').to_euler();s.render.filepath=out+'/'+n+'.png';bpy.ops.render.render(write_still=True)
shot('c_face',.3,(0,-.1,.77),.75,.0);shot('c_arm',.5,(.2,-.05,.38),1.4,.05);shot('c_hip',-.35,(-.17,-.08,.1),.8,.05);shot('c_shoulder',2.5,(.18,.0,.5),1.2,.25)
