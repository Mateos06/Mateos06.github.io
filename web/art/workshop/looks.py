"""Workshop looks and lights. The same material names are recreated as real-time materials on the site."""
import bpy,math,mathutils
def MATS(ph):
    R={}
    def tex(name,suffix,cs):
        im=bpy.data.images.load(f'{ph}/{name}_{suffix}.jpg',check_existing=True);im.colorspace_settings.name=cs;return im
    def mk(n,t=None,tint=(1,1,1),rough=(1,0),metal=0,scale=1,color=None,emit=None,smooth=38,nstr=1,clear=False):
        m=bpy.data.materials.new(n);m.use_nodes=True;nt=m.node_tree;L=nt.links;b=nt.nodes['Principled BSDF'];new=nt.nodes.new;b.inputs['Metallic'].default_value=metal
        if t:
            d,nn,arm=new('ShaderNodeTexImage'),new('ShaderNodeTexImage'),new('ShaderNodeTexImage');d.image=tex(t,'diff','sRGB');nn.image=tex(t,'nor','Non-Color');arm.image=tex(t,'arm','Non-Color')
            mul=new('ShaderNodeVectorMath');mul.operation='MULTIPLY';mul.inputs[1].default_value=tint;L.new(d.outputs[0],mul.inputs[0]);L.new(mul.outputs[0],b.inputs['Base Color'])
            nm=new('ShaderNodeNormalMap');nm.inputs[0].default_value=nstr;L.new(nn.outputs[0],nm.inputs[1]);L.new(nm.outputs[0],b.inputs['Normal'])
            sp=new('ShaderNodeSeparateColor');L.new(arm.outputs[0],sp.inputs[0]);mr=new('ShaderNodeMath');mr.operation='MULTIPLY_ADD';mr.inputs[1].default_value=rough[0];mr.inputs[2].default_value=rough[1];mr.use_clamp=True;L.new(sp.outputs[1],mr.inputs[0]);L.new(mr.outputs[0],b.inputs['Roughness'])
        else:b.inputs['Base Color'].default_value=(*(color or(.5,.5,.5)),1);b.inputs['Roughness'].default_value=rough[1]
        if emit:b.inputs['Emission Color'].default_value=(*emit[0],1);b.inputs['Emission Strength'].default_value=emit[1]
        if clear:b.inputs['Transmission Weight'].default_value=1;b.inputs['Roughness'].default_value=.0;b.inputs['IOR'].default_value=1.05
        R[n]=dict(m=m,scale=scale,smooth=smooth)
    mk('concrete','concrete_wall_007',(.300,.335,.385),(1,.0),scale=1/2.6);mk('stone','grey_plaster_02',(.30,.31,.315),(.9,.05),scale=1/1.6)
    mk('floor','brushed_concrete_04',(.105,.112,.122),(.45,.02),scale=1/2.8,nstr=.4);mk('floorstep','brushed_concrete_04',(.15,.155,.165),(.6,.10),scale=1/2.2,nstr=.5);mk('labfloor','brushed_concrete_04',(.30,.31,.32),(.45,.05),scale=1/2.8,nstr=.4);mk('deck','brushed_concrete_04',(.30,.30,.30),(.9,.1),scale=1/2.4)
    M='metal_plate_02';mk('steel',M,(.82,.84,.87),(.55,.10),1,scale=1/1.1);mk('gunmetal',M,(.30,.32,.35),(.6,.16),1,scale=1/.9);mk('iron',M,(.13,.137,.15),(.7,.2),1,scale=1/1.0);mk('gold',M,(.98,.69,.32),(.5,.14),1,scale=1/.5)
    mk('wood',M,(.235,.125,.065),(.5,.30),0,scale=1/.8,nstr=.5);mk('velvet','velour_velvet',(.022,.20,.095),(1,.1),scale=1/.6)
    for n,c,r,q in(('white',(.52,.54,.56),.42,0),('ebony',(.016,.016,.018),.24,0),('gloss',(.010,.013,.018),.10,0),('leather',(.050,.026,.016),.6,0),('red',(.26,.014,.016),.28,0),('copper',(.62,.30,.16),.34,1),('dark',(.005,.005,.006),.5,0),('soil',(.030,.019,.012),.95,0),('leaf',(.045,.16,.040),.5,0),('screen',(.01,.02,.03),.2,0)):mk(n,color=c,rough=(0,r),metal=q,emit=((.18,.55,.8),.7) if n=='screen' else None)
    for n,c,e in(('cool',(.45,.82,1),7),('coolpipe',(.40,.80,1),3),('coolled',(.45,.85,1),4),('warm',(1,.66,.36),9),('warmled',(1,.45,.14),4),('neutral',(1,.95,.88),9),('emerald',(.12,1,.48),5),('runway',(.55,.85,1),2.6),('softbox',(.92,.97,1),4.2)):mk(n,color=(0,0,0),rough=(0,.4),emit=(c,e))
    mk('clear',color=(.92,.97,1),clear=True)
    return R
# flat average colours for the bake: only bounce light matters there
AVG={'concrete':(.105,.107,.112),'stone':.13,'floor':(.034,.036,.040),'floorstep':.05,'labfloor':.10,'deck':.10,'steel':.24,'gunmetal':.09,'iron':.045,'gold':(.30,.20,.09),'wood':(.075,.040,.022),'velvet':(.010,.05,.028),'white':(.50,.52,.54),'ebony':.016,'gloss':.012,'leather':.03,'red':(.18,.012,.013),'copper':(.40,.20,.11),'dark':.005,'soil':.022,'leaf':(.04,.13,.035)}
DYN={'cool','coolpipe','coolled','warm','warmled','neutral','emerald','runway','softbox','clear','screen'}
LIGHTS=[]
def sky(sc):
    """dusk over the water: cold zenith, a warm band low in the west"""
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;nt=w.node_tree;new=nt.nodes.new;L=nt.links;bg=nt.nodes['Background'];g=new('ShaderNodeNewGeometry');s=new('ShaderNodeSeparateXYZ');L.new(g.outputs['Incoming'],s.inputs[0])
    m=new('ShaderNodeMath');m.operation='MULTIPLY';m.inputs[1].default_value=-1;L.new(s.outputs[2],m.inputs[0]);r=new('ShaderNodeValToRGB');L.new(m.outputs[0],r.inputs[0]);e=r.color_ramp.elements;e[0].position=0;e[0].color=(1.0,.40,.16,1);e[1].position=1;e[1].color=(.05,.10,.22,1)
    for p,c in((.05,(.95,.42,.24,1)),(.14,(.52,.33,.38,1)),(.32,(.17,.24,.42,1))):q=e.new(p);q.color=c
    L.new(r.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=1.15
def lights(sc,scale=1):
    LIGHTS.clear();sky(sc)
    def put(l,p,t,k,e,c):
        l.energy=e*scale;l.color=c;o=bpy.data.objects.new(l.name,l);sc.collection.objects.link(o);o.location=p
        if t is not None:o.rotation_euler=(mathutils.Vector(t)-mathutils.Vector(p)).to_track_quat('-Z','Y').to_euler()
        LIGHTS.append([*p,e*k,*c]);return o
    def area(p,t,sx,sy,e,c):l=bpy.data.lights.new('a','AREA');l.shape='RECTANGLE';l.size=sx;l.size_y=sy;put(l,p,t,.5,e,c)
    def point(p,e,c,r=.12):l=bpy.data.lights.new('p','POINT');l.shadow_soft_size=r;put(l,p,None,.32,e,c)
    def spot(p,t,e,c,ang=.9,r=.12,bl=.6):l=bpy.data.lights.new('s','SPOT');l.spot_size=ang;l.spot_blend=bl;l.shadow_soft_size=r;put(l,p,t,.35,e,c)
    W=(1,.68,.40);C=(.50,.80,1);N=(1,.93,.84)
    sun=bpy.data.lights.new('sun','SUN');sun.angle=.02;sun.energy=9.0*scale;sun.color=(1,.50,.22);o=bpy.data.objects.new('sun',sun);sc.collection.objects.link(o);o.rotation_euler=mathutils.Vector((1,-.42,-.235)).to_track_quat('-Z','Y').to_euler()
    # hall: two warm runs overhead, the reactor at the end, one key per station
    for s in(-1,1):
        for y in(-10.8,-6.7,-2.6,1.5,5.6,9.7):area((s*3.5,y,5.36),(s*3.5,y,0),.22,3.9,62,W)
    point((0,-15.4,3.4),60,W,.2)
    spot((-1.7,-10.0,5.3),(-3.9,-8.2,1.4),820,N,.42);spot((-6.6,-6.3,4.9),(-3.9,-8.2,1.5),520,C,.46);point((-4.4,-7.5,1.75),20,C,.3)
    point((0,10.0,2.62),420,(.42,.80,1),.45);area((0,11.86,2.62),(0,0,1.2),1.9,1.9,300,C)
    for s in(-1,1):spot((s*3.4,8.0,5.6),(s*4.7,10.6,.8),260,N,.75)
    spot((-2.4,3.0,5.7),(-5.1,4.8,.9),760,N,.62);spot((-7.0,7.4,5.4),(-5.0,4.7,1.2),480,C,.6)
    point((0,-2.6,1.55),95,C,.35);spot((0,-2.6,5.9),(0,-2.6,.9),300,C,.6)
    spot((3.0,1.9,5.6),(4.7,1.9,.9),430,N,.85);spot((3.0,-5.6,5.6),(4.6,-5.6,.9),380,N,.75);point((4.2,-6.36,1.34),12,W,.05)
    for y in(-12.7,-11.6,-10.5):spot((5.4,y,5.3),(7.6,y,1.3),760,N,.72)
    # vault: nearly dark, one white shaft on the mask, green behind it
    spot((13.0,8.6,4.7),(13.3,8.6,1.3),900,N,.52,.10);spot((10.9,7.1,4.5),(13.3,8.6,1.42),480,(1,.90,.76),.36);spot((15.8,10.6,4.3),(13.3,8.6,1.45),620,(.30,1,.60),.42);area((16.95,8.6,2.0),(13,8.6,1.4),1.9,2.8,170,(.16,1,.52))
    for y in(5.0,12.2):area((13,y,4.6),(13,8.6,0),7,.3,34,(.55,.85,.80))
    # laboratory: soft panels and one accent per instrument
    for y in(-8.6,-4.9,-1.2,2.4):area((13.1,y,4.08),(13.1,y,0),4.7,1.56,128,(.90,.96,1))
    import plan
    for i,(s,y) in enumerate(plan.RESEARCH):spot((13.1+s*1.2,y,3.9),(13.1+s*2.75,y,1.0),120,N if s>0 else C,.62,.08)
