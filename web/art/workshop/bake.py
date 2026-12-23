"""Unwrap, bake and save one region of the workshop. bake.py -- <here> <textures> <out> <region> <size> <samples>
Follow with fortress/fort/denoise.py on <out>, then ship.py."""
import bpy,sys,json,math,time,os,mathutils,numpy as np
a=sys.argv[sys.argv.index('--')+1:];here,ph,out,region,SZ,SPP=a[0],a[1],a[2],a[3],int(a[4]),int(a[5]);sys.path.insert(0,here);sys.path.insert(1,here+'/../fortress/fort');sys.path.insert(2,here+'/../fortress/doom');root=os.path.abspath(here+'/../../..')
import plan;from lib import cycles;import looks;from looks import MATS,DYN,AVG,lights
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;mats=MATS(ph);k=plan.build();T=time.time();obs=k.objects(mats);lights(sc)
plan.A['lights']=[[round(float(v),3) for v in q] for q in looks.LIGHTS];json.dump(plan.A,open(out+'/anchors.json','w'));fl={}
for n,c in AVG.items():
    m=bpy.data.materials.new('flat_'+n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*(c if isinstance(c,tuple) else(c,c,c)),1);b.inputs['Roughness'].default_value=1;b.inputs['Specular IOR Level'].default_value=0;fl[n]=m
# the machines are drawn live on the site; here they only cast shadows and bounce light
def cast(file,p,s,turn=0,col='gunmetal',tilt=0):
    old=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=root+'/assets/models/'+file);new=[o for o in bpy.data.objects if o not in old];e=bpy.data.objects.new('cast',None);sc.collection.objects.link(e)
    for o in new:
        if o.animation_data:o.animation_data_clear()
        if o.type=='MESH':
            for i in range(len(o.data.materials)):o.data.materials[i]=fl[col]
            if not o.data.materials:o.data.materials.append(fl[col])
        if o.parent is None:o.parent=e
    e.location=p;e.scale=(s,)*3;e.rotation_euler=(tilt,0,turn)
if region=='hall':
    cast('mechanical-helmet/helmet.glb',(-3.9,-8.2,1.165),1.72,.7,'red');cast('intelligence-engine/intelligence-engine.glb',(0,12.42,2.62),.485,0,'gunmetal',math.pi/2);cast('robotic-arm/robotic-arm.glb',(-5.2,4.85,.19),.66,.75)
    bpy.ops.mesh.primitive_cube_add(size=1,location=(7.55,-11.6,1.2));o=bpy.context.object;o.scale=(.55,1.7,2.3);o.data.materials.append(fl['iron'])
if region=='vault':
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.17,location=(13.3,8.6,1.33));o=bpy.context.object;o.scale=(.9,.9,1.2);o.data.materials.append(fl['steel'])
tgt=[]
for (r,m),o in obs.items():
    if m in DYN:
        if m=='clear':o.hide_render=True
        if r==region:o['keep']=1
        continue
    o.data.materials[0]=fl[m]
    if r==region:tgt.append(o)
# one mesh per region keeps one light atlas; face material indices survive the join
bpy.ops.object.select_all(action='DESELECT')
for o in tgt:o.select_set(True)
bpy.context.view_layer.objects.active=tgt[0];bpy.ops.object.join();J=bpy.context.object;J.name='lit_'+region
J.data.uv_layers.new(name='UV1',do_init=False);J.data.uv_layers.active=J.data.uv_layers['UV1'];bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(58),island_margin=0,area_weight=.4);bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.average_islands_scale();bpy.ops.uv.pack_islands(rotate=True,margin_method='FRACTION',margin=1.6/SZ,shape_method='AABB');bpy.ops.object.mode_set(mode='OBJECT')
uv=np.empty(len(J.data.loops)*2,np.float32);J.data.uv_layers['UV1'].data.foreach_get('uv',uv);print('UV',region,uv.min().round(3),uv.max().round(3),len(J.data.polygons),round(time.time()-T,1),flush=True)
im=bpy.data.images.new('L',SZ,SZ,float_buffer=True,is_data=True)
for m in fl.values():n=m.node_tree.nodes.new('ShaderNodeTexImage');n.image=im;m.node_tree.nodes.active=n
cycles(SPP,8,8);sc.cycles.max_bounces=5;sc.cycles.diffuse_bounces=5;sc.cycles.sample_clamp_indirect=6;sc.cycles.use_adaptive_sampling=False;sc.render.bake.margin=3;sc.render.bake.margin_type='EXTEND'
bpy.ops.object.select_all(action='DESELECT');J.select_set(True);bpy.context.view_layer.objects.active=J;bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},use_clear=True)
q=np.empty(SZ*SZ*4,np.float32);im.pixels.foreach_get(q);np.save(out+f'/light_{region}.npy',q.reshape(SZ,SZ,4)[...,:3].astype(np.float16));print('BAKED',region,round(time.time()-T,1),'pct',np.percentile(q.reshape(-1,4)[:,:3].max(1),[50,90,99,99.9]).round(3),flush=True)
for s in J.material_slots:s.material=mats[s.material.name[5:].split('.')[0]]['m']
J.data.uv_layers.active=J.data.uv_layers['UV0'];J.data.uv_layers['UV0'].active_render=True
for o in list(bpy.data.objects):
    if o is not J and not o.get('keep'):bpy.data.objects.remove(o)
bpy.ops.wm.save_as_mainfile(filepath=out+f'/lit_{region}.blend',compress=True)
