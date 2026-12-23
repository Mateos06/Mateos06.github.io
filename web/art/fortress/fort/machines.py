"""Moving parts of the stations. Each object is authored about its own pivot."""
from forge import *
def scanner(k):                                               # rides the rails of the distribution bed; spans x
    for s in(-1,1):
        cbox(k,'iron',(s*1.36,0,.075),(.16,.42,.10),.02);cbox(k,'steel',(s*1.36,0,.30),(.09,.16,.42),.018)
        for q in(-1,1):revolve(k,'gunmetal',[(0,-.03),(.045,-.03),(.045,.03),(0,.03)],20,(s*1.36,q*.13,.045),ry=pi/2)
    pts=[(-1.36,0,.46),(-1.30,0,.60),(-1.12,0,.68),(1.12,0,.68),(1.30,0,.60),(1.36,0,.46)];sweep(k,'steel',pts,[(-.07,-.045),(-.07,.045),(.07,.045),(.07,-.045)],(0,1,0))
    cbox(k,'gunmetal',(0,0,.60),(2.26,.13,.08),.018);pbox(k,'phosphor',(0,0,.556),(2.20,.022,.006))
    for i in range(13):revolve(k,'gold',[(.018,0),(.018,.03),(.010,.04),(0,.04)],12,(-1.02+i*.17,0,.725))
def vaultdoor(k):                                             # hinge at x=-1.02; faces -y
    M=k.M;k.M=M@mat4(1.02,0,0)
    revolve(k,'steel',[(0,-.02),(.90,-.02),(.98,.0),(.98,.10),(.92,.13),(.80,.13),(.77,.10),(.42,.10),(.40,.14),(.30,.16),(0,.16)],72,rx=pi/2)
    torus(k,'gold',(0,-.135,0),.86,.012,72,8,rx=pi/2);bolts(k,'gunmetal',(0,-.128,0),.86,20,.030,.03,rx=pi/2)
    for i in range(8):b=i/8*2*pi;cbox(k,'gunmetal',(.60*cos(b),-.12,.60*sin(b)),(.32,.06,.07),.014,ry=-b)
    for i in range(12):b=i/12*2*pi+.1;revolve(k,'steel',[(.034,.0),(.034,.10),(0,.10)],16,(.94*cos(b),-.05,.94*sin(b)),rx=0,ry=pi/2-b)
    for z in(-.42,.42):revolve(k,'iron',[(0,-.11),(.055,-.11),(.055,.11),(0,.11)],20,(-1.02,0,z));cbox(k,'iron',(-.94,-.04,z),(.20,.10,.15),.02)
    k.M=M
def wheel(k):                                                 # vault hand wheel
    torus(k,'gold',(0,0,0),.27,.020,48,10,rx=pi/2);revolve(k,'steel',[(0,0),(.075,0),(.075,.05),(.05,.07),(0,.075)],28,(0,.02,0),rx=pi/2)
    for i in range(5):b=i/5*2*pi;rod(k,'steel',(0,-.01,0),(.27*cos(b),0,.27*sin(b)),.013,10)
def lever(k):
    revolve(k,'steel',[(0,-.05),(.045,-.05),(.045,.05),(0,.05)],24,rx=pi/2);rod(k,'steel',(0,0,0),(0,0,.40),.016,12);revolve(k,'enamel',[(0,-.05),(.026,-.045),(.034,0),(.026,.05),(0,.055)],24,(0,0,.44));revolve(k,'gold',[(.020,0),(.030,.004),(.020,.012)],20,(0,0,.385))
def gimbal(k,R,t,m):
    n=64;a=np.arange(n)/n*2*pi;tube(k,m,np.stack([R*np.cos(a),R*np.sin(a),0*a],1),t,10,(0,0,1),True)
    for s in(-1,1):revolve(k,'gold',[(0,-.018),(.014,-.012),(.014,.012),(0,.018)],14,(s*R,0,0),ry=pi/2)
    for i in range(36):b=i/36*2*pi;cbox(k,'gold' if i%9==0 else 'gunmetal',(R*cos(b),R*sin(b),t*1.02),(t*(1.6 if i%9 else 2.6),.0025,.0016),.0004,rz=b)
def pistonhead(k):
    revolve(k,'steel',[(0,0),(.105,0),(.112,.01),(.112,.05),(.105,.06),(.05,.066),(0,.066)],36);torus(k,'gold',(0,0,.030),.113,.006,40,8)
def iris(k):                                                  # one blade of the portal aperture, pivot at the rim, closes across the centre
    n=20;R=1.0;V=[];o=[(R*cos(a),R*sin(a)) for a in np.linspace(-.12,.98,n)];i=[(p[0]*(1-t)+(-.05)*t+.30*sin(pi*t)*.5,p[1]*(1-t)*.98-.02*t+.12*sin(pi*t)) for t,p in((q/(n-1),(R*cos(.98),R*sin(.98))) for q in range(n))];j=[((-.05)*(1-t)+R*cos(-.12)*t+.02*sin(pi*t),(-.02)*(1-t)+R*sin(-.12)*t-.20*sin(pi*t)) for t in(q/(n-1) for q in range(n))]
    P=o+i[1:]+j[1:-1];m=len(P);z=.006;k.add('gunmetal',[(x-1,y,-z) for x,y in P]+[(x-1,y,z) for x,y in P],[tuple(reversed(range(m))),tuple(range(m,2*m))]+[(q,(q+1)%m,(q+1)%m+m,q+m) for q in range(m)])
    tube(k,'steel',[(x-1,y,z) for x,y in o],.010,6);tube(k,'gold',[(x-1,y,z+.001) for x,y in j],.0035,5);revolve(k,'steel',[(0,0),(.035,0),(.035,.012),(.022,.018),(0,.018)],18,(-.045,.03,z))
def build():
    k=Kit()
    for n,f in(('scanner',scanner),('vaultdoor',vaultdoor),('wheel',wheel),('lever',lever),('pistonhead',pistonhead),('iris',iris),('gimbalA',lambda k:gimbal(k,.40,.011,'steel')),('gimbalB',lambda k:gimbal(k,.33,.009,'gold')),('gimbalC',lambda k:gimbal(k,.26,.008,'steel'))):k.region=n;k.M=np.eye(4);f(k)
    return k
