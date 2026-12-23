"""Compressed room exports for the site. ship.py -- <work folder> <out> hall vault lab"""
import bpy,sys,os
a=sys.argv[sys.argv.index('--')+1:];work,out=a[0],a[1];os.makedirs(out,exist_ok=True)
for w in a[2:]:
    bpy.ops.wm.open_mainfile(filepath=f'{work}/lit_{w}.blend');obs=[o for o in bpy.data.objects if o.type=='MESH']
    for o in obs:
        o.data.name=o.name
        for s in o.material_slots:
            n=s.material.name.split('.')[0];m=bpy.data.materials.get('x_'+n)
            if not m:m=bpy.data.materials.new('x_'+n);m.use_nodes=True
            s.material=m
    for m in list(bpy.data.materials):
        if m.name.startswith('x_'):
            q=m.name[2:];old=bpy.data.materials.get(q)
            if old:old.name='old_'+q
            m.name=q
    bpy.ops.object.select_all(action='SELECT');bpy.context.view_layer.objects.active=obs[0]
    bpy.ops.export_scene.gltf(filepath=f'{out}/{w}.glb',export_format='GLB',use_selection=True,export_animations=False,export_image_format='NONE',export_apply=True,export_vertex_color='NONE',export_normals=True,export_tangents=False,export_draco_mesh_compression_enable=True,export_draco_mesh_compression_level=8,export_draco_position_quantization=15,export_draco_normal_quantization=10,export_draco_texcoord_quantization=14)
    print('SHIPPED',w,round(os.path.getsize(f'{out}/{w}.glb')/1024),'KB',flush=True)
