"""Places the posed figure in the hall: the armoured one on the dais, plain stone copies in the blind arches."""
import bpy,sys,numpy as np,mathutils
def merged(doom,u,target,name):
    sys.path.insert(0,doom);import rig as R
    with bpy.data.libraries.load(doom+'/char4.blend') as (a,b):b.objects=list(a.objects)
    obs=[o for o in b.objects if o]
    for o in obs:bpy.context.scene.collection.objects.link(o)
    rig=[o for o in obs if o.type=='ARMATURE'][0];R.pose(rig,u);dg=bpy.context.evaluated_depsgraph_get();V=[];F=[];n=0
    for o in obs:
        if o.type!='MESH':continue
        ev=o.evaluated_get(dg);me=ev.data;v=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',v);v=v.reshape(-1,3)@np.array(o.matrix_world)[:3,:3].T;me.calc_loop_triangles();t=np.empty(len(me.loop_triangles)*3,np.int32);me.loop_triangles.foreach_get('vertices',t);V.append(v);F.append(t.reshape(-1,3)+n);n+=len(v)
    for o in obs:bpy.data.objects.remove(o)
    me=bpy.data.meshes.new(name);me.from_pydata(np.concatenate(V).tolist(),[],np.concatenate(F).tolist());ob=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(ob)
    bpy.ops.object.select_all(action='DESELECT');ob.select_set(True);bpy.context.view_layer.objects.active=ob;d=ob.modifiers.new('d','DECIMATE');d.ratio=min(1,target/len(me.polygons));bpy.ops.object.modifier_apply(modifier='d');ob.data.shade_smooth();return ob
