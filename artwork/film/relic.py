"""A physical register for the recurring prop. The three castings close on one axis."""

from math import cos, sin, tau

import studio as s
from mathutils import Euler, Vector
from paper import insignia
from studio import AMBER, ORIGIN, box, drum, grain, key, lamp, lathe, look, mat, obj, ring, slab
from timeline import LOCK, SETS, lerp, out, smooth


def sector(parent, r0, r1, lo, hi, z, height, m):
    n = max(6, int(62 * (hi - lo)))
    pts = [
        (rr * cos(phi), rr * sin(phi))
        for rr, indices in [(r1, range(n + 1)), (r0, range(n, -1, -1))]
        for k in indices
        for phi in [lo + (hi - lo) * k / n]
    ]
    # Short enough to be convex after triangulation of the annular sector.
    return slab('Vernier segment', pts, height, (0, 0, z), m, min(0.011, height * 0.21), parent)


def bearing(m):
    s.group('15   /   Inspection table')
    root = obj('Stage')
    box('Instrument case', (0.27, 0, -0.97), (28, 24, 0.64), m['ebony'], 0.04, root)
    drum('Seat', (0, 0, -0.614), 3.08, 0.218, m['rim'], 0.035, root, 192)
    drum('Well', (0, 0, -0.445), 2.97, 0.142, m['dark'], 0.021, root, 192)
    drum('Glass inspection bed', (0, 0, -0.349), 1.918, 0.088, m['ebony'], 0.012, root, 192)
    lathe(
        'Retainer',
        ORIGIN,
        [
            (1.915, -0.462),
            (1.915, -0.323),
            (1.938, -0.309),
            (1.975, -0.309),
            (2.037, -0.367),
            (2.037, -0.462),
        ],
        m['rim'],
        192,
        root,
        closed=True,
    )
    for r, z, metal in [
        (1.85, -0.303, 'rim'),
        (1.912, -0.307, 'blue'),
        (2.14, -0.369, 'rim'),
        (2.416, -0.367, 'blue'),
        (2.927, -0.369, 'rim'),
        (3.057, -0.526, 'rim'),
    ]:
        ring('Turned edge', (0, 0, z), r, 0.005, m[metal], root, n=192)
    # Different diameters, finishes and two independent angular velocities.
    readout = obj('Index counter', parent=root)
    for j in range(120):
        a = tau * j / 120
        dist = 0.17 if not j % 10 else 0.087 if not j % 5 else 0.041
        r = 2.362 - dist * 0.5
        face = 'hot' if not j % 30 else 'blue' if not j % 5 else 'rim'
        box(
            'Angular mark',
            (r * cos(a), r * sin(a), -0.365),
            (dist, 0.029 if not j % 10 else 0.013, 0.017),
            m[face],
            0.002,
            readout,
            a,
        )
    shroud = obj('Outer sleeve', parent=root)
    for j in range(12):
        a = tau * j / 12
        sector(shroud, 2.48, 2.912, a + 0.014, a + 0.504, -0.356, 0.158, m['dark'])
        sector(shroud, 2.506, 2.537, a + 0.039, a + 0.49, -0.267, 0.018, m['hot' if j % 4 == 0 else 'rim'])
        for k in range(7):
            b = a + 0.088 + 0.058 * k
            if not j % 3 and k < 4:
                box(
                    'Vent',
                    (2.713 * cos(b), 2.713 * sin(b), -0.274),
                    (0.204, 0.043, 0.019),
                    m['ebony'],
                    0.004,
                    shroud,
                    b + 0.31,
                )
            elif k == 6:
                pt = (2.717 * cos(b), 2.717 * sin(b), -0.267)
                drum('Screw', pt, 0.062, 0.041, m['rim'], 0.008, shroud, 32)
                box('Slot', (*pt[:2], -0.246), (0.088, 0.021, 0.006), m['ebony'], 0.002, shroud, b)
    return readout, shroud


def build():
    scene = s.start('A single source')
    scene.world.node_tree.nodes['Background'].inputs[0].default_value = (0.052, 0.108, 0.153, 1)
    scene.world.node_tree.nodes['Background'].inputs[1].default_value = 0.32
    scene.cycles.max_bounces = 4
    scene.cycles.glossy_bounces = 3
    s.lens()
    m = {
        'ebony': grain(mat('Hard rubber • case', (0.006, 0.018, 0.021), 0.53, 0.24), 156, 0.21, 0.0021),
        'dark': grain(mat('Midnight • anodised', (0.016, 0.051, 0.065), 0.39, 0.77), 162, 0.23, 0.002),
        'rim': grain(mat('Steel • index', (0.197, 0.312, 0.337), 0.28, 0.86), 252, 0.19, 0.001, (1, 1, 6)),
        'hot': mat('Amber enamel', AMBER, 0.32, 0.2, 1.74, 0.22),
        'blue': mat('Phosphor', (0.053, 0.87, 0.791), 0.31, 0.41, 1.13, 0.27),
        'alloy': grain(
            mat('Bronze casting • rolled lip', (0.935, 0.512, 0.177), 0.254, 0.89, 0.061, 0.33),
            2.51,
            0.249,
            0.034,
            (1, 2, 1),
        ),
        'inset': grain(
            mat('Old brass • inset', (0.282, 0.091, 0.033), 0.361, 0.732, 0.048, 0.18),
            1.9,
            0.184,
            0.059,
            (1, 3, 1),
        ),
        'raised': grain(
            mat('Champagne gold • engraving', (0.986, 0.653, 0.287), 0.207, 0.86, 0.102, 0.26),
            2.7,
            0.21,
            0.042,
        ),
    }
    ring_a, ring_b = bearing(m)
    s.group('16   /   Prop master • West Light')
    tag = insignia(None, 2.086, m['alloy'], m['inset'], m['raised'], True)
    # Use the exact same profile, casting, engraving and bail as the envelope.
    # The casting, inset and relief have independent axial tracks.
    parts = []
    for item in tag.children:
        if item.name.startswith('Recess'):
            parts.append((item, item.location.copy(), 13.7, LOCK - 11))
        if item.name.startswith('Family stamp'):
            parts.append((item, item.location.copy(), 31.3, LOCK))
    lamp('Side light', (-2.66, -2.486, 3.88), (0, 0, 0.68), 211, (0.746, 5.94), (1, 0.781, 0.45))
    lamp('Cool rake', (2.73, 1.373, 1.91), ORIGIN, 103, (1.444, 4.498), (0.161, 0.517, 0.742))
    lamp('Short edge', (-1.21, 1.78, 2.132), ORIGIN, 86, (3.113, 0.243), (0.97, 0.381, 0.134))
    sweep = lamp(
        'Moving softbox', (1.84, -1.97, 5.71), (0, 0, 0.5), 188, (1.152, 4.296), (0.99, 0.907, 0.779)
    )
    lock = lamp('Latch / low amber', (0, -0.2, -0.012), ORIGIN, 1, 0.57, AMBER, 'POINT')

    def animate(name, f, p, i):
        k = out(i, 0, 48)
        close = smooth(i, 23, 62)
        sweep_t = smooth(i, 7, 88)
        key(ring_a, 'rotation_euler', (0, 0, 1.302 * k + 0.246 * p), f)
        key(ring_b, 'rotation_euler', (0, 0, -0.227 * k - 0.301 * p), f)
        key(sweep, 'location', (2.634 - 5.761 * sweep_t, -1.815, 5.43), f)
        key(lock.data, 'energy', 0.91 + 24.58 * smooth(i, 38, LOCK) * (1 - smooth(i, LOCK, 67)), f)
        for part, loc, travel, stop in parts:
            lifted = 1 - smooth(i, stop - 20, stop)
            key(part, 'location', loc + Vector((0, 0, travel * lifted)), f)
        angle = Euler(
            (-0.061 + 0.224 * close, -0.42 + 0.417 * close + 0.098 * p, -0.52 + 0.797 * k - 0.346 * p)
        )
        pos = Vector((0, -0.158, 0.79 + 0.31 * (1 - close) + 0.063 * sin(tau * p)))
        key(tag, 'location', pos, f)
        key(tag, 'rotation_euler', angle, f)
        # Dolly over the chip into a frontal registration, then a gentle orbit.
        u = 0.843 * out(i, 0, 59) + 0.157 * p
        eye = lerp((2.974, -1.043, 2.761), (0.348, -1.812, 9.189), u)
        aim = lerp((-0.026, -0.124, 1.338), (0.0, 0.093, 0.79), u)
        shift = 0.062 + 0.129 * out(i, -1, 35)
        look(f, eye, aim, 48, aim, 5.1, 0.131 - 0.14 * u, (shift, 0))
        matrix = angle.to_matrix()

        def point(x, y, z):
            return tuple(pos + matrix @ Vector((x, y, z)) * (2.086 / 68))

        return {
            'origin': point(0, 0, 3),
            'edge': point(32, -11, 1),
            'top': point(-34, 30, 0),
            'ring': point(0, 38, 0),
            'probe': point(14, -29, 0),
        }

    s.bake(SETS['relic'], animate)
