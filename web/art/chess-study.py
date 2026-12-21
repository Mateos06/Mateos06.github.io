"""Render the original editorial still for the first-move study using Blender."""
import bpy
import math
import sys
from mathutils import Vector
from math import sin, cos, tau

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
def finish(name,color,metal,rough):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    bs=m.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value=(*color,1)
    bs.inputs['Metallic'].default_value=metal
    bs.inputs['Roughness'].default_value=rough
    return m
ivory=finish('Satin ivory ceramic',(.85,.74,.57),.16,.22)
gold=finish('Champagne metal',(.53,.31,.12),.86,.23)
ebony=finish('Oxidized bronze',(.084,.058,.042),.78,.27)
light=finish('Stone squares',(.38,.29,.23),.08,.42)
dark=finish('Burgundy squares',(.083,.023,.033),.39,.36)
def cube(name,pos,dimensions,material,bevel):
    bpy.ops.mesh.primitive_cube_add(size=1,location=pos)
    obj=bpy.context.object;obj.name=name;obj.dimensions=dimensions
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    obj.data.materials.append(material)
    mod=obj.modifiers.new('Machined edges','BEVEL');mod.width=bevel;mod.segments=3
    obj.modifiers.new('Flat planes','WEIGHTED_NORMAL')
    return obj
def turn(name, profile, pos, material):
    count=80;verts=[];faces=[]
    for z,r in profile:
        verts.extend((r*cos(tau*i/count),r*sin(tau*i/count),z) for i in range(count))
    for i in range(len(profile)-1):
        for j in range(count):
            a=i*count+j;b=i*count+(j+1)%count
            faces.append((a,b,b+count,a+count))
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update()
    obj=bpy.data.objects.new(name,mesh);scene.collection.objects.link(obj);obj.location=pos
    obj.data.materials.append(material)
    for face in mesh.polygons:face.use_smooth=True
    mod=obj.modifiers.new('Turned fillets','BEVEL');mod.width=.014;mod.segments=3
    return obj
for x in range(-4,4):
    for y in range(-4,4):cube('Inset board square',(x+.5,y+.5,-.09),(.992,.992,.18),dark if (x+y)%2 else light,.009)
base=[(0,.01),(0,.35),(.045,.38),(.11,.38),(.15,.34),(.18,.33),(.2,.34),(.235,.32),(.3,.245),(.38,.195),(.53,.16),(.66,.146)]
def piece(x,y,king,white):
    m=ivory if white else ebony;pos=(x+.5,y+.5,0)
    upper=[(.91,.134),(1.18,.17),(1.23,.24),(1.29,.27),(1.34,.23),(1.39,.19),(1.43,.23),(1.48,.235),(1.51,.19),(1.62,.16),(1.69,.19),(1.73,.18),(1.75,0)] if king else [(.68,.22),(.73,.23),(.78,.17),(.81,.12)]
    turn('Royal standard' if king else 'Pawn',base+upper,pos,m)
    turn('Inlaid brass collar',[(.09,.381),(.109,.381)],pos,gold)
    if king:
        cube('Cross upright',(pos[0],pos[1],1.91),(.11,.11,.39),gold,.018)
        cube('Cross bar',(pos[0],pos[1],1.98),(.31,.112,.10),gold,.019)
    else:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=56,ring_count=32,radius=.215,location=(pos[0],pos[1],.986))
        obj=bpy.context.object;obj.data.materials.append(m)
        for f in obj.data.polygons:f.use_smooth=True
for x,y,k,w in [(-1,0,True,True),(0,-1,False,True),(-2,-1,False,True),(-1,-2,False,True),(1,2,True,False),(0,2,False,False),(1,1,False,False),(2,1,False,False)]:piece(x,y,k,w)
def aim(obj,p):obj.rotation_euler=(Vector(p)-obj.location).to_track_quat('-Z','Y').to_euler()
def softbox(name,loc,color,power,size):
    bpy.ops.object.light_add(type='AREA',location=loc);obj=bpy.context.object;obj.name=name;obj.data.energy=power;obj.data.color=color;obj.data.size=size;aim(obj,(0,0,.6))
softbox('Large window',(-3,-4,7),(1,.91,.80),680,5)
softbox('Overhead strip',(1,4,5),(1,.82,.63),890,3)
softbox('Soft fill',(5,-1,2),(.91,.94,1),190,4)
scene.world=bpy.data.worlds.new('Ambient');scene.world.use_nodes=True;scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.19,.15,.13,1)
bpy.ops.object.camera_add(location=(4,-7,4.8));cam=bpy.context.object;aim(cam,(-.35,.35,.85));cam.data.lens=64;scene.camera=cam
cam.data.dof.use_dof=True;cam.data.dof.focus_distance=(Vector((-.5,.5,.95))-cam.location).length;cam.data.dof.aperture_fstop=4
scene.render.engine='CYCLES';scene.cycles.samples=28;scene.cycles.use_denoising=True;scene.render.resolution_x=1100;scene.render.resolution_y=860;scene.render.resolution_percentage=100
scene.render.filepath=sys.argv[-1];bpy.ops.render.render(write_still=True)
