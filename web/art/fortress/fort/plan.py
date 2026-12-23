"""The fortress: a great hall, four project chambers beside it, three more in the crypt, and the throne. Blender axes, metres. y=-15 is the gate, y=+15 the throne wall."""
import json,random
from forge import *
A={}                                                    # anchors the site needs: screens, plates, relic seats
def anchor(n,p,face=(0,-1,0),**k):A[n]=dict(p=[round(float(v),4) for v in p],f=[round(float(v),4) for v in face],**k)
def lancet(k,cx,place,w,sill,spring,h,d,twin=True):
    """emerald leaded glass with stone tracery"""
    pts=[(cx-w/2,sill)]+[tuple(q) for q in arch(w,h,14)+np.array([cx,spring])]+[(cx+w/2,sill)];n=len(pts);V=[place(s,z,d) for s,z in pts];k.add('glass',V,[tuple(range(n))])
    P=lambda q:[place(s,z,d) for s,z in q];o=np.subtract(place(0,0,0),place(0,0,1));pr=[(-.05,.0),(-.05,.07),(-.02,.12),(.02,.12),(.05,.07),(.05,0)]
    sweep(k,'stone',P(pts),[(x*1.4,y*1.3) for x,y in pr],o)
    if twin:
        top=spring-.1;sweep(k,'stone',P([(cx,sill),(cx,top)]),pr,o)
        for sg in(-1,1):sweep(k,'stone',P(arch(w/2,h*.62,9)+np.array([cx+sg*w/4,top-.05])),pr,o)
        a=np.linspace(0,2*pi,24,endpoint=False);r=w*.17;zc=spring+h*.42;sweep(k,'stone',P(np.stack([cx+r*np.cos(a),zc+r*np.sin(a)],1)),pr,o,closed=True)
    zs=np.arange(sill+.45,spring+h*.6,.46)
    for z in zs:
        hw=w/2 if z<spring else np.interp(z,(arch(w,h,14)+np.array([0,spring]))[:15,1],-(arch(w,h,14))[:15,0]);sweep(k,'iron',P([(cx-hw,z),(cx+hw,z)]),[(-.012,0),(-.012,.03),(.012,.03),(.012,0)],o)
def inlay(k,a,b,w=.15):
    """floor conduit: glass line in a steel channel"""
    a=np.array(a,float);b=np.array(b,float);d=b-a;L=np.linalg.norm(d);rz=math.atan2(d[1],d[0]);c=(a+b)/2;cbox(k,'conduit',(*c,.004),(L,w*.42,.012),.003,rz=rz)
    for s in(-1,1):n=np.array([-d[1],d[0]])/L*s*w*.36;cbox(k,'steel',(*(c+n),.006),(L,w*.26,.018),.005,rz=rz)
def rack(k,x,y,rz,w=.92,h=2.75,d=.78,seed=0):
    """server monolith with an arched head"""
    R=random.Random(seed)
    with k.at(x,y,0,rz=rz):                              # front faces -y
        cbox(k,'iron',(0,0,.08),(w+.06,d+.06,.16),.02);cbox(k,'gunmetal',(0,.03,h/2+.1),(w,d-.06,h-.2),.018)
        for s in(-1,1):cbox(k,'steel',(s*(w/2-.045),-d/2+.02,h/2+.06),(.07,.09,h-.24),.014)
        pts=arch(w-.10,.34,8)+np.array([0,h-.34]);sweep(k,'steel',[(s,-d/2+.0,z) for s,z in pts],[(-.03,0),(-.03,.05),(.03,.05),(.03,0)],(0,-1,0))
        n=13
        for i in range(n):
            z=.30+i*(h-.86)/n;pbox(k,'iron',(0,-d/2+.06,z+.055),(w-.18,.10,.112),('+y',))
            pbox(k,'steel',(-(w/2-.17),-d/2-.0,z+.055),(.03,.03,.085),('+y',))
            for q in range(5):pbox(k,'gunmetal',(-.17+q*.10,-d/2+.006,z+.055),(.07,.016,.055),('+y',))
            if R.random()<.62:pbox(k,'led' if R.random()<.8 else 'ledgold',(w/2-.17,-d/2+.004,z+.055),(.028,.012,.012),('+y',))
def pedestal(k,x,y,h=1.05,r=.27,cap='steel'):
    revolve(k,'stone',[(0,0),(r*1.45,0),(r*1.45,.10),(r*1.34,.15),(r*1.22,.16),(r*1.12,.24),(r*.86,.30),(r*.80,.34),(r*.80,h-.26),(r*.88,h-.22),(r*1.05,h-.13),(r*1.12,h-.11),(r*1.12,h-.05)],8,(x,y,0),ph=pi/8)
    revolve(k,cap,[(r*1.16,h-.055),(r*1.16,h-.015),(r*1.10,h),(r*.93,h),(r*.92,h-.012),(0,h-.012)],40,(x,y,0));revolve(k,'gold',[(r*1.165,h-.045),(r*1.185,h-.036),(r*1.165,h-.027)],40,(x,y,0))
def lamp(k,x,y,z,top,r=.12):
    rod(k,'iron',(x,y,z+.26),(x,y,top),.010,6);revolve(k,'iron',[(0,.30),(.03,.28),(r*.5,.24),(r*1.25,.17),(r*1.3,.14),(r*1.05,.13)],12,(x,y,z));revolve(k,'lamp',[(0,-.02),(r*.55,.0),(r*.8,.06),(r*.6,.125),(0,.13)],12,(x,y,z))
    for i in range(6):a=i/6*2*pi;rod(k,'iron',(x+r*1.1*cos(a),y+r*1.1*sin(a),z+.14),(x+r*.5*cos(a),y+r*.5*sin(a),z-.05),.006,5)
def nave(k):
    k.region='nave';ys=[-15,-10,-5,0,5,10,15]
    for s in(-1,1):
        P=lambda a,z,d,s=s:(s*(5+d),a,z)
        for y in ys:
            pier(k,'stone',s*5.02,y,7.62,cap=6.75,s=1.0,n=64);
        for i in range(6):
            y0,y1=ys[i],ys[i+1];c=(y0+y1)/2;blind=i in(0,5);w,sp,h=(2.5,3.1,1.8) if blind else(3.3,3.35,2.35)
            pts=archwall(k,'wall',y0,y1,c,w,sp,h,0,6.7,0,.9,P,reveal='stone')
            moulding(k,'stone',pts,P,-.03,[(-.09,-.04),(-.09,.05),(-.03,.10),(.03,.10),(.09,.05),(.09,-.04)],(-s,0,0))
            A2=arch(w+.62,h+.42,16)+np.array([c,sp]);moulding(k,'stone',A2,P,-.0,[(-.06,-.02),(-.05,.07),(.0,.10),(.05,.07),(.06,-.02)],(-s,0,0))
            if blind:
                k.add('wall',[P(c-w/2,0,.88),P(c+w/2,0,.88),P(c+w/2,6,.88),P(c-w/2,6,.88)],[(0,1,2,3) if s>0 else (3,2,1,0)])
                cbox(k,'stone',(s*5.42,c,.22),(1.0,1.35,.44),.03);cbox(k,'stone',(s*5.42,c,.52),(.84,1.12,.18),.03);anchor(f'statue{0 if i==0 else 1}{"w" if s<0 else "e"}',(s*5.44,c,.61),(-s,0,0))
            cl=archwall(k,'wall',y0,y1,c,2.5,10.1,2.35,6.7,14.4,.05,.75,P,sill=7.75,reveal='stone',back=False);lancet(k,c,P,2.5,7.75,10.1,2.35,.52)
        for z,r in((6.62,.12),(6.80,.07)):sweep(k,'stone',[(s*(4.98),-15,z),(s*4.98,15,z)],[(-r,-.03),(-r,.05),(-r*.3,.13),(r*.5,.13),(r,.04),(r,-.03)],(-s,0,0),caps=False)
    for i in range(6):vault(k,'web','stone',-5,5,ys[i],ys[i+1],7.55,6.1,16,.10,boss='gold' if i%2 else 'steel')
    # floor and conduits
    for i in range(6):
        y0,y1=ys[i],ys[i+1];k.add('floor',[(-5.9,y0,0),(5.9,y0,0),(5.9,y1,0),(-5.9,y1,0)],[(0,1,2,3)])
    k.add('floor',[(-2,-17.2,0),(2,-17.2,0),(2,-15,0),(-2,-15,0)],[(0,1,2,3)])
    inlay(k,(0,-14.6),(0,-9.05));inlay(k,(0,-6.95),(0,8.45))
    for y in(-2.5,2.5):
        for s in(-1,1):inlay(k,(s*.5,y),(s*(6.5 if y<0 else 5.9),y))
        revolve(k,'steel',[(.30,0),(.30,.012),(.33,.016),(.47,.016),(.50,.010),(.50,0)],40,(0,y,.001));revolve(k,'conduit',[(0,.008),(.30,.008)],40,(0,y,.001))
    # throne wall
    Q=lambda s,z,d:(s,15+d,z)
    for s in(-1,1):
        lo,hi=(-5,-2) if s<0 else(2,5);pts=archwall(k,'wall',lo,hi,s*3.5,1.5,2.35,1.15,0,6.2,0,2.0,Q,reveal='stone',back=True);moulding(k,'stone',pts,Q,-.03,[(-.08,-.04),(-.08,.05),(-.02,.09),(.03,.09),(.08,.04),(.08,-.04)],(0,-1,0))
        k.add('floor',[(s*3.5-.8,14.9,.001),(s*3.5+.8,14.9,.001),(s*3.5+.8,17.3,.001),(s*3.5-.8,17.3,.001)],[(0,1,2,3)])
    k.add('wall',[(-2,15,0),(2,15,0),(2,15,6.2),(-2,15,6.2)],[(0,1,2,3)])
    n=64;a=np.arange(n)/n*2*pi;Rr=2.95;zc=9.75;ci=np.stack([Rr*np.cos(a),np.full(n,15.),zc+Rr*np.sin(a)],1);m=np.maximum(np.abs(np.cos(a))/5,np.where(np.sin(a)>0,np.abs(np.sin(a))/4.6,np.abs(np.sin(a))/3.55));sq=np.stack([np.cos(a)/m,np.full(n,15.),zc+np.sin(a)/m],1)
    rings(k,'wall',[ci,sq],flip=True);dp=ci.copy();dp[:,1]=15.7;rings(k,'stone',[ci,dp],flip=False);k.add('glass',[(p[0],15.55,p[2]) for p in ci],[tuple(range(n))])
    O=(0,-1,0);bar=[(-.07,0),(-.07,.10),(-.025,.17),(.025,.17),(.07,.10),(.07,0)];cir=lambda x,z,r,y,m=40:np.stack([x+r*np.cos(np.arange(m)/m*2*pi),np.full(m,y),z+r*np.sin(np.arange(m)/m*2*pi)],1)
    sweep(k,'stone',cir(0,zc,Rr,15.02,72),[(x*2.2,y*1.2) for x,y in bar],O,closed=True);sweep(k,'stone',cir(0,zc,Rr+.42,15.0,72),[(x*1.2,y*.8) for x,y in bar],O,closed=True)
    sweep(k,'stone',cir(0,zc,.72,15.52),bar,O,closed=True);sweep(k,'gold',cir(0,zc,.55,15.50),[(x*.5,y*.6) for x,y in bar],O,closed=True)
    for i in range(12):
        b=i/12*2*pi;sweep(k,'stone',[(.72*cos(b),15.52,zc+.72*sin(b)),(2.1*cos(b),15.52,zc+2.1*sin(b))],bar,O);b2=b+pi/12;sweep(k,'stone',cir(2.33*cos(b2),zc+2.33*sin(b2),.52,15.52,20),[(x*.85,y*.9) for x,y in bar],O,closed=True)
    gear(k,'steel',(0,15.42,zc),.44,14,.06,.14,rx=pi/2)
    # gate wall with the great clockwork above it
    G=lambda s,z,d:(s,-15-d,z);pts=archwall(k,'wall',-5,5,0,3.5,3.5,2.5,0,14.4,0,1.2,G,reveal='stone',back=False);
    for off,r in((.0,1.),(.42,.8)):
        pp=np.concatenate([[[-1.75-off,0]],arch(3.5+2*off,2.5+off*1.1,18)+np.array([0,3.5]),[[1.75+off,0]]]);moulding(k,'stone',pp,G,-.03,[(x*1.9*r,y*1.15*r) for x,y in bar],(0,1,0))
    for r,z in((1.62,.10),(1.46,.05)):torus(k,'steel',(0,-15.62,2.55),r,z,64,10,rx=pi/2)
    torus(k,'gold',(0,-15.54,2.55),1.53,.022,64,8,rx=pi/2);bolts(k,'gunmetal',(0,-15.53,2.55),1.62,24,.03,.04,rx=-pi/2)
    for i in range(12):
        b=i/12*2*pi;cbox(k,'gunmetal',(1.86*cos(b),-15.66,2.55+1.86*sin(b)),(.34,.22,.20),.03,ry=-b)
    anchor('gate',(0,-15.62,2.55),(0,1,0),r=1.45)
    gear(k,'steel',(0,-14.72,9.6),1.7,36,.13,.20,hub=.2,spokes=8,rx=pi/2);gear(k,'gold',(0,-14.55,9.6),.62,20,.07,.10,rx=pi/2);gear(k,'gunmetal',(2.42,-14.78,8.55),.82,18,.12,.16,rx=pi/2);gear(k,'gunmetal',(-2.36,-14.78,10.75),.78,17,.12,.16,rx=pi/2);torus(k,'steel',(0,-14.8,9.6),2.05,.09,72,10,rx=pi/2);bolts(k,'gunmetal',(0,-14.72,9.6),2.05,28,.03,.05,rx=-pi/2)
    # chandeliers, braziers, banners
    for y in(-7.5,2.5):
        for r,t in((1.35,.035),(1.28,.018)):torus(k,'iron',(0,y,6.5),r,t,56,8)
        for i in range(10):
            b=i/10*2*pi;x,yy=1.35*cos(b),y+1.35*sin(b);revolve(k,'iron',[(0,-.06),(.05,-.05),(.07,.02),(.06,.03),(.03,.03)],10,(x,yy,6.53));revolve(k,'lamp',[(.026,.03),(.026,.15),(.018,.17),(0,.18)],8,(x,yy,6.53))
        for i in range(4):b=i/4*2*pi+.4;chain(k,'iron',(1.35*cos(b),y+1.35*sin(b),6.55),(0,y,9.2),.17,.012)
        chain(k,'iron',(0,y,9.2),(0,y,13.4),.20,.015)
    for x,y in((-3.75,-12.4),(3.75,-12.4),(-3.75,7.3),(3.75,7.3)):
        for i in range(3):b=i/3*2*pi+.5;tube(k,'iron',[(x+.36*cos(b),y+.36*sin(b),0),(x+.13*cos(b),y+.13*sin(b),.55),(x+.10*cos(b),y+.10*sin(b),.80),(x+.30*cos(b),y+.30*sin(b),1.18)],.020,8)
        torus(k,'iron',(x,y,.62),.125,.014,20,6);revolve(k,'iron',[(0,.94),(.12,.95),(.27,1.03),(.37,1.17),(.39,1.24),(.36,1.24),(.33,1.16),(.22,1.06)],28,(x,y,0));revolve(k,'ember',[(0,1.20),(.16,1.19),(.30,1.13)],16,(x,y,0));anchor(f'fire{len([q for q in A if q.startswith("fire")])}',(x,y,1.2))
    for s in(-1,1):
        for y in(-5,0,5):
            x0=s*4.30;W=.92;nz,nu=26,14;V=[];F=[]
            for i in range(nz+1):
                z=6.30-i/nz*3.55
                for j in range(nu+1):
                    u=j/nu-.5;zz=z-(.34*(1-abs(u)*2) if i==nz else 0)*1.0;V.append((x0+s*(.035*sin(u*17+i*.12)*(i/nz)**.6+.02*sin(i*.35)),y+u*W*(1-.04*sin(i/nz*pi)),zz))
            for i in range(nz):
                for j in range(nu):q=i*(nu+1)+j;F.append((q,q+1,q+nu+2,q+nu+1) if s>0 else (q,q+nu+1,q+nu+2,q+1))
            k.add('velvet',V,F);k.add('velvet',[(v[0]+s*.012,v[1],v[2]) for v in V],[tuple(reversed(f)) for f in F])
            rod(k,'iron',(x0,y-.56,6.34),(x0,y+.56,6.34),.022,10)
            for q in(-1,1):revolve(k,'gold',[(0,-.05),(.035,-.03),(.035,.03),(0,.06)],10,(x0,y+q*.58,6.34),rx=-q*pi/2);rod(k,'iron',(x0,y+q*.4,6.34),(s*4.7,y+q*.2,6.55),.012,6)
            gear(k,'gold',(x0-s*.045,y,4.85),.25,14,.035,.012,hub=.3,spokes=6,ry=pi/2)
def throne(k):
    k.region='dais'
    for i in range(5):
        y0=8.5+.42*i;w=5.5-.40*i;cbox(k,'floor',(0,(y0+15)/2,.09+.18*i),(w,15-y0,.18),.018);cbox(k,'gold',(0,y0+.035,.182+.18*i),(w-.10,.022,.006),.002)
    z0=.9
    revolve(k,'steel',[(1.0,0),(1.0,.014),(1.05,.022),(1.22,.022),(1.27,.010),(1.27,0)],64,(0,11.35,z0));revolve(k,'conduit',[(.93,.010),(1.0,.010)],64,(0,11.35,z0))
    for i in range(24):b=i/24*2*pi;cbox(k,'gold',(1.135*cos(b),11.35+1.135*sin(b),z0+.024),(.10,.012,.008),.002,rz=b)
    with k.at(0,13.75,z0):
        cbox(k,'stone',(0,0,.14),(3.0,1.9,.28),.03);cbox(k,'stone',(0,.05,.36),(2.5,1.6,.18),.03);cbox(k,'iron',(0,-.02,.62),(1.42,1.15,.36),.03);cbox(k,'velvet',(0,-.08,.86),(1.02,.98,.15),.06)
        for s in(-1,1):
            cbox(k,'steel',(s*.70,-.05,.92),(.26,1.24,.62),.03);cbox(k,'gunmetal',(s*.70,-.05,1.27),(.32,1.34,.10),.03);revolve(k,'gold',[(0,-.18),(.10,-.18),(.13,-.14),(.13,.14),(.10,.18),(0,.18)],24,(s*.70,-.70,1.24),ry=pi/2)
            gear(k,'gunmetal',(s*.845,-.10,.90),.21,14,.03,.05,ry=pi/2);gear(k,'gold',(s*.86,-.10,.90),.09,10,.015,.05,ry=pi/2)
            for q,(x,h,w) in enumerate(((.98,3.55,.27),(1.33,2.55,.22),(1.62,1.75,.17))):
                cbox(k,'stone',(s*x,.42+.06*q,h/2+.2),(w,w,h),.025)
                for f in(.32,.62):cbox(k,'iron',(s*x,.42+.06*q,h*f+.2),(w+.05,w+.05,.06),.015)
                k.add('stone',*spire(s*x,.42+.06*q,h+.2,w*.72,w*3.6));revolve(k,'gold',[(0,-.05),(.03,-.02),(.018,.02),(.045,.06),(.018,.10),(0,.16)],8,(s*x,.42+.06*q,h+.2+w*3.55))
        w,h=1.62,1.15;sp=3.0;out=[(-w/2,.4)]+[tuple(p) for p in arch(w,h,16)+np.array([0,sp])]+[(w/2,.4)];slab(k,'iron',out,.30,.66)
        inn=[(-w*.30,.95)]+[tuple(p) for p in arch(w*.60,h*.62,14)+np.array([0,sp-.35])]+[(w*.30,.95)];slab(k,'velvet',inn,.24,.31)
        P=lambda pp,y:[(a,y,b) for a,b in pp];pr=[(-.055,0),(-.055,.05),(-.02,.09),(.02,.09),(.055,.05),(.055,0)]
        sweep(k,'steel',P(out,.31),[(a*1.3,b*1.2) for a,b in pr],(0,-1,0));sweep(k,'gold',P(inn,.27),[(a*.6,b*.7) for a,b in pr],(0,-1,0))
        for i in range(5):
            z=1.35+i*.36;x=(i%2)*.12
            for xx in((-.24,0,.24) if i%2==0 else(-.12,.12)):revolve(k,'gold',[(0,.03),(.014,.022),(.018,.008),(.018,0)],10,(xx,.235,z),rx=pi/2)
        gear(k,'gold',(0,.27,sp+.40),.20,12,.035,.06,rx=pi/2)
        for i in range(9):
            b=(i-4)/4*1.12;L=(2.55,2.25,2.7,2.2,3.0,2.2,2.7,2.25,2.55)[i];bx,bz=sin(b),cos(b);k.add('iron',*blade((bx*.55,.60,sp-.35+bz*.4),(bx*(.55+L*.62),.72,sp-.35+bz*(.4+L*.62)),.15,.035))
        for s in(-1,1):
            tube(k,'glasspipe',[(s*.52,.50,3.4),(s*.86,.60,3.1),(s*.86,.66,1.8),(s*1.15,.70,.7),(s*1.5,.6,.24),(s*2.3,.3,.06)],.035,10)
            for t in((.86,.63,2.6),(.86,.65,2.0)):torus(k,'gold',(s*t[0],t[1],t[2]),.045,.012,16,6)
    anchor('doom',(0,11.35,z0));anchor('throne',(0,13.6,2.2))
def spire(x,y,z,r,h):
    n=4;V=[(x+r*cos(pi/4+i*pi/2),y+r*sin(pi/4+i*pi/2),z) for i in range(n)]+[(x+r*.62*cos(pi/4+i*pi/2),y+r*.62*sin(pi/4+i*pi/2),z+h*.3) for i in range(n)]+[(x,y,z+h)];F=[(i,(i+1)%4,(i+1)%4+4,i+4) for i in range(4)]+[(i+4,(i+1)%4+4,8) for i in range(4)];return V,F
def blade(a,b,w,t):
    a=np.array(a,float);b=np.array(b,float);d=(b-a)/np.linalg.norm(b-a);s=np.cross(d,(0,1,0));m=a+(b-a)*.72;V=[a-s*w*.4,a+s*w*.4,m+s*w*.5,b,m-s*w*.5];y=np.array([0,t,0]);c=[a+(0,0,0)-y,m-y*1.2,b]
    V=[*V,a-y,m-y,a+y,m+y];F=[(0,5,6,4),(5,1,2,6),(4,6,3),(6,2,3),(0,4,8,7),(7,8,2,1),(4,3,8),(8,3,2)];return V,orient(V,F)
def slab(k,mat,out,y0,y1):
    n=len(out);V=[(x,y0,z) for x,z in out]+[(x,y1,z) for x,z in out];k.add(mat,V,[tuple(range(n)),tuple(reversed(range(n,2*n)))]);F=[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)];k.add(mat,V,F)
def shell(k,s,y0,y1,name):
    """one side chamber: vaulted, windowed, opening onto the nave"""
    k.region='west' if s<0 else 'east';x0,x1=5.9,11.5;P=lambda a,z,d:(s*(x1+d),a,z);mid=(y0+y1)/2
    seg=np.linspace(y0,y1,3)
    for i in range(2):
        c=(seg[i]+seg[i+1])/2;archwall(k,'wall',seg[i],seg[i+1],c,1.25,4.05,1.15,0,7.2,0,.7,P,sill=2.9,reveal='stone',back=False);lancet(k,c,P,1.25,2.9,4.05,1.15,.45,True)
    for y,d in((y0,1),(y1,-1)):
        q=[(s*x0,y+d*.25,0),(s*x1,y+d*.25,0),(s*x1,y+d*.25,7.2),(s*x0,y+d*.25,7.2)];k.add('wall',q,[(0,1,2,3) if s*d<0 else (3,2,1,0)])
    k.add('floor',[(s*x0,y0,0),(s*x1,y0,0),(s*x1,y1,0),(s*x0,y1,0)],[(0,1,2,3) if s>0 else (3,2,1,0)])
    for a,b in((y0,mid),(mid,y1)):
        xa,xb=(x0,x1) if s>0 else(-x1,-x0);vault(k,'web','stone',xa,xb,a,b,3.7,2.95,12,.085,boss='steel')
    for y in(y0+.25,mid,y1-.25):
        for x in(x0+.02,x1-.02):
            sc=.55;revolve(k,'stone',[(0,-.75),(.07,-.70),(.10,-.55),(.20,-.35),(.23,-.22),(.31,-.14),(.33,0),(.33,.06),(0,.06)],8,(s*x,y,3.72),ph=pi/8)
    # service pipes along the back wall
    for z,r in((6.05,.10),(5.80,.055),(.32,.07)):
        tube(k,'steel',[(s*(x1-.22),y0+.3,z),(s*(x1-.22),y1-.3,z)],r,12)
        for y in np.arange(y0+.9,y1-.2,1.6):torus(k,'gunmetal',(s*(x1-.22),y,z),r+.012,.018,18,6,rx=pi/2)
# ---- seats: every project stands on its own plinth, facing the place a visitor stops
SEATS={'doom':(-8.85,-7.5,'west'),'oncologic':(-8.85,-2.5,'west'),'agrosmart':(8.85,-2.5,'east'),'kantora':(8.85,-7.5,'east'),'white-lies':(-8.85,2.5,'west'),'brain-drain':(-8.85,7.5,'west'),'vroyt':(8.85,7.5,'east'),'energyshield':(8.85,2.5,'east'),
  'graft':(-5.2,21.35,'crypt'),'smart-ambulance':(-5.2,27.05,'crypt'),'uniassist':(0,27.05,'crypt'),'paradigmcart':(0,20.75,'crypt'),'tei-snn':(5.2,20.75,'crypt'),'tipping-point':(5.2,27.05,'crypt')}
FACE={'graft':(0,-1),'smart-ambulance':(0,-1),'uniassist':(0,-1),'paradigmcart':(0,1),'tei-snn':(0,1),'tipping-point':(0,-1)}
def plinth(k,slug):
    x,y,reg=SEATS[slug];k.region=reg;fx,fy=FACE.get(slug,(-1 if x>0 else 1,0));rz=math.atan2(fx,-fy);r=1.02;h=.46
    with k.at(x,y,0,rz=rz):                              # local -y looks at the visitor
        revolve(k,'stone',[(0,0),(r*1.32,0),(r*1.32,.09),(r*1.26,.13),(r*1.14,.135),(r*1.14,.19),(r*1.08,.23),(r,.235)],8,ph=pi/8);revolve(k,'iron',[(r*.98,.23),(r*.98,h-.07),(r*1.03,h-.05),(r*1.03,h-.012),(r*.99,h),(0,h)],64)
        revolve(k,'gold',[(r*1.034,h-.040),(r*1.046,h-.030),(r*1.034,h-.020)],64);revolve(k,'conduit',[(r*.90,h+.004),(r*.935,h+.004)],64);revolve(k,'steel',[(r*.94,h+.001),(r*.94,h+.012),(r*.985,h+.012),(r*.99,h)],64)
        for i in range(16):
            b=(i+.5)/16*2*pi
            if abs(math.atan2(sin(b+pi/2),cos(b+pi/2)))>.42:cbox(k,'gunmetal',(r*.985*cos(b),r*.985*sin(b),.31),(.05,.10,.13),.014,rz=b)
        cbox(k,'iron',(0,-r*1.10,.27),(1.02,.16,.30),.03,rx=.0);cbox(k,'steel',(0,-r*1.19,.335),(1.06,.05,.31),.014,rx=-.62)
    n=np.array([fx*cos(.62)*1.,fy*cos(.62),sin(.62)]);c=np.array([x+fx*r*1.19,y+fy*r*1.19,.335])+n*.030;anchor('plate_'+slug,c,n,w=.96,h=.25);anchor('ex_'+slug,(x,y,h),(fx,fy,0),r=r)
def atlas(k):
    """round table in the hall with the fortress plan cut into its top"""
    k.region='nave';y=-8.0
    revolve(k,'stone',[(0,0),(1.30,0),(1.30,.10),(1.22,.15),(1.12,.16),(1.12,.22),(0,.22)],8,(0,y,0),ph=pi/8);revolve(k,'iron',[(.86,.22),(.86,.30),(.50,.40),(.34,.52),(.32,.62),(.50,.74),(1.05,.80),(1.12,.82)],48,(0,y,0))
    for i in range(8):b=i/8*2*pi+pi/8;k.add('steel',*fin(0,y,b))
    revolve(k,'gunmetal',[(1.12,.80),(1.20,.83),(1.20,.90),(1.15,.93),(1.06,.93),(1.04,.905),(0,.905)],72,(0,y,0));revolve(k,'gold',[(1.202,.85),(1.216,.865),(1.202,.88)],72,(0,y,0))
    q=.030;cy=lambda v:y+(v-7.2)*q*1.0;W=[(-5,-15,-5,15),(5,-15,5,15),(-11.5,-10,-11.5,10),(11.5,-10,11.5,10),(-5,-15,5,-15),(-5,15,5,15),(-11.5,0,-5,0),(5,0,11.5,0),(-11.5,-10,-5,-10),(5,-10,11.5,-10),(-11.5,10,-5,10),(5,10,11.5,10),(-7.5,17,7.5,17),(-7.5,30,7.5,30),(-7.5,17,-7.5,30),(7.5,17,7.5,30),(-2.5,17,-2.5,20.6),(2.5,17,2.5,20.6),(-2.5,26.3,-2.5,30),(2.5,26.3,2.5,30)]
    for a,b,c,d in W:cbox(k,'steel',((a+c)/2*q,(cy(b)+cy(d))/2,.925),(abs(c-a)*q+.014,abs(cy(d)-cy(b))+.014,.045),.004)
    anchor('atlas',(0,y,.93),(0,-1,0),q=q,mid=7.2)
def bookcase(k,x,y,rz,L,seed,h=2.7,shelves=5,both=False):
    R0=random.Random(seed)
    with k.at(x,y,0,rz=rz):
        cbox(k,'wood',(0,0,.09),(L,.50,.18),.02);cbox(k,'wood',(0,0,h+.02),(L+.12,.56,.11),.03);cbox(k,'dark',(0,0 if both else .20,h/2+.1),(L-.1,.03,h-.2),.008)
        cols=max(1,round(L/1.15))
        for s in range(cols+1):cbox(k,'wood',(-L/2+.05+s*(L-.1)/cols,0,h/2+.08),(.08,.48,h-.1),.014)
        for sh in range(shelves):
            z=.18+sh*(h-.2)/shelves;cbox(k,'wood',(0,0,z),(L-.12,.45,.042),.010)
            for side in((1,-1) if both else(1,)):
                for col in range(cols):
                    a=-L/2+.13+col*(L-.1)/cols;xe=a+(L-.1)/cols-.20
                    while a<xe:
                        t=R0.uniform(.030,.078);bh=R0.uniform(.60,.86)*(h-.2)/shelves;d=R0.uniform(.15,.20) if both else R0.uniform(.22,.32)
                        if R0.random()<.07:a+=R0.uniform(.05,.16);continue
                        m=R0.choice(['leather','leather','velvet','bookdark','bookdark','bookred']);cy=side*(-.215+d/2);pbox(k,m,(a+t/2,cy,z+.022+bh/2),(t,d,bh),('-z',))
                        if R0.random()<.7:
                            for f in(.2,.8):pbox(k,'gold',(a+t/2,side*-.217,z+.022+bh*f),(t*.9,.004,.007),('-x','+x','-z','+z'))
                        a+=t+.004
def king(k,mat,x,y,s):
    revolve(k,mat,[(0,0),(.052*s,0),(.052*s,.012*s),(.047*s,.018*s),(.049*s,.026*s),(.040*s,.034*s),(.028*s,.046*s),(.021*s,.075*s),(.018*s,.115*s),(.020*s,.135*s),(.031*s,.140*s),(.031*s,.146*s),(.022*s,.150*s),(.024*s,.156*s),(.033*s,.196*s),(.029*s,.203*s),(.010*s,.212*s),(0,.213*s)],40,(x,y,0));cbox(k,mat,(x,y,.232*s),(.010*s,.010*s,.042*s),.002*s);cbox(k,mat,(x,y,.236*s),(.030*s,.010*s,.010*s),.002*s)
def dial(k,x,y,z,R,face,ticks=24,hand=.7,mat='steel'):
    """instrument face on a wall; face is the outward direction"""
    rz=math.atan2(face[0],-face[1])
    with k.at(x,y,z,rz=rz):
        torus(k,mat,(0,-.05,0),R,.045,44,8,rx=pi/2);revolve(k,'dark',[(R*.98,0),(0,0)],40,(0,-.02,0),rx=pi/2);torus(k,'gold',(0,-.075,0),R*.93,.010,44,6,rx=pi/2)
        for i in range(ticks):b=i/ticks*2*pi;L=.12 if i%6==0 else .06;cbox(k,'gold' if i%6==0 else 'steel',(R*(.86-L/2)*cos(b),-.045,R*(.86-L/2)*sin(b)),(R*L,.012,.016 if i%6==0 else .008),.002,ry=-b)
        cbox(k,'gold',(R*.36*cos(hand),-.060,R*.36*sin(hand)),(R*.78,.012,.024),.003,ry=-hand);revolve(k,'gold',[(0,.03),(.05,.02),(.055,0)],20,(0,-.05,0),rx=pi/2)
def intelligence(k):
    k.region='west'
    for i,y in enumerate((-9.35,-8.75,-6.25,-5.65,-4.35,-3.75,-1.25,-.65)):rack(k,-11.08,y,pi/2,seed=i)
    for i in range(7):
        y=-9.2+i*1.35;tube(k,'rubber',[(-10.9,y,2.32),(-10.7,y,3.0+.1*(i%3)),(-10.3,y+.1,3.9),(-9.9,y+.3,4.6+.12*(i%2)),(-9.6,y+.4,5.4)],.028,7)
    for y in(-7.5,-2.5):
        torus(k,'steel',(-8.85,y,4.45),.86,.05,56,10);torus(k,'gold',(-8.85,y,4.38),.86,.012,56,6);torus(k,'conduit',(-8.85,y,4.392),.78,.016,56,6)
        for i in range(6):b=i/6*2*pi;rod(k,'iron',(-8.85+.86*cos(b),y+.86*sin(b),4.48),(-8.85+.30*cos(b),y+.30*sin(b),6.2),.014,6)
    for y,h in((-9.55,1),(-.45,-1)):gear(k,'gunmetal',(-7.6,y,2.3),.62,18,.08,.12,rx=pi/2);gear(k,'steel',(-8.75,y,2.95),.46,14,.07,.12,rx=pi/2)
    cbox(k,'iron',(-9.75,-5.0,.45),(1.5,.62,.90),.03);cbox(k,'steel',(-9.75,-5.0,.92),(1.6,.70,.05),.012)
    for i in range(3):revolve(k,'gunmetal',[(.10,0),(.10,.02),(.03,.05),(.025,.20),(.05,.24),(.05,.28),(0,.29)],20,(-10.2+i*.45,-5.0,.945));revolve(k,'led',[(.034,.285),(.034,.30),(0,.305)],16,(-10.2+i*.45,-5.0,.945))
def innovation(k):
    k.region='east';R=random.Random(3)
    for y in(-9.0,-5.0,-1.0):                              # planted troughs under the windows
        cbox(k,'wood',(11.05,y,.30),(.62,1.55 if y==-5 else 1.3,.60),.03);cbox(k,'iron',(11.05,y,.61),(.68,1.62 if y==-5 else 1.36,.05),.012);cbox(k,'soil',(11.05,y,.625),(.54,1.46 if y==-5 else 1.2,.04),.02)
        for i in range(11):
            px,py=11.05+R.uniform(-.2,.2),y+R.uniform(-.55,.55);h=R.uniform(.45,1.05);b=R.uniform(0,6.28);tube(k,'stem',[(px,py,.62),(px+.04*cos(b),py+.04*sin(b),.62+h*.5),(px+.12*cos(b),py+.12*sin(b),.62+h)],.008,5)
            for j in range(6):q=j/6;c=b+j*2.4;leafy(k,(px+.10*q*cos(b),py+.10*q*sin(b),.70+h*(.25+.72*q)),(cos(c),sin(c),.55),.24*(1.15-q*.6),.10)
    # drafting table with a rolled plan and a model crane arm on the wall
    cbox(k,'wood',(9.6,-5.0,.93),(1.7,.86,.05),.012,ry=0,rx=.0)
    for sx in(-1,1):
        for sy in(-1,1):cbox(k,'iron',(9.6+sx*.74,-5.0+sy*.34,.46),(.06,.06,.92),.01)
    cbox(k,'ivory',(9.55,-5.0,.960),(1.15,.62,.006),.002);revolve(k,'ivory',[(0,-.36),(.035,-.36),(.035,.36),(0,.36)],16,(10.22,-5.0,.99),rx=pi/2)
    for i in range(4):cbox(k,'steel',(9.18+i*.24,-4.95,.99+.03*i),(.12,.20,.06+.06*i),.006)
    for y0 in(-9.62,-.38):
        s=1 if y0<-5 else -1
        for z in(1.2,2.3,3.4):rod(k,'gold',(6.7,y0+s*.18,z),(10.4,y0+s*.18,z),.024,8)
        for x in(6.9,8.1,9.3,10.3):rod(k,'gold',(x,y0+s*.18,.02),(x,y0+s*.18,3.75),.026,8)
        for a,b in((6.9,8.1),(9.3,10.3)):rod(k,'gold',(a,y0+s*.18,1.2),(b,y0+s*.18,2.3),.016,6)
        cbox(k,'wood',(8.6,y0+s*.30,2.36),(3.6,.36,.045),.008)
def leafy(k,p,d,L,w):
    p=np.array(p,float);d=np.array(d,float);d/=np.linalg.norm(d);s=np.cross(d,(0,0,1.));s/=np.linalg.norm(s)+1e-9;u=np.cross(s,d);V=[];F=[];n=5
    for i in range(n+1):
        t=i/n;q=w*sin(pi*t**.8)*.5;c=p+d*L*t-u*L*.22*t*t
        for e,z in((-1,.2),(0,0),(1,.2)):V.append(c+s*q*e+u*q*z)
    for i in range(n):
        for j in(0,1):a=i*3+j;F.append((a,a+1,a+4,a+3))
    k.add('leaf',V,F);k.add('leaf',[v-u*.002 for v in V],[tuple(reversed(f)) for f in F])
def strategy(k):
    k.region='west'
    # chequered court let into the floor, with two tall kings
    for y0 in(2.5,7.5):
        for i in range(8):
            for j in range(8):
                x,y=-8.85+(i-3.5)*.56,y0+(j-3.5)*.56
                if math.hypot(x+8.85,y-y0)<1.42 or x<-11.1:continue
                pbox(k,'ivory' if (i+j)%2 else 'ebony',(x,y,.004),(.552,.552,.010),('-z','-x','+x','-y','+y'))
    for y,m in((.95,'ivory'),(9.05,'ebony')):revolve(k,'stone',[(0,0),(.42,0),(.42,.30),(.36,.34),(0,.34)],8,(-10.75,y,0),ph=pi/8);kk=k.at(0,0,.34);kk.__enter__();king(k,m,-10.75,y,7.2);kk.__exit__()
    # campaign map on the far wall
    cbox(k,'iron',(-11.36,5.0,2.0),(.10,3.1,2.05),.03);cbox(k,'ivory',(-11.30,5.0,2.0),(.02,2.84,1.80),.004)
    for q in(-1,1):cbox(k,'gold',(-11.29,5.0+q*1.46,2.0),(.05,.05,1.9),.01);cbox(k,'gold',(-11.29,5.0,2.0+q*.94),(.05,2.96,.05),.01)
    # the border, simplified from longitude and latitude
    B=[(20.02,39.69),(20.00,39.80),(19.85,40.04),(19.42,40.26),(19.30,40.42),(19.48,40.45),(19.33,40.65),(19.38,40.92),(19.50,41.25),(19.44,41.40),(19.52,41.58),(19.60,41.76),(19.37,41.86),(19.45,42.02),(19.28,42.18),(19.48,42.45),(19.66,42.62),(19.80,42.47),(20.07,42.56),(20.20,42.34),(20.52,42.21),(20.59,41.88),(20.46,41.55),(20.54,41.40),(20.50,41.23),(20.70,40.92),(20.98,40.86),(21.06,40.67),(20.95,40.46),(20.76,40.40),(20.66,40.10),(20.40,40.05),(20.30,39.80),(20.20,39.64)]
    P=[(-(a-20.15)*.755*.56,(b-41.1)*.56) for a,b in B];tube(k,'bookred',[(-11.285,5.0+a,2.0+b) for a,b in P],.011,6,(1,0,0),True)
    for a,b in((.14,.13),(.24,.55),(.26,-.36),(.02,-.29)):revolve(k,'gold',[(0,.03),(.02,.02),(.024,0)],12,(-11.29,5.0+a,2.0+b),ry=pi/2)
    cbox(k,'wood',(-10.55,5.0,.42),(.9,1.9,.84),.03);cbox(k,'velvet',(-10.55,5.0,.86),(.98,2.0,.05),.015)
    for i in range(5):king(k,'ivory' if i%2 else 'ebony',-10.55,4.35+i*.32,1.25) if False else revolve(k,'ivory' if i%2 else 'ebony',[(0,0),(.06,0),(.06,.02),(.03,.05),(.022,.14),(.045,.16),(.03,.18),(.042,.23),(0,.27)],20,(-10.55,4.35+i*.32,.885))
def environment(k):
    k.region='east'
    for y,z,R,h in((1.0,2.05,.44,2.0),(5.0,2.35,.66,.9),(9.0,2.05,.44,-.4)):dial(k,11.34,y,z,R,(-1,0),24,h)
    for y in(.62,9.38):                                    # flues with collars
        for x in(9.4,10.2):
            revolve(k,'gunmetal',[(.24,0),(.24,.10),(.17,.16),(.17,5.6)],24,(x,y,0))
            for z in(1.0,2.4,3.8):torus(k,'steel',(x,y,z),.18,.022,24,6)
        revolve(k,'ember',[(0,.0),(.11,.0)],16,(9.4,y+(.176 if y<5 else -.176),.62),rx=(-pi/2 if y<5 else pi/2));torus(k,'steel',(9.4,y+(.17 if y<5 else -.17),.62),.12,.022,20,6,rx=pi/2)
    # core samples and weather mast
    cbox(k,'iron',(10.7,5.0,.38),(.7,2.2,.76),.03);cbox(k,'steel',(10.7,5.0,.785),(.78,2.3,.05),.012)
    for i in range(5):
        yy=4.15+i*.42
        for j,(m,h) in enumerate((('soil',.10),('stone',.12),('gold' if i==2 else 'stone',.05),('stone',.16),('gunmetal',.10))):revolve(k,m,[(.055,0),(.055,h),(0,h)],18,(10.7,yy,.81+sum((.10,.12,.05,.16,.10)[:j])))
        revolve(k,'clear',[(.068,0),(.068,.60),(0,.60)],20,(10.7,yy,.81));revolve(k,'steel',[(.075,.59),(.075,.63),(0,.64)],20,(10.7,yy,.81))
    for y in(2.5,7.5):
        torus(k,'steel',(8.85,y,4.35),.98,.045,56,10);torus(k,'conduit',(8.85,y,4.30),.90,.014,56,6)
        for i in range(4):b=i/4*2*pi+pi/4;chain(k,'iron',(8.85+.98*cos(b),y+.98*sin(b),4.4),(8.85+.2*cos(b),y+.2*sin(b),6.1),.15,.010)
def bell(k,x,y,z):
    revolve(k,'gold',[(0,0),(.20,0),(.20,.025),(.17,.045),(0,.045)],28,(x,y,z));revolve(k,'clear',[(.155,.045),(.155,.26),(.14,.34),(.09,.41),(.02,.44),(0,.44)],24,(x,y,z));revolve(k,'steel',[(0,.43),(.018,.44),(.028,.47),(0,.495)],12,(x,y,z))
    gear(k,'steel',(x,y,z+.17),.075,12,.014,.02,rx=pi/2);rod(k,'steel',(x,y,z+.04),(x,y,z+.17),.010,8)
def fin(x,y,b):
    c,s=cos(b),sin(b);t=.022;pr=[(.32,.44),(.80,.27),(.86,.30),(.52,.56),(.40,.80),(.52,.92),(.36,.90),(.32,.80)];n=len(pr);V=[(x+r*c-q*t*s,y+r*s+q*t*c,z) for q in(-1,1) for r,z in pr];F=[tuple(range(n)),tuple(reversed(range(n,2*n)))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)];return V,F
def crypt(k):
    k.region='crypt';X=[-7.5,-2.5,2.5,7.5];Y=[17.0,21.3333,25.6667,30.0];sp,H=2.75,2.45
    for i in range(3):
        for j in range(3):vault(k,'web','stone',X[i],X[i+1],Y[j],Y[j+1],sp,H,11,.075,boss='gold' if i==1 and j==1 else 'steel')
    for x in(-2.5,2.5):
        for y in Y[1:3]:pier(k,'stone',x,y,sp+.05,cap=2.25,s=.62,n=56)
    for x in X:
        for y in Y:
            if (abs(x)>7 or y in(17.0,30.0)):revolve(k,'stone',[(0,-.7),(.06,-.66),(.09,-.5),(.18,-.32),(.21,-.2),(.28,-.12),(.30,0),(.30,.06),(0,.06)],8,(x,y,sp),ph=pi/8)
    k.add('floor',[(-7.5,17,0),(8.45,17,0),(8.45,30,0),(-7.5,30,0)],[(0,1,2,3)])
    # south wall around the two passages
    Q=lambda s,z,d:(s,17+d,z)
    for lo,hi,c in((-7.5,-2.2,-3.5),(2.2,7.5,3.5)):archwall(k,'wall',lo,hi,c,1.5,2.35,1.15,0,5.6,0,-.4,Q,reveal='stone',back=False)
    k.add('wall',[(-2.2,17,0),(2.2,17,0),(2.2,17,5.6),(-2.2,17,5.6)],[(3,2,1,0)])
    k.add('wall',[(-7.5,17,0),(-7.5,30,0),(-7.5,30,5.6),(-7.5,17,5.6)],[(0,1,2,3)])
    R=lambda s,z,d:(7.5+d,s,z)
    for j in range(3):archwall(k,'wall',Y[j],Y[j+1],(Y[j]+Y[j+1])/2,3.3,2.3,1.35,0,5.6,0,.95,R,reveal='stone',back=False)
    k.add('wall',[(8.42,17,0),(8.42,30,0),(8.42,30,5.6),(8.42,17,5.6)],[(3,2,1,0)])
    N=lambda s,z,d:(s,30+d,z)
    for i in range(3):archwall(k,'wall',X[i],X[i+1],(X[i]+X[i+1])/2,2.2 if i==1 else 1.0,2.6,1.4 if i==1 else .9,0,5.6,0,.6,N,sill=.95,reveal='stone',back=False);lancet(k,(X[i]+X[i+1])/2,N,2.2 if i==1 else 1.0,.95,2.6,1.4 if i==1 else .9,.4,i==1)
    # double-sided bookcases divide the crypt into three aisles and leave the crossing open
    for x in(-2.5,2.5):
        for y,sd in((18.95,1),(28.15,2)):bookcase(k,x,y,pi/2,3.0,int(sd*10+x),2.45,5,True)
    for i,x in enumerate((-1.62,1.62)):cbox(k,'wood',(x,29.55,.55),(.62,.56,1.1),.02);[cbox(k,'steel',(x,29.262,.16+q*.17),(.52,.012,.14),.004) for q in range(6)];[cbox(k,'gold',(x,29.250,.16+q*.17),(.09,.016,.03),.004) for q in range(6)]
    # engineering: benches, clockwork and hanging tools
    for i,(yy,zz,Rr,t,m) in enumerate(((19.2,2.0,.72,22,'steel'),(20.55,1.55,.50,16,'gunmetal'),(24.6,2.05,.80,24,'steel'),(23.25,1.55,.52,16,'gunmetal'),(26.0,1.6,.48,15,'gunmetal'),(28.6,2.0,.66,20,'steel'))):gear(k,m,(-7.36,yy,zz),Rr,t,.08,.12,ry=pi/2)
    cbox(k,'wood',(-7.0,23.95,.86),(.72,2.6,.07),.016)
    for q in(-1,1):cbox(k,'iron',(-7.0,23.95+q*1.12,.42),(.60,.10,.84),.02)
    for q in range(5):
        y=23.0+q*.46;gear(k,'gold' if q%2 else 'steel',(-6.98,y,.93),.10+.02*(q%3),12,.016,.03);rod(k,'steel',(-7.14,y+.18,.92),(-6.80,y+.24,.92),.012,8)
    # forecasting: clocks and an hourglass in the east alcoves
    for j,(R1,h1) in enumerate(((.80,2.2),(1.02,.6),(.80,-.8))):yc=(Y[j]+Y[j+1])/2;dial(k,8.36,yc,1.95,R1,(-1,0),24,h1);cbox(k,'stone',(8.0,yc,.30),(.80,2.9,.60),.03);cbox(k,'steel',(7.99,yc,.625),(.84,2.94,.05),.012)
    for j in(0,1,2):
        yc=(Y[j]+Y[j+1])/2
        for q in(-.9,.9):
            revolve(k,'gold',[(0,0),(.17,0),(.17,.03),(0,.03)],24,(7.92,yc+q,.65));revolve(k,'gold',[(0,.62),(.17,.62),(.17,.65),(0,.65)],24,(7.92,yc+q,.65));revolve(k,'clear',[(.13,.03),(.14,.12),(.10,.24),(.018,.325),(.10,.41),(.14,.53),(.13,.62)],24,(7.92,yc+q,.65));revolve(k,'gold',[(.128,.035),(.135,.10),(.06,.19),(0,.22)],24,(7.92,yc+q,.65))
            for b in range(3):c=b*2*pi/3;rod(k,'steel',(7.92+.155*cos(c),yc+q+.155*sin(c),.68),(7.92+.155*cos(c),yc+q+.155*sin(c),1.28),.008,6)
    # the clockwork wheel on the south wall
    gear(k,'iron',(0,17.16,2.25),1.35,40,.10,.14,hub=.16,spokes=6,rx=pi/2);torus(k,'steel',(0,17.24,2.25),1.02,.05,72,10,rx=pi/2);torus(k,'gold',(0,17.27,2.25),1.20,.018,72,8,rx=pi/2);gear(k,'gold',(0,17.27,2.25),.34,16,.05,.10,rx=pi/2)
    for x,y in((-5,23.6),(0,23.6),(5,23.6),(-3.4,18.2),(3.4,18.2)):lamp(k,x,y,2.95,sp+H-.25)
def build():
    k=Kit();nave(k);throne(k);atlas(k)
    for s,a,b,n in((-1,-10,0,'west'),(1,-10,0,'east'),(-1,0,10,'west'),(1,0,10,'east')):shell(k,s,a,b,n)
    intelligence(k);innovation(k);strategy(k);environment(k);crypt(k)
    for q in SEATS:plinth(k,q)
    k.region='nave'
    for q in('doom','oncologic','agrosmart','kantora','white-lies','brain-drain','vroyt','energyshield'):      # a board on chains in every arch
        x,y,_=SEATS[q];s=-1 if x<0 else 1;cbox(k,'iron',(s*5.06,y,3.62),(.06,1.98,.50),.014);cbox(k,'gold',(s*5.06,y,3.62),(.066,1.90,.42),.004)
        for e in(-1,1):chain(k,'iron',(s*5.06,y+e*.72,3.87),(s*5.06,y+e*.42,5.05),.09,.007)
        anchor('sign_'+q,(s*5.02,y,3.62),(-s,0,0),w=1.88,h=.40)
    k.region='nave'
    for n,x in(('engineering',-1),('forecasting',1)):anchor('sign_'+n,(x*3.5,14.80,3.95),(0,-1,0),w=1.35,h=.34);cbox(k,'iron',(x*3.5,14.86,3.95),(1.46,.05,.44),.012)
    return k
