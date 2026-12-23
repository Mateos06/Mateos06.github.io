import numpy as np,bpy,bmesh
from lib import *
def strays(low,rig,R,names,W):
    """remove the skin that used to bridge glove and hip, plus tiny loose islands"""
    e=edges(low.data);r0=verts(low.data);bad=np.zeros(len(r0),bool);fo=W[:,4]+W[:,5]
    for u in(1,.6):
        R.pose(rig,u);dg=bpy.context.evaluated_depsgraph_get();ev=low.evaluated_get(dg);p=np.empty(len(ev.data.vertices)*3,np.float32);ev.data.vertices.foreach_get('co',p);p=p.reshape(-1,3)
        a=np.linalg.norm(p[e[:,0]]-p[e[:,1]],axis=1);b=np.linalg.norm(r0[e[:,0]]-r0[e[:,1]],axis=1);m=(a>.022)&(a>2.6*b)&(np.maximum(fo[e[:,0]],fo[e[:,1]])>.25)&(np.minimum(fo[e[:,0]],fo[e[:,1]])<.9);bad[e[m].ravel()]=True
    R.pose(rig,0)
    bm=bmesh.new();bm.from_mesh(low.data);bm.verts.ensure_lookup_table();bmesh.ops.delete(bm,geom=[v for v in bm.verts if bad[v.index]],context='VERTS')
    seen=set();kill=[]
    for v in bm.verts:
        if v in seen:continue
        st=[v];seen.add(v);comp=[]
        while st:
            q=st.pop();comp.append(q)
            for ed in q.link_edges:
                w=ed.other_vert(q)
                if w not in seen:seen.add(w);st.append(w)
        if len(comp)<160:kill+=comp
    bmesh.ops.delete(bm,geom=kill,context='VERTS');b=[x for x in bm.edges if x.is_boundary];r=bmesh.ops.holes_fill(bm,edges=b,sides=90);fs=r['faces'];bmesh.ops.triangulate(bm,faces=fs);bmesh.ops.recalc_face_normals(bm,faces=bm.faces) if False else None;print('CLOSED',len(b),'edges',len(fs),'holes')
    bm.to_mesh(low.data);bm.free();print('STRAYS',int(bad.sum()),'loose',len(kill),'left',len(low.data.vertices))
