"""The fortress: nave, four machine chambers, throne dais and crypt. Blender axes, metres. y=-15 is the gate, y=+15 the throne wall."""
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
def data_chamber(k):
    k.region='west';x=-8.25
    for i,y in enumerate((-9.05,-8.05,-6.72,-3.28,-1.95,-.95)):rack(k,-11.0,y,-pi/2 if False else pi/2,seed=i)
    for i,xx in enumerate((-10.2,-9.2)):rack(k,xx,-9.32,pi,seed=20+i) if False else rack(k,xx,-9.32,pi,seed=20+i)
    for s in(-1,1):cbox(k,'steel',(x+s*.33,-4.95,1.02),(.07,7.9,.10),.014);cbox(k,'gold',(x+s*.33,-4.95,1.075),(.018,7.86,.014),.003)
    for y in np.arange(-8.6,-1.0,.36):cbox(k,'gunmetal',(x,y,.985),(.62,.05,.035),.008)
    for y in(-8.3,-6.6,-3.3,-1.6):
        for s in(-1,1):cbox(k,'iron',(x+s*.33,y,.5),(.09,.09,1.0),.014);cbox(k,'iron',(x+s*.33,y,.03),(.24,.24,.06),.014)
        cbox(k,'iron',(x,y,.42),(.6,.05,.05),.01)
    # ingest throat: the CSV enters here
    revolve(k,'steel',[(.36,0),(.36,.10),(.42,.14),(.42,.22),(.50,.42),(.66,.62),(.70,.66),(.66,.70),(.60,.64),(.44,.44),(.34,.22),(.34,0)],44,(x,-9.78,1.38),rx=-pi/2);bolts(k,'gunmetal',(x,-9.58,1.38),.40,16,.022,.03,rx=-pi/2);torus(k,'gold',(x,-9.12,1.38),.685,.018,48,8,rx=pi/2)
    revolve(k,'dark',[(0,.02),(.35,.02)],32,(x,-9.76,1.38),rx=-pi/2)
    # reader ring and profiler gate
    for y,R,t in((-7.35,.62,.055),(-4.95,.98,.085)):
        torus(k,'steel',(x,y,1.22),R,t,64,12,rx=pi/2);torus(k,'gold',(x,y-t*1.02,1.22),R,.014,64,6,rx=pi/2);torus(k,'gunmetal',(x,y,1.22),R+t*1.5,t*.6,64,8,rx=pi/2);bolts(k,'gunmetal',(x,y+t*.8,1.22),R,18,.02,.03,rx=-pi/2)
        cbox(k,'iron',(x,y,.14),(R*1.5,.42,.28),.03)
        for s in(-1,1):cbox(k,'steel',(x+s*(R+.16),y,.66),(.16,.26,1.3),.03);cbox(k,'iron',(x+s*(R+.16),y,.10),(.34,.46,.20),.03)
    for i in range(12):
        b=i/12*2*pi+pi/12;cbox(k,'gunmetal',(x+1.16*cos(b),-4.95,1.22+1.16*sin(b)),(.20,.20,.13),.02,ry=-b)
    # sorting trays
    for s,m in((-1,'steel'),(1,'gold')):
        cbox(k,'iron',(x+s*.62,-1.35,.34),(.95,1.35,.68),.03);cbox(k,m,(x+s*.62,-1.35,.70),(1.0,1.4,.05),.012)
    for i in range(7):
        y=-9+i*1.35;tube(k,'rubber',[(-10.6,y,2.85),(-10.4,y,3.6+.1*(i%3)),(-9.9,y+.1,4.4),(-9.2,y+.3,5.0+.12*(i%2)),(-8.6,y+.4,5.9)],.026,7)
    anchor('data',(x,-4.95,1.22),(1,0,0));anchor('plate_data',(-6.35,-8.45,1.25),(1,0,0));anchor('track',(x,-9.1,1.12),(0,1,0),length=7.4)
def lab(k):
    k.region='east';x,y=8.55,-4.95
    cbox(k,'iron',(x,y,.10),(2.7,6.2,.20),.03);cbox(k,'gunmetal',(x,y,.43),(2.42,5.9,.52),.03);cbox(k,'steel',(x,y,.735),(2.62,6.1,.09),.02);cbox(k,'dark',(x,y,.785),(2.26,5.76,.02),.004)
    for s in(-1,1):cbox(k,'gold',(x+s*1.17,y,.79),(.022,5.84,.018),.004);cbox(k,'gold',(x,y+s*2.91,.79),(2.36,.022,.018),.004)
    for i in range(9):
        for s in(-1,1):cbox(k,'steel',(x+s*1.22,y-2.6+i*.65,.43),(.05,.10,.50),.012)
    for s in(-1,1):
        cbox(k,'steel',(x+s*1.36,y,.80),(.09,6.2,.07),.014);cbox(k,'gold',(x+s*1.36,y,.838),(.022,6.16,.012),.003)
        for q in np.linspace(-2.7,2.7,7):cbox(k,'iron',(x+s*1.33,y+q,.70),(.10,.10,.16),.014)
    for i,(yy,zz,R,t,m) in enumerate(((-7.9,2.0,.78,22,'steel'),(-6.35,1.62,.56,16,'gunmetal'),(-2.1,1.9,.82,23,'steel'),(-3.6,1.6,.55,16,'gunmetal'))):gear(k,m,(11.22,yy,zz),R,t,.08,.12,ry=pi/2)
    for i,yy in enumerate((-9.05,-8.35,-7.65)):bell(k,6.75+i*.0,yy,.95)
    cbox(k,'iron',(6.75,-8.35,.45),(.62,2.3,.90),.03);cbox(k,'steel',(6.75,-8.35,.92),(.70,2.4,.05),.012)
    for i,yy in enumerate((-1.7,-1.0)):rack(k,11.0,yy,-pi/2,seed=40+i)
    anchor('lab',(x,y,.80),(-1,0,0));anchor('plate_lab',(6.32,-1.15,1.25),(-1,0,0))
def bell(k,x,y,z):
    revolve(k,'gold',[(0,0),(.20,0),(.20,.025),(.17,.045),(0,.045)],28,(x,y,z));revolve(k,'clear',[(.155,.045),(.155,.26),(.14,.34),(.09,.41),(.02,.44),(0,.44)],24,(x,y,z));revolve(k,'steel',[(0,.43),(.018,.44),(.028,.47),(0,.495)],12,(x,y,z))
    gear(k,'steel',(x,y,z+.17),.075,12,.014,.02,rx=pi/2);rod(k,'steel',(x,y,z+.04),(x,y,z+.17),.010,8)
def core(k):
    k.region='west';x,y=-8.75,5.0
    revolve(k,'iron',[(0,0),(1.95,0),(1.95,.12),(1.86,.18),(1.74,.20),(1.74,.36),(1.80,.42),(1.80,.52),(1.70,.58),(.62,.58),(.58,.66),(.44,.70)],64,(x,y,0));revolve(k,'gold',[(1.81,.44),(1.83,.47),(1.81,.50)],64,(x,y,0));bolts(k,'gunmetal',(x,y,.58),1.58,30,.028,.03)
    revolve(k,'steel',[(.44,4.30),(.60,4.34),(.66,4.44),(1.55,4.48),(1.66,4.56),(1.66,4.78),(1.55,4.88),(1.0,5.0),(.72,5.35),(.60,5.9),(.60,6.7)],64,(x,y,0));bolts(k,'gunmetal',(x,y,4.88),1.44,24,.028,.04)
    for r in(.46,):
        for z in(.72,1.6,2.5,3.4,4.28):torus(k,'steel',(x,y,z),.46,.028,44,8)
    for i in range(5):
        b=i/5*2*pi+pi/10;cx,cy=x+1.18*cos(b),y+1.18*sin(b)
        revolve(k,'steel',[(.23,.58),(.23,.70),(.19,.76),(.165,.76)],24,(cx,cy,0));revolve(k,'steel',[(.165,4.05),(.20,4.05),(.24,4.12),(.24,4.48)],24,(cx,cy,0));revolve(k,'clear',[(.15,.76),(.15,4.05)],20,(cx,cy,0));torus(k,'gold',(cx,cy,.765),.175,.010,24,6);torus(k,'gunmetal',(cx,cy,2.4),.162,.018,24,6)
        for q in range(3):bb=b+q*2*pi/3;rod(k,'steel',(cx+.2*cos(bb),cy+.2*sin(bb),.7),(cx+.2*cos(bb),cy+.2*sin(bb),4.1),.014,6)
        A.setdefault('folds',[]).append([round(cx,4),round(cy,4)])
    for i,yy in enumerate((3.35,5.0,6.65)):
        xx=-6.55;cbox(k,'iron',(xx,yy,.10),(.62,.62,.20),.03);cbox(k,'gunmetal',(xx,yy,.42),(.46,.46,.46),.03);revolve(k,'steel',[(.21,.64),(.21,.70),(.17,.74),(.12,.74)],28,(xx,yy,0))
        for q in range(4):bb=pi/4+q*pi/2;rod(k,'steel',(xx+.19*cos(bb),yy+.19*sin(bb),.68),(xx+.19*cos(bb),yy+.19*sin(bb),1.92),.012,6)
        revolve(k,'steel',[(.235,1.92),(.235,1.96),(.20,1.98),(.0,1.98)],28,(xx,yy,0));A.setdefault('pistons',[]).append([xx,yy,.74])
    # holdout vault on the far wall
    vx,vy,vz=-8.75,9.72,1.75;torus(k,'steel',(vx,vy,vz),1.12,.13,64,12,rx=pi/2);torus(k,'gunmetal',(vx,vy+.02,vz),1.32,.09,64,10,rx=pi/2);bolts(k,'gunmetal',(vx,vy-.12,vz),1.12,20,.035,.05,rx=pi/2);revolve(k,'dark',[(0,0),(1.05,0)],48,(vx,vy+.01,vz),rx=pi/2);anchor('vault',(vx,vy-.06,vz),(0,-1,0),r=1.0)
    for i,yy in enumerate((.95,1.95,8.05,9.05)):rack(k,-11.0,yy,pi/2,seed=60+i)
    for a in(-1,1):tube(k,'steel',[(-11.2,y+a*1.9,.6),(-10.7,y+a*1.9,.6),(-10.4,y+a*1.6,.4),(-10.1,y+a*1.1,.34)],.09,12);tube(k,'rubber',[(-11.2,y+a*1.2,4.6),(-10.6,y+a*1.0,4.7),(-10.3,y+a*.6,4.68)],.06,10)
    anchor('core',(x,y,2.3),(1,0,0));anchor('plate_core',(-6.35,1.15,1.25),(1,0,0))
def control(k):
    k.region='east';x=11.18
    cbox(k,'iron',(x+.12,5,2.36),(.18,7.7,2.9),.04);cbox(k,'steel',(x+.03,5,3.84),(.16,7.9,.14),.03);cbox(k,'steel',(x+.03,5,.88),(.16,7.9,.14),.03)
    for q in(-1,1):cbox(k,'steel',(x+.03,5+q*3.88,2.36),(.16,.14,3.1),.03);cbox(k,'iron',(x-.05,5+q*3.88,.42),(.34,.34,.84),.03)
    for i in range(7):cbox(k,'gunmetal',(x+.02,5-3.3+i*1.1,2.36),(.03,.03,2.75),.006)
    for z in(1.3,2.36,3.42):cbox(k,'gunmetal',(x+.02,5,z),(.03,7.5,.03),.006)
    anchor('board',(x,5,2.36),(-1,0,0),w=7.4,h=2.7)
    # curved console
    c=(10.2,5);n=9
    for i in range(n):
        b=pi+(i-(n-1)/2)*.235;px,py=c[0]+2.05*cos(b),c[1]+2.05*sin(b)
        with k.at(px,py,0,rz=b-pi):
            cbox(k,'iron',(0,0,.42),(.40,.50,.84),.02);cbox(k,'gunmetal',(.02,0,.90),(.54,.49,.07),.015,ry=-.32);cbox(k,'steel',(-.24,0,.80),(.05,.49,.08),.012)
            for q in range(4):revolve(k,'gold' if q==1 else 'steel',[(.022,0),(.022,.02),(.014,.028),(0,.03)],12,(-.02,-.16+q*.105,.93),ry=-.32)
            if i%2==0:cbox(k,'led',(.14,0,.985),(.03,.30,.008),.002,ry=-.32)
    # the confirmation lever stands alone
    lx,ly=7.05,5.0;revolve(k,'iron',[(0,0),(.26,0),(.26,.06),(.20,.10),(.12,.14),(.10,.80),(.16,.86),(.19,.90),(.19,1.0),(.16,1.03),(0,1.03)],28,(lx,ly,0));torus(k,'gold',(lx,ly,.95),.192,.010,32,6);anchor('lever',(lx,ly,1.03),(-1,0,0))
    for i,yy in enumerate((.98,9.02)):rack(k,10.2,yy-.0,0 if i else pi,seed=80+i) if False else None
    anchor('control',(x,5,2.36),(-1,0,0));anchor('plate_control',(6.32,8.85,1.25),(-1,0,0))
def terminal(k):
    k.region='nave';y=-8.0
    revolve(k,'stone',[(0,0),(1.18,0),(1.18,.10),(1.10,.15),(1.02,.16),(1.02,.22),(0,.22)],8,(0,y,0),ph=pi/8);revolve(k,'iron',[(.86,.22),(.86,.30),(.50,.40),(.36,.52),(.32,.80),(.44,.90),(.60,.94),(.60,.98),(0,.98)],40,(0,y,0))
    for i in range(8):b=i/8*2*pi+pi/8;k.add('steel',*fin(0,y,b));
    revolve(k,'steel',[(.58,.96),(.64,.97),(.66,1.0),(.62,1.03),(.46,1.03),(.44,1.0),(0,1.0)],64,(0,y,0));revolve(k,'gold',[(.655,.99),(.672,1.0),(.655,1.01)],64,(0,y,0))
    for i,b in enumerate((-.86,0,.86)):
        px,py=sin(b)*.86,y-cos(b)*.86
        with k.at(px,py,.94,rz=b):
            cbox(k,'iron',(0,.10,-.07),(.74,.44,.10),.02,rx=.50);cbox(k,'gunmetal',(0,0,.0),(.80,.52,.05),.016,rx=.50);cbox(k,'steel',(0,.02,-.32),(.10,.10,.55),.02)
            for s in(-1,1):cbox(k,'steel',(s*.39,0,.018),(.03,.52,.04),.010,rx=.50)
        nrm=(sin(b)*-sin(.5)*-1,-cos(b)*sin(.5),cos(.5));anchor(f'screen{i}',(px+nrm[0]*.032,py+nrm[1]*.032,.94+nrm[2]*.032),nrm,rz=b,w=.70,h=.42)
        for q in range(3):revolve(k,'gold' if q==1 else 'steel',[(.018,0),(.018,.018),(.010,.024),(0,.025)],10,(sin(b)*1.12+cos(b)*(q-1)*.12,y-cos(b)*1.12+sin(b)*(q-1)*.12,.815))
    anchor('terminal',(0,y,1.03),(0,-1,0))
def fin(x,y,b):
    c,s=cos(b),sin(b);t=.022;pr=[(.32,.44),(.80,.27),(.86,.30),(.52,.56),(.40,.80),(.52,.92),(.36,.90),(.32,.80)];n=len(pr);V=[(x+r*c-q*t*s,y+r*s+q*t*c,z) for q in(-1,1) for r,z in pr];F=[tuple(range(n)),tuple(reversed(range(n,2*n)))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)];return V,F
def crypt(k,relics):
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
    # archives: three bookcases, a slanted reading desk
    R0=random.Random(7)
    for j in range(3):
        yc=(Y[j]+Y[j+1])/2;L=3.7
        with k.at(-7.12,yc,0,rz=pi/2):
            cbox(k,'wood',(0,-.0,.10),(L,.52,.20),.02);cbox(k,'wood',(0,.02,2.82),(L+.12,.58,.12),.03);cbox(k,'dark',(0,.22,1.45),(L-.1,.04,2.6),.01)
            for s in(-1,-.333,.333,1):cbox(k,'wood',(s*(L/2-.05),0,1.45),(.09,.50,2.65),.014)
            for sh in range(5):
                z=.22+sh*.52;cbox(k,'wood',(0,0,z),(L-.12,.46,.045),.010)
                for col in range(3):
                    x=-L/2+.13+col*(L-.1)/3;xe=x+(L-.1)/3-.20
                    while x<xe:
                        t=R0.uniform(.028,.075);h=R0.uniform(.27,.42);d=R0.uniform(.22,.32)
                        if R0.random()<.06:x+=R0.uniform(.05,.16);continue
                        m=R0.choice(['leather','leather','velvet','bookdark','bookdark','bookred']);pbox(k,m,(x+t/2,-.19+d/2-.02,z+.025+h/2),(t,d,h),('+y','-z'))
                        if R0.random()<.7:
                            for f in(.2,.8):pbox(k,'gold',(x+t/2,-.19-.021,z+.025+h*f),(t*.9,.004,.007),('+y','-x','+x','-z','+z'))
                        x+=t+.004
    dx=-4.95
    for i in range(5):
        y=19.1+i*2.15
        cbox(k,'wood',(dx,y,.42),(.10,.62,.84),.02);cbox(k,'wood',(dx,y,.04),(.62,.66,.08),.02);cbox(k,'wood',(dx,y,.98),(.68,1.0,.05),.014,ry=.42);cbox(k,'gold',(dx+.315,y,.862),(.03,1.0,.035),.006,ry=.42)
        rod(k,'iron',(dx-.24,y+.42,1.08),(dx-.24,y+.42,1.62),.010,6);rod(k,'iron',(dx-.24,y+.42,1.62),(dx+.02,y+.30,1.66),.010,6);revolve(k,'iron',[(0,.05),(.05,.03),(.085,-.03),(.08,-.035)],14,(dx+.02,y+.30,1.63));revolve(k,'lamp',[(0,-.03),(.05,-.028)],12,(dx+.02,y+.30,1.63))
        relics.append(('paper',i,(dx+.02,y,1.018),(1,0,0)))
    anchor('archives',(dx,23.4,1.0),(1,0,0));anchor('plate_archive',(-6.9,17.12,2.2),(0,1,0))
    # reliquary: a ring of pedestals around a raised altar
    revolve(k,'floor',[(0,.24),(1.02,.24),(1.05,.22),(1.05,.12),(1.40,.12),(1.43,.10),(1.43,0)],64,(0,23.5,0));revolve(k,'gold',[(1.056,.20),(1.066,.21),(1.056,.22)],64,(0,23.5,0));pedestal(k,0,23.5,1.42,.34,'steel');relics.append(('altar',0,(0,23.5,1.42),(0,-1,0)))
    for i in range(7):
        b=-pi/2+(i+1)*2*pi/8;x,y=2.95*cos(b) if False else 1.0*cos(b)*2.05,23.5+sin(b)*2.05*1.0
        pedestal(k,x*1.0,y);relics.append(('ring',i,(x,y,1.05),(cos(b)*1.0,sin(b)*1.0,0)))
    for i,(x,y) in enumerate(((-3.55,28.35),(-1.8,28.75),(0,28.9),(1.8,28.75),(3.55,28.35))):pedestal(k,x,y);relics.append(('apse',i,(x,y,1.05),(0,-1,0)))
    # award ledges inside the three east alcoves
    q=0
    for j in range(3):
        yc=(Y[j]+Y[j+1])/2;cbox(k,'stone',(8.05,yc,.42),(.72,3.2,.84),.03);cbox(k,'steel',(8.03,yc,.87),(.78,3.24,.06),.014);cbox(k,'gold',(7.655,yc,.87),(.02,3.2,.02),.004);cbox(k,'stone',(8.25,yc,1.10),(.34,2.9,.42),.03);cbox(k,'steel',(8.23,yc,1.335),(.40,2.94,.05),.012)
        for dy,x,z in((-.95,7.86,.90),(0,7.86,.90),(.95,7.86,.90),(-.52,8.22,1.36),(.52,8.22,1.36)):
            relics.append(('award',q,(x,yc+dy,z),(-1,0,0)));q+=1
        lamp(k,7.75,yc,2.75,3.6,.10)
    # codex: nine plates hinged on a post
    cx,cy=5.0,19.3;revolve(k,'iron',[(0,0),(.46,0),(.46,.05),(.38,.10),(.10,.16),(.06,.22),(.06,.80)],32,(cx,cy,0));revolve(k,'steel',[(.06,.80),(.13,.82),(.13,.87),(.05,.89),(.045,1.72),(.12,1.74),(.12,1.79),(.05,1.83),(.02,1.92),(0,1.95)],24,(cx,cy,0));anchor('codex',(cx,cy,1.30),(0,1,0),plates=9)
    # emblem wheel on the south wall between the passages
    gear(k,'iron',(0,17.16,2.05),1.55,40,.10,.14,hub=.16,spokes=6,rx=pi/2);torus(k,'steel',(0,17.24,2.05),1.18,.05,72,10,rx=pi/2);torus(k,'gold',(0,17.27,2.05),1.40,.018,72,8,rx=pi/2);gear(k,'gold',(0,17.27,2.05),.34,16,.05,.10,rx=pi/2)
    for i in range(6):
        b=pi/2+i*pi/3+pi/6;x,z=1.0*cos(b),2.05+1.0*sin(b);torus(k,'steel',(x,17.27,z),.275,.028,40,8,rx=pi/2);revolve(k,'gunmetal',[(0,0),(.27,0)],32,(x,17.25,z),rx=-pi/2);relics.append(('emblem',i,(x,17.30,z),(0,1,0)))
    for x,y in((-5,19.2),(-5,23.5),(-5,27.8),(0,19.4),(5,23.5),(5,27.8)):lamp(k,x,y,2.72,sp+H-.25)
    anchor('reliquary',(0,23.5,1.4),(0,-1,0));anchor('awards',(7.9,23.5,1.1),(-1,0,0));anchor('emblems',(0,17.3,2.05),(0,1,0))
def build():
    k=Kit();relics=[];nave(k);throne(k);terminal(k)
    for s,a,b,n in((-1,-10,0,'data'),(1,-10,0,'lab'),(-1,0,10,'core'),(1,0,10,'control')):shell(k,s,a,b,n)
    data_chamber(k);lab(k);core(k);control(k);crypt(k,relics)
    A['relics']=[dict(kind=q[0],i=q[1],p=[round(float(v),4) for v in q[2]],f=[round(float(v),4) for v in q[3]]) for q in relics];return k
