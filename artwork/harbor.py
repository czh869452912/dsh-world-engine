"""Rebuild the editable harbor model with Python 3.11 and bpy 4.5."""

import bpy, math, random
from pathlib import Path
from brand import portable_layout
from argparse import ArgumentParser

parser = ArgumentParser(description=__doc__)
parser.add_argument(
    "--out", type=Path, default=Path(__file__).resolve().parent / "build"
)
parser.add_argument("--samples", type=int, default=64)
parser.add_argument("--width", type=int, default=3600)
parser.add_argument("--render", action="store_true")
parser.add_argument(
    "--gpu", action="store_true", help="Render using NVIDIA OptiX if available"
)
args = parser.parse_args()
args.out.mkdir(parents=True, exist_ok=True)
import numpy as np
from mathutils import Vector
from skimage.measure import find_contours
from math import pi, cos, sin, atan2

bpy.ops.wm.read_factory_settings(use_empty=True)
random.seed(56)
rand = random.uniform
S = bpy.context.scene
S.render.engine = "CYCLES"
S.cycles.samples = args.samples
S.cycles.use_denoising = True
S.cycles.max_bounces = 5
S.cycles.transparent_max_bounces = 3
S.render.threads_mode = "FIXED"
S.render.threads = 12
S.render.resolution_x = args.width
S.render.resolution_y = S.render.resolution_x // 3
S.render.resolution_percentage = 100
S.render.image_settings.file_format = "PNG"
S.view_settings.view_transform = "AgX"
S.view_settings.look = "AgX - Medium High Contrast"
S.world = bpy.data.worlds.new("World")
S.world.use_nodes = True
bg = S.world.node_tree.nodes.get("Background")
bg.inputs[0].default_value = (0.42, 0.53, 0.65, 1)
bg.inputs[1].default_value = 0.30


def mat(name, color, rough=0.6, metal=0, glow=0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value = tuple(color) + (1,)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if glow:
        b.inputs["Emission Color"].default_value = tuple(color) + (1,)
        b.inputs["Emission Strength"].default_value = glow
    return m


ink = mat("Sea", (0.010, 0.024, 0.032), 0.68, 0.24)
obsidian = mat("Basalt", (0.032, 0.045, 0.051), 0.55, 0.42)
slate = mat("slate", (0.074, 0.11, 0.135), 0.51, 0.36)
steel = mat("brushed", (0.24, 0.28, 0.3), 0.43, 0.62)
light = mat("Parchment", (0.89, 0.84, 0.72))
white = mat("Chalk", (0.93, 0.93, 0.88))
clay = mat("Sandstone", (0.52, 0.456, 0.36), 0.87)
ivory = mat("plaster", (0.73, 0.675, 0.55), 0.83)
yellow = mat("signal", (1, 0.128, 0.006), 0.4, 0.1, 0.16)
burn = mat("glass", (1, 0.215, 0.018), 0.25, 0.12, 5)
lamp = mat("lamp", (1, 0.63, 0.14), 0.31, 0.04, 9)
cyan = mat("cyan", (0.16, 0.84, 0.79), 0.32, 0.1, 2)
grid = mat("grid", (0.032, 0.073, 0.086), 0.55, 0.2)
tree = mat("pine", (0.10, 0.18, 0.17))


def section(name):
    c = bpy.data.collections.new(name)
    S.collection.children.link(c)
    return c


part = section("01 · Camera and lighting")


def add(data, loc=(0, 0, 0), m=None, name="vessel", a=0):
    o = bpy.data.objects.new(name, data)
    part.objects.link(o)
    o.name = part.name[5:] + " - " + data.name + " " + str(len(part.objects))
    o.location = loc
    if m:
        data.materials.append(m)
    if a:
        o.rotation_euler.z = a
    return o


def bevel(o, v):
    if v:
        b = o.modifiers.new("Fillet", "BEVEL")
        b.width = v
        b.segments = 2
    return o


def mesh(verts, faces, m, loc=(0, 0, 0), a=0, v=0):
    data = bpy.data.meshes.new("solid")
    data.from_pydata(verts, [], faces)
    data.update()
    return bevel(add(data, loc, m, a=a), v)


def box(x, y, z, w, h, t, m, a=0, v=0):
    pts = [
        (i * w / 2, j * h / 2, k * t / 2)
        for k in (-1, 1)
        for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))
    ]
    return mesh(
        pts,
        [
            (0, 3, 2, 1),
            (4, 5, 6, 7),
            (0, 1, 5, 4),
            (1, 2, 6, 5),
            (2, 3, 7, 6),
            (3, 0, 4, 7),
        ],
        m,
        (x, y, z),
        a,
        v,
    )


def cyl(x, y, z, r, t, m, r2=None, n=32, v=0):
    r2 = r if r2 == None else r2
    pts = [
        (s * cos(i * 2 * pi / n), s * sin(i * 2 * pi / n), k * t / 2)
        for k, s in ((-1, r), (1, r2))
        for i in range(n)
    ]
    return mesh(
        pts,
        [tuple(reversed(range(n))), tuple(range(n, 2 * n))]
        + [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)],
        m,
        (x, y, z),
        0,
        v,
    )


def wire(pts, m, r=0.005, close=False):
    c = bpy.data.curves.new("Wire", "CURVE")
    c.dimensions = "3D"
    c.bevel_depth = r
    c.bevel_resolution = 1
    s = c.splines.new("POLY")
    s.points.add(len(pts) - 1)
    s.use_cyclic_u = close
    for p, co in zip(s.points, pts):
        p.co = tuple(co) + (1,)
    return add(c, (0, 0, 0), m)


def ring(x, y, z, r, m, t=0.009, start=0, end=2 * pi):
    return wire(
        [(x + cos(a) * r, y + sin(a) * r, z) for a in np.linspace(start, end, 130)],
        m,
        t,
    )


def spot(loc, target, power, size, col, kind="AREA"):
    l = bpy.data.lights.new("studio", kind)
    l.energy = power
    l.color = col
    if kind == "AREA":
        l.shape = "DISK"
        l.size = size
    else:
        l.shadow_soft_size = size
    obj = add(l, loc)
    obj.rotation_euler = (
        (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    )
    return obj


dx = 5.0


def localcam():
    c = bpy.data.cameras.new("Camera")
    c.type = "ORTHO"
    c.ortho_scale = 24
    cam = add(c, (-dx, -24, 14.9))
    cam.rotation_euler = (
        (Vector((-dx, 0, 1.05)) - cam.location).to_track_quat("-Z", "Y").to_euler()
    )
    S.camera = cam


localcam()
spot((-3, -4, 10), (0, 0, 0), 1100, 5, (1, 0.89, 0.72))
spot((6, 5, 6), (1, 0, 1), 1300, 5, (0.45, 0.76, 1.0))
spot((-6, 3, 3), (0, 0, 1), 340, 3, (1, 0.54, 0.18))
part = section("02 · Sea and survey grid")
box(-4, 0, -0.2, 55, 55, 0.4, ink)
for i in range(-17, 13):
    wire([(i, -10, 0.002), (i, 10, 0.002)], grid, 0.002)
    wire([(-20, i, 0.002), (12, i, 0.002)], grid, 0.002)
for r in (3.25, 4.62, 4.8, 6.2, 6.25, 8.4):
    ring(0, 0, 0.004, r, grid, 0.006)
for k in range(180):
    a = k * 2 * pi / 180
    wire(
        [
            ((6.31 + off) * cos(a), (6.31 + off) * sin(a), 0.006)
            for off in (0, 0.15 if k % 5 == 0 else 0.045)
        ],
        steel if k % 5 == 0 else grid,
        0.007,
    )


def height(x, y):
    g = lambda u, v, s, t: np.exp(-(((x - u) / s) ** 2) - ((y - v) / t) ** 2)
    noise = (
        0.048 * np.sin(x * 5 + y * 3)
        + 0.044 * np.sin(x * 4 - y * 5)
        + 0.034 * np.sin(y * 11 + x * 6)
        + 0.017 * np.cos(x * 12 - y * 10)
    )
    return (
        g(0, 0, 5.9, 3.85) * 0.97
        + g(0.45, 0.08, 1.08, 1.34) * 1.59
        + g(3.6, 1.5, 1.32, 1.87) * 1.16
        + g(2.65, 2.0, 1.38, 1.32) * 0.8
        + g(-2, 2.7, 1.75, 1.0) * 1.16
        + g(-3.68, 1.97, 1.5, 1.25) * 0.61
        + g(-4.4, -1, 1.5, 0.9) * 0.49
        + g(4, -1.36, 1.4, 1.0) * 0.41
        + g(-1.75, -0.05, 1.32, 0.86) * 0.25
        - g(0, -2.0, 1.7, 0.94) * 0.7
        + noise
        - 0.39
    )


scale = 0.785
gap = 0.079


def H(x, y):
    return max(0, math.ceil(min(float(height(x, y)) * scale, 1.51) / gap) * gap)


xx = np.linspace(-8.2, 8.2, 540)
yy = np.linspace(-6, 6, 400)
X, Y = np.meshgrid(xx, yy)
Z = np.minimum(height(X, Y) * scale, 1.51)
part = section("03 · Contour layers")
for j in range(20):
    c = bpy.data.curves.new("Cut contour", "CURVE")
    c.dimensions = "2D"
    c.fill_mode = "BOTH"
    c.extrude = gap * 0.50 - 0.005
    c.bevel_depth = 0.004
    c.bevel_resolution = 1
    for loop in find_contours(Z, j * gap):
        if len(loop) < 22:
            continue
        pts = [
            (
                np.interp(p[1], [0, len(xx) - 1], [xx[0], xx[-1]]),
                np.interp(p[0], [0, len(yy) - 1], [yy[0], yy[-1]]),
            )
            for p in loop[::2]
        ]
        s = c.splines.new("POLY")
        s.points.add(len(pts) - 1)
        s.use_cyclic_u = True
        for p, co in zip(s.points, pts):
            p.co = (*co, 0, 1)
    add(
        c,
        (0, 0, (j + 0.5) * gap),
        [clay, ivory, ivory, light, ivory][j % 5] if j != 0 else slate,
        "Paper",
    )


def lighthouse(x, y):
    base = 1.57

    def band(z, r, t, m, r2=None, b=0.006):
        return cyl(x, y, base + z + t / 2, r, t, m, r2, 64, b)

    band(-0.15, 0.67, 0.20, slate)
    band(0.05, 0.58, 0.09, white)
    band(0.14, 0.51, 0.08, obsidian)
    band(0.22, 0.437, 0.86, white, 0.345)
    band(1.08, 0.345, 0.29, yellow, 0.315)
    band(1.37, 0.315, 0.31, light, 0.28)
    for h in [0.36, 0.68, 1.0, 1.39, 1.64]:
        band(h, 0.467 - h * 0.106, 0.023, clay)
    for a in [-1.36, -2.33, -0.38]:
        for z in [0.54, 0.90, 1.47]:
            d = 0.46 - z * 0.106
            box(
                x + d * cos(a),
                y + d * sin(a),
                base + z,
                0.047,
                0.061,
                0.119,
                obsidian,
                a,
            )
    band(1.68, 0.32, 0.15, slate, 0.52)
    band(1.83, 0.54, 0.058, yellow)
    band(1.888, 0.51, 0.042, obsidian)
    for a in np.arange(16) * pi / 8:
        cyl(x + 0.49 * cos(a), y + 0.49 * sin(a), base + 2.03, 0.009, 0.225, slate, n=8)
    for j in [2, 2.13]:
        ring(x, y, base + j, 0.49, slate, 0.012)
    band(1.93, 0.334, 0.12, white)
    band(2.05, 0.323, 0.058, obsidian)
    band(2.108, 0.258, 0.353, burn)
    for a in np.arange(10) * pi / 5:
        cyl(
            x + 0.285 * cos(a),
            y + 0.285 * sin(a),
            base + 2.29,
            0.021,
            0.414,
            obsidian,
            n=10,
        )
    band(2.27, 0.293, 0.039, lamp)
    band(2.455, 0.308, 0.055, slate)
    band(2.51, 0.405, 0.06, obsidian)
    band(2.57, 0.39, 0.234, yellow, 0.077)
    band(2.805, 0.08, 0.047, slate)
    band(2.852, 0.024, 0.315, obsidian, 0.006)
    spot((x, y - 0.36, base + 2.25), (0, 0, 0), 15, 0.20, (1, 0.32, 0.04), "POINT")


part = section("04 · Beacon and gallery")
lighthouse(0.39, 0.06)


def house(x, y, z, s, a, roof):
    h = s * 0.85

    def place(u, v, w, ww, dd, hh, m):
        box(
            x + u * cos(a) - v * sin(a),
            y + v * cos(a) + u * sin(a),
            z + w,
            ww,
            dd,
            hh,
            m,
            a,
        )

    place(0, 0, h * 0.28, s, s * 0.64, h * 1.43, white)
    shape = [
        (i * s * 0.55, j * s, h + k * s)
        for i in (-1, 1)
        for j, k in ((-0.39, 0), (0.39, 0), (0, 0.38))
    ]
    mesh(
        shape,
        [(0, 2, 1), (3, 4, 5), (0, 1, 4, 3), (2, 0, 3, 5), (1, 2, 5, 4)],
        roof,
        (x, y, z),
        a,
    )
    for i in [-0.3, -0.06, 0.27]:
        place(
            s * i,
            -s * 0.325,
            h * 0.66,
            s * 0.125,
            0.016,
            s * 0.229,
            slate if i != -0.06 else burn,
        )
    place(s * 0.3, s * 0.07, h + s * 0.28, s * 0.13, s * 0.13, s * 0.48, clay)


part = section("05 · Village")
for x, y, a in [
    (-4.15, -1, 0.16),
    (-3.56, -0.7, 0.23),
    (-2.97, -0.56, -0.03),
    (-3.95, -0.24, 0.17),
    (-3.27, 0.03, 0.15),
    (-2.5, 0.16, 0.4),
    (-1.95, -0.12, -0.25),
    (-2.77, 0.67, 0.2),
    (-1.3, 0.41, 0.5),
    (-0.53, -0.36, -0.4),
    (1.61, -0.36, 0.5),
    (2.04, -0.22, -0.3),
    (2.65, -0.96, 0.23),
    (3.2, -1.33, 0.15),
    (4.2, -1.2, 0.09),
    (4.61, -1, -0.2),
    (4.01, -0.58, 0.25),
    (-4.6, -0.6, 0.23),
]:
    house(
        x,
        y,
        H(x, y),
        rand(0.31, 0.49),
        a,
        random.choice([slate, obsidian, clay, slate]),
    )
part = section("06 · Forest")
for i in range(500):
    x, y = rand(-5.6, 5.5), rand(-2.4, 3.8)
    z = H(x, y)
    if z < 0.21 or abs(x) < 1.15 or (y < 0.85 and random.random() < 0.92):
        continue
    s = rand(0.07, 0.32)
    cyl(x, y, z + s * 0.15, 0.016, s * 0.68, clay, n=6)
    cyl(
        x,
        y,
        z + s * 0.73,
        s * 0.32,
        s * 1.19,
        random.choice([tree, tree, slate, slate, ivory]),
        0.002,
        7,
    )


def track(x):
    return -2.12 + 0.39 * np.cos(x * 1.1 + 0.08) - 0.10 * x


part = section("07 · Railway")
xs = np.linspace(-6.75, 6.5, 235)
for off, m, r, z in [
    (0, slate, 0.102, 0.265),
    (0.007, steel, 0.082, 0.321),
    (-0.058, light, 0.013, 0.404),
    (0.058, light, 0.013, 0.404),
]:
    wire([(x, track(x) + off, z) for x in xs], m, r)
for i, x in enumerate(np.arange(-6.6, 6.51, 0.43)):
    y = track(x)
    if H(x, y) > 0.28:
        continue
    box(x, y, 0.135, 0.14, 0.22, 0.27, ivory, 0, 0.016)
    box(x, y, 0.062, 0.22, 0.3, 0.123, slate, 0, 0.008)
for x in [-1.4, -1.03, -0.66, -0.29, 0.08]:
    y = track(x)
    a = atan2(track(x + 0.01) - y, 0.01)
    box(x, y, 0.495, 0.35, 0.165, 0.17, yellow if x == 0.08 else white, a, 0.023)
    box(x, y - 0.079, 0.506, 0.275, 0.031, 0.052, slate, a)
    box(x, y, 0.59, 0.34, 0.144, 0.028, slate, a, 0.008)
part = section("08 · Piers and ferries")
for x, y, l in [(-3.66, -2.41, 1.34), (-3.09, -2.15, 1.35), (2.8, -2.70, 1.85)]:
    box(x, y, 0.111, 0.25, l, 0.112, slate)
    for j in [-1, 1]:
        for yy in np.linspace(y - l / 2, y + l / 2, 7):
            cyl(x + 0.118 * j, yy, 0.12, 0.022, 0.24, ivory, n=9)


def ferry(x, y, s, a):
    def part(z, w, h, t, m, d):
        box(
            x + s * d * cos(a),
            y + s * d * sin(a),
            z * s,
            s * w,
            h * s,
            t * s,
            m,
            a,
            0.051 * s,
        )

    part(0.05, 0.93, 0.31, 0.13, slate, 0)
    part(0.145, 0.87, 0.29, 0.077, white, 0)
    part(0.238, 0.51, 0.21, 0.17, light, -0.06)
    part(0.245, 0.53, 0.216, 0.053, obsidian, -0.06)
    part(0.34, 0.49, 0.242, 0.059, yellow, -0.05)
    cyl(x, y, 0.44 * s, 0.011 * s, 0.30 * s, slate, n=8)
    for off in [-0.05, 0.05]:
        wire(
            [
                (
                    x - s * d * cos(a) - off * s * 4 * d * sin(a),
                    y - s * d * sin(a) + off * s * 4 * d * cos(a),
                    0.012,
                )
                for d in [0.45, 0.59, 0.90, 1.4, 1.8]
            ],
            steel,
            0.007,
        )


for coords in [
    (-1.46, -4.38, 0.72, 0.03),
    (1.11, -4.7, 0.49, -0.51),
    (3.80, -4.33, 0.69, -0.5),
    (-5.93, -2.19, 0.48, 0.59),
]:
    ferry(*coords)
for side in [-1, 1]:
    x = 6.36 * side
    y = track(x)
    box(x, y, 0.16, 0.89, 0.48, 0.32, slate, 0, 0.03)
    box(x, y, 0.325, 0.86, 0.465, 0.04, light)
    for d in [-0.33, 0.33]:
        for a in [-0.17, 0.17]:
            cyl(x + d, y + a, 0.255, 0.04, 0.50, obsidian, n=12)
    cyl(x, y - 0.16, 0.57, 0.015, 0.46, slate, n=10)
    cyl(x, y - 0.16, 0.80, 0.043, 0.058, burn, n=12)
for k in range(240):
    x, y = rand(-7.8, 7.4), rand(-6.2, 5.1)
    if H(x, y) == 0:
        box(x, y, 0.003, rand(0.04, 0.32), 0.007, 0.002, grid)
part = section("09 · Radio masts")
for x, y in [(-5.6, 0.76), (-2.46, 2.44), (3.91, 1.23)]:
    z = H(x, y)
    for o in [-0.06, 0.06]:
        cyl(x + o, y, z + 0.51, 0.021, 1.12, obsidian, 0.009, n=9)
    for j in range(7):
        wire(
            [
                (x - 0.06 * (-1) ** j, y, z + j * 0.157),
                (x + 0.06 * (-1) ** j, y, z + (j + 1) * 0.157),
            ],
            slate,
            0.013,
        )
    cyl(x, y, z + 1.18, 0.014, 0.40, slate, n=8)
    cyl(x, y, z + 1.39, 0.031, 0.035, burn, n=8)
    for s in [0.82, 1.02]:
        box(x, y, z + s, 0.4, 0.04, 0.038, slate)
S.name = "World Engine · Harbor"
S.render.filepath = "//build/coast.png"
portable_layout(bpy)
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type == "VIEW_3D":
            space = area.spaces.active
            space.region_3d.view_camera_zoom = 4
for m in bpy.data.materials:
    if m.use_nodes and m.node_tree.nodes.get("Principled BSDF"):
        m.diffuse_color = (
            m.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value
        )
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(
    filepath=str(args.out.resolve() / "harbor.blend"), compress=True
)
if args.render:
    if args.gpu:
        prefs = bpy.context.preferences.addons["cycles"].preferences
        try:
            prefs.compute_device_type = "OPTIX"
            prefs.get_devices()
            for d in prefs.devices:
                d.use = d.type == "OPTIX"
            if any(d.use for d in prefs.devices):
                S.cycles.device = "GPU"
        except (TypeError, RuntimeError) as error:
            print("Using CPU:", error)
    S.render.filepath = str(args.out.resolve() / "coast.png")
    bpy.ops.render.render(write_still=True)
