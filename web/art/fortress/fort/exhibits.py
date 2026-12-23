"""The centrepiece of every project exhibit, built at full size. A part that moves on its own is a separate node with its pivot at the origin."""
from forge import *
import relics as R
from relics import base,leaf,king,prism
def part(k,name,s=1):k.region=name;return k.at(sc=s)
def e_doom(k):
    with part(k,'doom'):
        revolve(k,'iron',[(0,0),(.86,0),(.86,.05),(.82,.08),(.76,.09),(.76,.15),(.70,.18),(.30,.18),(.28,.22),(.20,.24),(.20,.44),(.26,.50),(.26,.54),(0,.54)],72);revolve(k,'gold',[(.764,.10),(.776,.12),(.764,.14)],72);bolts(k,'gunmetal',(0,0,.18),.72,30,.014,.016)
        for i in range(5):
            b=i/5*2*pi-pi/2;x,y=.56*cos(b),.56*sin(b);revolve(k,'steel',[(.135,.18),(.135,.23),(.115,.26),(.10,.26)],28,(x,y,0));revolve(k,'gold',[(.122,.255),(.128,.262),(.122,.269)],28,(x,y,0));revolve(k,'steel',[(.10,1.50),(.115,1.50),(.135,1.53),(.135,1.60)],28,(x,y,0));revolve(k,'clear',[(.092,.26),(.092,1.50)],28,(x,y,0))
            for q in range(3):c=b+q*2*pi/3+pi/3;rod(k,'steel',(x+.118*cos(c),y+.118*sin(c),.24),(x+.118*cos(c),y+.118*sin(c),1.53),.007,8)
            tube(k,'gunmetal',[(x*.80,y*.80,.21),(x*.62,y*.62,.27),(x*.46,y*.46,.40),(x*.42,y*.42,.47)],.022,10)
        revolve(k,'steel',[(.40,1.60),(.70,1.60),(.74,1.63),(.74,1.69),(.68,1.73),(.44,1.73),(.40,1.70),(.40,1.60)],72);revolve(k,'gold',[(.744,1.65),(.754,1.66),(.744,1.67)],72);bolts(k,'gunmetal',(0,0,1.73),.60,20,.014,.016)
        for i in range(10):b=i/10*2*pi;cbox(k,'iron',(.735*cos(b),.735*sin(b),1.665),(.05,.09,.10),.012,rz=b)
    with part(k,'doom_core'):
        for i,(rx,ry) in enumerate(((0,0),(pi/2,0),(pi/2,pi/2))):torus(k,'steel',(0,0,0),.215,.011,64,8,rx=rx,ry=ry)
        for i in range(6):
            d=np.zeros(3);d[i//2]=1 if i%2 else -1;rod(k,'gold',d*.205,d*.13,.012,10)
def e_oncologic(k):
    with part(k,'oncologic',3.5):R.r_oncologic(k)
def e_agrosmart(k):
    with part(k,'agrosmart',3.7):R.r_agrosmart(k)
def e_kantora(k):
    with part(k,'kantora',3.7):R.r_kantora(k)
def e_whitelies(k):
    S=4.4;arm=.125
    with part(k,'whitelies',S):
        b=base(k,.16,.04);revolve(k,'gold',[(.040,b),(.034,b+.010),(.012,b+.022),(.008,b+.12),(.012,b+.215),(.018,b+.225),(.010,b+.24),(0,b+.25)],32)
        for i in range(8):a=i/8*2*pi;cbox(k,'ivory' if i%2 else 'ebony',(.118*cos(a),.118*sin(a),b+.003),(.044,.044,.006),.001,rz=a)
    with part(k,'whitelies_beam',S):
        tube(k,'gold',[(-arm,0,0),(-arm*.5,0,.010),(0,0,.014),(arm*.5,0,.010),(arm,0,0)],.0052,10,(0,1,0));revolve(k,'gold',[(0,-.012),(.012,-.008),(.012,.008),(0,.012)],20,rx=pi/2)
        for s in(-1,1):revolve(k,'gold',[(0,-.005),(.006,0),(0,.005)],12,(s*arm,0,0))
        rod(k,'gold',(0,0,0),(0,0,-.075),.0022,8);revolve(k,'gold',[(0,-.012),(.007,0),(0,.004)],12,(0,0,-.078))
    for n,m in(('l','ivory'),('r','ebony')):
        with part(k,'whitelies_pan'+n,S):
            for q in range(3):a=q*2*pi/3+pi/6;rod(k,'gold',(0,0,0),(.052*cos(a),.052*sin(a),-.151),.0012,5)
            revolve(k,'gold',[(0,-.010),(.030,-.007),(.053,.003),(.055,.006),(.052,.005),(.030,-.003),(0,-.006)],40,(0,0,-.155));king(k,m,0,0,-.159,.56)
def e_braindrain(k):
    S=3.6;c=(0,0,.245);r=.105
    with part(k,'braindrain',S):
        b=base(k,.15,.04);revolve(k,'gold',[(.035,b),(.028,b+.012),(.010,b+.03),(.009,b+.07),(.016,b+.08),(0,b+.09)],28)
        for rx,ry,q,t in((pi/2,0,r,.0042),(pi/2,pi/2,r*.97,.0036),(.41,0,r*1.03,.0050)):torus(k,'gold',c,q,t,80,8,rx=rx,ry=ry)
        rod(k,'steel',(c[0]-.045,0,c[2]-.115),(c[0]+.045,0,c[2]+.115),.003,8)
    with part(k,'braindrain_globe',S):
        revolve(k,'gunmetal',[(0,-.062),*[(.062*cos(a),.062*sin(a)) for a in np.linspace(-pi/2+.1,pi/2-.1,26)],(0,.062)],56)
        for i in range(6):torus(k,'steel',(0,0,0),.0625,.0006,56,4,rx=pi/2,ry=0,rz=i*pi/6)
        for z in(-.04,-.02,0,.02,.04):torus(k,'steel',(0,0,z),math.sqrt(.0625**2-z*z),.0006,56,4)
def e_vroyt(k):
    with part(k,'vroyt'):
        revolve(k,'iron',[(0,0),(.90,0),(.90,.10),(.86,.13),(.80,.13),(.78,.10),(0,.10)],80);revolve(k,'gold',[(.904,.05),(.914,.06),(.904,.07)],80)
        for i in range(36):b=i/36*2*pi;cbox(k,'gold' if i%9==0 else 'steel',(.83*cos(b),.83*sin(b),.134),(.05 if i%9==0 else .028,.006,.005),.001,rz=b)
        torus(k,'steel',(0,0,.92),.92,.010,120,8,rx=.42,ry=.16)
        for q in(1.2,3.6,5.2):p=mat4(0,0,.92,0,.42,.16)@np.array([.92*cos(q),.92*sin(q),0,1]);rod(k,'steel',(p[0]*.92,p[1]*.92,.10),p[:3],.012,8)
    with part(k,'vroyt_sat'):
        cbox(k,'steel',(0,0,0),(.10,.08,.10),.008);revolve(k,'gold',[(0,0),(.045,.012),(.05,.03),(.043,.03),(0,.012)],24,(0,0,-.055),rx=pi)
        for s in(-1,1):
            rod(k,'steel',(s*.05,0,0),(s*.10,0,0),.006,8);cbox(k,'enamel',(s*.20,0,0),(.20,.006,.09),.002)
            for q in range(4):cbox(k,'steel',(s*(.125+q*.05),-.004,0),(.003,.004,.088),.0008)
def e_energyshield(k):
    W,D,H,n,m=1.16,.62,.285,5,4
    with part(k,'energyshield'):
        cbox(k,'stone',(0,0,.03),(1.42,.92,.06),.012);cbox(k,'iron',(0,0,.075),(1.30,.80,.03),.008)
        z0=.09
        for f in range(n):
            z=z0+f*H;cbox(k,'stone',(0,0,z+.012),(W+.05,D+.05,.024),.005);cbox(k,'dark',(0,.03,z+H/2),(W-.10,D-.14,H-.03),.004)
            for i in range(m+1):x=-W/2+i*W/m;cbox(k,'stone',(x,-D/2+.02,z+H/2+.012),(.055,.075,H-.024),.006);cbox(k,'stone',(x,D/2-.02,z+H/2+.012),(.055,.075,H-.024),.006)
            for i in range(m):
                x=-W/2+(i+.5)*W/m;cbox(k,'stone',(x,-D/2+.02,z+.055),(W/m-.05,.05,.065),.004);cbox(k,'iron',(x,-D/2-.035,z+.030),(W/m-.06,.10,.012),.003)
                for q in range(7):rod(k,'iron',(x-.10+q*.0333,-D/2-.078,z+.034),(x-.10+q*.0333,-D/2-.078,z+.105),.0026,5)
                rod(k,'iron',(x-.105,-D/2-.078,z+.107),(x+.105,-D/2-.078,z+.107),.004,6)
            for s in(-1,1):cbox(k,'stone',(s*W/2,0,z+H/2+.012),(.05,D,H-.024),.006)
        z=z0+n*H;cbox(k,'stone',(0,0,z+.02),(W+.10,D+.10,.04),.008);cbox(k,'iron',(-.30,.08,z+.11),(.28,.22,.14),.01);cbox(k,'gunmetal',(.22,.10,z+.075),(.18,.18,.07),.01)
        rod(k,'steel',(.42,.12,z+.04),(.42,.12,z+.42),.007,8);[rod(k,'steel',(.42-.09+q*.02,.12,z+.24+q*.06),(.42+.09-q*.02,.12,z+.24+q*.06),.004,6) for q in range(3)]
        for s in(-1,1):tube(k,'copper',[(s*(W/2+.05),-.10,z0),(s*(W/2+.05),-.10,z-.02),(s*(W/2-.05),-.10,z+.05)],.011,8)
def e_graft(k):
    with part(k,'graft',4.5):R.r_graft(k)
def e_ambulance(k):
    with part(k,'ambulance'):                              # drives towards -y
        cbox(k,'ivory',(0,.018,.052),(.050,.090,.056),.008);cbox(k,'ivory',(0,-.044,.040),(.048,.044,.032),.008);cbox(k,'dark',(0,-.040,.058),(.044,.030,.014),.004);cbox(k,'rose',(0,.018,.050),(.0512,.092,.007),.001);cbox(k,'iron',(0,0,.020),(.046,.125,.010),.003);cbox(k,'enamel',(0,-.012,.083),(.034,.010,.006),.002)
        for s in(-1,1):
            for y in(-.038,.038):revolve(k,'rubber',[(0,-.006),(.014,-.006),(.014,.006),(0,.006)],16,(s*.024,y,.014),ry=pi/2)
            cbox(k,'rose',(s*.0255,.020,.062),(.001,.022,.007),.0002);cbox(k,'rose',(s*.0255,.020,.062),(.001,.007,.022),.0002)
    with part(k,'hospital'):
        cbox(k,'stone',(0,0,.012),(.17,.15,.024),.004);cbox(k,'ivory',(0,.01,.085),(.13,.10,.13),.005);cbox(k,'ivory',(-.035,.012,.17),(.055,.08,.06),.004)
        for z in(.05,.08,.11):cbox(k,'dark',(.0,-.041,z),(.11,.002,.014),.0005)
        for a,b in((.012,.040),(.040,.012)):cbox(k,'rose',(-.035,-.030,.172),(a,.006,b),.001)
def e_tei(k):
    with part(k,'tei',4.3):R.r_tei(k)
def e_tipping(k):
    S=4.4
    with part(k,'tipping',S):b=base(k,.17,.035);k.add('steel',*prism([(-.045,b),(.045,b),(.006,b+.10),(-.006,b+.10)],-.03,.03));revolve(k,'gold',[(0,-.034),(.009,-.034),(.009,.034),(0,.034)],20,(0,0,b+.103),rx=pi/2)
    with part(k,'tipping_beam',S):
        cbox(k,'wood',(0,0,.006),(.31,.066,.010),.002)
        for i in range(20):
            for j in(0,1):
                if (i+j)%2:pbox(k,'gold',(-.147+i*.0155,-.0335,.0035+j*.0050),(.0150,.0012,.0050))
        for x,n in((-.115,2),(-.075,1),(.085,5),(.120,7)):
            for q in range(n):revolve(k,'gold' if x>0 else 'copper',[(0,0),(.0165,0),(.0175,.001),(.0175,.0036),(.0165,.0046),(.0145,.0046),(.0140,.0040),(0,.0040)],32,(x+.0008*(q%2),.0008*(q%3),.011+q*.0047))
def e_uniassist(k):
    with part(k,'uniassist',3.7):R.r_uniassist(k)
def e_paradigmcart(k):
    S=3.9
    with part(k,'paradigmcart',S):R.r_paradigmcart(k,shaft=False)
    with part(k,'paradigmcart_shaft',S):rod(k,'steel',(-.135,0,0),(.135,0,0),.007,14);gear(k,'gold',(.150,0,0),.040,24,.006,.012,ry=pi/2);gear(k,'steel',(-.150,0,0),.030,18,.005,.012,ry=pi/2)
def build():
    k=Kit()
    for n,f in list(globals().items()):
        if n.startswith('e_'):f(k)
    return k
# Which nodes stand on which plinth when the rooms are lit, so the baked shadows match: node, height above the plinth top.
CAST={'doom':[('doom',0),('doom_core',.82)],'oncologic':[('oncologic',0)],'agrosmart':[('agrosmart',0)],'kantora':[('kantora',0)],'white-lies':[('whitelies',0),('whitelies_beam',1.18)],'brain-drain':[('braindrain',0),('braindrain_globe',.88)],'vroyt':[('vroyt',0)],'energyshield':[('energyshield',0)],'graft':[('graft',0)],'smart-ambulance':[],'uniassist':[('uniassist',0)],'paradigmcart':[('paradigmcart',0),('paradigmcart_shaft',.89)],'tei-snn':[('tei',0)],'tipping-point':[('tipping',0),('tipping_beam',.61)]}
