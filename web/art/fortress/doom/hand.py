import bpy,sys,numpy as np,openvdb as vdb,math
out=sys.argv[sys.argv.index('--')+1];sys.path.insert(0,out)
from lib import *
# Open left gauntlet, palm up. +X fingers, +Z palm normal, +Y thumb side. Origin at the wrist.
f=.00085;lo=np.array([-.062,-.078,-.056]);hi=np.array([.226,.118,.072]);m=np.round((hi-lo)/f).astype(int)+1
X=(lo[0]+np.arange(m[0])*f)[:,None,None].astype(np.float32);Y=(lo[1]+np.arange(m[1])*f)[None,:,None].astype(np.float32);Z=(lo[2]+np.arange(m[2])*f)[None,None,:].astype(np.float32)
def smin(p,q,k):
    t=np.clip(.5+.5*(q-p)/k,0,1);return q*(1-t)+p*t-k*t*(1-t)
def smax(p,q,k):return -smin(-p,-q,k)
def cap(a,b,r0,r1):
    a=np.array(a,np.float32);b=np.array(b,np.float32);d=b-a;t=((X-a[0])*d[0]+(Y-a[1])*d[1]+(Z-a[2])*d[2])/float(d@d);tc=np.clip(t,0,1)
    return np.sqrt((X-a[0]-tc*d[0])**2+(Y-a[1]-tc*d[1])**2+(Z-a[2]-tc*d[2])**2)-(r0+(r1-r0)*tc),t
def rbox(c,s,r):
    q=[np.abs(v-c[i])-s[i]+r for i,v in enumerate((X,Y,Z))];return np.sqrt(sum(np.maximum(v,0)**2 for v in q))+np.minimum(np.maximum(q[0],np.maximum(q[1],q[2])),0)-r
def plane(p,n):n=np.array(n,float);n/=np.linalg.norm(n);return ((X-p[0])*n[0]+(Y-p[1])*n[1]+(Z-p[2])*n[2]).astype(np.float32)
L=rbox((.052,.0,-.001),(.053,.046,.0165),.016)
L=smin(L,cap((-.05,0,0),(.02,0,0),.037,.033)[0],.02)
L=smin(L,cap((.018,.030,.010),(.062,.047,.013),.018,.013)[0],.012)           # thenar
L=smin(L,cap((.018,-.032,.009),(.075,-.036,.007),.0145,.011)[0],.012)         # heel of the palm
L=smax(L,-cap((.060,.0,.031),(.060,.001,.031),.019,.019)[0],.012)              # hollow of the palm
M=None
def add(v):
    global M
    M=v if M is None else np.minimum(M,v)
def shell(d,t0,t1):return np.maximum(-(d-t0),d-t1)
fingers=[((.103,.036,0),(.046,.028,.023),5,(7,17,12)),((.108,.012,0),(.051,.032,.024),1,(5,14,11)),((.105,-.012,0),(.047,.030,.023),-5,(10,22,15)),((.096,-.034,0),(.037,.023,.021),-12,(15,27,18))]
for bi,(base,segs,splay,curl) in enumerate(fingers):
    p=np.array(base,float);ang=0;r=.0116 if bi<3 else .0103
    L=smin(L,cap((base[0]-.045,base[1]*.93,-.002),base,.0125,r+.0006)[0],.007)
    for si,(ln,c) in enumerate(zip(segs,curl)):
        ang+=math.radians(c);s=math.radians(splay);d=np.array([math.cos(ang)*math.cos(s),math.cos(ang)*math.sin(s),math.sin(ang)]);q=p+d*ln;r1=r*(.93 if si<2 else .72)
        c0,t=cap(p,q,r,r1);L=smin(L,c0,.0035)
        n=np.array([-math.sin(ang)*math.cos(s),-math.sin(ang)*math.sin(s),math.cos(ang)])            # palm side of this segment
        side=plane(p+n*(-.0012),n);pl=shell(c0,.0009,.0033);pl=smax(pl,side,.0012)
        a0,a1=((.10,.93) if si<2 else (.06,1.42));pl=np.maximum(pl,np.maximum(a0-t,t-a1)*ln)
        ridge=cap(p-n*(r+.0024)+d*ln*.16,q-n*(r1+.0022)-d*ln*.14,.0016,.0013)[0];pl=smin(pl,ridge,.0022)
        add(pl);kn,_=cap(p-n*(r*.62),p-n*(r*.62)+np.array([0,1e-3,0]),r*.72,r*.72);add(np.maximum(kn,-(c0-.0006)))
        p=q;r=r1
th=[(.030,.040,.004),(.066,.068,.013),(.092,.088,.022),(.110,.103,.030)];rr=[.0155,.0130,.0115,.0085]
for i in range(3):
    c0,t=cap(th[i],th[i+1],rr[i],rr[i+1]);L=smin(L,c0,.006);d=np.array(th[i+1])-np.array(th[i]);ln=np.linalg.norm(d);d/=ln;up=np.array([.25,.2,1.]);up-=d*(up@d);up/=np.linalg.norm(up)
    if i:
        pl=shell(c0,.0009,.0034);pl=smax(pl,plane(np.array(th[i])-up*.001,up),.0012);pl=np.maximum(pl,np.maximum(.08-t,t-(.93 if i<2 else 1.35))*ln);add(pl)
# back of the hand: three overlapping lames, then the flared cuff
body=rbox((.054,0,-.001),(.050,.0475,.0175),.016)
for k,(x0,x1) in enumerate(((.004,.040),(.036,.071),(.067,.100))):
    pl=shell(body,.0012+k*.0011,.0040+k*.0011);pl=smax(pl,plane((0,0,-.0035),(0,0,1)),.002);pl=np.maximum(pl,np.maximum(x0-X,X-x1));add(pl)
rad=np.sqrt(Y**2+(Z*1.04)**2);tt=np.clip((X+.060)/.074,0,1);R=.0585-.0165*np.sin(tt*math.pi/2)**.8+.0035*np.exp(-((X+.056)/.004)**2)
cf=np.maximum(np.abs(rad-R)-.0021,np.maximum(-.060-X,X-.012));cf=smin(cf,np.sqrt((X-.010)**2+(rad-.0425)**2)-.0032,.002);add(cf)
for a in range(8):
    an=a*math.pi/4+.39;y,z=.0565*math.cos(an),.0545*math.sin(an);add(np.sqrt((X+.044)**2+(Y-y*.97)**2+(Z-z*.97)**2)-.0034)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete()
def mesh(name,D,col,metal,rough):
    g=vdb.FloatGrid(background=.01);g.copyFromArray(np.clip(D,-.01,.01).astype(np.float32));pts,tri,quad=g.convertToPolygons(0.0,0.0);pts=pts*f+lo
    me=bpy.data.meshes.new(name);me.from_pydata(pts.tolist(),[],[q[::-1] for q in quad.tolist()]);me.validate();o=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(o);me.shade_smooth()
    mt=bpy.data.materials.new(name);mt.use_nodes=True;b=mt.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*col,1);b.inputs['Metallic'].default_value=metal;b.inputs['Roughness'].default_value=rough;me.materials.append(mt);print('HAND',name,len(me.polygons))
L=np.maximum(L,-.030-X)
mesh('hand_leather',L,(.02,.022,.02),0,.6);mesh('hand_metal',M,(.36,.37,.37),1,.34)
bpy.ops.wm.save_as_mainfile(filepath=out+'/hand.blend')
cycles(32,800,640);studio(.6,(((.7,.1,.9),4),((2.4,0,-1.0),2)))
shot(out+'/h1.png',.5,(.08,.01,0),.75,.42);shot(out+'/h2.png',.2,(.08,.01,0),.75,-.42);shot(out+'/h3.png',2.7,(.08,.01,0),.75,.12)
