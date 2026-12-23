import bpy,sys,numpy as np,openvdb as vdb
out=sys.argv[sys.argv.index('--')+1];sys.path.insert(0,out)
from lib import *
h=.001;lo=np.array([-.13,-.235,.60]);a=np.load(out+'/head.npy').astype(np.float32)
# finer working grid over the face only
f=.0008;flo=np.array([-.088,-.232,.682]);fhi=np.array([.0,-.045,.882]);m=np.round((fhi-flo)/f).astype(int)+1
X=(flo[0]+np.arange(m[0])*f)[:,None,None].astype(np.float32);Y=(flo[1]+np.arange(m[1])*f)[None,:,None].astype(np.float32);Z=(flo[2]+np.arange(m[2])*f)[None,None,:].astype(np.float32)
a=.5*(a+a[::-1])
def blur(v,s):
    r=int(3*s);k=np.exp(-.5*(np.arange(-r,r+1)/s)**2);k/=k.sum()
    for ax in range(3):v=np.apply_along_axis(lambda q:np.convolve(np.pad(q,r,mode='edge'),k,'valid'),ax,v)
    return v
sub=a[40:135,:200,75:290];sub=blur(sub,2.6).astype(np.float32);slo=lo+np.array([40,0,75])*h
def samp(v,vlo):
    g=[];
    for i,c in enumerate((X,Y,Z)):
        q=np.clip((c.ravel()-vlo[i])/h,0,v.shape[i]-1.001);b=q.astype(int);g.append((b,(q-b).astype(np.float32)))
    (ix,fx),(iy,fy),(iz,fz)=g;v0=v[ix]*(1-fx)[:,None,None]+v[ix+1]*fx[:,None,None];v0=v0[:,iy]*(1-fy)[None,:,None]+v0[:,iy+1]*fy[None,:,None];return v0[:,:,iz]*(1-fz)[None,None]+v0[:,:,iz+1]*fz[None,None]
D=samp(sub,slo)-.0025
def smin(p,q,k):
    t=np.clip(.5+.5*(q-p)/k,0,1);return q*(1-t)+p*t-k*t*(1-t)
def smax(p,q,k):return -smin(-p,-q,k)
def cap(a,b,r0,r1=None):
    r1=r0 if r1 is None else r1;a=np.array(a,np.float32);b=np.array(b,np.float32);d=b-a;t=np.clip(((X-a[0])*d[0]+(Y-a[1])*d[1]+(Z-a[2])*d[2])/float(d@d),0,1)
    return np.sqrt((X-a[0]-t*d[0])**2+(Y-a[1]-t*d[1])**2+(Z-a[2]-t*d[2])**2)-(r0+(r1-r0)*t)
def box(c,s,r=.001,tilt=0,yaw=0):
    x,y,z=X-c[0],Y-c[1],Z-c[2]
    if tilt:x,z=x*np.cos(tilt)+z*np.sin(tilt),-x*np.sin(tilt)+z*np.cos(tilt)
    qx,qy,qz=np.abs(x)-s[0]+r,np.abs(y)-s[1]+r,np.abs(z)-s[2]+r
    return np.sqrt(np.maximum(qx,0)**2+np.maximum(qy,0)**2+np.maximum(qz,0)**2)+np.minimum(np.maximum(qx,np.maximum(qy,qz)),0)-r
def front(x,z):    # first surface point from the front
    i=int(round((-abs(x)-flo[0])/f));k=int(round((z-flo[2])/f));c=D[i,:,k];w=np.where(c<0)[0];return float(flo[1]+w[0]*f) if len(w) else None
def ell(c,q):
    u=np.sqrt(((X-c[0])/q[0])**2+((Y-c[1])/q[1])**2+((Z-c[2])/q[2])**2);return (u-1)*min(q)
# the hood touches the source head above the brow and beside the temples: replace the brow upward, trim the sides
w=np.clip((Z-.836)/.012,0,1);D=D*(1-w)+ell((0,-.095,.785),(.076,.1165,.101))*w
D=smax(D,ell((0,-.088,.783),(.0735,.140,.110)),.003)
# heavier, harder forms than the soft source face (x is negative on this half)
D=smin(D,cap((-.003,-.1985,.8215),(-.053,-.162,.8405),.0088,.0068),.0045)              # brow
D=smin(D,cap((0,-.197,.829),(0,-.2205,.7815),.0052,.0072),.0045)                        # nose bridge
D=smax(D,-box((0,-.225,.7655),(.03,.03,.0055),.001),.002)                             # flat underside of the nose
D=smin(D,cap((-.024,-.180,.7835),(-.062,-.140,.8015),.0105,.0095),.010)               # cheekbone
D=smin(D,cap((0,-.178,.7055),(-.018,-.174,.7065),.0135,.0125),.008)                   # chin
D=smin(D,cap((-.020,-.170,.708),(-.056,-.112,.7475),.0115,.0105),.010)                # jaw
D=smin(D,box((0,-.177,.7385),(.0325,.0135,.0135),.004),.004)                          # mouth plate
# cheek hollow plane
D=smax(D,-(cap((-.036,-.186,.752),(-.056,-.166,.770),.0085,.0065)),.009)
# outline seen from the front, cut as a polygon distance
P=np.array([[0,.873],[-.030,.871],[-.050,.861],[-.065,.842],[-.0705,.812],[-.068,.785],[-.062,.757],[-.051,.728],[-.034,.704],[-.016,.6925],[0,.6905]])
gx=X[:,0,0][:,None];gz=Z[0,0][None];d2=np.full((m[0],m[2]),9.,np.float32);inside=np.zeros((m[0],m[2]),bool);Q=np.vstack([P,[[.03,.70],[.03,.86]]])
for i in range(len(Q)):
    p,q=Q[i],Q[(i+1)%len(Q)];e=q-p;t=np.clip(((gx-p[0])*e[0]+(gz-p[1])*e[1])/(e@e),0,1);dd=np.hypot(gx-p[0]-t*e[0],gz-p[1]-t*e[1])
    if i<len(P)-1:d2=np.minimum(d2,dd)
    c=((p[1]<=gz)&(q[1]>gz))|((q[1]<=gz)&(p[1]>gz));inside^=c&(gx<(q[0]-p[0])*(gz-p[1])/(q[1]-p[1]+1e-12)+p[0])
outl=np.where(inside,-d2,d2)[:,None,:]
S0=D.copy()
def groove(g,w=.0008,dep=.0015,where=None):
    global D
    v=dep*np.exp(-(g/w)**2)
    if where is not None:v=v*where
    D=D+v
soft=lambda v,e=.0015:np.clip(.5+v/e,0,1)
band=.8515+.10*np.abs(X)**1.0*0+(-X)*.02
groove(Z-band,.0009,.0019)                                                            # forehead band
groove(X,.0008,.0016,soft(Z-.852))                                                    # centre seam over the band
ch=(Z-.7625)-(-X-.030)*.62;groove(ch,.0008,.0016,soft(-X-.0335)*soft(.79-Z))          # cheek plate, mouth corner to ear
tm=(-X-.060)-(Z-.80)*-.10;groove(tm,.0008,.0015,soft(Z-.785)*soft(.849-Z))            # temple plate
und=(Z-.7935)-(-X-.018)*.16;groove(und,.0007,.0013,soft(-X-.017)*soft(X+.0605))            # line under the eye
groove(outl+.0058,.0008,.0014,soft(.85-Z))                                            # inner rim line
# mouth slot with a vertical grille; eye openings
sl=box((0,-.19,.7385),(.0262,.03,.0058),.0025);inner=smax(sl,-(S0+.0105),.001);D=smax(D,-inner,.0012)
for i in range(6):D=np.minimum(D,smax(cap((-.0024-i*.0048,-.1835+i*i*.0002,.730),(-.0024-i*.0048,-.1835+i*i*.0002,.747),.0012),S0+.0022,.001))
eye=box((-.0292,-.19,.8085),(.0172,.05,.0056),.0032,tilt=-.17);eye=smax(eye,-(S0+.024),.002);D=smax(D,-eye,.0022)
# shell: hollow behind, trimmed by the outline
D=smax(D,-(S0+.030),.002);D=smax(D,outl,.0022);D=smax(D,Y+.092+(.80-Z)*.12,.002)
# rivets sit on the plates
def rivet(x,z,r=.0027):
    global D
    y=front(x,z)
    if y is None:return
    D=smin(D,np.sqrt((X+abs(x))**2+(Y-y)**2+(Z-z)**2)-r,.0006)
D0=D.copy()
for x in(.012,.027,.041,.053):rivet(x,.8595-(x>.045)*.0035)
for x,z in((.0655,.832),(.0665,.815),(.0655,.797),(.0585,.7655),(.0525,.748),(.0435,.7265),(.0315,.7105),(.0165,.7005)):rivet(x,z,.0024)
full=np.concatenate([D,D[-2::-1]],0)
g=vdb.FloatGrid(background=.01);g.copyFromArray(np.clip(full,-.01,.01).astype(np.float32));pts,tri,quad=g.convertToPolygons(0.0,0.0)
pts=pts*f+flo;me=bpy.data.meshes.new('mask');me.from_pydata(pts.tolist(),[],[q[::-1] for q in quad.tolist()]);me.validate();o=bpy.data.objects.new('mask',me)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete();bpy.context.scene.collection.objects.link(o);me.shade_smooth();print('MASK',len(me.polygons))
bpy.ops.wm.save_as_mainfile(filepath=out+'/mask.blend')
mt=bpy.data.materials.new('iron');mt.use_nodes=True;b=mt.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(.36,.37,.37,1);b.inputs['Metallic'].default_value=1;b.inputs['Roughness'].default_value=.36;me.materials.append(mt)
cycles(32,700,900);studio(.55,(((.9,.1,.9),4),((1.2,0,-1.4),1.5)))
shot(out+'/m1.png',.0,(0,-.12,.782),.75);shot(out+'/m2.png',.65,(0,-.12,.782),.75,.03);shot(out+'/m3.png',-1.2,(0,-.12,.782),.75,-.05)
