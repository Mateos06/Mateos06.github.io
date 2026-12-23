"""OpenImageDenoise pass over a baked atlas, then range compression to 8 bits. L = R * t^2"""
import bpy,sys,numpy as np
a=sys.argv[sys.argv.index('--')+1:];here=a[0];R=8.
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
for region in a[1:]:
    L=np.load(here+f'/light_{region}.npy').astype(np.float32);n=L.shape[0];im=bpy.data.images.new('src_'+region,n,n,float_buffer=True,is_data=True,alpha=False);im.pixels.foreach_set(np.concatenate([L,np.ones((n,n,1),np.float32)],2).ravel());im.filepath_raw=here+f'/src_{region}.exr';im.file_format='OPEN_EXR';im.save();src=bpy.data.images.load(here+f'/src_{region}.exr');src.colorspace_settings.name='Linear Rec.709'
    g=bpy.data.node_groups.new('c_'+region,'CompositorNodeTree');g.interface.new_socket('Image',in_out='OUTPUT',socket_type='NodeSocketColor');i=g.nodes.new('CompositorNodeImage');i.image=src;d=g.nodes.new('CompositorNodeDenoise');o=g.nodes.new('NodeGroupOutput');g.links.new(i.outputs[0],d.inputs[0]);g.links.new(d.outputs[0],o.inputs[0])
    sc.compositing_node_group=g;sc.render.use_compositing=True;sc.render.resolution_x=sc.render.resolution_y=n;sc.render.resolution_percentage=100;sc.view_settings.view_transform='Raw';sc.render.image_settings.file_format='OPEN_EXR';sc.render.image_settings.color_depth='32';sc.render.engine='BLENDER_WORKBENCH'
    if not sc.camera:c=bpy.data.objects.new('c',bpy.data.cameras.new('c'));sc.collection.objects.link(c);sc.camera=c
    sc.render.filepath=here+f'/dn_{region}.exr';bpy.ops.render.render(write_still=True);r=bpy.data.images.load(here+f'/dn_{region}.exr');q=np.empty(n*n*4,np.float32);r.pixels.foreach_get(q);D=q.reshape(n,n,4)[...,:3];print('DENOISED',region,'src mean',float(L.mean()),'out',float(D.mean()),'diff',float(np.abs(D-L).mean()),'p99.9',np.percentile(D.max(2),99.9))
    t=np.sqrt(np.clip(D/R,0,1));rng=np.random.default_rng(1);t=np.clip(t+(rng.random(t.shape)-.5)/255,0,1);p=bpy.data.images.new('png_'+region,n,n,is_data=True);p.pixels.foreach_set(np.concatenate([t,np.ones((n,n,1))],2).astype(np.float32).ravel());p.filepath_raw=here+f'/light_{region}.png';p.file_format='PNG';p.save()
