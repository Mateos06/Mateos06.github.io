import bpy,sys,numpy as np
a=sys.argv[sys.argv.index('--')+1:];out=a[0];SZ=int(a[1]);sys.path.insert(0,out)
from lib import *;import rig as R
bpy.ops.wm.open_mainfile(filepath=out+'/char3.blend');rig=bpy.data.objects['DoomRig'];sc=bpy.context.scene
def ds(x,s):
    f=x.shape[0]//s;return x.reshape(s,f,s,f,3).mean((1,3))
def save(nm,x,srgb):
    x=np.clip(x,0,1)
    if srgb:x=np.where(x<=.0031308,12.92*x,1.055*np.power(np.maximum(x,1e-9),1/2.4)-.055)
    im=bpy.data.images.new('t_'+nm,SZ,SZ,is_data=not srgb);im.pixels.foreach_set(np.concatenate([x,np.ones((SZ,SZ,1))],2).astype(np.float32).ravel());im.filepath_raw=out+f'/t_{nm}.png';im.file_format='PNG';im.save();bpy.data.images.remove(im);q=bpy.data.images.load(out+f'/t_{nm}.png');q.name='t_'+nm;q.colorspace_settings.name='sRGB' if srgb else 'Non-Color';return q
def fill(*mm):
    """push-pull: texels the bake missed take the colour of their surroundings"""
    miss=mm[0].sum(2)<=1e-6;w=(~miss).astype(np.float32);lv=[([m*w[...,None] for m in mm],w)]
    while lv[-1][1].shape[0]>16:
        p,q=lv[-1];s=q.shape[0]//2;f=lambda a:a.reshape(s,2,s,2,-1).sum((1,3));qq=f(q[...,None])[...,0]
        lv.append(([f(a*q[...,None])/np.maximum(qq,1e-6)[...,None] for a in p],np.minimum(qq,1)))
    cur=lv[-1][0]
    for p,q in reversed(lv[:-1]):cur=[a*q[...,None]+np.repeat(np.repeat(c_,2,0),2,1)*(1-q)[...,None] for a,c_ in zip(p,cur)]
    return cur,miss
O,A,Nn=[np.load(out+f'/bake_{k}.npy').astype(np.float32) for k in('orm','albedo','normal')]
(O,A),miss=fill(O,A);Nn[Nn.sum(2)<.6]=[.5,.5,1];print('MISSED %.4f'%miss.mean());A,O,Nn=ds(A,SZ),ds(O,SZ),ds(Nn,SZ)
v=Nn*2-1;v[v[...,2]<0]*=-1;v/=np.maximum(np.linalg.norm(v,axis=2,keepdims=True),1e-6);T={'albedo':save('albedo',A,True),'orm':save('orm',O,False),'normal':save('normal',v*.5+.5,False)}
m=bpy.data.materials['doom'];nt=m.node_tree;nt.nodes.clear();N=nt.nodes;L=nt.links
ta,to,tn=[N.new('ShaderNodeTexImage') for _ in range(3)];ta.image,to.image,tn.image=T['albedo'],T['orm'],T['normal'];b=N.new('ShaderNodeBsdfPrincipled');sp=N.new('ShaderNodeSeparateColor');nm=N.new('ShaderNodeNormalMap');o=N.new('ShaderNodeOutputMaterial')
L.new(ta.outputs[0],b.inputs['Base Color']);L.new(to.outputs[0],sp.inputs[0]);L.new(sp.outputs[1],b.inputs['Roughness']);L.new(sp.outputs[2],b.inputs['Metallic']);L.new(tn.outputs[0],nm.inputs[1]);L.new(nm.outputs[0],b.inputs['Normal']);L.new(b.outputs[0],o.inputs[0])
bpy.ops.wm.save_as_mainfile(filepath=out+'/char4.blend')
import math
for q in list(bpy.data.objects):
    if q.type=='LIGHT':bpy.data.objects.remove(q)
cycles(48,1000,1000);sc.world=bpy.data.worlds.new('w');sc.world.use_nodes=True;sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.02,.03,.028,1)
def area(p,t,s,e,c):
    l=bpy.data.lights.new('a','AREA');l.energy=e;l.size=s;l.color=c;q=bpy.data.objects.new('a',l);sc.collection.objects.link(q);q.location=p;q.rotation_euler=(mathutils.Vector(t)-mathutils.Vector(p)).to_track_quat('-Z','Y').to_euler()
import mathutils
area((1.6,-2.4,2.6),(0,0,.4),.9,150,(1,.86,.68));area((-2.6,-.6,1.2),(0,0,.3),1.6,60,(.35,1,.62));area((1.4,2.4,2.2),(0,0,.5),1.4,170,(.4,1,.66));area((0,-3,-.6),(0,0,.2),2,12,(1,.75,.5))
R.pose(rig,1)
shot(out+'/k0.png',0,(0,0,.05),5.4,.02);shot(out+'/k1.png',.35,(0,-.08,.70),1.15,-.05);shot(out+'/k2.png',-.6,(-.05,0,.40),2.5,-.1);shot(out+'/k3.png',.2,(0,-.1,.42),1.7,.0);shot(out+'/k4.png',.3,(.62,-.15,.52),1.1,.25);shot(out+'/k5.png',2.7,(0,0,.1),4.6,.25)
