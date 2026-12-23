"""Unwrap, bake and export one region of the fortress. Usage: relight.py -- <here> <textures> <region> <size> <samples>"""
import bpy,sys,json,math,time,numpy as np
a=sys.argv[sys.argv.index('--')+1:];here,ph,region,SZ,SPP=a[0],a[1],a[2],int(a[3]),int(a[4]);sys.path.insert(0,here);sys.path.insert(0,here+'/../doom')
import plan,doomstand;from lib import cycles;from looks import MATS,lights
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;mats=MATS(ph);k=plan.build();T=time.time()
# stone sentinels share the figure's silhouette; the armoured figure only casts its shadow here
st=doomstand.merged(here+'/../doom',0,6500,'statue');sv=np.empty(len(st.data.vertices)*3,np.float32);st.data.vertices.foreach_get('co',sv);sv=sv.reshape(-1,3).copy();sf=[tuple(p.vertices) for p in st.data.polygons];bpy.data.objects.remove(st);sv[:,2]-=sv[:,2].min()
for n,q in plan.A.items():
    if n.startswith('statue'):
        with k.at(*q['p'],rz=math.atan2(q['f'][0],-q['f'][1]),sc=1.36):k.add('stone',sv,sf,'nave')
obs=k.objects(mats);lights(sc);import looks;plan.A['lights']=[[round(float(v),3) for v in q] for q in looks.LIGHTS];json.dump(plan.A,open(here+'/anchors.json','w'))
fig=doomstand.merged(here+'/../doom',1,9000,'figure');zmin=min(v.co.z for v in fig.data.vertices);fig.scale=(1.06,)*3;p=plan.A['doom']['p'];fig.location=(p[0],p[1],p[2]-zmin*1.06)
DYN={'glass','conduit','glasspipe','led','ledgold','lamp','ember','clear'}
avg={'wall':.115,'stone':.13,'web':.10,'floor':.045,'steel':.22,'gunmetal':.09,'iron':.05,'gold':.24,'velvet':(.010,.05,.028),'wood':.035,'leather':.03,'bookdark':.02,'bookred':(.05,.015,.013),'dark':.005,'rubber':.012,'ivory':(.50,.44,.33),'ebony':.018,'copper':(.40,.20,.11),'enamel':(.008,.06,.035),'soil':.022,'stem':(.09,.15,.05),'leaf':(.04,.13,.035)}
fl={}
for n,c in avg.items():
    m=bpy.data.materials.new('flat_'+n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*(c if isinstance(c,tuple) else(c,c,c*.98)),1);b.inputs['Roughness'].default_value=1;b.inputs['Specular IOR Level'].default_value=0;fl[n]=m
fig.data.materials.append(fl['iron'])
# the centrepieces only cast their shadows and bounce light here; they are drawn live on the site
import exhibits
ex=exhibits.build();parts={}
for (r,m),ps in ex.parts.items():
    if m in DYN|{'clear','greenglass'}:continue
    parts.setdefault(r,[]).extend(ps)
for slug,nodes in exhibits.CAST.items():
    q=plan.A['ex_'+slug]
    for node,z in nodes:
        V=[];F=[];n=0
        for v,f in parts[node]:V.append(v);F+=[tuple(i+n for i in t) for t in f];n+=len(v)
        me=bpy.data.meshes.new('cast');me.from_pydata(np.concatenate(V).tolist(),[],F);o=bpy.data.objects.new('cast',me);sc.collection.objects.link(o);me.materials.append(fl['gunmetal']);o.location=(q['p'][0],q['p'][1],q['p'][2]+z);o.rotation_euler[2]=math.atan2(q['f'][0],-q['f'][1])
regs={'nave':('nave','dais')}.get(region,(region,));tgt=[]
for (r,m),o in obs.items():
    if m in DYN:
        if m=='clear':o.hide_render=True
        if r in regs:o['keep']=1
        continue
    o.data.materials[0]=fl[m]
    if r in regs:
        for poly in o.data.polygons:pass
        o['mat']=m;tgt.append(o)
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
q=np.empty(SZ*SZ*4,np.float32);im.pixels.foreach_get(q);np.save(here+f'/light_{region}.npy',q.reshape(SZ,SZ,4)[...,:3].astype(np.float16));print('BAKED',region,round(time.time()-T,1),'pct',np.percentile(q.reshape(-1,4)[:,:3].max(1),[50,90,99,99.9]).round(3),flush=True)
# hand the runtime looks back and save the region for export
for i,s in enumerate(J.material_slots):
    n=s.material.name[5:].split('.')[0];s.material=mats[n]['m']
J.data.uv_layers.active=J.data.uv_layers['UV0'];J.data.uv_layers['UV0'].active_render=True
for o in list(bpy.data.objects):
    if o is not J and not o.get('keep'):bpy.data.objects.remove(o)
bpy.ops.wm.save_as_mainfile(filepath=here+f'/lit_{region}.blend',compress=True)
