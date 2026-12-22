"""Bake the workshop's architectural light onto independent secondary UVs."""
import bpy, tempfile, math
from pathlib import Path
from mathutils import Vector
R=Path(__file__).resolve().parents[2]
src=R/'assets/environments/workshop/modules'
dst=R/'assets/environments/workshop/lit';dst.mkdir(exist_ok=True)
tmp=Path(tempfile.gettempdir())/'workshop-irradiance';tmp.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=32;s.cycles.max_bounces=4
prefs=bpy.context.preferences.addons['cycles'].preferences
for api in ['OPTIX','CUDA']:
    try:
        prefs.compute_device_type=api;prefs.refresh_devices()
        devices=[d for d in prefs.devices if d.type==api]
        if devices:
            for d in prefs.devices:d.use=d in devices
            s.cycles.device='GPU';break
    except Exception:pass
world=bpy.data.worlds.new('Evening sky');world.use_nodes=True;s.world=world
world.node_tree.nodes.get('Background').inputs[0].default_value=(.57,.65,.79,1)
world.node_tree.nodes.get('Background').inputs[1].default_value=.31
def area(name,xyz,target,power,col,w,h):
    dat=bpy.data.lights.new(name,'AREA');dat.shape='RECTANGLE';dat.size=w;dat.size_y=h;dat.energy=power;dat.color=col
    obj=bpy.data.objects.new(name,dat);s.collection.objects.link(obj);obj.location=xyz;obj.rotation_euler=(Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()
area('North skylight',(0,7.4,3.4),(0,.2,.65),1470,(.70,.82,1),12,2.7)
area('West facade silk',(-4,-10,4.1),(.2,-7.1,1.6),620,(1,.75,.52),4.5,3.5)
area('Portal interior',(0,-7.62,3.06),(0,-2.1,1.06),440,(1,.87,.68),3.7,1.8)
for x in [-2.78,2.78]:
    for y in [-5.0,-1.5,2.0,5.50]:area('Ceiling well',(x,y,4.18),(x+.24,y+.35,.38),96,(1,.77,.53),.43,2.35)
for name,p,t,e,c,w,h in [
 ('Optics key',(-3.52,-1.24,2.46),(-3.45,-1.56,1.14),57,(1,.87,.71),1.2,.3),
 ('Gallery beam',(5.7,-2.4,3.65),(7.02,-2.2,1.22),340,(1,.81,.61),1.05,4.7),
 ('Workcell',(-5.46,3.13,4.13),(-5.7,3.16,1.20),195,(.80,.85,1),2.2,2.1),
 ('Research hood',(6.1,5.52,2.51),(6.11,5.86,1.16),92,(1,.89,.69),2.8,.40),
 ('North cradle',(.66,5.45,3.82),(.51,5.63,1.13),109,(1,.78,.50),1.16,1.1)]:area(name,p,t,e,c,w,h)
sun=bpy.data.lights.new('Low sun','SUN');sun.energy=2.18;sun.angle=math.radians(8);sun.color=(1,.78,.55)
o=bpy.data.objects.new('West aperture rake',sun);s.collection.objects.link(o);o.rotation_euler=Vector((.46,-1,-.29)).to_track_quat('-Z','Y').to_euler()
modules={};bake_materials={};saved={};transparent=[]
for f in src.glob('*.glb'):
    before=set(s.objects);bpy.ops.import_scene.gltf(filepath=str(f));objs=list(set(s.objects)-before);modules[f.stem]=objs
    for obj in objs:
        if obj.type!='MESH':continue
        mats=list(obj.data.materials)
        if any('Glass' in m.name for m in mats):
            obj.hide_render=True;transparent.append(obj);continue
        if any('Practical' in m.name for m in mats):continue
        if obj.data.users>1:obj.data=obj.data.copy()
        saved[obj]=mats
        if not obj.data.uv_layers:obj.data.uv_layers.new(name='Surface')
        obj.data.uv_layers.new(name='Irradiance',do_init=False);obj.data.uv_layers.active_index=len(obj.data.uv_layers)-1
        for i,m in enumerate(mats):
            if m not in bake_materials:
                mat=bpy.data.materials.new('Bake / '+m.name);mat.use_nodes=True
                shader=next(n for n in mat.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
                shader.inputs['Base Color'].default_value=(.55,.55,.55,1)
                bake_materials[m]=mat
            obj.data.materials[i]=bake_materials[m]
def select(objs):
    bpy.ops.object.select_all(action='DESELECT')
    for obj in objs:obj.select_set(True)
    bpy.context.view_layer.objects.active=objs[0]
for name,objs in modules.items():
    if name=='exterior':continue
    targets=[o for o in objs if o in saved]
    select(targets);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(65),island_margin=.003,area_weight=.5);bpy.ops.object.mode_set(mode='OBJECT')
    size=1024 if name in ('architecture','entrance') else 768
    im=bpy.data.images.new('Illumination / '+name,size,size,alpha=False)
    for mat in bake_materials.values():
        t=mat.node_tree.nodes.new('ShaderNodeTexImage');t.image=im;mat.node_tree.nodes.active=t
    print('BAKING',name,flush=True)
    bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},margin=3,use_clear=True)
    im.filepath_raw=str(tmp/(name+'.jpg'));im.file_format='JPEG';im.save()
    original_materials={}
    for o in targets:
        for i,old in enumerate(saved[o]):
            if old not in original_materials:
                m=old.copy();original_materials[old]=m
                b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
                n=m.node_tree.nodes.new('ShaderNodeTexImage');n.image=im
                uv=m.node_tree.nodes.new('ShaderNodeUVMap');uv.uv_map='Irradiance'
                m.node_tree.links.new(uv.outputs[0],n.inputs['Vector']);m.node_tree.links.new(n.outputs['Color'],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=1
            o.data.materials[i]=original_materials[old]
        o.data.uv_layers.active_index=0;o.data.uv_layers[0].active_render=True
    for o in transparent:o.hide_render=False
    select(objs)
    bpy.ops.export_scene.gltf(filepath=str(dst/(name+'.glb')),use_selection=True,export_animations=False,export_image_format='AUTO',export_draco_mesh_compression_enable=True,export_draco_position_quantization=15,export_draco_texcoord_quantization=14)
    for o in transparent:o.hide_render=True
    for o in targets:
        for i,m in enumerate(saved[o]):o.data.materials[i]=bake_materials[m]
    print('FINISHED',name,flush=True)
