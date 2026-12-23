"""The iron mask for the vault: decimated, oriented to face -y, ambient occlusion in vertex colours. mask.py -- <here> <textures> <out>"""
import bpy,sys,math,time,numpy as np
a=sys.argv[sys.argv.index('--')+1:];here,ph,out=a;sys.path.insert(0,here);sys.path.insert(1,here+'/../fortress/doom')
import rig as RG;from lib import cycles
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;mk=RG.append(out+'/../doom/mask.blend',['mask'])['mask']
RG.apply_decimate(mk,46000);RG.outward(mk);me=mk.data;co=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',co);co=co.reshape(-1,3);print('box',co.min(0),co.max(0),len(me.polygons));c=(co.min(0)+co.max(0))/2;s=.40/np.ptp(co[:,2]);co=(co-c)*s;co[:,2]-=co[:,2].min();me.vertices.foreach_set('co',co.ravel());me.update()
for l in list(me.uv_layers):me.uv_layers.remove(l)
sys.path.insert(1,here+'/../fortress/fort');from forge import box_uv
box_uv(me,1/.42);me.materials.clear();m=bpy.data.materials.new('mask');m.use_nodes=True;me.materials.append(m);me.shade_smooth();me.set_sharp_from_angle(angle=math.radians(42))
for q in list(me.color_attributes):me.color_attributes.remove(q)
sc.world=bpy.data.worlds.new('w');sc.world.light_settings.distance=.10;cycles(48,8,8);t=me.color_attributes.new('AO','BYTE_COLOR','POINT');me.color_attributes.active_color=t;bpy.ops.object.select_all(action='DESELECT');mk.select_set(True);bpy.context.view_layer.objects.active=mk;bpy.ops.object.bake(type='AO',target='VERTEX_COLORS')
mk.name=me.name='mask';bpy.ops.wm.save_as_mainfile(filepath=out+'/mask-shop.blend',compress=True)
bpy.ops.export_scene.gltf(filepath=out+'/mask.glb',export_format='GLB',use_selection=True,export_animations=False,export_image_format='NONE',export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_normals=True,export_draco_mesh_compression_enable=True,export_draco_mesh_compression_level=8,export_draco_position_quantization=14,export_draco_normal_quantization=10,export_draco_texcoord_quantization=12,export_draco_color_quantization=8)
b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(.42,.44,.45,1);b.inputs['Metallic'].default_value=1;b.inputs['Roughness'].default_value=.36
from lib import studio,shot
cam=studio(.35);sc=cycles(48,480,480)
for i,q in enumerate((0,.7)):shot(out+f'/mask{i}.png',q,(0,0,.2),1.6,.05)
