# The writing props of the front page: pen, cap, ink bottle (one per ink) and wax seal, on transparent film.
# Run:  blender -b --factory-startup -P web/art/profile/props.py -- <output folder> [pen cap bottle seal] [--draft]
# Units are centimetres. The pen lies on the XY plane with the end of its nib exactly at the origin, so the nib's
# pixel comes from the camera, not from looking at the picture. Nothing here draws shadows or ink marks: the page does.
import bpy, json, math, os, random, sys
from mathutils import Matrix, Vector, noise
from bpy_extras.object_utils import world_to_camera_view

args = sys.argv[sys.argv.index('--') + 1:]
draft = '--draft' in args
args = [a for a in args if a != '--draft']
out = os.path.abspath(args[0])
want = args[1:] or ['pen', 'cap', 'bottle', 'seal']
os.makedirs(out, exist_ok=True)
LEAN = math.radians(35)  # from vertical, nib to the bottom left
INKS = {'blueblack': '1b2560', 'cobalt': '2343c4', 'tomato': 'ff5a36', 'emerald': '1f6f54'}


def linear(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c) + (1,)


def material(name, **sockets):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    for k, v in sockets.items():
        n.inputs[k.replace('_', ' ')].default_value = v
    return m


def mesh(name, verts, faces, mat, smooth=True):
    d = bpy.data.meshes.new(name)
    d.from_pydata(verts, [], faces)
    d.validate()
    o = bpy.data.objects.new(name, d)
    bpy.context.collection.objects.link(o)
    d.materials.append(mat)
    d.polygons.foreach_set('use_smooth', [smooth] * len(d.polygons))
    return o


def rounded(points, steps=6):
    """A profile of (radius, position, corner) with each corner turned into a small arc, so every edge catches light."""
    path = []
    for i, (r, y, c) in enumerate(points):
        p = Vector((r, y))
        if not c or i in (0, len(points) - 1):
            path.append(p)
            continue
        a, b = Vector(points[i - 1][:2]) - p, Vector(points[i + 1][:2]) - p
        c = min(c, a.length * .48, b.length * .48)
        a, b = p + a.normalized() * c, p + b.normalized() * c
        path += [a * (1 - t) ** 2 + p * 2 * t * (1 - t) + b * t * t for t in (k / steps for k in range(steps + 1))]
    return path


def lathe(name, points, mat, axis='Y', n=160):
    path = rounded(points)
    verts, faces = [], []
    for p in path:
        r = max(p.x, 1e-4)
        for k in range(n):
            a = 2 * math.pi * k / n
            verts.append((r * math.cos(a), p.y, r * math.sin(a)) if axis == 'Y' else (r * math.cos(a), r * math.sin(a), p.y))
    for i in range(len(path) - 1):
        for k in range(n):
            q = (i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k)
            faces.append(q if axis == 'Y' else q)
    o = mesh(name, verts, faces, mat)
    normals(o)
    return o


def normals(o):
    import bmesh
    b = bmesh.new()
    b.from_mesh(o.data)
    bmesh.ops.recalc_face_normals(b, faces=b.faces)
    b.to_mesh(o.data)
    b.free()


def spline(xs, ys, x):
    """Monotone enough for an outline: Catmull-Rom through the given widths."""
    i = max(0, min(len(xs) - 2, next((k for k in range(len(xs) - 1) if x <= xs[k + 1]), len(xs) - 2)))
    t = (x - xs[i]) / (xs[i + 1] - xs[i])
    a, b, c, d = ys[max(0, i - 1)], ys[i], ys[i + 1], ys[min(len(ys) - 1, i + 2)]
    return .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.samples = 48 if draft else 320
    s.cycles.use_denoising = True
    s.cycles.max_bounces = 16
    s.cycles.transmission_bounces = 16
    s.cycles.transparent_max_bounces = 16
    s.render.film_transparent = True
    s.cycles.film_transparent_glass = True
    s.view_settings.view_transform = 'AgX'
    try:
        s.view_settings.look = 'AgX - Medium High Contrast'
    except TypeError:
        pass
    s.render.image_settings.file_format = 'PNG'
    s.render.image_settings.color_mode = 'RGBA'
    s.render.image_settings.color_depth = '8'
    p = bpy.context.preferences.addons['cycles'].preferences
    for kind in ('OPTIX', 'CUDA'):
        try:
            p.compute_device_type = kind
            p.get_devices()
            for d in p.devices:
                d.use = d.type == kind
            if any(d.use for d in p.devices):
                s.cycles.device = 'GPU'
                break
        except TypeError:
            continue
    w = bpy.data.worlds.new('studio')
    s.world = w
    w.use_nodes = True
    bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND')
    bg.inputs[0].default_value = (.80, .87, 1, 1)
    bg.inputs[1].default_value = .22
    return s


def softbox(at, size, power, target=(0, 0, 0), color=(1, 1, 1)):
    d = bpy.data.lights.new('softbox', 'AREA')
    d.shape, (d.size, d.size_y), d.energy, d.color = 'RECTANGLE', size, power, color
    o = bpy.data.objects.new('softbox', d)
    o.location = at
    o.rotation_euler = (Vector(target) - Vector(at)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.collection.objects.link(o)
    return o


def camera(at, target, scale, w, h, up='Y'):
    s = bpy.context.scene
    d = bpy.data.cameras.new('camera')
    d.type, d.ortho_scale, d.clip_end = 'ORTHO', scale, 500
    o = bpy.data.objects.new('camera', d)
    o.location = at
    o.rotation_euler = (Vector(target) - Vector(at)).to_track_quat('-Z', up).to_euler()
    bpy.context.collection.objects.link(o)
    s.camera = o
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = w, h, 100
    bpy.context.view_layer.update()
    return o


def pixel(p):
    s = bpy.context.scene
    v = world_to_camera_view(s, s.camera, Vector(p))
    return [v.x * s.render.resolution_x, (1 - v.y) * s.render.resolution_y]


def render(name):
    s = bpy.context.scene
    s.render.filepath = os.path.join(out, name + '.png')
    bpy.ops.render.render(write_still=True)


def finishes():
    return dict(
        lacquer=material('navy lacquer', Base_Color=(.0022, .0048, .024, 1), Roughness=.2, Coat_Weight=1, Coat_Roughness=.035, IOR=1.52),
        dark=material('section', Base_Color=(.0015, .0026, .010, 1), Roughness=.16, Coat_Weight=1, Coat_Roughness=.03),
        gold=material('gold', Base_Color=(1, .71, .29, 1), Metallic=1, Roughness=.2),
        steel=material('steel', Base_Color=(.86, .87, .89, 1), Metallic=1, Roughness=.2),
        feed=material('feed', Base_Color=(.006, .006, .008, 1), Roughness=.42))


def clip(at, length, rise, f, width=.17):
    """A sprung gold clip: rooted near the end of the pen, tapering towards the nib, with a ball where it grips."""
    verts, faces, n, k = [], [], 40, 16
    for i in range(n + 1):
        t = i / n
        y = at - t * length
        z = rise + .13 * math.sin(math.pi * min(1, t * 1.15)) - .05 * t
        if t < .06:
            z -= .22 * (1 - t / .06) ** 2
        w, h = width * (1 - .42 * t), .055
        for j in range(k):
            a = 2 * math.pi * j / k
            c, s = math.cos(a), math.sin(a)
            verts.append((w * math.copysign(abs(c) ** .55, c), y, z + h * math.copysign(abs(s) ** .55, s)))
    for i in range(n):
        for j in range(k):
            faces.append((i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j))
    faces += [tuple(range(k)), tuple(range(n * k, n * k + k))]
    c = mesh('clip', verts, faces, f['gold'])
    normals(c)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=.165, location=(0, at - length + .03, rise + .05))
    ball = bpy.context.object
    ball.data.materials.append(f['gold'])
    bpy.ops.object.shade_smooth()
    return [c, ball]


def nib(f):
    ys = [0, .12, .35, .75, 1.15, 1.55, 1.9, 2.15, 2.6]
    ws = [.036, .058, .118, .26, .44, .59, .655, .645, .58]
    verts, faces, n, k, R = [], [], 90, 28, .74
    for i in range(n + 1):
        y = 2.6 * i / n
        w, z = spline(ys, ws, y), .16 + .40 * math.sin(min(1, y / 2.4) * math.pi / 2)
        for j in range(k + 1):
            x = w * (2 * j / k - 1)
            verts.append((x, y + .03, z + math.sqrt(R * R - x * x) - R))
    for i in range(n):
        for j in range(k):
            a = i * (k + 1) + j
            faces.append((a, a + 1, a + k + 2, a + k + 1))
    o = mesh('nib', verts, faces, f['steel'])
    normals(o)
    s = o.modifiers.new('sheet', 'SOLIDIFY')
    s.thickness, s.offset = .045, 0
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=.088, depth=3, location=(0, 1.42, .4))
    hole = bpy.context.object
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, .74, .4))
    slit = bpy.context.object
    slit.scale = (.024, 1.36, 3)
    for cut in (hole, slit):
        b = o.modifiers.new('cut', 'BOOLEAN')
        b.object, b.operation, b.solver = cut, 'DIFFERENCE', 'EXACT'
        cut.hide_render = True
    v = o.modifiers.new('edge', 'BEVEL')
    v.width, v.segments, v.limit_method = .008, 2, 'ANGLE'
    # the writing point: a small polished ball whose far side is y = 0
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=.04, location=(0, .04, .165))
    tip = bpy.context.object
    tip.data.materials.append(f['steel'])
    bpy.ops.object.shade_smooth()
    feed = lathe('feed', [(0, .62, 0), (.10, .66, .05), (.30, 1.6, .1), (.36, 2.7, 0)], f['feed'])
    feed.location.z = -.02
    return [o, tip, feed, hole, slit]


def lay(parts, lean=LEAN):
    h = bpy.data.objects.new('hand', None)
    bpy.context.collection.objects.link(h)
    for p in parts:
        p.parent = h
    h.rotation_euler.z = -lean
    bpy.context.view_layer.update()


def strip(mid, side, height, size, power, color=(1, 1, 1)):
    """A light as long as the pen and parallel to it, so its reflection runs cleanly from end to end."""
    along, across = Vector((math.sin(LEAN), math.cos(LEAN), 0)), Vector((-math.cos(LEAN), math.sin(LEAN), 0))
    at = Vector((*mid, 0)) + across * side + Vector((0, 0, height))
    o = softbox(at, size, power, (*mid, 0), color)
    back = (at - Vector((*mid, 0))).normalized()
    o.rotation_euler = Matrix((along.cross(back), along, back)).transposed().to_euler()


def studio(mid):
    strip(mid, 7, 12, (1.7, 34), 5200)                       # the long highlight, a third of the way across
    strip(mid, 13, 7, (6, 34), 3600)                         # key, from the top left
    strip(mid, -13, 5, (3.2, 34), 2600, (.70, .80, 1))       # cool edge on the shadow side
    strip(mid, -1.5, 24, (2.6, 34), 700, (1, .95, .88))      # a soft second line, so the metal is never flat


def pen():
    s, f, L = reset(), finishes(), 13.6
    parts = nib(f)
    parts += [
        lathe('section', [(0, 2.02, 0), (.56, 2.02, .05), (.68, 2.14, .1), (.63, 2.6, .4), (.70, 4.1, .1), (.70, 4.2, 0)], f['dark']),
        lathe('nib ring', [(.55, 2.0, 0), (.695, 2.0, .03), (.695, 2.13, .03), (.55, 2.13, 0)], f['gold']),
        lathe('barrel ring', [(.6, 4.12, 0), (.80, 4.12, .04), (.80, 4.42, .04), (.6, 4.42, 0)], f['gold']),
        lathe('barrel', [(.6, 4.4, 0), (.80, 4.44, .05), (.86, 6.2, 1.2), (.84, 9.1, .6), (.83, 9.5, 0)], f['lacquer']),
        lathe('centre ring', [(.7, 9.42, 0), (.875, 9.42, .04), (.875, 9.62, .04), (.7, 9.62, 0)], f['gold']),
        lathe('hairline', [(.7, 9.72, 0), (.865, 9.72, .02), (.865, 9.78, .02), (.7, 9.78, 0)], f['gold']),
        lathe('crown', [(.7, 9.6, 0), (.85, 9.62, .03), (.84, 11.6, 1), (.70, 13.1, .5), (.62, 13.25, 0)], f['lacquer']),
        lathe('finial ring', [(.5, 13.12, 0), (.70, 13.12, .03), (.69, 13.24, .03), (.5, 13.24, 0)], f['gold']),
        lathe('finial', [(.64, 13.2, 0), (.60, 13.42, .2), (.38, 13.58, .2), (0, L, 0)], f['lacquer']),
    ]
    parts += clip(13.0, 3.0, .86, f)
    lay(parts)
    mid = (L / 2 * math.sin(LEAN), L / 2 * math.cos(LEAN))
    studio(mid)
    px = 1000 if draft else 2000
    camera((*mid, 60), (*mid, 0), 12.9, px, px)
    render('pen')
    return {'nib': pixel((0, 0, .165)), 'end': pixel((L * math.sin(LEAN), L * math.cos(LEAN), 0)), 'angle': 35, 'size': px}


def cap():
    s, f, L = reset(), finishes(), 6.4
    parts = [
        lathe('lip', [(.72, .18, 0), (.76, 0, .04), (.93, 0, .05), (.93, .5, .04), (.8, .5, 0)], f['gold']),
        lathe('inside', [(0, .5, 0), (.72, .5, 0), (.74, .02, 0)], f['feed']),
        lathe('hairline', [(.7, .62, 0), (.925, .62, .02), (.925, .69, .02), (.7, .69, 0)], f['gold']),
        lathe('body', [(.8, .48, 0), (.915, .5, .03), (.90, 3.6, 1.2), (.80, 5.75, .3), (.7, 5.85, 0)], f['lacquer']),
        lathe('ring', [(.6, 5.72, 0), (.80, 5.72, .03), (.79, 5.86, .03), (.6, 5.86, 0)], f['gold']),
        lathe('finial', [(.74, 5.82, 0), (.70, 6.1, .25), (.42, 6.34, .25), (0, L, 0)], f['lacquer']),
    ]
    parts += clip(5.6, 3.9, .90, f, .19)
    lay(parts)
    mid = (L / 2 * math.sin(LEAN), L / 2 * math.cos(LEAN))
    studio(mid)
    px = 700 if draft else 1400
    camera((*mid, 60), (*mid, 0), 7.4, px, px)
    render('cap')
    return {'size': px}


def box(name, half, z0, z1, corner, mat, n=14, squeeze=0):
    """A rounded glass block: superellipse sections, softened at the top and the bottom."""
    verts, faces, ring = [], [], 4 * (n + 1)
    lip = .34
    rows = [(z0 + lip * (1 - math.cos(a)), lip * (1 - math.sin(a))) for a in (math.pi / 2 * i / 8 for i in range(9))]
    rows += [(z1 - lip * (1 - math.cos(a)), lip * (1 - math.sin(a))) for a in (math.pi / 2 * i / 8 for i in range(8, -1, -1))]
    for z, inset in rows:
        h, c = half - inset, max(.05, corner - inset * .5)
        for q, (sx, sy) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))):
            for i in range(n + 1):
                a = math.pi / 2 * (q + i / n)
                verts.append((sx * (h - c) + c * math.cos(a), sy * (h - c) + c * math.sin(a), z))
    for i in range(len(rows) - 1):
        for k in range(ring):
            faces.append((i * ring + k, i * ring + (k + 1) % ring, (i + 1) * ring + (k + 1) % ring, (i + 1) * ring + k))
    faces += [tuple(range(ring - 1, -1, -1)), tuple(range((len(rows) - 1) * ring, len(rows) * ring))]
    o = mesh(name, verts, faces, mat)
    normals(o)
    return o


def join(target, tool, operation):
    b = target.modifiers.new(operation, 'BOOLEAN')
    b.object, b.operation, b.solver = tool, operation, 'EXACT'
    tool.hide_render = True
    tool.hide_viewport = False


def bottle():
    s = reset()
    glass = material('glass', Base_Color=(.97, .985, 1, 1), Roughness=.015, IOR=1.47, Transmission_Weight=1)
    ink = material('ink', Base_Color=(0, 0, .1, 1), Roughness=.06, IOR=1.34, Coat_Weight=1, Coat_Roughness=.02)
    top, level, mouth = 4.35, 3.98, 1.52
    body = box('body', 2.45, 0, 3.25, .62, glass)
    neck = lathe('neck', [(0, 2.9, 0), (1.72, 2.9, 0), (1.72, 3.55, .1), (1.92, 3.62, .08), (1.92, top, .13), (1.6, top, 0), (0, top, 0)], glass, 'Z')
    well = box('well', 2.02, .62, 2.92, .5, glass)
    throat = lathe('throat', [(0, 2.5, 0), (mouth, 2.5, 0), (mouth, top + .5, 0), (0, top + .5, 0)], glass, 'Z')
    join(body, neck, 'UNION')
    join(body, well, 'DIFFERENCE')
    join(body, throat, 'DIFFERENCE')
    # the ink overlaps the glass by a hair, so no air film shows between them
    fill = box('ink', 2.03, .61, 2.93, .5, ink)
    column = lathe('ink column', [(0, 2.5, 0), (mouth + .008, 2.5, 0), (mouth + .008, level + .05, 0), (mouth - .06, level, .03), (0, level, 0)], ink, 'Z')
    join(fill, column, 'UNION')
    for o in (body, neck, well, throat, fill, column):
        o.rotation_euler.z = math.radians(24)
    softbox((-9, -5, 13), (8, 8), 1300, (0, 0, 2))
    softbox((-12, -7, 4), (2.2, 10), 420, (0, 0, 2))
    softbox((12, -4, 6), (4, 10), 480, (0, 0, 2), (.8, .88, 1))
    softbox((-3, 7, 17), (9, 5), 1500, (0, 0, 2))
    softbox((-9, 13, 6.2), (3, 2.2), 260, (0, 0, 4))
    e, mid = math.radians(33), Vector((0, 0, 2.05))
    px = 700 if draft else 1200
    camera(mid + Vector((0, -math.cos(e), math.sin(e))) * 60, mid, 7.4, px, px)
    node = next(n for n in ink.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    for name, colour in INKS.items():
        c = linear(colour)
        node.inputs['Base Color'].default_value = tuple(x * (.55 if name == 'blueblack' else .9) for x in c[:3]) + (1,)
        render('bottle-' + name)
    ellipse = lambda r, z: {'c': pixel((0, 0, z)), 'rx': pixel((r, 0, z))[0] - pixel((0, 0, z))[0], 'ry': pixel((0, -r, z))[1] - pixel((0, 0, z))[1]}
    return {'mouth': ellipse(mouth, top), 'ink': ellipse(mouth, level), 'size': px}


def seal():
    s = reset()
    wax = material('wax', Base_Color=linear('780c16'), Roughness=.3, Subsurface_Weight=.25, Subsurface_Scale=.12, Coat_Weight=.35, Coat_Roughness=.22)
    next(n for n in wax.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Subsurface Radius'].default_value = (1, .2, .12)
    rng, n, m, verts, faces = random.Random(6), 360, 120, [], []
    waves = [(k, rng.uniform(0, 6.28), .075 / k ** .8) for k in (2, 3, 5, 7, 9)]
    smooth = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(max(0, min(1, (x - a) / (b - a))))
    for i in range(m + 1):
        t = i / m
        for k in range(n):
            a = 2 * math.pi * k / n
            edge = 1.95 + sum(h * math.sin(q * a + p) for q, p, h in waves)
            press = 1.38 + .006 * math.sin(5 * a)
            r = t * edge
            z = .20 + .27 * smooth(press - .035, press + .075, r)            # the die leaves a flat, sunken face
            z += .035 * math.sin(3 * a + 1) * smooth(press, edge, r)
            z *= math.sqrt(max(0, 1 - smooth(edge - .42, edge, r) ** 2.2))    # the wax rolls over at its edge
            z += .013 * noise.noise(Vector((r * math.cos(a) * 2.3, r * math.sin(a) * 2.3, 4))) * (1 if r > press else .55)
            verts.append((r * math.cos(a), r * math.sin(a), z))
    for i in range(m):
        for k in range(n):
            faces.append((i * n + k, (i + 1) * n + k, (i + 1) * n + (k + 1) % n, i * n + (k + 1) % n))
    mesh('seal', verts, faces, wax)
    softbox((-7, 7, 6), (4, 4), 1500)
    softbox((-3, 5, 14), (5, 5), 620)
    softbox((8, -5, 9), (7, 7), 260, color=(.85, .9, 1))
    px = 400 if draft else 800
    camera((0, 0, 40), (0, 0, 0), 4.7, px, px)
    render('seal')
    return {'size': px}


points = {name: globals()[name]() for name in want}
with open(os.path.join(out, 'camera-' + '-'.join(want) + '.json'), 'w') as fh:
    json.dump(points, fh, indent=1)
print('PROPS', json.dumps(points))
