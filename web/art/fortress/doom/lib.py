import bpy,math,mathutils,numpy as np
def cycles(samples=24,x=700,y=700):
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='GPU';pr=bpy.context.preferences.addons['cycles'].preferences;pr.compute_device_type='OPTIX';pr.get_devices()
    for d in pr.devices:d.use=d.type!='CPU'
    s.cycles.samples=samples;s.cycles.use_denoising=True;s.render.resolution_x=x;s.render.resolution_y=y;return s
def studio(strength=.35,suns=(((.9,.1,.9),3.2),((1.2,0,-1.2),.8))):
    s=bpy.context.scene;w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.8,.85,.9,1);w.node_tree.nodes['Background'].inputs[1].default_value=strength
    for r,en in suns:
        sun=bpy.data.objects.new('s',bpy.data.lights.new('s','SUN'));sun.data.energy=en;sun.data.angle=.08;sun.rotation_euler=r;s.collection.objects.link(sun)
    cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam'));s.collection.objects.link(cam);s.camera=cam;cam.data.lens=85;return cam
def shot(path,ang,t,dist,h=0,lens=85):
    s=bpy.context.scene;cam=s.camera;cam.data.lens=lens;t=mathutils.Vector(t);p=t+mathutils.Vector((math.sin(ang)*dist,-math.cos(ang)*dist,h));cam.location=p;cam.rotation_euler=(t-p).to_track_quat('-Z','Y').to_euler();s.render.filepath=path;bpy.ops.render.render(write_still=True)
def verts(me):
    a=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',a);return a.reshape(-1,3)
def edges(me):
    e=np.empty(len(me.edges)*2,np.int64);me.edges.foreach_get('vertices',e);return e.reshape(-1,2)
def seg(p,a,b):
    a=np.array(a,float);b=np.array(b,float);d=b-a;t=((p-a)@d)/(d@d);tc=np.clip(t,0,1);return np.linalg.norm(p-(a+tc[:,None]*d),axis=1),t
def grow(mask_seed,allowed,e):
    cur=mask_seed&allowed;ok=allowed[e[:,0]]&allowed[e[:,1]];e=e[ok]
    while True:
        new=cur.copy();new[e[cur[e[:,0]],1]]=True;new[e[cur[e[:,1]],0]]=True
        if new.sum()==cur.sum():return cur
        cur=new
