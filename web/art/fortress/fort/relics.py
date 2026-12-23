"""One sculpted object per verified record. Every relic sits on z=0, faces -y and fits roughly inside 0.45 m."""
import random
from forge import *
def leaf(k,mat,p,d,L,w,up=(0,0,1)):
    p=np.array(p,float);d=np.array(d,float);d/=np.linalg.norm(d);s=np.cross(d,up);s/=np.linalg.norm(s)+1e-9;u=np.cross(s,d);V=[];F=[];n=7
    for i in range(n+1):
        t=i/n;q=w*sin(pi*t**.8)*.5;c=p+d*L*t-u*L*.18*t*t
        for e,z in((-1,.18),(0,0),(1,.18)):V.append(c+s*q*e+u*q*z)
    for i in range(n):
        for j in(0,1):a=i*3+j;F.append((a,a+1,a+4,a+3))
    k.add(mat,V,F);k.add(mat,[v-u*.0015 for v in V],[tuple(reversed(f)) for f in F])
def base(k,r=.15,h=.035,mat='ebony'):revolve(k,mat,[(0,0),(r,0),(r,h*.35),(r*.94,h*.5),(r*.92,h),(0,h)],48);revolve(k,'gold',[(r*1.002,h*.12),(r*1.012,h*.2),(r*1.002,h*.28)],48);return h
def king(k,mat,x,y,z,s):
    with k.at(x,y,z,sc=s):
        revolve(k,mat,[(0,0),(.052,0),(.052,.012),(.047,.018),(.049,.026),(.040,.034),(.028,.046),(.021,.075),(.018,.115),(.020,.135),(.031,.140),(.031,.146),(.022,.150),(.024,.156),(.033,.196),(.029,.203),(.010,.212),(0,.213)],40);cbox(k,mat,(0,0,.232),(.010,.010,.042),.002);cbox(k,mat,(0,0,.236),(.030,.010,.010),.002)
def cup(k,mat,s=1,h=.30,flute=0):
    n=72;R=[]
    pr=[(.030,0),(.060,.0),(.062,.010),(.050,.018),(.020,.034),(.014,.060),(.020,.076),(.014,.090),(.020,.108),(.052,.130),(.074,.170),(.082,.215),(.086,.262),(.090,.268),(.090,.274),(.084,.274),(.078,.215),(.066,.168),(.040,.138),(0,.130)]
    for r,z in pr:
        a=np.arange(n)/n*2*pi;f=1+(.035*np.cos(a*flute) if flute and .135<z<.25 else 0);R.append(np.stack([s*max(r,1e-4)*f*np.cos(a),s*max(r,1e-4)*f*np.sin(a),np.full(n,z*h/.274)],1))
    rings(k,mat,R)
def medal(k,mat,z=.19,r=.095,rim='gold',t=.016):
    """struck disc standing in a cradle"""
    with k.at(0,0,z,rx=pi/2-.10):
        revolve(k,mat,[(0,-t),(r*.95,-t),(r,-t*.6),(r,t*.6),(r*.96,t),(r*.88,t),(r*.86,t*.72),(0,t*.72)],72)
        for i in range(48):b=i/48*2*pi;revolve(k,mat,[(.0022*r/.095*1.4,t*.9),(.0018,t*1.15),(0,t*1.2)],6,(r*.92*cos(b),r*.92*sin(b),0))
    for s in(-1,1):tube(k,'iron',[(s*.055,.055,.034),(s*.06,.03,.05),(s*.060,-.012,.085),(s*.058,-.024,.108),(s*.052,-.016,.115)],.0065,8)
    tube(k,'iron',[(-.05,.055,.034),(-.03,.05,.12),(0,.045,z+.05),(.03,.05,.12),(.05,.055,.034)],.005,8)
def face(k,z=.19,t=.016):return k.at(0,0,z,rx=pi/2-.10)              # local x right, y up, z towards the viewer
def digit(k,mat,n,h,z,t=.006):
    """raised roman numeral"""
    w=h*.17
    for i in range(n):x=(i-(n-1)/2)*h*.36;cbox(k,mat,(x,0,z),(w,h,t),.0015)
    L=h*(.36*(n-1)+.42)
    for s in(-1,1):cbox(k,mat,(0,s*h*.5,z),(L,h*.10,t),.0012)
def laurel(k,mat,R,z,n=9,sz=.024):
    for s in(-1,1):
        for i in range(n):
            a=-pi/2+s*(.28+i*(pi-.75)/n);p=(R*cos(a),R*sin(a),z);d=(-s*sin(a)*.9+cos(a)*.35*(1 if i%2 else -.4),s*cos(a)*.9+sin(a)*.35*(1 if i%2 else -.4),.12);leaf(k,mat,p,d,sz,sz*.46)
# ---- project artifacts
def r_doom(k):
    b=base(k,.17,.04);revolve(k,'steel',[(.05,b),(.045,b+.01),(.012,b+.03),(.010,b+.16),(.03,b+.19),(0,b+.2)],28,(0,.05,0))
    for i in range(3):a=i*2*pi/3+pi/2;rod(k,'steel',(0,.05,b+.15),(.055*cos(a),.045+.03*sin(a),b+.23),.005,8)
def r_graft(k):
    b=base(k,.16,.04);R=random.Random(3);stem=[(0,0,b),(.012,.0,b+.06),(-.004,.004,b+.12),(.006,0,b+.17)]
    P=np.array(stem);t=np.linspace(0,1,14);S=np.stack([np.interp(t,np.linspace(0,1,4),P[:,i]) for i in range(3)],1)
    def limb(pts,r0,r1,mat):
        n=len(pts);Q=np.array(pts,float);R_=[]
        for i,p in enumerate(Q):
            d=Q[min(i+1,n-1)]-Q[max(i-1,0)];d/=np.linalg.norm(d);s=np.cross(d,(0,1,0.01));s/=np.linalg.norm(s);u=np.cross(s,d);r=r0+(r1-r0)*i/(n-1);a=np.arange(14)/14*2*pi;w=1+.13*np.sin(3*a+i*.4)+.06*np.sin(7*a);R_.append(p+np.outer(r*w*np.cos(a),s)+np.outer(r*w*np.sin(a),u))
        rings(k,mat,R_,cap1=True,flip=True)
    limb(S,.032,.022,'bark')
    for s,m in((-1,'bark'),(1,'steel')):
        pts=[(0,0,b+.155),(s*.02,0,b+.19),(s*.055,.005,b+.235),(s*.075,.0,b+.29),(s*.070,.01,b+.345)];q=np.linspace(0,1,12);pp=np.stack([np.interp(q,np.linspace(0,1,5),np.array(pts)[:,i]) for i in range(3)],1)
        if s<0:
            limb(pp,.017,.007,m)
            for i in range(11):p=pp[4+i*7//11];leaf(k,'leaf',p,(R.uniform(-1,.6),R.uniform(-1,1),R.uniform(.1,.9)),.055,.026)
        else:
            tube(k,m,pp,.009,10)
            for i in(3,5,7,9,11):p=pp[i];torus(k,'gold',p,.013,.003,16,6);q2=p+np.array([.05+.01*(i%2),-.012,.022]);rod(k,'steel',p,q2,.003,6);cbox(k,'enamel',q2+(0.016,0,0),(.034,.004,.022),.002)
    for i in range(6):torus(k,'gold',(.004-.0005*i,0,b+.135+i*.0085),.0265-.0005*i,.0048,28,8)
def r_energyshield(k):
    b=base(k,.15,.04);rod(k,'iron',(0,.05,b),(0,.035,b+.12),.009,10);w,h=.24,.29;z0=b+.045
    t=np.linspace(0,1,25);edge=[];
    for q in t:edge.append((w/2*(1 if q<.45 else math.cos((q-.45)/.55*pi/2)**.72),h*(1-q)))
    E=[(-x,z) for x,z in edge[::-1]]+[(x,z) for x,z in edge];E=np.array(E);bow=lambda x,z,d:(x,-.035*(1-(x/(w/2))**2)+d,z0+z)
    def plate(sc,d,mat,th=.010):
        c=np.array([0,h*.56]);Q=(E-c)*sc+c;rg=[(1,th),(1,0),(.97,-.004),(.6,-.004),(.25,-.004),(.001,-.004)];V=[[bow(*((p-c)*s+c),d+o) for p in Q] for s,o in rg];rings(k,mat,V,flip=True)
    plate(1,.012,'steel',.014);plate(.88,.004,'enamel',.006)
    edgep=[bow(*((p-np.array([0,h*.56]))*.94+np.array([0,h*.56])),.0) for p in E[::2]];tube(k,'gold',edgep,.0045,8,(0,-1,0),True)
    with k.at(0,-.043,z0+h*.60,rx=pi/2):
        revolve(k,'steel',[(.066,-.01),(.066,.012),(.060,.017),(.056,.012),(.056,.006),(0,.006)],56);revolve(k,'ivory',[(0,.007),(.055,.007)],48)
        for i in range(21):a=pi*1.2-i/20*pi*1.4;L=.010 if i%5==0 else .005;cbox(k,'ebony',((.049-L/2)*cos(a),(.049-L/2)*sin(a),.0082),(L,.0016,.0012),.0004,rz=a)
        a=pi*.30;cbox(k,'bookred',(.018*cos(a),.018*sin(a),.0105),(.046,.0028,.002),.0006,rz=a);revolve(k,'gold',[(.007,.007),(.007,.014),(0,.016)],20)
        for i in range(9):torus(k,'copper',(0,0,-.004-i*.0),.074+i*0,.004,64,8) if i==0 else None
    for s in(-1,1):
        for i in range(8):torus(k,'copper',(s*.060,-.018,z0+.052+i*.0085),.012,.0036,18,6)
        rod(k,'ivory',(s*.060,-.018,z0+.040),(s*.060,-.018,z0+.125),.0085,10)
def r_kantora(k):
    b=base(k,.17,.03);w,d=.17,.12;fl=6;fh=.05
    for i in range(fl+1):
        z=b+i*fh
        if i<5:cbox(k,'stone',(0,0,z+.003),(w+.012,d+.012,.006),.0012)
        if i<fl:
            for x in np.linspace(-w/2,w/2,4):
                for y in(-d/2,0,d/2):
                    if i<4 or (x<.03):cbox(k,'steel',(x,y,z+fh/2),(.0065,.0065,fh),.001)
        if i:
            for y in(-d/2,0,d/2):
                L=w if i<5 else w*.55;cbox(k,'steel',(-(w-L)/2,y,z-.004),(L,.006,.007),.001)
            for x in np.linspace(-w/2,w/2,4):
                if i<5 or x<.03:cbox(k,'steel',(x,0,z-.004),(.006,d,.007),.001)
    for i in range(3):
        for x in np.linspace(-w/2+.028,w/2-.028,3):cbox(k,'greenglass',(x,-d/2-.001,b+i*fh+fh/2+.002),(.044,.003,fh-.013),.0006)
    cx,cy=.112,.02;H=.395
    for sx in(-1,1):
        for sy in(-1,1):rod(k,'gold',(cx+sx*.009,cy+sy*.009,b),(cx+sx*.009,cy+sy*.009,H),.0018,6)
    n=17
    for i in range(n):
        z=b+(H-b)*i/n;z2=b+(H-b)*(i+1)/n;s=1 if i%2 else -1;rod(k,'gold',(cx-s*.009,cy-.009,z),(cx+s*.009,cy-.009,z2),.0011,5);rod(k,'gold',(cx-.009,cy+s*.009,z),(cx-.009,cy-s*.009,z2),.0011,5);rod(k,'gold',(cx+.009,cy-s*.009,z),(cx+.009,cy+s*.009,z2),.0011,5)
    for s in(-1,1):rod(k,'gold',(cx+.075,cy+s*.007,H),(cx-.225,cy+s*.007,H),.0016,6)
    rod(k,'gold',(cx+.075,cy,H+.014),(cx-.225,cy,H+.010),.0016,6)
    for i in range(22):x=cx+.072-i*.0135;s=1 if i%2 else -1;rod(k,'gold',(x,cy+s*.007,H),(x-.0135,cy,H+.013),.0009,5)
    cbox(k,'iron',(cx+.062,cy,H-.012),(.026,.018,.020),.002);rod(k,'gold',(cx,cy,H+.055),(cx+.07,cy,H+.014),.0009,5);rod(k,'gold',(cx,cy,H+.055),(cx-.15,cy,H+.012),.0009,5);cbox(k,'gold',(cx,cy,H+.028),(.012,.012,.056),.002)
    rod(k,'iron',(cx-.155,cy,H),(cx-.155,cy,H-.075),.0008,5);cbox(k,'steel',(cx-.155,cy,H-.081),(.050,.006,.007),.001)
def r_agrosmart(k):
    b=base(k,.15,.04);revolve(k,'gold',[(.125,b),(.125,b+.012),(.118,b+.016),(0,b+.016)],56);R=random.Random(5);n=40
    V=[(0,0,b+.05)];F=[]
    for q,(r,z) in enumerate(((.03,.049),(.06,.044),(.085,.034),(.104,.017))):
        for i in range(n):a=i/n*2*pi;V.append((r*(1+R.uniform(-.05,.05))*cos(a),r*(1+R.uniform(-.05,.05))*sin(a),b+z+R.uniform(-.004,.004)*(q<3)))
    F=[(0,1+i,1+(i+1)%n) for i in range(n)]+[(1+q*n+i,1+(q+1)*n+i,1+(q+1)*n+(i+1)%n,1+q*n+(i+1)%n) for q in range(3) for i in range(n)];k.add('soil',V,F)
    tube(k,'stem',[(0,0,b+.04),(.003,0,b+.09),(-.003,.002,b+.14),(.002,0,b+.19)],.0045,8)
    for i,(z,a,L) in enumerate(((.085,.3,.085),(.095,3.5,.082),(.13,1.9,.072),(.138,5.0,.070),(.17,.9,.055),(.178,4.1,.052),(.19,2.5,.034))):leaf(k,'leaf',(0,0,b+z),(cos(a),sin(a),.62),L,L*.52)
    revolve(k,'clear',[(.112,b+.016),(.112,b+.20),(.104,b+.245),(.080,b+.285),(.045,b+.308),(0,b+.315)],56);revolve(k,'gold',[(0,b+.312),(.012,b+.316),(.016,b+.328),(.010,b+.340),(0,b+.344)],20)
    rod(k,'steel',(.055,-.03,b+.02),(.055,-.03,b+.12),.0035,8);cbox(k,'enamel',(.055,-.03,b+.128),(.020,.010,.026),.002);pbox(k,'led',(.055,-.0355,b+.133),(.004,.002,.004));tube(k,'rubber',[(.055,-.025,b+.125),(.075,-.01,b+.10),(.09,.0,b+.05),(.10,.01,b+.02)],.0016,6)
def r_vroyt(k):
    b=base(k,.17,.03);R=random.Random(11);n=72;a=np.arange(n)/n*2*pi
    pk=lambda x,y:.150*np.exp(-((x+.035)**2+(y-.02)**2)/.0042)+.105*np.exp(-((x-.06)**2+(y+.015)**2)/.0030)+.045*np.exp(-((x+.0)**2+(y+.07)**2)/.0040)
    for i in range(11):
        lv=.010+i*.0125;segs=[]
        for cx,cy in((-.035,.02),(.06,-.015)):
            rr=[]
            for t in a:
                r=np.linspace(.002,.135,140);h=pk(cx+r*np.cos(t),cy+r*np.sin(t));ok=np.where(h<lv)[0];rr.append(r[ok[0]] if len(ok) else .135)
            rr=np.array(rr)
            if rr.max()<.004:continue
            x,y=cx+rr*np.cos(a),cy+rr*np.sin(a);m=np.hypot(x,y);f=np.minimum(1,.148/np.maximum(m,1e-6));P=np.stack([x*f,y*f],1);z=b+i*.0125;rings(k,'stone' if i%2 else 'gunmetal',[np.c_[P,np.full(n,z)],np.c_[P,np.full(n,z+.0118)],np.c_[P*.0+P.mean(0),np.full(n,z+.0118)]])
    for i in range(46):
        t=i/45;x=.105-.16*t+R.uniform(-.006,.006);y=-.085+.07*t+.02*sin(t*7);z=b+math.floor(float(pk(x,y))/.0125+.6)*.0125+.004;revolve(k,'ember',[(.0045,-.003),(.004,.004),(.0015,.013+.012*R.random()),(0,.016+.012*R.random())],6,(x,y,z))
    torus(k,'steel',(0,0,b+.17),.165,.0028,96,8,rx=.42,ry=.16);sx,sy,sz=.098,-.118,b+.117
    cbox(k,'steel',(sx,sy,sz),(.022,.018,.022),.002,rz=.5)
    for s in(-1,1):cbox(k,'enamel',(sx+s*.036*cos(.5),sy+s*.036*sin(.5),sz),(.040,.002,.018),.0006,rz=.5)
    for q in(1.2,3.6,5.2):p=np.array([.165*cos(q),.165*sin(q),0]);m=mat4(0,0,b+.17,0,.42,.16)[:3,:3]@p+np.array([0,0,b+.17]);rod(k,'steel',(p[0]*.9,p[1]*.9,b*.9),m,.0025,6)
def tome(k,mat,c,s,rz=0):
    x,y,z=s
    with k.at(*c,rz=rz):
        for q in(-1,1):cbox(k,mat,(0,0,q*(z/2-.0025)),(x,y,.005),.0015)
        cbox(k,mat,(-x/2+.003,0,0),(.008,y,z-.002),.003);cbox(k,'ivory',(.004,0,0),(x-.014,y-.010,z-.010),.0008)
        for f in(-.32,.32):cbox(k,'gold',(-x/2-.0012,y*f,0),(.003,.004,z+.001),.0006)
def r_uniassist(k):
    b=base(k,.16,.03);tome(k,'leather',(0,.01,b+.022),(.19,.15,.044),.12);tome(k,'bookdark',(.004,.012,b+.060),(.17,.135,.032),-.16);tome(k,'enamel',(-.004,.010,b+.090),(.155,.12,.028),.30);z=b+.104
    # an open catalogue drawer of index cards under a reading lens
    cbox(k,'wood',(0,.012,z+.004),(.092,.066,.008),.0015)
    for s in(-1,1):cbox(k,'wood',(s*.045,.012,z+.020),(.005,.066,.032),.001)
    for s in(-1,1):cbox(k,'wood',(0,.012+s*.032,z+.018),(.092,.005,.028),.001)
    for i in range(15):cbox(k,'ivory',(0,-.012+i*.0034,z+.026+(.010 if i in(4,9) else 0)),(.080,.0010,.034),.0003,rx=-.12);
    for i in(4,9):cbox(k,'gold',(-.02+i*.004,-.012+i*.0034-.004,z+.056),(.016,.0012,.008),.0003)
    rod(k,'gold',(.085,-.05,b),(.085,-.05,b+.20),.004,10);rod(k,'gold',(.085,-.05,b+.195),(.02,-.045,b+.215),.003,8);torus(k,'gold',(-.018,-.045,b+.222),.046,.0045,48,10,rx=pi/2-.35)
    with k.at(-.018,-.045,b+.222,rx=pi/2-.35):revolve(k,'clear',[(0,-.007),(.025,-.005),(.043,0),(.025,.005),(0,.007)],40)
def r_paradigmcart(k,shaft=True):
    b=base(k,.17,.035);cbox(k,'iron',(0,0,b+.020),(.26,.13,.040),.006);cbox(k,'steel',(0,0,b+.043),(.27,.14,.008),.002)
    for i,x in enumerate((-.096,-.032,.032,.096)):
        z=b+.047
        if i==0:                                              # imperative: one long worm
            revolve(k,'steel',[(.024,0),(.024,.012),(.010,.016),(.010,.098),(.024,.102),(.024,.112),(0,.112)],28,(x,0,z));a=np.linspace(0,6*2*pi,150);tube(k,'copper',np.stack([x+.0165*np.cos(a),.0165*np.sin(a),z+.018+a/a[-1]*.078],1),.0038,6)
        if i==1:                                              # procedural: stacked discs called in turn
            for q in range(6):revolve(k,'gold' if q%2 else 'steel',[(0,q*.018),(.024-.0015*q,q*.018),(.024-.0015*q,q*.018+.013),(0,q*.018+.013)],28,(x,0,z))
            rod(k,'steel',(x,0,z),(x,0,z+.114),.006,10)
        if i==2:                                              # object-oriented: a housed cell with its own parts
            revolve(k,'clear',[(.024,.004),(.024,.108)],28,(x,0,z));revolve(k,'steel',[(.026,0),(.026,.008),(0,.008)],28,(x,0,z));revolve(k,'steel',[(0,.104),(.026,.104),(.026,.112),(0,.112)],28,(x,0,z));gear(k,'gold',(x,0,z+.035),.013,10,.003,.008);gear(k,'steel',(x,0,z+.056),.015,12,.003,.008);gear(k,'gold',(x,0,z+.078),.011,9,.003,.008);rod(k,'steel',(x,0,z+.01),(x,0,z+.10),.0025,8)
        if i==3:                                              # functional: nested cones, nothing stored
            for q in range(5):revolve(k,'copper' if q%2 else 'steel',[(.024,q*.020),(.010,q*.020+.026),(.008,q*.020+.026),(.021,q*.020)],28,(x,0,z))
        rod(k,'steel',(x,0,z+.112),(x,0,z+.150),.0045,8);torus(k,'gold',(x,0,z+.145),.010,.003,20,6,rx=pi/2)
    if shaft:rod(k,'steel',(-.135,0,b+.192),(.135,0,b+.192),.007,14);gear(k,'gold',(.150,0,b+.192),.040,24,.006,.012,ry=pi/2);gear(k,'steel',(-.150,0,b+.192),.030,18,.005,.012,ry=pi/2)
    cbox(k,'steel',(0,-.086,b+.020),(.17,.040,.006),.002)
    for i in range(4):cbox(k,'enamel',(-.057+i*.038,-.086,b+.031),(.026,.026,.016),.002)
def r_whitelies(k):
    b=base(k,.16,.04);revolve(k,'gold',[(.040,b),(.034,b+.010),(.012,b+.022),(.008,b+.12),(.012,b+.215),(.018,b+.225),(.010,b+.24),(0,b+.25)],32);t=-.060;arm=.125;zc=b+.228
    with k.at(0,0,zc,ry=t):
        tube(k,'gold',[(-arm,0,0),(-arm*.5,0,.010),(0,0,.014),(arm*.5,0,.010),(arm,0,0)],.0052,10,(0,1,0));revolve(k,'gold',[(0,-.012),(.012,-.008),(.012,.008),(0,.012)],20,rx=pi/2)
    for s,m in((-1,'ivory'),(1,'ebony')):
        ax,az=s*arm*cos(t),zc-s*arm*sin(t)*1.0;pz=az-.155
        for q in range(3):a=q*2*pi/3+pi/6;rod(k,'gold',(ax,0,az),(ax+.052*cos(a),.052*sin(a),pz+.004),.0012,5)
        revolve(k,'gold',[(0,-.010),(.030,-.007),(.053,.003),(.055,.006),(.052,.005),(.030,-.003),(0,-.006)],40,(ax,0,pz));king(k,m,ax,0,pz-.004,.56)
def r_braindrain(k):
    b=base(k,.15,.04);revolve(k,'gold',[(.035,b),(.028,b+.012),(.010,b+.03),(.009,b+.07),(.016,b+.08),(0,b+.09)],28);c=(0,0,b+.205);R=.105
    revolve(k,'gunmetal',[(0,-.052),*[( .052*cos(a),.052*sin(a)) for a in np.linspace(-pi/2+.1,pi/2-.1,18)],(0,.052)],40,c)
    for rx,ry,r,t in((pi/2,0,R,.0042),(pi/2,pi/2,R*.97,.0036),(.41,0,R*1.03,.0050),(.0,.0,R*.90,.0028)):torus(k,'gold',c,r,t,72,8,rx=rx,ry=ry)
    rod(k,'steel',(c[0]-.045,0,c[2]-.115),(c[0]+.045,0,c[2]+.115),.003,8);G=random.Random(4);o=np.array([.028,-.043,.012])
    for i in range(11):
        a=-1.3+i*.26;e=np.array([.150*cos(a)*(1 if i%3 else .9),-.10-.03*sin(i),.09*sin(a)+.055]);m=(o+e)/2+np.array([0,-.035,.045]);t=np.linspace(0,1,12)[:,None];P=(1-t)**2*o+2*t*(1-t)*m+t*t*e+np.array(c);tube(k,'copper',P,.0011,5)
        for q in range(1+i%3):p=P[-1-q*2];revolve(k,'ivory',[(0,-.0045),(.0045,0),(0,.0045)],10,tuple(p))
def r_oncologic(k):
    b=base(k,.15,.035);cbox(k,'iron',(0,.02,b+.012),(.12,.17,.024),.006);tube(k,'gold',[(0,.085,b+.02),(0,.090,b+.10),(0,.075,b+.19),(0,.035,b+.245),(0,.005,b+.250)],.013,14,(1,0,0))
    with k.at(0,-.005,b+.235,rx=.28):
        revolve(k,'gold',[(.0,-.075),(.010,-.075),(.013,-.055),(.019,-.050),(.019,-.010),(.022,-.006),(.022,.012),(.018,.016),(.018,.095),(.023,.099),(.023,.112),(.015,.116),(0,.116)],32)
        for q in range(3):a=q*2*pi/3-pi/2;rod(k,'steel',(.012*cos(a),.012*sin(a),-.045),(.020*cos(a),.020*sin(a),-.085),.0065,12)
        revolve(k,'dark',[(0,.1165),(.013,.1165)],20)
    cbox(k,'iron',(0,-.022,b+.105),(.105,.085,.008),.002);cbox(k,'greenglass',(0,-.030,b+.111),(.075,.026,.003),.0006);cbox(k,'iron',(0,.045,b+.09),(.03,.07,.022),.004);revolve(k,'rose',[(0,0),(.006,0),(.006,.0016),(0,.0016)],20,(0,-.030,b+.1125))
    for s in(-1,1):revolve(k,'gold',[(0,0),(.020,0),(.020,.010),(.006,.013),(.006,.022),(0,.022)],28,(s*.014,.082,b+.13),ry=s*pi/2)
    torus(k,'gold',(0,-.022,b+.050),.026,.004,32,8,rx=.9)
    with k.at(0,-.022,b+.050,rx=.9):revolve(k,'clear',[(0,-.001),(.025,-.001),(.025,.001),(0,.001)],32)
def r_tipping(k):
    b=base(k,.17,.035);k.add('steel',*prism([(-.045,b),(.045,b),(.006,b+.12),(-.006,b+.12)],-.03,.03));t=.135
    with k.at(0,0,b+.124,ry=t):
        cbox(k,'wood',(0,0,.006),(.31,.066,.010),.002)
        for i in range(20):                                   # checker band
            for j in(0,1):
                if (i+j)%2:pbox(k,'gold',(-.147+i*.0155,-.0335,.0035+j*.0050),(.0150,.0012,.0050))
        for x,n in((-.115,2),(-.075,1),(.085,6),(.120,9)):
            for q in range(n):revolve(k,'gold' if x>0 else 'copper',[(0,0),(.0165,0),(.0175,.001),(.0175,.0036),(.0165,.0046),(.0145,.0046),(.0140,.0040),(0,.0040)],32,(x+.0008*(q%2),.0008*(q%3),.011+q*.0047))
    revolve(k,'gold',[(0,-.034),(.009,-.034),(.009,.034),(0,.034)],20,(0,0,b+.120),rx=pi/2)
def prism(P,y0,y1):n=len(P);V=[(x,y0,z) for x,z in P]+[(x,y1,z) for x,z in P];F=[tuple(range(n)),tuple(reversed(range(n,2*n)))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)];return V,orient(V,F)
def r_tei(k):
    b=base(k,.17,.035);R=random.Random(9);c=np.array([-.055,0,b+.20]);revolve(k,'greenglass',[(0,-.034),*[(.034*cos(a),.034*sin(a)) for a in np.linspace(-1.4,1.4,14)],(0,.034)],28,tuple(c));revolve(k,'gold',[(0,-.014),(.012,-.007),(.012,.007),(0,.014)],14,tuple(c))
    def branch(p,d,L,r,dep):
        d=np.array(d,float);d/=np.linalg.norm(d);pts=[p]
        for i in range(5):d=d+np.array([R.uniform(-.28,.28) for _ in range(3)]);d/=np.linalg.norm(d);pts.append(pts[-1]+d*L/5)
        tube(k,'copper',pts,r,7);
        if dep:
            for s in range(2):branch(pts[3+s*2],d+np.array([R.uniform(-.9,.9) for _ in range(3)]),L*.62,r*.6,dep-1)
        else:revolve(k,'gold',[(0,-.003),(.003,0),(0,.003)],8,tuple(pts[-1]))
    for i in range(8):a=i/8*2*pi;d=np.array([-.55+.5*cos(a),.75*sin(a),.8*cos(a+.6)]);d/=np.linalg.norm(d);branch(c+d*.031,d,.062,.0034,2)
    ax=np.stack([np.linspace(c[0]+.03,.135,16),np.zeros(16),b+.20-.115*np.linspace(0,1,16)**1.4],1);tube(k,'copper',ax,.0045,10)
    for i in range(2,14,2):p=(ax[i]+ax[i+1])/2;d=ax[i+1]-ax[i];ang=math.atan2(d[2],d[0]);revolve(k,'ivory',[(0,-.010),(.0085,-.008),(.0095,0),(.0085,.008),(0,.010)],16,tuple(p),ry=pi/2-ang)
    cbox(k,'steel',(.055,-.055,b+.006),(.17,.030,.012),.002)
    for i,h in enumerate((.030,0,.012,.052,0,0,.022,.046,0,.016,.060,.010,0,.034)):
        if h:cbox(k,'gold',(-.018+i*.0112,-.055,b+.012+h/2),(.0032,.012,h),.0008)
    rod(k,'steel',(-.055,.01,b),(-.055,.005,b+.168),.005,10)
# ---- awards: symbolic forms, first place in gold, second in steel, third in bronze
def a_graft(k):h=base(k,.10,.05);M=k.M;k.M=M@mat4(0,0,h);cup(k,'gold',1.12,.31,12);[tube(k,'gold',[(s*.075,0,.15),(s*.125,0,.165),(s*.135,0,.215),(s*.118,0,.255),(s*.092,0,.262)],.007,10,(0,1,0)) for s in(-1,1)];gear(k,'steel',(0,-.098,.205),.026,16,.005,.006,rx=pi/2);k.M=M
def a_bootcamp(k):
    base(k,.10,.034);medal(k,'gold')
    with face(k):laurel(k,'gold',.066,.015);[cbox(k,'gold',(-.024+.016*i,-.012+.006*i,.0155),(.012,.030+.012*i,.006),.0012) for i in range(4)];digit(k,'gold',1,.018,.0155) if False else None
def a_third(k):
    base(k,.10,.034);medal(k,'copper',r=.088)
    with face(k):digit(k,'copper',3,.050,.0155);laurel(k,'copper',.066,.015,8)
def a_junction(k):
    base(k,.10,.034);P=[(.10*cos(pi/2+i*pi/3),.165+.10*sin(pi/2+i*pi/3)) for i in range(6)];k.add('steel',*prism(P,-.010,.012));P2=[(.084*cos(pi/2+i*pi/3),.165+.084*sin(pi/2+i*pi/3)) for i in range(6)];k.add('enamel',*prism(P2,-.0135,-.009))
    B=[(.012,.225),(-.034,.158),(-.004,.158),(-.014,.106),(.034,.176),(.003,.176)];k.add('gold',*prism2(B,-.021,-.012));[cbox(k,'iron',(s*.05,.018,.060),(.012,.03,.075),.003) for s in(-1,1)]
def prism2(P,y0,y1):
    n=len(P);V=[(x,y0,z) for x,z in P]+[(x,y1,z) for x,z in P];F=[(0,1,2),(0,2,5),(2,3,4),(2,4,5)];F=F+[tuple(i+n for i in reversed(f)) for f in F]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)];return V,F
def a_startup(k):
    h=base(k,.10,.05);M=k.M;k.M=M@mat4(0,0,h);cup(k,'gold',1.0,.30)
    for s in(-1,1):
        tube(k,'gold',[(s*.05,0,.135),(s*.095,0,.150),(s*.118,0,.195),(s*.108,0,.245)],.0045,8,(0,1,0))
        for i,(x,z) in enumerate(((.092,.152),(.112,.178),(.118,.205),(.112,.232),(.106,.250))):leaf(k,'gold',(s*x,0,z),(s*(.9 if i%2 else -.2),(.3 if i%2 else -.4),.8),.040,.020)
    leaf(k,'enamel',(0,-.080,.17),(0.1,-.25,1),.055,.032,(0,-1,0));k.M=M
def a_growth(k):
    b=base(k,.10,.034)
    for i,(x,h) in enumerate(((-.058,.07),(-.020,.12),(.018,.18),(.056,.255))):cbox(k,('gunmetal','steel','steel','gold')[i],(x,0,b+h/2),(.032,.040,h),.004)
    for i,(z,a) in enumerate(((.262,.2),(.268,2.4),(.275,4.4))):leaf(k,'leaf',(.056,0,b+z-.01),(cos(a),sin(a),1.0),.052,.026)
def a_aadf(k):
    b=base(k,.10,.034);revolve(k,'ivory',[(0,-.105),(.021,-.105),(.023,-.10),(.023,.10),(.021,.105),(0,.105)],36,(0,0,b+.028),ry=pi/2)
    for s in(-1,1):revolve(k,'gold',[(0,-.012),(.012,-.010),(.016,0),(.012,.010),(0,.012)],18,(s*.114,0,b+.028),ry=pi/2);torus(k,'gold',(s*.07,0,b+.028),.0236,.0022,30,6,ry=pi/2)
    torus(k,'bookred',(0,0,b+.028),.0245,.0040,30,6,ry=pi/2);revolve(k,'bookred',[(0,0),(.021,0),(.023,.003),(.019,.007),(.014,.006),(0,.006)],24,(0,-.024,b+.024),rx=pi/2)
    # mortar board above the scroll
    rod(k,'iron',(0,.035,b),(0,.02,b+.12),.005,8);cbox(k,'ebony',(0,0,b+.155),(.155,.155,.006),.002,rz=pi/4);revolve(k,'ebony',[(0,-.03),(.045,-.03),(.050,0),(0,0)],36,(0,0,b+.152));revolve(k,'gold',[(0,.003),(.006,.003),(.006,.007),(0,.008)],16,(0,0,b+.155));tube(k,'gold',[(0,0,b+.163),(-.05,-.03,b+.163),(-.082,-.045,b+.155),(-.085,-.047,b+.105)],.0016,6);revolve(k,'gold',[(0,.012),(.006,.008),(.007,-.012),(0,-.012)],10,(-.085,-.047,b+.10))
def a_robotech(k):
    b=base(k,.10,.034);cbox(k,'steel',(0,.018,b+.115),(.20,.012,.150),.003,rx=-.14);cbox(k,'ivory',(0,.010,b+.115),(.178,.004,.128),.001,rx=-.14)
    for i,(w,z) in enumerate(((.10,.155),(.13,.137),(.12,.124),(.09,.111))):cbox(k,'gunmetal',(0,.0125-.0*i-(.0056)*(z-.115)*0,b+z),(w,.0074,.003),.0006,rx=-.14)
    # gripper laid across the lower corner
    revolve(k,'iron',[(0,0),(.018,0),(.018,.012),(0,.012)],24,(.062,-.012,b+.055),rx=pi/2);rod(k,'steel',(.062,-.02,b),(.062,-.02,b+.055),.007,12)
    for s in(-1,1):tube(k,'steel',[(.062+s*.010,-.020,b+.060),(.062+s*.034,-.020,b+.078),(.062+s*.030,-.020,b+.102),(.062+s*.012,-.020,b+.118)],.0052,8,(0,1,0));revolve(k,'gold',[(0,-.007),(.006,-.007),(.006,.007),(0,.007)],14,(.062+s*.034,-.020,b+.078),rx=pi/2)
def a_match(k):
    b=base(k,.10,.034);cbox(k,'ivory',(0,.0,b+.085),(.19,.008,.128),.002,rx=-.20);
    with k.at(0,-.0055,b+.086,rx=-.20):
        for s in(-1,1):rod(k,'gold',(s*.093,0,.062),(0,-.001,-.004),.0011,5)
        revolve(k,'bookred',[(0,0),(.020,0),(.023,.003),(.021,.007),(.016,.0055),(0,.0055)],26,(0,0,-.006),rx=pi/2);torus(k,'gold',(0,-.0062,-.006),.009,.0012,20,6,rx=pi/2)
    for s in(-1,1):cbox(k,'iron',(s*.06,.012,b+.018),(.012,.045,.036),.003)
def a_trek(k):
    b=base(k,.10,.034);R=random.Random(21);n=9;V=[(-.012,0,b+.215)];rg=[]
    for q,(r,z) in enumerate(((.030,.165),(.058,.105),(.080,.050),(.094,0))):
        rg.append([(r*(1+R.uniform(-.22,.16))*cos(i/n*2*pi+.2*q)-.012*(1-q/3),r*(1+R.uniform(-.2,.16))*.72*sin(i/n*2*pi+.2*q),b+z*(1+R.uniform(-.10,.10))) for i in range(n)])
    for r in rg:V+=r
    F=[(0,1+i,1+(i+1)%n) for i in range(n)]
    for q in range(3):
        for i in range(n):a0,a1=1+q*n+i,1+q*n+(i+1)%n;F+=[(a0,a0+n,a1+n),(a0,a1+n,a1)]
    k.add('steel_flat',V,F);rod(k,'gold',(-.012,0,b+.20),(-.012,0,b+.300),.0024,8);k.add('enamel',[(-.010,0,b+.298),(.045,-.004,b+.283),(-.010,0,b+.262),(-.010,.002,b+.298),(.045,-.002,b+.283),(-.010,.002,b+.262)],[(0,2,1),(3,4,5),(0,1,4,3),(1,2,5,4)])
    a=np.linspace(0,1,26);tube(k,'gold',[(.088*cos(-2.2+3.0*t)*(1-.72*t)-.01*t,-.066*abs(sin(1.2+1.9*t))*(1-.55*t)-.006,b+.012+.172*t) for t in a],.0022,6)
def a_sprint(k):
    h=base(k,.10,.05);z=h+.155;torus(k,'gold',(0,0,z),.095,.0095,80,14,rx=pi/2);torus(k,'steel',(0,0,z),.078,.0038,72,8,rx=pi/2);cbox(k,'gold',(0,0,h+.030),(.034,.034,.066),.004)
    for i,(s,w,x,y) in enumerate(((1.,.040,0,0),(.66,.030,-.024,-.008),(.58,.028,.026,-.010))):
        P=[];n=18
        for q in range(n+1):t=q/n;P.append((x+w*sin(pi*t)**.8*(1-t*.55)*.62+.010*s*sin(t*5),z-.058+.120*s*t))
        L=[(2*(x+.010*s*sin(q/n*5))-px,pz) for q,(px,pz) in enumerate(P)];ring=P+L[::-1][1:-1];rg=[[(px*(1-e)+x*e,y-d,pz*(1-e)+(z-.058+.05*s)*e) for px,pz in ring] for e,d in((0,0),(.25,.011*s),(.62,.017*s),(.98,.019*s))];rings(k,'copper' if i else 'gold',rg);rings(k,'copper' if i else 'gold',[[(p[0],2*y-p[1],p[2]) for p in r] for r in rg],flip=True)
# ---- emblems: measured results drawn as relief
def disc(k):revolve(k,'enamel',[(0,-.006),(.205,-.006),(.212,-.002),(.212,.010),(.205,.014),(.196,.014),(.193,.008),(0,.008)],72);torus(k,'gold',(0,0,.0135),.201,.0042,80,8)
def e_f1(k):
    disc(k)
    for r,row in enumerate(((12,0,0),(0,14,0),(0,1,9))):
        for c,v in enumerate(row):h=.006+.0036*v;cbox(k,'gold' if r==c else('copper' if v else 'steel'),((c-1)*.078,(1-r)*.078,.008+h/2),(.068,.068,h),.003)
def e_games(k):
    disc(k);n=1200                                            # each stud stands for about 700 sampled games
    for i in range(300):r=.178*math.sqrt((i+.5)/300);a=i*2.39996;revolve(k,'ivory' if i<155 else 'ebony',[(.0052,.008),(.0052,.013),(.003,.0165),(0,.017)],8,(r*cos(a),r*sin(a),0))
def e_recall(k):
    disc(k)
    for i in range(42):
        a=pi/2-i/42*2*pi;revolve(k,'greenglass' if i!=41 else 'iron',[(.0105,.008),(.0105,.012),(.0075,.019),(0,.021)],14,(.155*cos(a),.155*sin(a),0));torus(k,'gold',(.155*cos(a),.155*sin(a),.009),.0118,.0014,16,5)
    ring=np.linspace(0,2*pi,40,endpoint=False);tube(k,'gold',np.stack([.072*np.cos(ring),.072*np.sin(ring),np.full(40,.010)],1),.004,8,(0,0,1),True);rod(k,'gold',(.05,-.05,.010),(.098,-.098,.010),.006,8)
def e_ap(k):
    disc(k)
    for x,v,m in((-.052,.747,'gold'),(.052,.585,'steel')):cbox(k,m,(x,-.125+v*.29/2,.016),(.066,v*.29,.018),.003);cbox(k,'iron',(x,-.125+.29/2,.0095),(.080,.29,.004),.001)
    cbox(k,'gold',(0,-.133,.012),(.21,.006,.008),.001)
def e_mae(k,vals=(1,1,1)):
    disc(k);m=max(vals);mn=min(vals)
    for i,v in enumerate(vals):L=.31*v/m;cbox(k,'gold' if v==mn else 'steel',(-.155+L/2,.066-i*.066,.016),(L,.040,.018),.003)
    cbox(k,'iron',(-.161,0,.013),(.006,.20,.012),.001)
def e_replicates(k):
    disc(k);x=np.linspace(-3.2,3.2,41)
    for v in x:h=.23*math.exp(-v*v/2);cbox(k,'gold' if abs(v)<1.96 else 'copper',(v*.052,-.10+h/2+.002,.013),(.0062,h+.004,.012),.001)
    cbox(k,'steel',(0,-.105,.012),(.35,.006,.010),.001)
# ---- shared blanks: the site writes each record onto these
def folio(k):
    for s in(-1,1):
        cbox(k,'leather',(s*.155,0,.005),(.305,.40,.008),.003);n=12;V=[];F=[]
        for i in range(n+1):
            t=i/n;x=s*(.004+.288*t);z=.010+.030*math.sin(pi*min(1,t*1.25+.12))*(1-t*.55)
            for y in(-.185,.185):V.append((x,y,z))
        F=[(2*i,2*i+2,2*i+3,2*i+1) if s>0 else (2*i,2*i+1,2*i+3,2*i+2) for i in range(n)];k.add('page'+('R' if s>0 else 'L'),V,F)
        for y,q in((-.185,1),(.185,-1)):W=[];[W.extend([(V[2*i][0],y,V[2*i][2]),(V[2*i][0],y,.008)]) for i in range(n+1)];k.add('ivory',W,[(2*i,2*i+1,2*i+3,2*i+2) if s*q>0 else (2*i,2*i+2,2*i+3,2*i+1) for i in range(n)])
        e=V[-1];k.add('ivory',[(e[0],-.185,e[2]),(e[0],.185,e[2]),(e[0],.185,.008),(e[0],-.185,.008)],[(3,1,0),(3,2,1)] if s>0 else [(0,1,3),(1,2,3)]);[cbox(k,'gold',(s*.298,q*.192,.0075),(.026,.026,.011),.002) for q in(-1,1)]
    cbox(k,'bookred',(.012,-.215,.012),(.010,.10,.0012),.0004)
def plate(k):
    cbox(k,'steel',(.34,0,0),(.56,.016,.78),.005)
    for s in(-1,1):cbox(k,'gold',(.34,s*.0095,0),(.51,.002,.73),.0008)
    for z in(-.30,.30):revolve(k,'iron',[(.0,-.045),(.062,-.045),(.062,.045),(0,.045)],20,(0,0,z));cbox(k,'iron',(.05,0,z),(.05,.022,.05),.003)
    for x in(.085,.595):
        for z in(-.365,.365):
            for s in(-1,1):revolve(k,'gunmetal',[(.008,0),(.008,.003),(.005,.005),(0,.005)],6,(x,s*.0085,z),rx=-s*pi/2)
RING=[('graft',r_graft),('energyshield',r_energyshield),('kantora',r_kantora),('agrosmart',r_agrosmart),('vroyt',r_vroyt),('uniassist',r_uniassist),('paradigmcart',r_paradigmcart)]
APSE=[('white-lies',r_whitelies),('brain-drain',r_braindrain),('oncologic',r_oncologic),('tipping-point',r_tipping),('tei-snn',r_tei)]
AWARD=[('award-graft',a_graft),('award-sprint2pilot',a_sprint),('award-agrosmart-startup',a_startup),('award-kantora-bootcamp',a_bootcamp),('award-energyshield',a_junction),('award-cit-tech-trek',a_trek),('award-aadf',a_aadf),('award-robotech',a_robotech),('award-kantora-startup',a_third),('award-agrosmart-growth',a_growth),('award-match4research',a_match)]
EMBLEM=[('emblem-doom-f1',e_f1),('emblem-white-games',e_games),('emblem-white-replicates',e_replicates),('emblem-oncologic-recall',e_recall),('emblem-tipping-ap',e_ap),('emblem-tei-mae',e_mae)]
def build(maes):
    k=Kit()
    for n,f in [('doom',r_doom)]+RING+APSE+AWARD+EMBLEM+[('folio',folio),('plate',plate)]:
        k.region=n;k.M=np.eye(4);f(k,maes) if f is e_mae else f(k)
    return k
