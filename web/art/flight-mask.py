"""Build the original Vesper optical helmet from measured transverse sections (metres)."""
import bpy, math
from pathlib import Path
from mathutils import Vector
from math import sin, cos, radians, pi
root = Path(__file__).resolve().parents[2]
source = root/'asset-sources/models/vesper'
public = root/'assets/models/mechanical-helmet'
for folder in (source, public):
    folder.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
def mat(name, color, metallic, rough, light=0):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*color,1)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    for key,v in [('Base Color',(*color,1)),('Metallic',metallic),('Roughness',rough),('Emission Color',(*color,1)),('Emission Strength',light)]:
        b.inputs[key].default_value = v
    return m
paint=mat('Oxblood / fired lacquer',(.22,.021,.039),.73,.26)
gold=mat('Electrum / satin milled',(.58,.38,.19),.85,.31)
ti=mat('Titanium / vapour honed',(.25,.24,.23),.86,.31)
black=mat('Graphite / woven seal',(.018,.023,.025),.33,.46)
glass=mat('Optical carrier / smoked',(.017,.025,.029),.76,.17)
ivory=mat('Porcelain / isolation',(.65,.59,.48),.21,.33)
lamp=mat('Optical phosphor / warm white',(1,.77,.47),.14,.24,4)
def parent(name,p=None):
    o=bpy.data.objects.new(name,None);scene.collection.objects.link(o);o.parent=p;return o
base=parent('VESPER')
car=parent('Optics_trunnion',base);car.location=(0,.009,.144)
def mount(o,p):
    o.parent=p
    if p==car: o.location-=car.location
def mesh(name,vs,fs,m,p=base,shell=False):
    data=bpy.data.meshes.new(name);data.from_pydata(vs,[],fs);data.update()
    o=bpy.data.objects.new(name,data);scene.collection.objects.link(o);mount(o,p);o.data.materials.append(m)
    for f in data.polygons:f.use_smooth=True
    uv=data.uv_layers.new()
    for lp in data.loops:
        v=data.vertices[lp.vertex_index].co;uv.data[lp.index].uv=(.5+math.atan2(v.x,-v.y)/(2*pi),v.z/.32)
    if shell:
        mod=o.modifiers.new('Returned panel lip','SOLIDIFY');mod.thickness=.0016
        mod=o.modifiers.new('Machined perimeter','BEVEL');mod.width=.0008;mod.segments=3
        o.modifiers.new('Weighted corner normals','WEIGHTED_NORMAL')
    return o
# z, half width, front depth, rear depth, axial shift
levels=[(.018,.045,.061,.058,-.018),(.039,.071,.096,.065,-.013),(.071,.088,.101,.099,-.004),(.112,.102,.102,.115,0),(.156,.109,.100,.124,0),(.204,.108,.105,.123,0),(.241,.104,.101,.113,.002),(.271,.089,.085,.100,.004),(.291,.069,.069,.083,.004),(.309,.044,.047,.058,.006),(.319,.016,.019,.024,.006),(.321,.002,.003,.003,.006)]
def point(a,z,offset=0):
    for low,high in zip(levels,levels[1:]):
        if z<=high[0]+1e-7:break
    t=max(0,min(1,(z-low[0])/(high[0]-low[0])))
    w,f,b,c=[u+(v-u)*t for u,v in zip(low[1:],high[1:])]
    a=radians(a);s=sin(a);h=cos(a)
    return ((w+offset)*math.copysign(abs(s)**.86,s),c-(offset+(f if h>=0 else b))*math.copysign(abs(h)**.80,h),z)
def patch(name,angles,bottom,top,matl,offset=.002,p=base,rows=8):
    vs=[];fs=[]
    for j in range(rows+1):
        for a in angles:
            vs.append(point(a,bottom(a)+(top(a)-bottom(a))*j/rows,offset))
    n=len(angles)
    for j in range(rows):
        for i in range(n-1):
            k=j*n+i;fs.append((k,k+1,k+n+1,k+n))
    return mesh(name,vs,fs,matl,p,True)
def span(x,y,n):return [x+(y-x)*i/n for i in range(n+1)]
def fixed(x):return lambda a:x
def brow(a):return .167+.019*min(abs(a)/50,1)-.013*max(0,(abs(a)-42)/40)
def jaw(a):return .034+.052*(abs(a)/85)**1.25
def cheek(a):return .100-.014*math.sin(min(abs(a)/80,1)*pi)
patch('Pressure liner / closed crown',span(-180,180,100),fixed(.020),fixed(.320),black,-.002,rows=45)
for side in [-1,1]:
    def A(lo,hi,n):return sorted(side*x for x in span(lo,hi,n))
    suffix=' port' if side==-1 else ' starboard'
    patch('Crown shell'+suffix,A(1.2,123,33),lambda a:brow(a)+.033,lambda a:.318-.006*(abs(a)/123),paint,.002,rows=26)
    patch('Temporal return'+suffix,A(66,133,18),lambda a:.074+.010*cos(radians(a)),lambda a:brow(a)+.030,paint,.003)
    patch('Forehead skid'+suffix,A(2,20,8),lambda a:brow(a)+.041,lambda a:.309-.001*abs(a-10*side),paint,.005)
    patch('Optical sun hood'+suffix,A(1.0,64,28),lambda a:brow(a)+.005,lambda a:brow(a)+.031,gold,.006,car)
    patch('Optical carrier'+suffix,A(2,64,25),lambda a:brow(a)-.018,lambda a:brow(a)+.003,glass,.004,car)
    patch('Sensor light guide'+suffix,A(7,52,19),lambda a:brow(a)-.009,lambda a:brow(a)-.005,lamp,.006,car,2)
    patch('Malar armour'+suffix,A(17,64,20),lambda a:cheek(a)+.003+.015*(abs(a)-17)/47,lambda a:brow(a)-.021,gold,.0035,car)
    patch('Mandible runner'+suffix,A(1.4,78,21),jaw,lambda a:cheek(a)-.005,paint,.004)
    patch('Jaw chamfer'+suffix,A(8,75,19),lambda a:jaw(a)+.004,lambda a:jaw(a)+.008,ti,.006)
    for k in range(5):
        patch('Intake louvre %02d'%k+suffix,A(20,57,12),lambda a:cheek(a)-.003+k*.0024,lambda a:cheek(a)-.0019+k*.0024,black,.006,rows=1)
patch('Bridge / ceramic sensor spine',span(-14,14,13),lambda a:.091+.013*abs(a)/14,lambda a:.153-.013*abs(a)/14,ti,.009,car)
for side in (-1,1):
    for i in range(4):
        ang=sorted(side*x for x in span(2,11,7))
        patch('Nasal manifold slot '+str(side)+' / '+str(i),ang,lambda a:.105+i*.006+.00032*abs(a),lambda a:.107+i*.006+.00032*abs(a),black,.0109,car,rows=1)
    for i in range(3):
        ang=sorted(side*x for x in span(37,52,9))
        patch('Brow service etch '+str(side)+' / '+str(i),ang,lambda a:.226+i*.003+.00030*abs(a),lambda a:.227+i*.003+.00030*abs(a),ti,.0033,rows=1)
for i in range(4):
    patch('Occipital segmented plate %02d'%i,span(124,236,32),fixed(.070+i*.046),fixed(.112+i*.046),paint if i!=0 else ti,.003,rows=8)
def disk(name,x,y,z,rad,depth,m,axis=True,verts=48):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts,radius=rad,depth=depth,location=(x,y,z),rotation=(0,pi/2,0) if axis else (0,0,0))
    o=bpy.context.object;o.name=name;o.parent=base;o.data.materials.append(m)
    mod=o.modifiers.new('Turned edge','BEVEL');mod.width=.00085;mod.segments=2
    o.modifiers.new('Corner normals','WEIGHTED_NORMAL');return o
for side in [-1,1]:
    for n,(rad,delta,m) in enumerate([(.042,0,black),(.038,.004,gold),(.036,.006,ti),(.030,.008,paint),(.017,.010,black),(.012,.011,ti)]):
        disk('Temporal pivot '+str(side)+' / '+str(n),side*(.109+delta),.010,.150,rad,.004,m)
    for j in range(6):
        a=j*pi/3;disk('Captive socket '+str(side)+' / '+str(j),side*.117,.010+.0335*cos(a),.15+.0335*sin(a),.002,.0018,black,verts=6)
for i in range(4):disk('Collar bellows '+str(i),0,.005,.006+i*.005,.061+i*.001,.004,black if i<3 else ti,False)
# The seal unseats forward before the brow lifts around its physical trunnion.
def action(obj,name,poses):
    obj.animation_data_clear()
    for f,slide,pitch in poses:
        obj.location=(0,.009-slide,.144);obj.rotation_euler.x=radians(pitch)
        obj.keyframe_insert(data_path='location',frame=f);obj.keyframe_insert(data_path='rotation_euler',frame=f)
    a=obj.animation_data.action;a.name=name;obj.animation_data.action=None
    return a
poses=[(1,0,0),(11,.012,0),(44,.015,-57)]
actions=[action(car,'FACEPLATE_OPEN',poses),action(car,'FACEPLATE_CLOSE',[(45-f,s,v) for f,s,v in poses])]
for a in actions:
    tr=car.animation_data.nla_tracks.new();tr.name=a.name;tr.strips.new(a.name,1,a);tr.mute=True
car.location=(0,.009,.144);car.rotation_euler.x=0
scene.render.fps=24
scene.unit_settings.system='METRIC'
def aim(o,t):o.rotation_euler=(Vector(t)-o.location).to_track_quat('-Z','Y').to_euler()
def area(name,loc,color,energy,size):
    bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.name=name;o.data.color=color;o.data.energy=energy;o.data.shape='DISK';o.data.size=size;aim(o,(0,0,.16))
area('Silk / key',(-.42,-.45,.58),(1,.90,.76),8,.38)
area('Broad fill',(.26,-.37,.31),(.80,.85,1),4,.29)
area('Top strip',(.19,.27,.53),(1,.86,.66),12,.24)
area('Rim / left',(-.4,.16,.25),(1,.74,.60),6,.22)
bpy.ops.object.camera_add(location=(.39,-.66,.33));cam=bpy.context.object;cam.data.lens=73;aim(cam,(0,0,.162));scene.camera=cam;cam.data.clip_start=.01
scene.world=bpy.data.worlds.new('Graphite cyclorama');scene.world.color=(.07,.07,.07)
scene.render.engine='CYCLES';scene.cycles.samples=18;scene.cycles.use_denoising=True
scene.render.resolution_x=720;scene.render.resolution_y=720;scene.render.resolution_percentage=100
bpy.ops.object.select_all(action='DESELECT')
for o in [base,*base.children_recursive]:o.select_set(True)
def export(name):
    bpy.ops.export_scene.gltf(filepath=str(public/name),use_selection=True,export_animations=True,export_animation_mode='NLA_TRACKS',export_force_sampling=True,export_apply=True,export_draco_mesh_compression_enable=True,export_draco_mesh_compression_level=6,export_draco_position_quantization=14)
export('vesper.glb')
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(source/'vesper.blend'))
scene.render.filepath=str(source/'three-quarter.png');bpy.ops.render.render(write_still=True)
for o in base.children_recursive:
    if o.type=='MESH' and len(o.data.polygons)>60:
        dec=o.modifiers.new('Gallery mobile reduction','DECIMATE');dec.ratio=.46
export('vesper-mobile.glb')
