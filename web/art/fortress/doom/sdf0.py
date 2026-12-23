import bpy,sys,numpy as np,openvdb as vdb
out=sys.argv[sys.argv.index('--')+1];sys.path.insert(0,out)
from lib import *
bpy.ops.wm.open_mainfile(filepath=out+'/joined.blend')
o=[x for x in bpy.data.objects if x.type=='MESH'][0];me=o.data;co=verts(me).astype(np.float64)
t=np.empty(len(me.polygons)*3,np.int32);me.polygons.foreach_get('vertices',t);t=t.reshape(-1,3)
h=.001;xf=vdb.createLinearTransform(h)
g=vdb.FloatGrid.createLevelSetFromPolygons(co,triangles=t,transform=xf,halfWidth=8.0)
lo=np.array([-.13,-.235,.60]);hi=np.array([.13,.06,.90]);i0=np.round(lo/h).astype(int);n=np.round((hi-lo)/h).astype(int)+1
a=np.empty(n,np.float32);g.copyToArray(a,ijk=tuple(int(v) for v in i0));np.save(out+'/head.npy',a);print('GRID',a.shape,a.min(),a.max())
x0=-i0[0]
for z in np.arange(.64,.90,.01):
    k=int(round((z-lo[2])/h));row=[]
    for x in(0,.02,.04,.055,.07):
        col=a[x0+int(round(x/h)),:,k];w=np.where(col<0)[0];row.append(round(float(lo[1]+w[0]*h),3) if len(w) else None)
    print('Z',round(z,2),row)
