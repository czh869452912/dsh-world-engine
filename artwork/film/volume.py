"""The opening spread. A bound folio whose chart is the moving port itself."""

import random
from math import cos, exp, pi, sin, tau

import port
import studio as s
from graphics import BRAND, Canvas, polar
from imprints import family
from paper import stock
from printshop import TEX
from studio import AMBER, ORIGIN, box, drum, grain, key, lamp, look, mat, mesh, obj, ring
from timeline import lerp, mix, sat, smooth

RX = 8.05
RY = 5.86


def chart(sign):
    # The two separate printed folios share the same coordinate system. A grid
    # crosses the gutter. Ticks and both coastlines follow the physical page.
    c = Canvas(1460, 2125, 2, 'F3EAD0')
    sea, edge, ink, warm = '10373E', '47898D', '142D36', 'D45C2F'
    with c.group(1460 if sign == 1 else 0, 0, sx=-sign, sy=1):
        c.box(89, 134, 1401, 1782, sea)
        c.box(73, 119, 1421, 1813, ink, 0.96, 3.1)
        c.box(64, 110, 1421, 1831, warm, 0.83, 1.4)
        c.box(112, 161, 1410, 1726, edge, 0.9, 2)
        with c.group(clip=(101, 147, 1359, 1749)):
            for k in range(9):
                x = 1460 - 182.5 * k
                c.line(x, 141, x, 1913, edge, 0.57, 1.6)
            for k in range(-5, 6):
                y = 1062 + 182 * k
                c.line(99, y, 1460, y, edge, 0.57, 1.6)
            for r in (350, 541, 662, 883, 898, 913, 1089, 1262, 1310):
                c.dot(1460, 1053, r, edge, 0.81, 1.9)
            for j in range(140):
                a = j * pi / 140 + pi * 0.5
                c.line(
                    *polar(1460, 1053, 913, a),
                    *polar(1460, 1053, 946 if not j % 5 else 924, a),
                    'DECD8E' if not j % 5 else edge,
                    0.68,
                    3.1,
                )
            for j in range(11):
                c.bez(
                    [(131 * j - 86, 1987), (311, 1353), (976, 1851 + 5 * j), (1646, 1126 + 21 * j)],
                    1,
                    '72C1B5',
                    0.31,
                    1.8,
                )
            for k in range(15):
                for j in range(20):
                    if (j + k) % 2:
                        c.dot(1460 - k * 91, 1062 + (j - 10) * 91, 2.07, 'AADECE', 0.61)
        for k in range(52):
            x = 121 + 25 * k
            c.line(x, 1883, x, 1890 if k % 5 else 1900, 'E4B686', 0.9, 2.7)
        for k in range(70):
            y = 173 + 24 * k
            c.line(110, y, 123 if k % 5 else 135, y, 'E4B686', 0.9, 2.7)
        c.box(93, 1981, 99, 82, warm)
    c.word(
        '西灯塔' if sign < 0 else '群岛航线图',
        118 if sign < 0 else 835,
        89,
        64,
        ink,
        weight=880,
        kind='serif',
        tracking=11,
    )
    c.code(
        '01' if sign < 0 else '02', 147 if sign < 0 else 1319, 2048, 70, 'FFF1CD', align='center', weight=700
    )
    c.code(
        'DSH    /    WORLD ENGINE' if sign < 0 else 'WEST LIGHT   +   18:00',
        245,
        2043,
        54,
        ink,
        tracking=4,
        weight=700,
    )
    family(c, 1287 if sign < 0 else 131, 2025, 97, warm)
    c.save(TEX / ('verso.png' if sign < 0 else 'recto.png'))


def leaf(parent, sign, index, levels, m, rng):
    # A curved sheet with a bound inner edge. Each signature has a different
    # arc and overhang, so the fore edge fans slightly as the book lies open.
    u = index / levels
    end = RX + (0.175 * (1 - u) if index != levels else 0) + rng.uniform(-0.033, 0.033)
    y = RY + rng.uniform(-0.021, 0.021)
    depth = 0.0358 if index != levels else 0.025
    pts = []
    faces = []
    n = 35
    for k in range(n + 1):
        q = k / n
        x = 0.007 + q * end
        top = -0.018 - 0.427 * exp(-3.97 * x) - 0.068 * (q**6)
        z = top - (1 - u) * (1.386 - 0.312 * exp(-1.13 * x) + 0.156 * cos(1.51 * pi * q))
        z += sin(1.53 * pi * q) * 0.216 * sin(pi * u)
        for Y, h in [(-y, z), (y, z), (y, z - depth), (-y, z - depth)]:
            pts.append((x * sign, Y, h))
        if k:
            for j in range(4):
                a = (k - 1) * 4
                b = (j + 1) % 4
                faces.append((a + j, a + 4 + j, a + 4 + b, a + b))
    faces.append((0, 1, 2, 3))
    faces.append((4 * n + 3, 4 * n + 2, 4 * n + 1, 4 * n))
    if sign < 0:
        faces = [f[::-1] for f in faces]
    page = mesh('Chart' if index == levels else 'Gathering', pts, faces, m, parent=parent)
    for f in page.data.polygons:
        f.use_smooth = f.index % 4 == 0


def ribbon(root, x, w, m, drop):
    pts = []
    faces = []
    for i in range(47):
        u = i / 46
        t = smooth(u, 0.25, 0.91)
        y = -5.23 - 0.987 * sin(0.53 * pi * u) - 0.438 * u
        z = -0.45 - 0.236 * u - drop * t
        pos = x + 0.122 * sin(u * 3.4) + 0.26 * u * u
        for j in range(3):
            pts.append(
                (pos + (j - 1) * w * 0.5, y + 0.129 * (i == 46 and j == 1), z + (j - 1) * 0.041 * sin(4 * u))
            )
        if i:
            k = i * 3
            for j in range(2):
                faces.append((k - 3 + j, k + j, k + 1 + j, k - 2 + j))
    r = mesh('Silk marker', pts, faces, m, parent=root, soft=True)
    r.modifiers.new('Grosgrain', 'SOLIDIFY').thickness = 0.018


def binding(parts):
    TEX.mkdir(parents=True, exist_ok=True)
    for o in parts['02']:
        o.hide_render = True
        o.hide_viewport = True
    for o in parts['08']:
        if o.active_material and o.active_material.name == 'grid':
            o.hide_render = True
            o.hide_viewport = True
    s.group('17   /   Open reference atlas')
    rng = random.Random(317)
    base = obj('Book • World Engine')
    cloth = grain(mat('Teal bookcloth', (0.012, 0.102, 0.109), 0.481, 0.11), 223, 0.41, 0.009)
    orange = grain(mat('Safety orange bookmark', AMBER, 0.38, 0.11, 0.28), 199, 0.27, 0.006)
    teal = grain(mat('Silk bookmark', (0.129, 0.779, 0.631), 0.32, 0.11, 0.13), 121, 0.21, 0.005)
    leather = grain(mat('Leather spine', (0.012, 0.046, 0.055), 0.391, 0.27), 117, 0.29, 0.008)
    gold = grain(mat('Foil', (0.94, 0.497, 0.139), 0.26, 0.77, 0.11), 134, 0.081, 0.002)
    pages = [
        grain(mat('Ivory page', (0.938 * t, 0.781 * t, 0.539 * t), 0.65, 0, 0.044), 169, 0.18, 0.0016)
        for t in (0.829, 0.741, 0.952, 1)
    ]
    fills = [
        lamp('Front fill', (2, -11, 2.15), (0, -5, -0.496), 461, (9.4, 1.54), (1, 0.721, 0.436)),
        lamp('Turquoise edge', (2.5, 6.2, 4.1), ORIGIN, 493, (13, 0.743), (0.265, 0.876, 0.945)),
        lamp(
            'Bookmark fill',
            (-7.61, -4.238, 1.62),
            (-5.1, -5.43, -0.68),
            129,
            (2.51, 2.83),
            (0.94, 0.33, 0.147),
        ),
    ]
    powers = [l.data.energy for l in fills]
    for k in (-1, 1):
        chart(k)
        paper = stock('Sailing chart', 'verso' if k == -1 else 'recto', 0.388, 0.179, 0.034)
        paper = grain(paper, 221, 0.189, 0.003)
        box('Cover', (4.42 * k, 0, -1.736), (8.15, 12.24, 0.291), cloth, 0.081, base)
        box('Gilt rule', (4.42 * k, 0, -1.65), (8.152, 12.25, 0.032), gold, 0.006, base)
        box('Endpaper', (4.36 * k, 0, -1.552), (8.025, 11.941, 0.089), pages[2], 0.024, base)
        for j in range(43):
            face = paper if j == 42 else pages[rng.choice((0, 1, 2, 2, 2, 3, 3))]
            if j in (6, 13, 37):
                face = gold
            leaf(base, k, j, 42, face, rng)
    axis = drum('Leather spine', (0, 0, -1.319), 0.724, 12.217, leather, 0.032, base, 96)
    axis.rotation_euler.x = pi * 0.5
    for z in (-6.056, 6.056, -5.794, 5.794):
        r = ring('Tie', (0, z, -1.319), 0.725, 0.046, gold, base)
        r.rotation_euler.x = pi * 0.5
    cap = obj('Registered ornament', loc=(0, -6.129, -1.319), parent=base)
    cap.rotation_euler.x = pi * 0.5
    ring('Flourish', ORIGIN, 0.546, 0.016, gold, cap)
    for poly in BRAND:
        s.slab(
            'Inlay', [((a - 11.5) * 0.035, (8 - b) * 0.035) for a, b in poly], 0.025, ORIGIN, gold, 0.004, cap
        )
    ribbon(base, -2.33, 0.663, orange, 1.54)
    ribbon(base, 5.525, 0.34, teal, 1.328)
    s.group('18   /   Midnight studio')
    dark = grain(mat('Night desk', (0.003, 0.018, 0.024), 0.357, 0.58), 183, 0.14, 0.005)
    mark = mat('Register', (0.044, 0.168, 0.151), 0.389, 0.748, 0.09)
    box('Table', (0, 0, -2.344), (145, 150, 0.263), dark, 0.077)
    for r in (9.3, 10.95, 11.1, 12.7, 15.43):
        ring('Bearing', (0, 0, -2.207), r, 0.011, mark, n=300, k=6)
    for i in range(120):
        a = tau * i / 120
        r = 11.232
        box(
            'Index',
            (r * cos(a), r * sin(a), -2.203),
            (0.28 if not i % 5 else 0.097, 0.034, 0.012),
            mark if i % 10 else gold,
            a=a,
        )

    # The railcar, ferry, lighthouse and all three masts run on port.py's clock.
    def animate(f, p, i, center):
        u = sat(p)
        t = smooth(i, 62, 89)
        fly = (1 - 0.046**t) / 0.954
        angle = 0.553 - 0.478 * u
        r = 29.86 - 3.37 * u
        eye = (r * sin(angle), -r * cos(angle), 16.23 - 3.76 * u)
        # Acceleration is in log distance. At the cut all properties match the
        # moving lens rig, including the shutter handles just outside the shot.
        d = i / 119
        z = 0.5 * d + 0.5 * smooth(d)
        close = lerp((0.855, -0.544, 3.96), (0.548, -1.27, 3.844), z)
        eye = lerp(eye, close, fly)
        aim = lerp((-0.06, -0.384, 0.421), center, fly)
        for light, power in zip(fills, powers):
            key(light.data, 'energy', power * (1 - smooth(i, 69, 85)), f)
        look(
            f,
            eye,
            aim,
            mix(38.56 + 1.69 * p, 65 + 8 * z, t),
            lerp((0, -0.51, 1.39), center, fly),
            mix(5.8, 3.8 - 0.8 * z, t),
            mix(-0.041 + 0.087 * p, -0.205 + 0.233 * z, t),
            (mix(-0.236, -0.203 + 0.213 * smooth(d, 0.71, 1.0), t), -0.037 * (1 - t)),
        )
        return {'fore': (0, -6.1, -1.41), 'folio': (6.81, -5.31, -0.07)}

    return animate


def build():
    port.build(volume=True)
