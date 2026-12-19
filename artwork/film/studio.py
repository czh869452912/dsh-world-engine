"""Reusable Blender solids and a keyframed physical camera for the film."""
import sys
from math import cos, sin, tau, pi
from pathlib import Path

import bpy
from mathutils import Vector, Quaternion
from bpy_extras.object_utils import world_to_camera_view
from timeline import ART, FPS, OUT, PLATES, lerp

sys.path.insert(0, str(ART))
from brand import portable_layout

ORIGIN = (0, 0, 0)
AMBER = (1.0, 0.19, 0.012)
ICE = (0.18, 0.72, 0.95)
WARM = (1.0, 0.56, 0.21)


def start(name, source=None):
    if source:
        bpy.ops.wm.open_mainfile(filepath=str(source), load_ui=False)
    else:
        bpy.ops.wm.read_factory_settings(use_empty=True)
    global scene, part, tracking
    scene = bpy.context.scene
    scene.name = "West Light / " + name
    if not scene.world:
        scene.world = bpy.data.worlds.new("Infinity")
    scene.world.use_nodes = True
    scene.render.engine = 'CYCLES'
    scene.render.threads_mode = 'AUTO'
    scene.render.resolution_percentage = 100
    scene.render.fps = FPS
    scene.render.film_transparent = False
    scene.render.use_motion_blur = True
    scene.render.motion_blur_shutter = 0.42
    scene.render.use_persistent_data = True
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_mode = 'RGB'
    scene.render.image_settings.compression = 12
    scene.render.filepath = '//frames/'
    scene.render.use_file_extension = True
    scene.render.resolution_x = 3840
    scene.render.resolution_y = 2160
    scene.frame_start = 1
    scene.frame_end = 1
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
    c = scene.cycles
    c.use_denoising = True
    c.use_auto_tile = False
    c.denoiser = "OPENIMAGEDENOISE"
    c.denoising_use_gpu = True
    c.adaptive_threshold = 0.018
    c.samples = 32
    c.max_bounces = 4
    c.diffuse_bounces = 2
    c.glossy_bounces = 3
    c.sample_clamp_indirect = 4.0
    c.blur_glossy = 0.6
    c.use_animated_seed = False
    c.caustics_reflective = False
    c.caustics_refractive = False
    c.transparent_max_bounces = 5
    tracking = {}
    group("10   /   Cinematography")
    return scene


def group(name):
    global part
    part = bpy.data.collections.new(name)
    scene.collection.children.link(part)
    return part


def base(m):
    return m.node_tree.nodes.get("Principled BSDF")


def mat(name, color, rough=.35, metal=0, glow=0, coat=0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = base(m)
    m.diffuse_color = (*color, 1.)
    b.inputs["Base Color"].default_value = m.diffuse_color
    b.inputs["Metallic"].default_value = metal
    b.inputs["Roughness"].default_value = rough
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Coat Roughness"].default_value = .18
    b.inputs["Emission Color"].default_value = m.diffuse_color
    b.inputs["Emission Strength"].default_value = glow
    return m


def grain(m, scale, strength=.18, distance=.002, stretch=(1, 1, 1)):
    n, l = m.node_tree.nodes, m.node_tree.links
    tex = n.new("ShaderNodeTexCoord")
    tex.location = (-1040, 240)
    vec = n.new("ShaderNodeVectorMath")
    vec.operation = "MULTIPLY"
    vec.inputs[1].default_value = stretch
    vec.location = (-820, 180)
    noise = n.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = scale
    noise.inputs["Detail"].default_value = 3
    noise.location = (-600, 140)
    bump = n.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = strength
    bump.inputs["Distance"].default_value = distance
    bump.location = (-340, 120)
    l.new(tex.outputs["Object"], vec.inputs[0])
    l.new(vec.outputs[0], noise.inputs[0])
    l.new(noise.outputs[0], bump.inputs["Height"])
    l.new(bump.outputs[0], base(m).inputs["Normal"])
    return m


def obj(name, data=None, loc=ORIGIN, m=None, parent=None):
    o = bpy.data.objects.new(name, data)
    part.objects.link(o)
    o.parent = parent
    o.location = loc
    if m:
        data.materials.append(m)
    if not data:
        o.empty_display_type = 'PLAIN_AXES'
        o.empty_display_size = .15
    return o


def mesh(name, points, faces, m, loc=ORIGIN, edge=0, parent=None, soft=False):
    geo = bpy.data.meshes.new(name)
    geo.from_pydata(points, [], faces)
    geo.update()
    if soft:
        for p in geo.polygons:
            p.use_smooth = True
    o = obj(name, geo, loc, m, parent)
    if edge:
        b = o.modifiers.new("Edge highlights", "BEVEL")
        b.width, b.segments = edge, 3
        b.harden_normals = True
        o.modifiers.new("Surface normals", "WEIGHTED_NORMAL")
    return o


def slab(name, pts, depth, loc, m, edge=0, parent=None):
    n = len(pts)
    if sum(x * b - y * a for (x, y), (a, b) in zip(pts, pts[1:] + pts[:1])) < 0:
        pts = pts[::-1]
    return mesh(name, [(x, y, z) for z in [-depth / 2, depth / 2] for x, y in pts],
                [tuple(reversed(range(n))), tuple(range(n, n * 2))] +
                [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)],
                m, loc, edge, parent)


def box(name, loc, size, m, edge=0, parent=None, a=0):
    x, y, z = size
    o = slab(name, [(-x/2, -y/2), (x/2, -y/2), (x/2, y/2), (-x/2, y/2)],
             z, loc, m, edge, parent)
    o.rotation_euler.z = a
    return o


def lathe(name, loc, profile, m, n=96, parent=None, soft=True, closed=False):
    pts = [(r * cos(i*tau/n), r * sin(i*tau/n), z) for r, z in profile for i in range(n)]
    faces = []
    for j in range(len(profile) if closed else len(profile) - 1):
        a, b = j*n, (j+1)*n % len(pts)
        for i in range(n):
            k = (i + 1) % n
            faces.append((a+i, a+k, b+k, b+i))
    return mesh(name, pts, faces, m, loc, parent=parent, soft=soft)


def drum(name, loc, r, h, m, edge=0, parent=None, n=96):
    return slab(name, [(r*cos(tau*i/n), r*sin(tau*i/n)) for i in range(n)], h, loc,
                m, edge, parent)


def ring(name, loc, r, t, m, parent=None, n=128, k=10):
    return lathe(name, loc, [(r+t*cos(i*tau/k), t*sin(i*tau/k)) for i in range(k)],
                 m, n, parent, closed=True)


def wire(name, pts, r, m, parent=None, closed=False):
    c = bpy.data.curves.new(name, "CURVE")
    c.dimensions = "3D"
    c.bevel_depth = r
    c.bevel_resolution = 2
    c.use_fill_caps = True
    s = c.splines.new("POLY")
    s.points.add(len(pts)-1)
    for p, co in zip(s.points, pts):
        p.co = (*co, 1)
    s.use_cyclic_u = closed
    return obj(name, c, m=m, parent=parent)


def lamp(name, loc, target, power, size, color, kind='AREA', parent=None):
    l = bpy.data.lights.new(name, kind)
    l.energy, l.color = power, color
    if kind == 'AREA':
        if isinstance(size, tuple):
            l.shape = "RECTANGLE"
            l.size, l.size_y = size
        else:
            l.shape = "DISK"
            l.size = size
    elif kind == 'SUN':
        l.angle = size
    else:
        l.shadow_soft_size = size
    o = obj(name, l, loc, parent=parent)
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return o


def key(owner, prop, value, frame):
    setattr(owner, prop, value)
    owner.keyframe_insert(data_path=prop, frame=frame)


def lens():
    data = bpy.data.cameras.new("Prime / 36mm sensor")
    data.type = 'PERSP'
    data.sensor_width = 36
    data.clip_start, data.clip_end = .002, 1500
    data.dof.use_dof = True
    data.dof.aperture_blades = 9
    scene.camera = obj("West Light / Camera", data)
    scene.camera.rotation_mode = 'QUATERNION'
    return scene.camera


def look(frame, loc, target, focal, focus, fstop, roll=0, shift=(0, 0)):
    cam = scene.camera
    q = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y')
    q = q @ Quaternion((0, 0, 1), roll)
    if q.dot(cam.rotation_quaternion) < 0:
        q.negate()
    if not isinstance(focus, (float, int)):
        focus = (Vector(focus) - Vector(loc)).dot(q @ Vector((0, 0, -1)))
    key(cam, "location", loc, frame)
    key(cam, "rotation_quaternion", q, frame)
    key(cam.data, "lens", focal, frame)
    key(cam.data, "shift_x", shift[0], frame)
    key(cam.data, "shift_y", shift[1], frame)
    key(cam.data.dof, "focus_distance", focus, frame)
    key(cam.data.dof, "aperture_fstop", fstop, frame)


def bake(plates, pose):
    # Adjacent shots have two handles at both ends. Motion blur never crosses a cut.
    first = 3
    for name in plates:
        length = PLATES[name][1]
        scene.timeline_markers.new(name.upper(), frame=first)
        for i in range(-2, length + 2):
            frame = first + i
            positions = pose(name, frame, i/(length-1), i) or {}
            if 0 <= i < length:
                tracking[frame] = (name, i, positions)
        first += length + 4
    scene.frame_start = 3
    scene.frame_end = first - 5
    for action in bpy.data.actions:
        for curve in action.fcurves:
            for p in curve.keyframe_points:
                p.interpolation = 'LINEAR'
    scene.frame_set(3)


def project(frame):
    name, i, points = tracking[frame]
    values = {}
    for tag, point in points.items():
        p = world_to_camera_view(scene, scene.camera, Vector(point))
        values[tag] = [round(1920*p.x, 4), round(1080*(1-p.y), 4), round(p.z, 4)]
    return values


def save(path):
    portable_layout(bpy)
    # Blender serializes both fixed-size path fields, including bytes after
    # the terminator. Clear the old build directory before setting each link.
    for image in bpy.data.images:
        if not image.packed_files:
            continue
        link = image.filepath_raw
        image.filepath_raw = '/' * 1023
        image.filepath_raw = link
        for packed in image.packed_files:
            packed.filepath = '/' * 1023
            packed.filepath = link
    for sc in bpy.data.screens:
        for a in sc.areas:
            if a.type == "VIEW_3D":
                a.spaces.active.region_3d.view_camera_zoom = 10
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(path), compress=True)
