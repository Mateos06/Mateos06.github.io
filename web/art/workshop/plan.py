"""The workshop: a hall over the lake, a dark vault for the mask, and a glass research laboratory. Blender axes, metres.
x=-8 is the glass wall, y=-14 the entrance doors, y=+12 the reactor wall. Heavy use of forge.py from the fortress."""
import random
from forge import *
A={}
def anchor(n,p,face=(0,-1,0),**k):A[n]=dict(p=[round(float(v),4) for v in p],f=[round(float(v),4) for v in face],**k)
R=random.Random(11)
def cells(edges):return list(zip(edges[:-1],edges[1:]))
def panels(k,mat,axis,at,out,cols,rows,skip=lambda s0,s1,z0,z1:False,t=.07,gap=.009,back='dark',ties=True,bevel=.010):
    """cast panels with open joints. axis is the constant one, out the way the wall faces"""
    for s0,s1 in cells(cols):
        for z0,z1 in cells(rows):
            if skip(s0,s1,z0,z1):continue
            sc,zc=(s0+s1)/2,(z0+z1)/2;d=at-out*t/2;c=(d,sc,zc) if axis=='x' else(sc,d,zc);w,h=s1-s0-gap*2,z1-z0-gap*2
            cbox(k,mat,c,(t,w,h) if axis=='x' else(w,t,h),bevel)
            b=at-out*(t+.004);V=[(b,s0,z0),(b,s1,z0),(b,s1,z1),(b,s0,z1)] if axis=='x' else [(s0,b,z0),(s1,b,z0),(s1,b,z1),(s0,b,z1)];n=np.cross(np.subtract(V[1],V[0]),np.subtract(V[3],V[0]))
            f=(0,1,2,3) if (n[0] if axis=='x' else n[1])*out>0 else(3,2,1,0);k.add(back,V,[f])
            if ties and w>1.2 and h>1:
                for a in(-1,1):
                    for e in(-1,1):
                        p=(at+out*.0015,sc+a*(w/2-.32),zc+e*(h/2-.30)) if axis=='x' else(sc+a*(w/2-.32),at+out*.0015,zc+e*(h/2-.30));V=circ(.019,0,10);q=[(p[0],p[1]+u,p[2]+v) for u,v,_ in V] if axis=='x' else [(p[0]+u,p[1],p[2]+v) for u,v,_ in V];n=np.cross(np.subtract(q[1],q[0]),np.subtract(q[2],q[0]));g=(n[0] if axis=='x' else n[1])*out;k.add('dark',q,[tuple(range(10)) if g>0 else tuple(reversed(range(10)))])
def quad(k,mat,a,b,c,d):k.add(mat,[a,b,c,d],[(0,1,2,3)])
def reveal(k,mat,axis,x0,x1,s0,s1,h,w=.10,led=None):
    """a steel frame lining a rectangular opening"""
    c=(x0+x1)/2;d=abs(x1-x0)+.10
    for s,sg in((s0,1),(s1,-1)):
        q=(c,s+sg*w/2,h/2) if axis=='x' else(s+sg*w/2,c,h/2);cbox(k,mat,q,(d,w,h) if axis=='x' else(w,d,h),.008)
        if led:q=(c,s+sg*(w+.004),h/2) if axis=='x' else(s+sg*(w+.004),c,h/2);pbox(k,led,q,(.022,.010,h-.16) if axis=='x' else(.010,.022,h-.16))
    q=(c,(s0+s1)/2,h+w/2) if axis=='x' else((s0+s1)/2,c,h+w/2);cbox(k,mat,q,(d,s1-s0,w) if axis=='x' else(s1-s0,d,w),.008)
    if led:q=(c,(s0+s1)/2,h-.004) if axis=='x' else((s0+s1)/2,c,h-.004);pbox(k,led,q,(.022,s1-s0-.24,.010) if axis=='x' else(s1-s0-.24,.022,.010))
def ibeam(k,mat,a,b,h=.26,w=.16,t=.018,up=(0,0,1)):sweep(k,mat,[a,b],[(-w/2,-h/2),(w/2,-h/2),(w/2,-h/2+t),(t/2,-h/2+t),(t/2,h/2-t),(w/2,h/2-t),(w/2,h/2),(-w/2,h/2),(-w/2,h/2-t),(-t/2,h/2-t),(-t/2,-h/2+t),(-w/2,-h/2+t)][::-1],up)
def plinth(k,x,y,rad,steps,mat='gunmetal',led='cool',n=72):
    """round steps with a line of light under each edge"""
    z=0
    for r,h in steps:
        revolve(k,mat,[(r-.05,z),(r-.05,z+h*.42),(r,z+h*.46),(r,z+h-.012),(r-.012,z+h),(0,z+h)],n,(x,y,0));revolve(k,led,[(r-.046,z+h*.18),(r-.040,z+h*.30),(r-.046,z+h*.40)],n,(x,y,0));z+=h
    return z
def bench(k,x,y,rz,L=3.6):
    """steel workbench, top at .93"""
    with k.at(x,y,0,rz=rz):
        cbox(k,'steel',(0,0,.905),(L,.86,.05),.010);cbox(k,'iron',(0,0,.86),(L-.1,.76,.05),.006)
        for s in(-1,1):
            cbox(k,'gunmetal',(s*(L/2-.34),0,.42),(.52,.70,.80),.012)
            for i in range(4):cbox(k,'iron',(s*(L/2-.34),-.356,.15+i*.19),(.47,.014,.172),.006);cbox(k,'steel',(s*(L/2-.34),-.374,.20+i*.19),(.18,.020,.014),.005)
        cbox(k,'iron',(0,.10,.16),(L-1.2,.46,.030),.006);pbox(k,'cool',(0,-.432,.888),(L-.2,.006,.010))
def screen(k,x,y,z,rz,w,h,name,rx=0,stand=True):
    with k.at(x,y,z,rz=rz,rx=rx):
        cbox(k,'iron',(0,.018,0),(w+.03,.030,h+.03),.008);k.add('screen',[(-w/2,0,-h/2),(w/2,0,-h/2),(w/2,0,h/2),(-w/2,0,h/2)],[(0,1,2,3)])
        if stand:cbox(k,'gunmetal',(0,.055,-h/2-.10),(.05,.03,.30),.008);cbox(k,'gunmetal',(0,.02,-h/2-.245),(.26,.17,.012),.004)
def bearing(k,x,y,z,r,rz=0,rx=0):
    with k.at(x,y,z,rz=rz,rx=rx):
        revolve(k,'steel',[(r*.72,-r*.2),(r,-r*.2),(r,r*.2),(r*.72,r*.2),(r*.72,-r*.2)],32);revolve(k,'steel',[(r*.34,-r*.2),(r*.52,-r*.2),(r*.52,r*.2),(r*.34,r*.2),(r*.34,-r*.2)],28)
        for i in range(9):a=i/9*2*pi;revolve(k,'gold',[(0,-r*.1),(r*.07,-r*.07),(r*.1,0),(r*.07,r*.07),(0,r*.1)],8,(r*.62*cos(a),r*.62*sin(a),0))

def hall(k):
    k.region='hall';H=6.2
    # floor: polished slabs with fine joints, and the line of light that leads from the doors to the reactor
    xs=[-8.02,-5.2,-1.42,1.42,5.2,8.3];ys=[-16.6,-14,-10.8,-7.6,-4.4,-1.2,2.0,5.2,8.4,12.02]
    for a,b in cells(xs):
        for c,d in cells(ys):quad(k,'floor',(a+.004,c+.004,0),(b-.004,c+.004,0),(b-.004,d-.004,0),(a+.004,d-.004,0))
    quad(k,'dark',(-8.1,-16.6,-.006),(8.4,-16.6,-.006),(8.4,12.1,-.006),(-8.1,12.1,-.006))
    for s in(-1,1):
        cbox(k,'steel',(s*1.42,-1.2,.001),(.050,25.2,.010),.002);pbox(k,'runway',(s*1.42,-1.2,.0052),(.020,25.0,.006),('-z',))
    # entrance: a short steel passage behind the doors
    for s in(-1,1):
        panels(k,'gunmetal','x',s*2.62,-s,[-16.6,-15.4,-14.2],[0,1.3,2.6,3.9],ties=False);pbox(k,'warm',(s*2.55,-15.4,.10),(.018,2.2,.020));pbox(k,'warm',(s*2.55,-15.4,3.78),(.018,2.2,.020))
    cbox(k,'iron',(0,-15.4,4.0),(5.4,2.5,.16),.02)
    wx=[-8.02,-6.1,-4.2,-2.18,2.18,4.2,6.1,8.1];panels(k,'concrete','y',-13.9,1,wx,[0,1.92,3.84,5.02,H],lambda a,b,c,d:a>-2.3 and b<2.3 and d<3.9)
    for s in(-1,1):cbox(k,'gunmetal',(s*2.13,-14.02,1.92),(.12,.46,3.84),.014);pbox(k,'warm',(s*2.062,-13.92,1.92),(.012,.02,3.5))
    cbox(k,'gunmetal',(0,-14.02,3.87),(4.38,.46,.12),.014);cbox(k,'iron',(0,-13.76,4.10),(8.9,.20,.18),.02)
    # reactor wall: concrete with a round steel niche
    cy,cz,r=12.0,2.62,2.42;panels(k,'concrete','y',cy,-1,[-8.02,-6.4,-4.7,-2.9,2.9,4.7,6.4,8.1],[-.02,1.55,3.10,4.65,H],lambda a,b,c,d:a>-3 and b<3,ties=True)
    n=96;a=np.arange(n)/n*2*pi;sq=[];x1,z0,z1=2.89,0,H-.01
    for q in a:
        dx,dz=cos(q),sin(q);tt=[x1/abs(dx) if abs(dx)>1e-9 else 1e9,((z1-cz)/dz if dz>1e-9 else(z0-cz)/dz if dz<-1e-9 else 1e9)];m=min(tt);sq.append((dx*m,cz+dz*m))
    for (ax,az) in((x1,z0),(x1,z1),(-x1,z0),(-x1,z1)):i=min(range(n),key=lambda i:math.hypot(sq[i][0]-ax,sq[i][1]-az));sq[i]=(ax,az)
    inner=[(r*cos(q),cz+r*sin(q)) for q in a];V=[(p[0],cy,p[1]) for p in inner]+[(p[0],cy,p[1]) for p in sq];k.add('concrete',V,[(i,n+i,n+(i+1)%n,(i+1)%n) for i in range(n)])
    with k.at(0,cy,cz,rx=pi/2):                                     # local z points at the visitor (-y)
        revolve(k,'gunmetal',[(r+.16,.0),(r+.16,.05),(r+.13,.07),(r+.02,.07),(r-.01,.04),(r-.01,-1.30)],96);revolve(k,'cool',[(r-.004,.030),(r-.018,.020),(r-.004,.010)],96)
        revolve(k,'iron',[(0,-1.30),(r,-1.30)][::-1],96)
        for i in range(36):
            q=i/36*2*pi
            with k.at(rz=q):cbox(k,'gunmetal' if i%3 else 'steel',(1.86,0,-1.16),(1.02,.10 if i%3 else .15,.26),.02);(pbox(k,'cool',(1.86,0,-1.022),(.80,.016,.010)) if i%3==0 else None)
        for R_,rr,z,m in((1.34,.055,-1.02,'steel'),(1.52,.030,-.96,'gold'),(2.20,.070,-.70,'steel'),(2.30,.035,-.36,'gunmetal'),(1.20,.022,-.92,'coolpipe')):torus(k,m,(0,0,z),R_,rr,96,10)
        bolts(k,'steel',(0,0,.065),r+.075,36,.020,.020)
        for i in range(3):q=pi/2+i*2*pi/3;rod(k,'steel',(1.02*cos(q),1.02*sin(q),-.50),(2.24*cos(q),2.24*sin(q),-.86),.045,12);revolve(k,'gold',[(.07,-.05),(.075,0),(.07,.05)],16,(2.2*cos(q),2.2*sin(q),-.84))
    anchor('reactor',(0,cy+.42,cz))
    z=0
    for rr,h in((3.35,.12),(2.75,.12)):
        a=np.linspace(pi,2*pi,49);out=np.stack([rr*np.cos(a),cy+rr*np.sin(a)*.62],1);P=np.r_[out];V=[(x,y,zz) for zz in(z,z+h) for x,y in P]+[(0,cy,z+h)];m=len(P);k.add('floorstep',V,[(i,i+1,m+i+1,m+i) for i in range(m-1)]+[(m+i,m+i+1,2*m) for i in range(m-1)]);sweep(k,'cool',[(x*.999,cy+(y-cy)*.999,z+.022) for x,y in P],[(-.006,-.006),(-.006,.010),(.012,.010),(.012,-.006)],caps=False);z+=h
    for s in(-1,1):                                                 # control desks beside the reactor
        with k.at(s*4.75,10.5,0,rz=-s*.42):
            cbox(k,'gunmetal',(0,.10,.42),(1.7,.55,.84),.02);cbox(k,'iron',(0,-.10,.93),(1.8,.72,.07),.012,rx=.28)
            for i in range(9):cbox(k,'steel',(-.66+i*.165,-.14,.965),(.10,.10,.018),.004,rx=.28);
            for i in range(9):pbox(k,'coolled' if (i*5+s)%4 else 'warmled',(-.66+i*.165,-.30,.930),(.05,.014,.012))
        screen(k,s*4.62,10.86,1.52,-s*.42,1.15,.62,'desk')
    # glass wall and terrace
    my=[-12.6,-10.4,-8.2,-6.0,-3.8,-1.6,.6,2.8,5.0,7.2,9.4]
    panels(k,'concrete','x',-8,1,[-13.9,-12.6],[0,1.92,3.84,5.02,H]);panels(k,'concrete','x',-8,1,[9.4,10.7,12.0],[0,1.55,3.10,4.65,H])
    for y in my:ibeam(k,'gunmetal',(-8.0,y,0),(-8.0,y,5.5),.26,.10,.016,(1,0,0))
    for z in(.05,3.05,5.42):cbox(k,'gunmetal',(-8.0,-1.6,z),(.13,22.0,.10),.012)
    for y0,y1 in cells(my):
        door=y0==-1.6
        for z0,z1 in((.10,3.0),(3.10,5.37)):
            if door and z0<1:quad(k,'clear',(-8.07,y1-.3,z0),(-8.07,y1+1.7,z0),(-8.07,y1+1.7,z1),(-8.07,y1-.3,z1));continue
            quad(k,'clear',(-8,y0+.05,z0),(-8,y1-.05,z0),(-8,y1-.05,z1),(-8,y0+.05,z1))
    cbox(k,'concrete',(-8.0,-1.6,5.86),(.42,22.6,.72),.02)
    for a,b in cells([-13.9,-10.8,-7.6,-4.4,-1.2,2,5.2,9.4]):quad(k,'deck',(-12.4,a+.006,-.03),(-8.03,a+.006,-.03),(-8.03,b-.006,-.03),(-12.4,b-.006,-.03))
    cbox(k,'concrete',(-12.46,-2.25,-.22),(.16,23.4,.42),.02);cbox(k,'concrete',(-10.4,-2.25,6.02),(4.4,23.4,.34),.03);pbox(k,'warm',(-9.2,-2.25,5.845),(.05,22.4,.012),('+z',))
    for y in np.arange(-13.6,9.3,1.9):cbox(k,'steel',(-12.30,y,.50),(.02,.05,1.04),.006)
    for y in np.arange(-13.6,9.2,1.9):quad(k,'clear',(-12.30,y+.04,.05),(-12.30,y+1.86,.05),(-12.30,y+1.86,.98),(-12.30,y+.04,.98))
    tube(k,'steel',[(-12.30,-13.7,1.04),(-12.30,9.2,1.04)],.024,10)
    for y in(-9.4,3.9):cbox(k,'concrete',(-11.4,y,.22),(.62,2.3,.44),.03);cbox(k,'wood',(-11.4,y,.465),(.60,2.24,.05),.01)
    # ceiling: slab, beams, light lines, duct and crane
    quad(k,'concrete',(-8.1,-14,H),(-8.1,12.1,H),(8.4,12.1,H),(8.4,-14,H))
    for y in np.arange(-11.6,11,3.2):cbox(k,'concrete',(.1,y,5.88),(16.2,.42,.66),.02)
    for s in(-1,1):
        cbox(k,'iron',(s*3.5,-1,5.44),(.20,24.6,.10),.01);pbox(k,'warm',(s*3.5,-1,5.386),(.11,24.4,.010),('+z',))
        for y in np.arange(-11.6,11,3.2):rod(k,'iron',(s*3.5,y,5.49),(s*3.5,y,5.62),.010,6)
    a=np.arange(28)/28*2*pi;tube(k,'gunmetal',[(6.45,-13.9,5.05),(6.45,12,5.05)],.30,28)
    for y in np.arange(-13,12,1.6):torus(k,'steel',(6.45,y,5.05),.305,.014,28,6,rx=pi/2);rod(k,'iron',(6.45,y,5.35),(6.45,y,6.2),.008,6)
    for x in(-6.9,-2.3):
        ibeam(k,'iron',(x,-.4,4.92),(x,9.2,4.92),.24,.15)
        for y in(0,3,6,9):rod(k,'iron',(x,y,5.04),(x,y,6.2),.018,8)
    ibeam(k,'gold',(-7.0,2.7,5.16),(-2.2,2.7,5.16),.20,.14);cbox(k,'gunmetal',(-3.6,2.7,4.94),(.52,.40,.26),.03);chain(k,'steel',(-3.6,2.7,4.8),(-3.6,2.7,3.35),.11,.011);tube(k,'gold',[(-3.6+.0,2.7,3.34),(-3.6,2.7,3.25),(-3.54,2.7,3.15),(-3.6,2.7,3.07),(-3.67,2.7,3.12),(-3.68,2.7,3.17)],.018,10)
    # right wall: concrete above, the laboratory glass below, two openings
    wy=[-13.9,-11.7,-9.5,-7.6,-6.6,-4.1,-1.6,.9,3.4,5.3,7.2,10.0,12.0]
    def cut(a,b,c,d):return (a>=-6.61 and b<=3.41 and c>.3 and d<3.4) or (a>=-9.51 and b<=-7.59 and d<3) or (a>=7.19 and b<=10.01 and d<3.4) or (a>=-13.95 and b<=-9.49 and d<3.4)
    panels(k,'concrete','x',8,-1,wy,[0,.5,1.3,2.86,3.30,4.65,H],cut)
    for y0,y1 in((-13.9,-9.5),):
        quad(k,'dark',(8.0,y1,0),(8.0,y0,0),(8.0,y0,3.3),(8.0,y1,3.3));n=int((y1-y0)/.115)
        for i in range(n):cbox(k,'wood',(7.955,y0+.06+i*.115,1.65),(.07,.066,3.24),.006)
        pbox(k,'warm',(7.94,(y0+y1)/2,3.285),(.03,y1-y0-.1,.010))
    reveal(k,'gunmetal','x',7.94,8.66,-9.5,-7.6,2.86,led='warm');reveal(k,'gunmetal','x',7.94,8.66,7.2,10.0,3.30,.13,led='cool')
    for y in(-6.6,-4.1,-1.6,.9,3.4):cbox(k,'gunmetal',(8.0,y,1.9),(.12,.07,2.86),.008)
    for z in(.50,3.30):cbox(k,'gunmetal',(8.0,-1.6,z),(.16,10.1,.07),.008)
    for y0,y1 in cells([-6.6,-4.1,-1.6,.9,3.4]):quad(k,'clear',(8,y1-.04,.53),(8,y0+.04,.53),(8,y0+.04,3.27),(8,y1-.04,3.27))
    anchor('cabinet',(7.55,-11.6,0),(-1,0,0))
    # helmet: a stepped dais, a turned column and the ring that scans it
    hx,hy=-3.9,-8.2;z=plinth(k,hx,hy,1.6,((1.62,.13),(1.22,.13)));revolve(k,'ebony',[(.40,z),(.40,z+.06),(.30,z+.12),(.25,z+.30),(.25,1.0),(.30,1.08),(.34,1.10)],48,(hx,hy,0));revolve(k,'gold',[(.345,1.10),(.355,1.112),(.345,1.124)],48,(hx,hy,0));revolve(k,'steel',[(.34,1.124),(.34,1.15),(.325,1.165),(0,1.165)],48,(hx,hy,0))
    for i in range(12):
        q=i/12*2*pi+.13;
        with k.at(hx,hy,z,rz=q):cbox(k,'gunmetal',(.76,0,.012),(.62,.30,.024),.010);cbox(k,'gold',(1.04,0,.026),(.02,.22,.006),.002)
    with k.at(hx-.62,hy+.86,1.72,rz=math.atan2(.86,-.62)-pi/2,rx=pi/2):
        torus(k,'gunmetal',(0,0,0),1.36,.055,96,12);torus(k,'cool',(0,0,.052),1.36,.007,96,6)
        for i in range(10):
            q=i/10*2*pi+pi/10
            with k.at(rz=q):cbox(k,'steel',(1.36,0,0),(.20,.16,.17),.02);pbox(k,'cool',(1.262,0,0),(.008,.07,.05))
    for s in(-1,1):q=math.atan2(.86,-.62);px,py=hx-.62-s*.86*sin(q)*1.0,hy+.86+s*.86*cos(q);rod(k,'gunmetal',(px,py,.0),(px,py,.72),.05,14);revolve(k,'gunmetal',[(.16,0),(.16,.02),(.07,.05)],20,(px,py,0))
    anchor('helmet',(hx,hy,1.165))
    # manipulator cell
    ax,ay=-4.65,4.6;cbox(k,'gunmetal',(ax,ay,.07),(3.7,3.5,.14),.03);cbox(k,'floorstep',(ax,ay,.143),(3.4,3.2,.012),.004)
    for s in(-1,1):
        cbox(k,'gold',(ax+s*1.76,ay,.147),(.05,3.38,.008),.002);cbox(k,'gold',(ax,ay+s*1.66,.147),(3.48,.05,.008),.002);pbox(k,'cool',(ax,ay+s*1.752,.045),(3.5,.008,.012));pbox(k,'cool',(ax+s*1.852,ay,.045),(.008,3.3,.012))
    revolve(k,'iron',[(.52,.14),(.52,.17),(.50,.19),(0,.19)],48,(ax-.55,ay+.25,0));bolts(k,'steel',(ax-.55,ay+.25,.19),.455,12,.018,.02)
    anchor('arm',(ax-.55,ay+.25,.19))
    cbox(k,'steel',(ax+.72,ay-.75,.52),(.80,.62,.05),.01);
    for i in(-1,1):
        for j in(-1,1):cbox(k,'iron',(ax+.72+i*.34,ay-.75+j*.25,.32),(.05,.05,.36),.006)
    with k.at(0,0,0):gear(k,'steel',(ax+.58,ay-.72,.575),.12,18,.022,.05);bearing(k,ax+.90,ay-.82,.570,.09);gear(k,'gold',(ax+.92,ay-.58,.563),.055,12,.012,.03)
    for i in range(3):
        cbox(k,'gunmetal',(ax-1.2,ay+1.42,.45+i*.42),(1.2,.36,.03),.006)
        for j in range(4):cbox(k,('red','iron','iron','gold','red')[(i+j)%5],(ax-1.62+j*.28,ay+1.42,.55+i*.42),(.22,.28,.16),.02)
    for i in(-1,1):cbox(k,'iron',(ax-1.2+i*.61,ay+1.42,.82),(.04,.36,1.36),.006)
    # projection table for the assistant
    tx,ty=0,-2.6;revolve(k,'gunmetal',[(.74,0),(.74,.05),(.66,.08),(.46,.12),(.40,.30),(.42,.62),(.62,.80),(1.02,.88),(1.08,.90)],72,(tx,ty,0));revolve(k,'steel',[(1.08,.90),(1.12,.915),(1.12,.955),(1.08,.97),(1.00,.972)],72,(tx,ty,0));revolve(k,'gloss',[(1.00,.972),(1.0,.966),(.52,.966),(.52,.94),(0,.94)],72,(tx,ty,0));revolve(k,'cool',[(1.004,.973),(.99,.975),(.976,.970)],72,(tx,ty,0));revolve(k,'cool',[(.53,.968),(.52,.970),(.505,.960)],60,(tx,ty,0))
    for i in range(24):
        q=i/24*2*pi
        with k.at(tx,ty,0,rz=q):cbox(k,'steel',(.76,0,.969),(.20,.012 if i%6 else .03,.004),.001)
    with k.at(tx,ty,0):bolts(k,'steel',(0,0,.05),.70,16,.016,.018)
    torus(k,'gunmetal',(tx,ty,4.02),.92,.055,72,12);torus(k,'cool',(tx,ty,3.965),.92,.010,72,6);torus(k,'steel',(tx,ty,4.02),.52,.022,56,10)
    for i in range(6):q=i*pi/3;rod(k,'steel',(tx+.52*cos(q),ty+.52*sin(q),4.02),(tx+.92*cos(q),ty+.92*sin(q),4.02),.012,8)
    for i in range(3):q=i*2*pi/3+.5;rod(k,'iron',(tx+.92*cos(q),ty+.92*sin(q),4.05),(tx+.92*cos(q),ty+.92*sin(q),6.2),.010,8)
    revolve(k,'gunmetal',[(0,3.72),(.10,3.72),(.16,3.80),(.18,4.02),(.12,4.16),(0,4.18)],36,(tx,ty,0));revolve(k,'cool',[(0,3.712),(.055,3.714)][::-1],24,(tx,ty,0))
    anchor('jarvis',(tx,ty,.95))
    # benches with work in progress
    bench(k,4.55,1.9,pi/2,3.8);bench(k,4.55,-5.6,pi/2,3.0)
    screen(k,4.86,3.0,1.42,-pi/2+.22,.92,.54,'b1');screen(k,4.90,1.95,1.42,-pi/2,.92,.54,'b2');screen(k,4.86,.9,1.42,-pi/2-.22,.92,.54,'b3')
    gear(k,'steel',(4.32,3.25,.955),.15,22,.024,.045);gear(k,'gold',(4.36,2.80,.95),.07,14,.014,.035);bearing(k,4.24,2.45,.960,.10);bearing(k,4.42,2.28,.955,.07)
    cbox(k,'red',(4.52,.32,1.02),(.42,.22,.18),.015);tube(k,'steel',[(4.52,.22,1.11),(4.52,.22,1.16),(4.52,.42,1.16),(4.52,.42,1.11)],.010,8)
    for i in range(6):rod(k,'steel' if i%2 else 'iron',(4.28+.02*i,1.0+i*.055,.938),(4.52+.01*i,1.0+i*.055,.938),.008,8)
    # an engine block on the second bench
    with k.at(4.52,-5.6,.93):
        cbox(k,'gunmetal',(0,0,.17),(.40,.62,.30),.03)
        for i in range(4):
            y=-.225+i*.15;revolve(k,'steel',[(.052,.32),(.058,.33),(.058,.40),(.05,.41),(0,.41)],24,(0,y,0));tube(k,'copper',[(.0,y,.39),(-.12,y,.43),(-.20,y,.32),(-.215,y,.12)],.016,10)
        gear(k,'gold',(0,-.345,.17),.13,20,.018,.04,rx=pi/2);bolts(k,'steel',(0,0,.32),.16,8,.010,.014)
    revolve(k,'steel',[(.09,0),(.09,.012),(.02,.02),(.018,.36),(0,.37)],20,(4.40,-6.7,.93));tube(k,'steel',[(4.40,-6.7,1.28),(4.32,-6.6,1.44),(4.22,-6.4,1.46)],.010,8);revolve(k,'iron',[(.02,.04),(.075,-.03),(.07,-.035)],20,(4.21,-6.38,1.44));revolve(k,'warm',[(0,-.012),(.055,-.014)][::-1],16,(4.21,-6.38,1.43))
    for x,y in((3.55,2.4),(3.6,.7),(3.55,-5.2)):revolve(k,'gunmetal',[(.20,0),(.20,.02),(.04,.05),(.035,.60),(.06,.62)],24,(x,y,0));revolve(k,'leather',[(.17,.62),(.19,.64),(.18,.69),(0,.70)],28,(x,y,0))
    # tall cabinets between the doors and the bench
    for i in range(3):
        y=4.55+i*.82;cbox(k,'iron',(7.62,y,1.25),(.62,.78,2.5),.018);cbox(k,'gunmetal',(7.295,y,1.25),(.03,.72,2.40),.010);cbox(k,'steel',(7.27,y+.28,1.25),(.03,.022,.5),.006);pbox(k,'coolled',(7.276,y-.28,2.2),(.008,.05,.012))

def vault(k):
    k.region='vault';x0,x1,y0,y1,H=8.6,17.6,4.6,12.6,4.9
    for a,b in cells([8.0,10.8,13.4,16.0,17.7]):
        for c,d in cells([y0,7.2,10.0,y1]):quad(k,'floor',(a+.004,c+.004,0),(b-.004,c+.004,0),(b-.004,d-.004,0),(a+.004,d-.004,0))
    quad(k,'dark',(8,y0,-.006),(17.8,y0,-.006),(17.8,y1,-.006),(8,y1,-.006))
    ys=[4.6,5.9,7.2,10.0,11.3,12.6];zs=[0,1.1,2.2,3.3,4.1,H]
    panels(k,'gunmetal','x',x0,1,ys,zs,lambda a,b,c,d:a>=7.19 and b<=10.01 and d<3.4,ties=False)
    cols=list(np.arange(8.6,17.61,.75));
    for y,out in((y1,-1),(y0,1)):
        opening=y==y0
        for a,b in cells(cols):
            z0=0 if not(opening and a>=12.29 and b<=14.61) else 2.85
            cbox(k,'gunmetal',((a+b)/2,y-out*.05,(z0+H)/2),(b-a-.05,.10,H-z0),.012);cbox(k,'iron',(b,y-out*.02,(z0+H)/2) if b<17.5 else(b-.02,y,(z0+H)/2),(.05,.06,H-z0),.006)
            if (round((a-8.6)/.75))%3==1 and not opening:pbox(k,'emerald',(b,y+out*.012,2.3),(.014,.010,3.4))
    quad(k,'iron',(8.5,y0,H),(8.5,y1,H),(17.8,y1,H),(17.8,y0,H))
    for x in np.arange(9.4,17.4,1.35):cbox(k,'iron',(x,8.6,H-.16),(.12,8.0,.32),.012)
    px,py=13.3,8.6
    torus(k,'gunmetal',(px,py,4.35),1.55,.07,96,12);torus(k,'neutral',(px,py,4.285),1.55,.018,96,8)
    for i in range(4):q=pi/4+i*pi/2;rod(k,'iron',(px+1.55*cos(q),py+1.55*sin(q),4.4),(px+1.55*cos(q),py+1.55*sin(q),H),.012,8)
    # the pedestal: black stone, brass lines, a velvet seat
    z=0
    for r,h in((1.35,.10),(1.02,.10)):revolve(k,'ebony',[(r-.03,z),(r-.03,z+h*.4),(r,z+h*.45),(r,z+h-.012),(r-.012,z+h),(0,z+h)],8,(px,py,0),ph=pi/8);revolve(k,'emerald',[(r-.026,z+h*.14),(r-.020,z+h*.25),(r-.026,z+h*.36)],8,(px,py,0),ph=pi/8);z+=h
    revolve(k,'ebony',[(.56,z),(.56,z+.10),(.47,z+.16),(.40,z+.20),(.36,.44),(.36,.82),(.40,.92),(.47,.98),(.50,1.00),(.50,1.05),(.48,1.07),(.30,1.07)],8,(px,py,0),ph=pi/8)
    for zz,r in((z+.105,.563),(.985,.476),(1.025,.505)):revolve(k,'gold',[(r,zz-.010),(r+.008,zz),(r,zz+.010)],8,(px,py,0),ph=pi/8)
    for i in range(8):
        q=i*pi/4
        with k.at(px,py,0,rz=q):cbox(k,'gold',(.337,0,.63),(.010,.012,.34),.003)
    revolve(k,'velvet',[(.40,1.07),(.41,1.10),(.36,1.135),(.2,1.145),(0,1.14)],48,(px,py,0));anchor('mask',(px,py,1.14),(-1,0,0))
    # the archway: old masonry that has pushed through the steel
    P=lambda s,zz,d:(17.35+d,py-s,zz);w,sp,h=2.5,1.95,1.55;pts=[(-w/2,0)]+[tuple(q) for q in arch(w,h,16)+np.array([0,sp])]+[(w/2,0)]
    quad(k,'dark',(17.62,py+w/2,0),(17.62,py-w/2,0),(17.62,py-w/2,sp+h),(17.62,py+w/2,sp+h))
    for a,b in cells([4.6,5.7,6.75]):cbox(k,'gunmetal',(17.62,(a+b)/2,H/2),(.10,b-a-.03,H),.012)
    for a,b in cells([10.45,11.5,12.6]):cbox(k,'gunmetal',(17.62,(a+b)/2,H/2),(.10,b-a-.03,H),.012)
    quad(k,'dark',(17.70,10.5,0),(17.70,6.7,0),(17.70,6.7,H),(17.70,10.5,H))
    A2=np.array(pts);L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(A2,axis=0),axis=1))];N=26
    for ring,(gap,dep,size) in enumerate(((.0,.52,.34),(.34,.36,.38))):
        m=N+ring*6
        for i in range(m):
            t=(i+.5)/m*L[-1];s,zz=np.interp(t,L,A2[:,0]),np.interp(t,L,A2[:,1]);s2,z2=np.interp(min(L[-1],t+.05),L,A2[:,0]),np.interp(min(L[-1],t+.05),L,A2[:,1]);d=np.array([s2-s,z2-zz]);d/=np.linalg.norm(d)+1e-9;nn=np.array([-d[1],d[0]]);o=gap+size/2+R.uniform(-.02,.03);c=np.array([s,zz])+nn*o;ang=math.atan2(d[1],d[0])
            if ring and R.random()<.12:continue
            q=P(c[0],max(.12,c[1]),-dep/2+.10+R.uniform(-.04,.04));cbox(k,'stone',q,(dep,L[-1]/m*(1.0+.30*ring)-.018,size-.02),.035,rx=-ang+R.uniform(-.03,.03))
    for i in range(26):
        s=R.choice((-1,1))*R.uniform(1.75,2.25);zz=R.uniform(.1,4.3);cbox(k,'stone',P(s*(1 if zz<3 else .8),zz,-.02+R.uniform(-.05,.08)),(.30,R.uniform(.22,.44),R.uniform(.18,.30)),.03,rx=R.uniform(-.2,.2))
    for i in range(22):a=R.uniform(-1.9,1.9);s=R.uniform(.05,.17);cbox(k,'stone',(17.0-abs(R.gauss(0,.35)),py+a,s*.4),(s*1.3,s,s*.8),s*.2,rz=R.uniform(0,3),rx=R.uniform(-.3,.3))
    for i in range(5):
        zz=.0;pts2=[(17.0-.55*i*.0-.05,py-1.5+i*.75,.004)]
        for j in range(5):l=pts2[-1];pts2.append((l[0]-R.uniform(.25,.5),l[1]+R.uniform(-.18,.18),.004))
        sweep(k,'emerald',pts2,[(-.008,0),(-.008,.004),(.008,.004),(.008,0)],caps=False)
    anchor('arch',(17.05,py,1.78),(-1,0,0))

RESEARCH=[(1,2.35),(-1,.70),(1,-1.15),(-1,-2.90),(1,-4.65),(-1,-6.20),(1,-8.10)];LEAN=math.radians(38)   # stands lean towards whoever comes through the door
def lab(k):
    k.region='lab';x0,x1,y0,y1,H=8.6,17.6,-10.6,4.2,4.2
    for a,b in cells([8.0,10.4,13.1,15.8,17.7]):
        for c,d in cells([y0,-7.6,-4.6,-1.6,1.4,y1+.4]):quad(k,'labfloor',(a+.003,c+.003,0),(b-.003,c+.003,0),(b-.003,d-.003,0),(a+.003,d-.003,0))
    quad(k,'dark',(8,y0,-.006),(17.8,y0,-.006),(17.8,y1+.4,-.006),(8,y1+.4,-.006))
    panels(k,'concrete','y',y0,1,[8.6,10.4,12.2,14,15.8,17.6],[0,1.4,2.8,H]);panels(k,'concrete','x',x1,-1,[y0,-8.2,-5.8,-3.4,-1.0,1.4,y1],[0,1.0,2.8,H],lambda a,b,c,d:False)
    # back of the hall wall, above and below the glass
    panels(k,'white','x',8.18,1,[-10.6,-9.5,-7.6,-6.6,-4.1,-1.6,.9,3.4,4.2],[0,.5,2.86,3.30,H],lambda a,b,c,d:(a>=-6.61 and b<=3.41 and c>.3 and d<3.4) or (a>=-9.51 and b<=-7.59 and d<3),t=.05,ties=False)
    panels(k,'white','y',y1,-1,[8.2,10.2,12.3,14.6,16.1,17.6],[0,1.4,2.85,H],lambda a,b,c,d:a>=12.29 and b<=14.61 and d<3,ties=False);reveal(k,'gunmetal','y',4.14,4.66,12.3,14.6,2.85,led='cool')
    quad(k,'white',(8,y0,H),(8,y1,H),(17.8,y1,H),(17.8,y0,H))
    for y in(-8.6,-4.9,-1.2,2.4):
        cbox(k,'steel',(13.1,y,H-.05),(4.9,1.72,.10),.012);quad(k,'softbox',(10.75,y-.78,H-.104),(10.75,y+.78,H-.104),(15.45,y+.78,H-.104),(15.45,y-.78,H-.104))
    # seven instruments
    for i,(s,y) in enumerate(RESEARCH):
        x=13.1+s*2.75
        q=-s*(pi/2+LEAN);c,sn=cos(q),sin(q)
        with k.at(x,y,0,rz=q):                      # local -y faces the visitor
            cbox(k,'gunmetal',(0,.05,.03),(1.5,.86,.06),.02);pbox(k,'cool',(0,-.384,.02),(1.36,.006,.012))
            for q in(-1,1):cbox(k,'steel',(q*.56,.10,.50),(.05,.44,.92),.012);cbox(k,'gunmetal',(q*.90,.30,1.32),(.045,.07,2.60),.012);pbox(k,'cool',(q*.874,.30,1.72),(.006,.02,1.00))
            cbox(k,'white',(0,.06,.985),(1.52,.62,.055),.018);cbox(k,'gloss',(0,.05,1.016),(1.40,.50,.010),.003);cbox(k,'gunmetal',(0,.30,2.62),(1.84,.07,.05),.012);cbox(k,'gunmetal',(0,.30,.05),(1.84,.10,.06),.012)
        T=lambda a,b,z:(x+c*a-sn*b,y+sn*a+c*b,z);anchor(f'r{i}',T(0,.27,1.80),(sn,-c,0));anchor(f't{i}',T(0,.05,1.021),(sn,-c,0))
    # storage, instruments and plants along the walls
    for y0_,y1_ in((-6.9,-5.9),(-3.3,-2.4),(.2,1.1),(3.6,4.1)):
        cbox(k,'white',(17.28,(y0_+y1_)/2,.45),(.58,y1_-y0_,.90),.012);cbox(k,'steel',(17.27,(y0_+y1_)/2,.915),(.62,y1_-y0_+.02,.03),.006)
    for i,(x,y) in enumerate(((17.25,-6.6),(17.25,-6.2),(17.25,-3.05),(17.25,-2.65),(17.25,.45),(17.25,.85))):
        if i%2:revolve(k,'clear',[(.075,0),(.085,.05),(.085,.30),(.05,.36),(.05,.40)],20,(x,y,.93));revolve(k,'coolpipe',[(0,.01),(.07,.01),(.078,.05),(.078,.18),(0,.18)],18,(x,y,.93))
        else:cbox(k,'gunmetal',(x,y,1.06),(.24,.28,.26),.02);pbox(k,'coolled',(x-.123,y,1.10),(.006,.16,.03))
    for x,y in((9.15,2.5),(9.15,-4.6),(17.1,-9.9),(9.2,3.7)):
        revolve(k,'white',[(.20,0),(.25,.02),(.29,.50),(.26,.50),(.25,.46)],28,(x,y,0));revolve(k,'soil',[(0,.45),(.25,.45)][::-1],24,(x,y,0))
        for i in range(17):
            q=i*2.4;L=R.uniform(.45,.85);d=np.array([cos(q)*.55,sin(q)*.55,R.uniform(.7,1.2)]);d/=np.linalg.norm(d);p=np.array([x+.05*cos(q),y+.05*sin(q),.46]);W=R.uniform(.05,.085);V=[];F=[];u=np.array([-sin(q),cos(q),0])
            for j in range(8):
                t=j/7;c=p+d*L*t+np.array([cos(q)*.30*t*t,sin(q)*.30*t*t,-.22*t*t*t]);w=W*sin(pi*min(.98,t*.86+.12));V+= [c-u*w,c+np.array([0,0,-.012]),c+u*w]
            for j in range(7):
                for e in(0,1):a=j*3+e;F.append((a,a+1,a+4,a+3))
            k.add('leaf',V,F);k.add('leaf',[np.array(v)-np.array([0,0,.002]) for v in V],[tuple(reversed(f)) for f in F])
    # the end wall is the machine room: racks behind glass doors
    for i in range(8):
        x=9.35+i*.98
        if 15.9<x<16.2:continue
        cbox(k,'iron',(x,-10.24,1.22),(.90,.70,2.44),.016);quad(k,'gloss',(x-.40,-9.885,.12),(x+.40,-9.885,.12),(x+.40,-9.885,2.34),(x-.40,-9.885,2.34))
        for j in range(11):
            z=.24+j*.192;cbox(k,'gunmetal',(x,-9.876,z),(.74,.012,.150),.004)
            for u in range(3+(i*7+j*3)%4):pbox(k,'warmled' if (i*5+j*11+u)%13==0 else 'coolled',(x-.30+u*.045,-9.868,z+.03),(.018,.006,.012))
            cbox(k,'steel',(x+.27,-9.866,z),(.12,.014,.018),.004)
        pbox(k,'cool',(x,-9.872,2.40),(.80,.008,.014))
    for y in(-9.9,):cbox(k,'gunmetal',(13.0,y+.02,2.52),(8.3,.10,.10),.01)
    # services overhead and a lit reveal along both walls
    for x in(9.35,16.85):
        for s in(-1,1):cbox(k,'steel',(x+s*.21,-3.2,3.74),(.02,14.4,.09),.004)
        for y in np.arange(-10.2,4,.42):cbox(k,'steel',(x,y,3.70),(.42,.04,.018),.003)
        for q in range(4):tube(k,('iron','copper','iron','red')[q],[(x-.13+q*.085,-10.4,3.735),(x-.13+q*.085,4.1,3.735)],.026,8)
        for y in np.arange(-9.6,4,2.4):rod(k,'iron',(x-.21,y,3.76),(x-.21,y,4.2),.007,6);rod(k,'iron',(x+.21,y,3.76),(x+.21,y,4.2),.007,6)
    pbox(k,'cool',(17.56,-3.2,2.80),(.02,14.4,.020));cbox(k,'gunmetal',(17.57,-3.2,2.84),(.05,14.4,.05),.006)
    for s in(-1,1):cbox(k,'steel',(13.1+s*1.18,-2.9,.001),(.03,13.4,.008),.002);pbox(k,'runway',(13.1+s*1.18,-2.9,.0045),(.012,13.2,.005),('-z',))

def build():
    A.clear();R.seed(11);k=Kit();hall(k);vault(k);lab(k);return k
