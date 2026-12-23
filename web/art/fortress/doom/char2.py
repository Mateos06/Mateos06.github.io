import bpy,sys,numpy as np
out=sys.argv[sys.argv.index('--')+1];sys.path.insert(0,out)
from lib import *;import rig as R
bpy.ops.wm.open_mainfile(filepath=out+'/char1.blend')
hi=bpy.data.objects['hi'];low=bpy.data.objects['low'];bpy.data.objects.remove(hi)
z=np.load(out+'/labels.npz');keepv=z['lab']!=7;src=z['co'][keepv];sl=z['lab'][keepv];from mathutils.kdtree import KDTree
kd=KDTree(len(src))
for i,p in enumerate(src):kd.insert(p,i)
kd.balance();lc=verts(low.data);la=np.array([sl[kd.find(p)[1]] for p in lc],np.int32)
# drop single strays: a vertex whose neighbours all disagree with it takes their label
ed=edges(low.data)
for _ in range(3):
    cnt=np.zeros((len(la),10));np.add.at(cnt,(ed[:,0],la[ed[:,1]]),1);np.add.at(cnt,(ed[:,1],la[ed[:,0]]),1);same=cnt[np.arange(len(la)),la];m=same<=1;la[m]=cnt[m].argmax(1)
np.save(out+'/lowlab.npy',la);print('LOWLAB',np.bincount(la,minlength=10))
names,W=R.smooth_weights(low,la);arm=R.armature();R.skin(low,arm,names,W)
import clean;clean.strays(low,arm,R,names,W)
mk=R.append(out+'/mask.blend',['mask'])['mask'];R.apply_decimate(mk,9000);R.outward(mk);R.rigid(mk,arm,'head')
for o,b in R.hands(out,5000,15000):R.rigid(o,arm,b)
cycles(16,1100,900);studio(.5,(((.9,.1,.7),4),((1.2,0,-1.4),1.5)));R.pose(arm,1)
shot(out+'/p3.png',.75,(.2,0,.45),2.8,.1);shot(out+'/p4.png',-.5,(-.3,-.1,.5),2.2,-.35);
bpy.ops.wm.save_as_mainfile(filepath=out+'/char2.blend')
