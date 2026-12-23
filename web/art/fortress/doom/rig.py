import bpy,numpy as np,math,mathutils
from mathutils import Vector as V, Matrix as M, Quaternion as Q
from lib import *
J={s:(V((.262*s,-.035,.57)),V((.347*s,-.045,.335)),V((.236*s,-.178,.120))) for s in(1,-1)}
def frame(x,z):
    x=x.normalized();z=(z-x*z.dot(x)).normalized();y=z.cross(x);m=M((x,y,z)).transposed();return m
def lerpdir(a,b,t):
    a=a.normalized();b=b.normalized();return a.slerp(b,t) if a.angle(b)>1e-4 else b
UP={}
def smooth_weights(low,labels):
    """one-hot region weights, softened along the surface so cloth and joints bend instead of tearing"""
    me=low.data;e=edges(me);n=len(me.vertices);co=verts(me)
    names=['body','head','armL','armR','foreL','foreR','padL','padR'];W=np.zeros((n,8),np.float32)
    idx={0:0,1:2,2:3,3:4,4:5,5:6,6:7,8:1,9:0}
    for k,v in idx.items():W[labels==k,v]=1
    W[W.sum(1)==0,0]=1
    hd=np.clip((co[:,2]-.655)/.075,0,1);hd=hd*hd*(3-2*hd);hd*=np.clip((.175-co[:,1])/.06,0,1);m=W[:,0]>.5
    W[m,1]=hd[m];W[m,0]=1-hd[m]
    deg=np.bincount(e.ravel(),minlength=n).astype(np.float32);rigid=((labels==5)|(labels==6))
    keep=W.copy()
    for it in range(26):
        a=np.zeros_like(W);np.add.at(a,e[:,0],W[e[:,1]]);np.add.at(a,e[:,1],W[e[:,0]]);W=.4*W+.6*a/np.maximum(deg,1)[:,None]
        W[rigid]=.35*W[rigid]+.65*keep[rigid]
        for s,(k,j) in ((1,(3,4)),(-1,(4,5))):
            fo=labels==k;d,t=seg(co,J[s][1],J[s][2]);r=np.clip((t-.12)/.2,0,1)[:,None]*fo[:,None];W=W*(1-r)+keep*r
    W/=W.sum(1,keepdims=True);W[W<.02]=0;W/=W.sum(1,keepdims=True);return names,W
def armature():
    ad=bpy.data.armatures.new('DoomRig');ob=bpy.data.objects.new('DoomRig',ad);bpy.context.scene.collection.objects.link(ob);bpy.context.view_layer.objects.active=ob;bpy.ops.object.mode_set(mode='EDIT')
    def bone(n,a,b,p=None,z=None):
        x=ad.edit_bones.new(n);x.head=a;x.tail=b;x.parent=ad.edit_bones[p] if p else None
        if z:x.align_roll(z)
        return x
    bone('body',V((0,0,.0)),V((0,0,.3)));bone('head',V((0,-.045,.67)),V((0,-.045,.80)),'body')
    for s,c in((1,'L'),(-1,'R')):
        S,E,W=J[s];bone('pad'+c,S-V((.10*s,0,0)),S,'body',V((0,0,1)));bone('arm'+c,S,E,'body',V((0,-1,0)));bone('fore'+c,E,W,'arm'+c,V((0,-1,0)))
        bone('hand'+c,W,W+(W-E).normalized()*.1,'fore'+c,V((s*.77,.0,-.36)))
    bpy.ops.object.mode_set(mode='OBJECT');return ob
# u=0: arms low and slightly away from the body. u=1: arms spread wide, palms up.
def pose(rig,u,breath=0):
    bpy.context.view_layer.update()
    for s,c in((1,'L'),(-1,'R')):
        S,E,W=J[s];L1=(E-S).length*1.04;L2=(W-E).length*1.02
        lift=max(0,min(1,u*1.15));reach=max(0,min(1,(u-.08)/.92));turn=max(0,min(1,(u-.2)/.8))
        d1=lerpdir(V((s*.40,-.02,-.92)),V((s*.92,-.16,-.36)),lift);d2=lerpdir(V((s*.24,-.38,-.89)),V((s*.95,-.27,-.13)),reach)
        n0=frame(d2,V((-s*.9,-.2,-.2)));n1=frame(d2,V((-s*.10,-.36,.93)));qh=n0.to_quaternion().slerp(n1.to_quaternion(),turn)
        S2=S+V((-.004*s,0,.030))*lift;E2=S2+d1*L1;W2=E2+d2*L2
        def setb(name,rest_a,rest_b,at,dirn,roll_from,roll_to):
            pb=rig.pose.bones[name];R0=frame((rest_b-rest_a),roll_from);R1=frame(dirn,roll_to);R=(R1@R0.transposed());pb.matrix=M.Translation(at)@R.to_4x4()@M.Translation(-rest_a)@pb.bone.matrix_local;bpy.context.view_layer.update()
        pd=lerpdir(V((s,0,0)),V((s*.80,-.03,.60)),lift);A=S-V((.10*s,0,0));setb('pad'+c,A,S,A+V((0,0,.012))*lift,pd,V((0,0,1)),V((-s*.4*lift,0,1)))
        # the upper arm rolls outward a little as the palm turns up
        front0=V((0,-1,0));setb('arm'+c,S,E,S2,d1,front0,V((0,-1,.55*turn)));setb('fore'+c,E,W,E2,d2,front0,V((0,-1,.9*turn)))
        pb=rig.pose.bones['hand'+c];hm=M.Translation(W2)@qh.to_matrix().to_4x4();pb.matrix=hm@REST_HAND[c].inverted()@pb.bone.matrix_local;bpy.context.view_layer.update()
REST_HAND={}
for s,c in((1,'L'),(-1,'R')):
    S,E,W=J[s];REST_HAND[c]=M.Translation(W)@frame(W-E,V((s*.9,.2,0))).to_4x4()
def skin(ob,rig,names,W):
    for j,nm in enumerate(names):
        g=ob.vertex_groups.new(name=nm);w=W[:,j];ids=np.where(w>0)[0]
        for i in ids:g.add([int(i)],float(w[i]),'REPLACE')
    m=ob.modifiers.new('rig','ARMATURE');m.object=rig;ob.parent=rig
def rigid(ob,rig,bone):
    g=ob.vertex_groups.new(name=bone);g.add(list(range(len(ob.data.vertices))),1,'REPLACE');m=ob.modifiers.new('rig','ARMATURE');m.object=rig;ob.parent=rig
def outward(ob):
    """sculpted parts leave the level-set mesher inside out; a closed surface facing out has positive volume"""
    me=ob.data;me.calc_loop_triangles();n=len(me.loop_triangles);t=np.empty(n*3,np.int32);me.loop_triangles.foreach_get('vertices',t);t=t.reshape(-1,3);v=verts(me);a,b,c=v[t[:,0]],v[t[:,1]],v[t[:,2]]
    if (a*np.cross(b,c)).sum()<0:me.flip_normals();me.update()
def append(path,names):
    with bpy.data.libraries.load(path) as (a,b):b.objects=[n for n in a.objects if n in names]
    for o in b.objects:bpy.context.scene.collection.objects.link(o)
    return {o.name:o for o in b.objects}
def apply_decimate(ob,target):
    bpy.ops.object.select_all(action='DESELECT');ob.select_set(True);bpy.context.view_layer.objects.active=ob;d=ob.modifiers.new('d','DECIMATE');d.ratio=min(1,target/len(ob.data.polygons));bpy.ops.object.modifier_apply(modifier='d')
def hands(out,target_leather,target_metal):
    h=append(out+'/hand.blend',['hand_leather','hand_metal']);res=[]
    for nm,t in(('hand_leather',target_leather),('hand_metal',target_metal)):
        ob=h[nm]
        if t:apply_decimate(ob,t)
        for s,c in((1,'L'),(-1,'R')):
            o2=ob.copy();o2.data=ob.data.copy();o2.name=nm+c;bpy.context.scene.collection.objects.link(o2)
            # the sculpt is a left hand with the thumb on +Y; mirror across Y for the other side
            m=REST_HAND[c]@(M.Diagonal((1,1,1,1)) if s*THUMB>0 else M.Diagonal((1,-1,1,1)));o2.data.transform(m)
            if s*THUMB<0:o2.data.flip_normals()
            outward(o2);res.append((o2,'hand'+c))
        bpy.data.objects.remove(ob)
    return res
THUMB=-1
