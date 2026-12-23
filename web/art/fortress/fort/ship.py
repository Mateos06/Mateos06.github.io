"""Compressed exports for the site. Usage: ship.py -- <here> <out> <what...>; what = nave west east crypt figure figure-mobile relics machines"""
import bpy,sys,json,math,numpy as np,os
a=sys.argv[sys.argv.index('--')+1:];here,out=a[0],a[1];sys.path.insert(0,here);sys.path.insert(0,here+'/../doom');os.makedirs(out,exist_ok=True)
def bare(ob):
    for s in ob.material_slots:
        n=s.material.name.split('.')[0];m=bpy.data.materials.get('x_'+n)
        if not m:m=bpy.data.materials.new('x_'+n);m.use_nodes=True
        s.material=m
def save(name,obs,anim=False,color=False,pos=15,uv=13,nrm=10):
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs:o.select_set(True)
    bpy.context.view_layer.objects.active=obs[0]
    for m in bpy.data.materials:
        if m.name.startswith('x_'):q=m.name[2:];old=bpy.data.materials.get(q);(setattr(old,'name','old_'+q) if old else None);m.name=q
    bpy.ops.export_scene.gltf(filepath=f'{out}/{name}.glb',export_format='GLB',use_selection=True,export_animations=anim,export_animation_mode='ACTIONS',export_force_sampling=True,export_optimize_animation_size=True,export_image_format='NONE',export_apply=not anim,export_vertex_color='ACTIVE' if color else 'NONE',export_all_vertex_colors=False,export_normals=True,export_tangents=False,export_skins=anim,export_morph=False,export_draco_mesh_compression_enable=True,export_draco_mesh_compression_level=8,export_draco_position_quantization=pos,export_draco_normal_quantization=nrm,export_draco_texcoord_quantization=uv,export_draco_color_quantization=8,export_draco_generic_quantization=12)
    print('SHIPPED',name,round(os.path.getsize(f'{out}/{name}.glb')/1024),'KB',flush=True)
for w in a[2:]:
    if w in('nave','west','east','crypt'):
        bpy.ops.wm.open_mainfile(filepath=f'{here}/lit_{w}.blend');obs=[o for o in bpy.data.objects if o.type=='MESH']
        for o in obs:bare(o);o.data.name=o.name
        save('fortress-'+w,obs,uv=14)
    if w.startswith('figure'):
        import rig as R;bpy.ops.wm.open_mainfile(filepath=here+'/../doom/char4.blend');rig=bpy.data.objects['DoomRig'];parts=[o for o in bpy.data.objects if o.type=='MESH'];mob='mobile' in w
        low=bpy.data.objects['low'];co=np.empty(len(low.data.vertices)*3,np.float32);low.data.vertices.foreach_get('co',co);co=co.reshape(-1,3);ss=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1));bw=np.zeros(len(co));gi=low.vertex_groups['body'].index
        for v in low.data.vertices:
            for g in v.groups:
                if g.group==gi:bw[v.index]=g.weight
        x,y,z=co.T;m=np.maximum(ss((y-.10)/.07),ss((np.abs(x)-.27)/.06)*ss((.12-z)/.1));sw=m*ss((.50-z)/1.35)*ss((bw-.8)/.15)
        for o in parts:
            for c in list(o.data.color_attributes):o.data.color_attributes.remove(c)
            c=o.data.color_attributes.new('Color','BYTE_COLOR','POINT');v=np.zeros((len(o.data.vertices),4),np.float32);v[:,3]=1
            if o is low:v[:,0]=v[:,1]=v[:,2]=sw
            c.data.foreach_set('color',v.ravel());o.data.color_attributes.active_color=c
        bpy.ops.object.select_all(action='DESELECT');rig.data.pose_position='REST'
        for o in parts:
            if o.name.startswith('hand_'):q=o.modifiers.new('d','DECIMATE');q.ratio=.32;bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_move_to_index(modifier='d',index=0);bpy.ops.object.modifier_apply(modifier='d')
        for o in parts:o.select_set(True)
        bpy.context.view_layer.objects.active=low;bpy.ops.object.join();J=bpy.context.object;J.name='Doom'
        if mob:
            d=J.modifiers.new('d','DECIMATE');d.ratio=46000/len(J.data.polygons);bpy.ops.object.modifier_move_to_index(modifier='d',index=0);bpy.ops.object.modifier_apply(modifier='d')
        while len(J.data.uv_layers)>1:J.data.uv_layers.remove(J.data.uv_layers[-1])
        J.data.shade_smooth();print('FIGURE',w,len(J.data.polygons),len(J.data.vertices),'sway',float(sw.max()),float((sw>.05).mean()));bare(J);rig.data.pose_position='POSE';sc=bpy.context.scene;sc.render.fps=30
        for pb in rig.pose.bones:pb.rotation_mode='QUATERNION'
        for i in range(17):
            t=i/16;u=t*t*(3-2*t);R.pose(rig,u);f=1+i*5
            for pb in rig.pose.bones:pb.keyframe_insert('location',frame=f);pb.keyframe_insert('rotation_quaternion',frame=f)
        rig.animation_data.action.name='RISE';sc.frame_start=1;sc.frame_end=81;sc.frame_set(1);save('figure-mobile' if mob else 'figure',[rig,J],anim=True,color=True,pos=14,uv=13)
    if w=='relics':
        bpy.ops.wm.open_mainfile(filepath=here+'/relics.blend');obs=[o for o in bpy.data.objects if o.type=='MESH' and o.name.startswith('relic_')]
        for o in obs:
            o.location=(0,0,0);bare(o);me=o.data;n=len(me.loops);q=np.empty(n*4,np.float32);me.color_attributes['AO'].data.foreach_get('color',q);vi=np.empty(n,np.int32);me.loops.foreach_get('vertex_index',vi);c=q.reshape(-1,4)[:,0];nv=len(me.vertices);v=np.bincount(vi,c,nv)/np.maximum(np.bincount(vi,minlength=nv),1);me.color_attributes.remove(me.color_attributes['AO']);t=me.color_attributes.new('AO','BYTE_COLOR','POINT');t.data.foreach_set('color',np.stack([v,v,v,np.ones(nv)],1).astype(np.float32).ravel());me.color_attributes.active_color=t
        save('relics',obs,color=True,pos=13,uv=12)
    if w=='machines':
        import machines;from looks import MATS;bpy.ops.wm.read_factory_settings(use_empty=True);mats=MATS(here+'/../ph/t')
        for n,l in(('phosphor','led'),('enamel','gunmetal')):mats[n]=dict(mats[l],m=bpy.data.materials.new(n))
        k=machines.build();g={}
        for (r,_),o in k.objects(mats).items():g.setdefault(r,[]).append(o)
        res=[]
        for r,os_ in g.items():
            bpy.ops.object.select_all(action='DESELECT');[o.select_set(True) for o in os_];bpy.context.view_layer.objects.active=os_[0]
            if len(os_)>1:bpy.ops.object.join()
            J=bpy.context.object;J.name=r;J.data.name=r;bare(J);res.append(J)
        save('machines',res,pos=13,uv=12)
