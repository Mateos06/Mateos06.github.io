"""Shared looks: the same names are recreated as real-time materials on the site."""
import bpy,mathutils
def MATS(ph):
    R={}
    def tex(name,suffix,cs):
        f=f'{ph}/{name}_{suffix}.jpg';im=bpy.data.images.load(f,check_existing=True);im.colorspace_settings.name=cs;return im
    def mk(n,t=None,tint=(1,1,1),rough=(1,0),metal=None,scale=1,color=None,emit=None,smooth=38,nstr=1,alpha=1):
        m=bpy.data.materials.new(n);m.use_nodes=True;nt=m.node_tree;L=nt.links;b=nt.nodes['Principled BSDF'];new=nt.nodes.new
        if t:
            d,nn,arm=new('ShaderNodeTexImage'),new('ShaderNodeTexImage'),new('ShaderNodeTexImage');d.image=tex(t,'diff','sRGB');nn.image=tex(t,'nor','Non-Color');arm.image=tex(t,'arm','Non-Color')
            mul=new('ShaderNodeVectorMath');mul.operation='MULTIPLY';mul.inputs[1].default_value=tint;L.new(d.outputs[0],mul.inputs[0]);L.new(mul.outputs[0],b.inputs['Base Color'])
            nm=new('ShaderNodeNormalMap');nm.inputs[0].default_value=nstr;L.new(nn.outputs[0],nm.inputs[1]);L.new(nm.outputs[0],b.inputs['Normal'])
            sp=new('ShaderNodeSeparateColor');L.new(arm.outputs[0],sp.inputs[0]);mr=new('ShaderNodeMath');mr.operation='MULTIPLY_ADD';mr.inputs[1].default_value=rough[0];mr.inputs[2].default_value=rough[1];mr.use_clamp=True;L.new(sp.outputs[1],mr.inputs[0]);L.new(mr.outputs[0],b.inputs['Roughness']);b.inputs['Metallic'].default_value=metal or 0
        else:
            b.inputs['Base Color'].default_value=(*(color or(.5,.5,.5)),1);b.inputs['Roughness'].default_value=rough[1] or .5;b.inputs['Metallic'].default_value=metal or 0
        if emit:b.inputs['Emission Color'].default_value=(*emit[0],1);b.inputs['Emission Strength'].default_value=emit[1]
        if alpha<1:b.inputs['Transmission Weight'].default_value=1;b.inputs['Roughness'].default_value=.02;b.inputs['IOR'].default_value=1.1
        R[n]=dict(m=m,scale=scale,smooth=smooth);return m
    mk('wall','medieval_blocks_03',(.34,.355,.36),(1,.0),scale=1/2.6);mk('stone','grey_plaster_02',(.30,.31,.315),(.9,.05),scale=1/1.6);mk('web','grey_plaster_02',(.24,.25,.255),(1,.05),scale=1/2.4,smooth=50)
    mk('floor','granite_tile',(.17,.185,.185),(.55,.05),scale=1/2.4,nstr=.6)
    mk('steel','metal_plate_02',(.80,.82,.83),(.6,.14),1,scale=1/1.1);mk('gunmetal','metal_plate_02',(.30,.32,.33),(.6,.16),1,scale=1/.9);mk('iron','metal_plate_02',(.17,.175,.18),(.7,.2),1,scale=1/1.0);mk('gold','metal_plate_02',(.98,.70,.30),(.5,.14),1,scale=1/.5)
    mk('velvet','velour_velvet',(.022,.20,.095),(1,.1),scale=1/.6);mk('wood','metal_plate_02',(.085,.055,.036),(.6,.25),0,scale=1/.8);mk('leather',color=(.045,.026,.016),rough=(0,.6));mk('bookdark',color=(.018,.019,.020),rough=(0,.62));mk('bookred',color=(.055,.016,.014),rough=(0,.6))
    mk('dark',color=(.004,.005,.005),rough=(0,.5));mk('rubber',color=(.012,.013,.013),rough=(0,.55))
    mk('glass',color=(.01,.05,.03),rough=(0,.2),emit=((.10,.72,.36),1.5));mk('conduit',color=(.01,.05,.03),rough=(0,.15),emit=((.12,.85,.42),2.2));mk('glasspipe',color=(.02,.09,.05),rough=(0,.08),emit=((.12,.8,.4),.9));mk('led',color=(0,0,0),rough=(0,.4),emit=((.15,1,.5),5));mk('ledgold',color=(0,0,0),rough=(0,.4),emit=((1,.62,.2),5))
    mk('lamp',color=(1,.7,.4),rough=(0,.4),emit=((1,.56,.22),22));mk('ember',color=(.05,.02,.01),rough=(0,.9),emit=((1,.33,.07),9));mk('clear',color=(.75,.95,.85),rough=(0,.03),alpha=.2)
    return R
LIGHTS=[]
def lights(sc,scale=1):
    LIGHTS.clear()
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.10,.16,.15,1);w.node_tree.nodes['Background'].inputs[1].default_value=.0
    def area(p,t,sx,sy,e,c):
        l=bpy.data.lights.new('a','AREA');l.shape='RECTANGLE';l.size=sx;l.size_y=sy;l.energy=e*scale;l.color=c;l.use_shadow=True;o=bpy.data.objects.new('a',l);sc.collection.objects.link(o);o.location=p;LIGHTS.append([*p,e*.5,*c]);o.rotation_euler=(mathutils.Vector(t)-mathutils.Vector(p)).to_track_quat('-Z','Y').to_euler()
    def point(p,e,c,r=.12):
        l=bpy.data.lights.new('p','POINT');l.energy=e*scale;l.color=c;l.shadow_soft_size=r;o=bpy.data.objects.new('p',l);sc.collection.objects.link(o);o.location=p;LIGHTS.append([*p,e*.32,*c])
    def spot(p,t,e,c,ang=.9,r=.15,bl=.6):
        l=bpy.data.lights.new('s','SPOT');l.energy=e*scale;l.color=c;l.spot_size=ang;l.spot_blend=bl;l.shadow_soft_size=r;o=bpy.data.objects.new('s',l);sc.collection.objects.link(o);o.location=p;LIGHTS.append([*p,e*.35,*c]);o.rotation_euler=(mathutils.Vector(t)-mathutils.Vector(p)).to_track_quat('-Z','Y').to_euler()
    E=(.58,1,.77);C=(.72,.92,1);W=(1,.60,.29)
    for i in range(6):
        y=-12.5+5*i
        area((4.95,y,10.2),(-3.5,y+1.2,0),2.2,4.2,150,E);area((-4.95,y,10.2),(3.5,y+1.2,0),2.2,4.2,95,(.62,1,.86))
    area((0,14.9,9.75),(0,2,0),5.2,5.2,620,E);spot((0,5.5,11.5),(0,11.6,1.6),1500,(1,.93,.82),.5,.3);spot((0,-2.5,12),(0,-8,0),800,C,.55,.35)
    for y in(-7.5,2.5):point((0,y,6.7),150,W,.9)
    for x,y in((-3.75,-12.4),(3.75,-12.4),(-3.75,7.3),(3.75,7.3)):point((x,y,1.62),62,(1,.45,.14),.16)
    for s in(-1,1):
        for c in(-7.5,-2.5,2.5,7.5):area((s*11.4,c,4.05),(s*7,c,.4),1.1,2.2,150,(.64,1,.82))
        for y in(-5,5):spot((s*7.4,y,6.2),(s*8.5,y,.6),1350,(1,.87,.70),1.45,.25);point((s*6.6,y+3.6,3.6),70,W,.2)
    point((-8.75,5,2.5),170,(.35,1,.6),.35)
    for x,y in((-5,19.2),(-5,23.5),(-5,27.8),(0,19.4),(5,23.5),(5,27.8)):point((x,y,2.62),46,W,.10)
    for j in range(3):point((7.75,19.17+4.333*j,2.62),30,W,.09)
    area((0,29.5,2.9),(0,24,.6),2.0,2.8,95,E)
    for x in(-5,5):area((x,29.5,2.6),(x,25,.6),.9,2.0,36,E)
    spot((0,21.2,4.9),(0,23.5,1.2),260,(1,.95,.86),.55,.12)
    for i in range(5):spot((-3.6+1.8*i,26.9,4.6),(-3.55+1.775*i,28.6,1.1),62,(1,.94,.84),.42,.08)
    for i in range(5):point((-4.93,19.4+2.15*i,1.58),5,W,.04)
    spot((0,19.6,4.6),(0,17.1,2.0),130,(1,.9,.76),.95,.12)
