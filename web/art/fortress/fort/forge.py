"""Mesh toolkit for the fortress: every part is generated geometry with metre-scaled texture coordinates."""
import bpy,math,numpy as np
from math import pi,sin,cos
class Kit:
    def __init__(s):s.parts={};s.M=np.eye(4);s.region='nave'
    def add(s,mat,V,F,region=None):
        V=np.asarray(V,float).reshape(-1,3);V=(np.c_[V,np.ones(len(V))]@s.M.T)[:,:3]
        if np.linalg.det(s.M[:3,:3])<0:F=[tuple(reversed(f)) for f in F]
        s.parts.setdefault((region or s.region,mat),[]).append((V,F))
    def at(s,x=0,y=0,z=0,rz=0,rx=0,ry=0,sc=1):return _At(s,mat4(x,y,z,rz,rx,ry,sc))
    def objects(s,mats,smooth=38):
        res={}
        for (reg,mat),ps in s.parts.items():
            V=[];F=[];n=0
            for v,f in ps:V.append(v);F+= [tuple(i+n for i in q) for q in f];n+=len(v)
            me=bpy.data.meshes.new(reg+'_'+mat);me.from_pydata(np.concatenate(V).tolist(),[],F);me.validate();me.update()
            box_uv(me,mats[mat].get('scale',1));me.shade_smooth();me.set_sharp_from_angle(angle=math.radians(mats[mat].get('smooth',smooth)))
            o=bpy.data.objects.new(reg+'_'+mat,me);bpy.context.scene.collection.objects.link(o);me.materials.append(mats[mat]['m']);res[(reg,mat)]=o
        return res
class _At:
    def __init__(s,k,m):s.k=k;s.m=m
    def __enter__(s):s.o=s.k.M;s.k.M=s.o@s.m;return s.k
    def __exit__(s,*a):s.k.M=s.o
def mat4(x=0,y=0,z=0,rz=0,rx=0,ry=0,sc=1):
    cz,sz,cx,sx,cy,sy=cos(rz),sin(rz),cos(rx),sin(rx),cos(ry),sin(ry)
    R=np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])@np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]]);m=np.eye(4);m[:3,:3]=R@np.diag(np.broadcast_to(np.asarray(sc,float),(3,)));m[:3,3]=(x,y,z);return m
def box_uv(me,scale):
    n=len(me.loops);vi=np.empty(n,np.int32);me.loops.foreach_get('vertex_index',vi);co=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',co);co=co.reshape(-1,3)
    pn=np.empty(len(me.polygons)*3,np.float32);me.polygons.foreach_get('normal',pn);pn=np.abs(pn.reshape(-1,3));lt=np.empty(len(me.polygons),np.int32);me.polygons.foreach_get('loop_total',lt);ax=np.repeat(pn.argmax(1),lt);p=co[vi]
    u=np.where(ax==0,p[:,1],p[:,0]);v=np.where(ax==2,p[:,1],p[:,2]);l=me.uv_layers.new(name='UV0');l.data.foreach_set('uv',(np.stack([u,v],1)*scale).astype(np.float32).ravel())
def orient(V,F,c=None):
    V=np.asarray(V,float);c=V.mean(0) if c is None else np.asarray(c,float);o=[]
    for f in F:
        q=V[list(f)];nn=np.zeros(3)
        for i in range(len(q)):nn+=np.cross(q[i]-q[0],q[(i+1)%len(q)]-q[0])
        o.append(f if nn@(q.mean(0)-c)>=0 else tuple(reversed(f)))
    return o
def cbox(k,mat,c,s,b=.02,rz=0,rx=0,ry=0):
    h=np.array(s,float)/2;b=min(b,h.min()*.95);V=[];idx={}
    for i in range(8):
        sg=np.array([1 if i&1 else -1,1 if i&2 else -1,1 if i&4 else -1])
        for a in range(3):p=sg*(h-b);p[a]=sg[a]*h[a];idx[i,a]=len(V);V.append(p)
    F=[]
    for a in range(3):
        o=[(a+1)%3,(a+2)%3]
        for sg in(0,1):
            base=sg<<a;F.append(tuple(idx[base|(u<<o[0])|(v<<o[1]),a] for u,v in((0,0),(1,0),(1,1),(0,1))))
        for u in(0,1):
            for v in(0,1):
                c0=(u<<o[0])|(v<<o[1]);c1=c0|(1<<a);F.append((idx[c0,o[0]],idx[c1,o[0]],idx[c1,o[1]],idx[c0,o[1]]))
    for i in range(8):F.append((idx[i,0],idx[i,1],idx[i,2]))
    with k.at(*c,rz=rz,rx=rx,ry=ry):k.add(mat,V,orient(V,F,(0,0,0)))
def pbox(k,mat,c,s,skip=()):
    """plain box for small repeated pieces; skip drops faces nobody can see"""
    h=np.array(s,float)/2;V=[[x*h[0],y*h[1],z*h[2]] for x in(-1,1) for y in(-1,1) for z in(-1,1)];F={'-x':(0,1,3,2),'+x':(4,6,7,5),'-y':(0,4,5,1),'+y':(2,3,7,6),'-z':(0,2,6,4),'+z':(1,5,7,3)}
    with k.at(*c):k.add(mat,V,[f for n,f in F.items() if n not in skip])
def rings(k,mat,R,closed=True,cap0=False,cap1=False,flip=False):
    """stitch equally sized rings of points into a skin"""
    n=len(R[0]);V=np.concatenate([np.asarray(r,float) for r in R]);F=[]
    for i in range(len(R)-1):
        for j in range(n if closed else n-1):
            a=i*n+j;b=i*n+(j+1)%n;F.append((a,b,b+n,a+n))
    if cap0:F.append(tuple(reversed(range(n))))
    if cap1:F.append(tuple(range((len(R)-1)*n,len(R)*n)))
    if flip:F=[tuple(reversed(f)) for f in F]
    k.add(mat,V,F)
def circ(r,z,n,ph=0):a=np.arange(n)/n*2*pi+ph;return np.stack([r*np.cos(a),r*np.sin(a),np.full(n,z)],1)
def revolve(k,mat,prof,n=48,c=(0,0,0),ph=0,**r):
    with k.at(*c,**r):rings(k,mat,[circ(max(p[0],1e-4),p[1],n,ph) for p in prof])
def sweep(k,mat,path,prof,up=(0,0,1),closed=False,caps=True):
    P=np.asarray(path,float);n=len(P);T=np.zeros_like(P)
    if closed:T=np.roll(P,-1,0)-np.roll(P,1,0)
    else:T[1:-1]=P[2:]-P[:-2];T[0]=P[1]-P[0];T[-1]=P[-1]-P[-2]
    T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-12;U=np.asarray(up,float);U=np.broadcast_to(U,P.shape) if U.ndim==1 else U
    S=np.cross(T,U);S/=np.linalg.norm(S,axis=1,keepdims=True)+1e-12;W=np.cross(S,T);pr=np.asarray(prof,float);R=[p+pr[:,:1]*s+pr[:,1:2]*w for p,s,w in zip(P,S,W)]
    if closed:R.append(R[0])
    rings(k,mat,R,cap0=caps and not closed,cap1=caps and not closed,flip=True)
def tube(k,mat,path,r,n=12,up=(0,0,1),closed=False):
    a=np.arange(n)/n*2*pi;sweep(k,mat,path,np.stack([r*np.cos(a),r*np.sin(a)],1)[::-1],up,closed)
def torus(k,mat,c,R,r,n=48,m=12,**rot):
    with k.at(*c,**rot):
        a=np.arange(n)/n*2*pi;tube(k,mat,np.stack([R*np.cos(a),R*np.sin(a),0*a],1),r,m,(0,0,1),True)
def rod(k,mat,a,b,r,n=12):
    a=np.array(a,float);b=np.array(b,float);d=b-a;up=(0,0,1) if abs(d[2])<.9*np.linalg.norm(d) else (0,1,0);tube(k,mat,[a,b],r,n,up)
def arch(w,h,n=20):
    """pointed arch: left foot, apex, right foot as (s,z)"""
    c=(h*h-w*w/4)/w;R=c+w/2;th=pi-np.linspace(0,1,n+1)*math.acos(max(-1,min(1,c/R)));L=np.stack([c+R*np.cos(th),R*np.sin(th)],1);L[-1]=(0,h)
    Rr=L[::-1].copy();Rr[:,0]*=-1;return np.concatenate([L,Rr[1:]])
def archwall(k,mat,s0,s1,cs,w,spring,h,z0,z1,d0,d1,place,sill=None,reveal=None,n=16,back=True):
    """wall slab with one pointed opening. place(s,z,d) maps wall coordinates to the room."""
    A=arch(w,h,n)+np.array([cs,spring]);sill=z0 if sill is None else sill;pts=np.concatenate([[[cs-w/2,sill]],A,[[cs+w/2,sill]]]);top=z1
    q=[]                                      # quads in (s,z), counter clockwise seen from d0
    if cs-w/2>s0+1e-6:q.append([(s0,z0),(cs-w/2,z0),(cs-w/2,top),(s0,top)])
    if s1>cs+w/2+1e-6:q.append([(cs+w/2,z0),(s1,z0),(s1,top),(cs+w/2,top)])
    for a,b in zip(A[:-1],A[1:]):q.append([(a[0],a[1]),(b[0],b[1]),(b[0],top),(a[0],top)])
    if sill>z0+1e-6:q.append([(cs-w/2,z0),(cs+w/2,z0),(cs+w/2,sill),(cs-w/2,sill)])
    ref=None
    for d,face in((d0,-1),(d1,1)) if back else((d0,-1),):
        V=[];F=[]
        for i,c4 in enumerate(q):V+= [place(s,z,d) for s,z in c4];F.append((4*i,4*i+1,4*i+2,4*i+3))
        nrm=np.cross(np.subtract(V[1],V[0]),np.subtract(V[3],V[0]));want=np.subtract(place(0,0,d0),place(0,0,d1))*(1 if face<0 else -1)
        if nrm@want<0:F=[tuple(reversed(f)) for f in F]
        k.add(mat,V,F)
    V=[place(s,z,d) for s,z in pts for d in(d0,d1)];F=[];mid=np.array(place(cs,spring,(d0+d1)/2))
    for i in range(len(pts)-1):
        f=(2*i,2*i+2,2*i+3,2*i+1);p=np.array([V[j] for j in f]);nn=np.cross(p[1]-p[0],p[3]-p[0]);F.append(f if nn@(mid-p.mean(0))>0 else tuple(reversed(f)))
    if sill>z0+1e-6:
        f=(2*len(pts)-2,0,1,2*len(pts)-1);p=np.array([V[j] for j in f]);nn=np.cross(p[1]-p[0],p[3]-p[0]);F.append(f if nn[2]>0 else tuple(reversed(f)))
    k.add(reveal or mat,V,F);return pts
def moulding(k,mat,pts,place,d,prof,out):
    """profile swept along an opening; prof is (across,proud)"""
    P=np.array([place(s,z,d) for s,z in pts]);sweep(k,mat,P,prof,out)
ROLL=lambda r,n=10:[(r*cos(a),r*sin(a)) for a in np.linspace(0,2*pi,n,endpoint=False)][::-1]
def ribprof(w,h):return [(-w,0),(-w,-h*.35),(-w*.55,-h*.55),(-w*.42,-h),(w*.42,-h),(w*.55,-h*.55),(w,-h*.35),(w,0)]
def pier_outline(r=.40,d=.46,rs=.13,n=72,lobes=8,ph=0):
    t=np.arange(n)/n*2*pi;o=r/np.cos((t-pi/8)%(pi/4)-pi/8);
    for i in range(lobes):
        dl=(t-ph-i*2*pi/lobes+pi)%(2*pi)-pi;s=rs*rs-(d*np.sin(dl))**2;v=np.where((s>0)&(np.abs(dl)<pi/2),d*np.cos(dl)+np.sqrt(np.maximum(s,0)),0);o=np.maximum(o,v)
    return t,o
def pier(k,mat,x,y,ztop,cap=None,s=1.,n=72,z0=0):
    t,o=pier_outline(n=n);oc=.60/np.cos(t%(pi/4)-pi/8);R=[]
    def ring(z,rad):R.append(np.stack([x+s*rad*np.cos(t),y+s*rad*np.sin(t),np.full(n,z)],1))
    for z,e in((0,.18),(.42*s,.18),(.46*s,.14),(.50*s,.14)):ring(z0+z,oc+e)
    for z,m,e in((.50*s,.55,.14),(.62*s,.5,.13),(.68*s,.3,.09),(.74*s,.15,.10),(.80*s,.0,.05),(.84*s,0,0)):ring(z0+z,o*(1-m)+(oc+.02)*m+e)
    c=cap or ztop-.9*s
    for z,m,e in((c-.02,0,0),(c,0,.045),(c+.05*s,0,.045),(c+.07*s,0,.0),(c+.22*s,.12,.03),(c+.42*s,.45,.10),(c+.52*s,.75,.17),(c+.56*s,1,.17),(c+.70*s,1,.21),(c+.72*s,1,.21)):ring(z,o*(1-m)+oc*m+e)
    ring(c+.72*s,o*.9)
    ring(ztop+.4,o*.9);rings(k,mat,R)
def vault(k,web,rib,x0,x1,y0,y1,spring,H,n=20,ribw=.10,ridge=True,boss=None,edges='xy'):
    cx,cy,hx,hy=(x0+x1)/2,(y0+y1)/2,(x1-x0)/2,(y1-y0)/2;A=arch(2,1.12,60);f=lambda u:np.interp(u,A[:,0],A[:,1])/1.12
    g=np.linspace(-1,1,n*2+1);U,W=np.meshgrid(g,g,indexing='ij');Z=spring+H*np.maximum(f(U),f(W));V=np.stack([cx+U*hx,cy+W*hy,Z],-1).reshape(-1,3);m=len(g);F=[]
    for i in range(m-1):
        for j in range(m-1):
            a,b,c,d=i*m+j,(i+1)*m+j,(i+1)*m+j+1,i*m+j+1
            F+= [(a,d,c),(a,c,b)] if (i<m//2)==(j<m//2) else [(a,d,b),(b,d,c)]
    k.add(web,V,F)
    t=np.linspace(-1,1,29);dg=lambda sx:np.stack([cx+sx*t*hx,cy+t*hy,spring+H*f(t)-.0],1)
    for sx in(1,-1):sweep(k,rib,dg(sx),ribprof(ribw,ribw*2.0),caps=False)
    if 'x' in edges:
        for y in(y0,y1):sweep(k,rib,np.stack([cx+t*hx,np.full(29,y),spring+H*f(t)],1),ribprof(ribw*1.5,ribw*2.6),caps=False)
    if 'y' in edges:
        for x in(x0,x1):sweep(k,rib,np.stack([np.full(29,x),cy+t*hy,spring+H*f(t)],1),ribprof(ribw*.9,ribw*1.6),caps=False)
    if ridge:
        sweep(k,rib,[(x0,cy,spring+H),(x1,cy,spring+H)],ribprof(ribw*.55,ribw),caps=False);sweep(k,rib,[(cx,y0,spring+H),(cx,y1,spring+H)],ribprof(ribw*.55,ribw),(0,0,1),caps=False)
    if boss:revolve(k,boss,[(0,-.30),(.10,-.29),(.17,-.24),(.19,-.17),(.25,-.13),(.26,-.05),(.2,0)],24,(cx,cy,spring+H))
def gear(k,mat,c,R,teeth,depth,w,hub=.25,n=6,spokes=5,**rot):
    with k.at(*c,**rot):
        N=teeth*n;a=np.arange(N)/N*2*pi;ph=(np.arange(N)%n)/n;r=np.where(ph<.42,R+depth,R);out=np.stack([r*np.cos(a),r*np.sin(a)],1);ri=R*.80;inn=np.stack([ri*np.cos(a),ri*np.sin(a)],1)
        L=lambda P,z:np.c_[P,np.full(N,z)];rings(k,mat,[L(inn,-w/2),L(out,-w/2),L(out,w/2),L(inn,w/2),L(inn,-w/2)])
        rh=R*hub;revolve(k,mat,[(rh*.4,-w*.7),(rh,-w*.7),(rh,w*.7),(rh*.4,w*.7),(rh*.4,-w*.7)],24)
        for i in range(spokes):
            b=i/spokes*2*pi;cbox(k,mat,((ri+rh)/2*cos(b),(ri+rh)/2*sin(b),0),(ri-rh+.02,R*.13,w*.6),w*.1,rz=b)
def bolts(k,mat,c,R,n,r=.018,h=.02,**rot):
    with k.at(*c,**rot):
        for i in range(n):a=i/n*2*pi;revolve(k,mat,[(r,0),(r,h*.6),(r*.7,h),(0,h)],6,(R*cos(a),R*sin(a),0))
def chain(k,mat,a,b,link=.10,r=.012,sag=0,n=8):
    a=np.array(a,float);b=np.array(b,float);L=np.linalg.norm(b-a);N=max(2,int(L/(link*.72)));t=np.linspace(0,1,N+1);P=a+(b-a)*t[:,None];P[:,2]-=sag*4*t*(1-t)
    for i in range(N):
        d=P[i+1]-P[i];m=(P[i]+P[i+1])/2;d/=np.linalg.norm(d);u=np.array([0,1,0]) if abs(d[2])>.8 else np.array([0,0,1.]);s=np.cross(d,u);s/=np.linalg.norm(s);w=np.cross(s,d);s2=s if i%2 else w;q=np.linspace(0,2*pi,n,endpoint=False)
        tube(k,mat,[m+d*(link*.5*np.sign(cos(x))*abs(cos(x))**.8)+s2*link*.28*sin(x) for x in q],r,4,np.cross(d,s2),True)
def hidden_faces():pass
