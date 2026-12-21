"""Render the transparent original AUREL poster from its supplied .blend scene."""
import sys
import bpy
from mathutils import Vector

scene = bpy.context.scene
scene.frame_set(scene.frame_current)
bpy.data.objects['Studio / seamless charcoal'].hide_render = True
scene.render.film_transparent = True
scene.render.resolution_x = scene.render.resolution_y = 1080
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGBA'
scene.cycles.samples = 18
scene.cycles.use_denoising = True
camera = scene.camera
camera.data.type = 'ORTHO'
camera.data.ortho_scale = 5.28
camera.location = (3.2, -3.05, 7.4)
direction = Vector((0, 0, .46)) - camera.location
camera.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()
camera.rotation_euler.rotate_axis('Z', .25)
scene.render.filepath = sys.argv[-1]
bpy.ops.render.render(write_still=True)
