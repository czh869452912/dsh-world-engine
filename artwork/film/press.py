"""Working teleprinter, seal comparison bench and twin hardcover editions."""

from math import cos, pi, sin, tau

import imprints
import printshop
import studio as s
from mathutils import Euler, Quaternion, Vector
from paper import insignia, stock, surface, waxseal
from studio import AMBER, ORIGIN, WARM, box, drum, grain, key, lamp, look, mat, obj, ring, wire
from timeline import FEED, MATCH, SETS, lerp, out, sat, smooth


def fastener(parent, x, y, z, radius, m):
    drum('Clamping screw', (x, y, z), radius, 0.027, m['steel'], 0.005, parent, 24)
    box(
        'Slot',
        (x, y, z + 0.014),
        (radius * 1.48, radius * 0.28, 0.004),
        m['black'],
        0.001,
        parent,
        a=(x * 4.6 + y * 1.7) % pi,
    )


def machine(m):
    s.group('11   /   Telegraph • port authority')
    root = obj('Dispatch receiver')
    body = grain(
        mat('Lacquer / heavy machinery', (0.037, 0.094, 0.108), 0.275, 0.42, 0, 0.32), 141, 0.17, 0.003
    )
    ceramic = grain(mat('Ivory enamel', (0.639, 0.68, 0.596), 0.31, 0.22, 0, 0.35), 188, 0.09, 0.003)
    rubber = grain(mat('Vulcanised rubber', (0.006, 0.009, 0.011), 0.52), 230, 0.24, 0.003)
    paper = grain(stock('Harbour order / thermal print', 'order', 0.65, 0, 0.14), 332, 0.308, 0.003)
    copy = grain(stock('Harbour order / sender', 'issued', 0.65, 0, 0.14), 332, 0.308, 0.003)
    light = mat('Received / amber', AMBER, 0.21, 0.32, 2.9, 0.42)
    bed = m['black']
    steel = m['steel']
    brass = m['brass']
    box('Table', (0, 0, -0.43), (18, 15, 0.61), bed, 0.05, root)
    for pos in (-2.91, 2.9):
        box('Cradle', (pos + 0.24, 0, -0.05), (0.16, 4.34, 0.39), steel, 0.053, root)
    box('Chassis', (-0.27, 0, 0.008), (6.64, 4.954, 0.46), body, 0.144, root)
    box('Plinth', (-0.27, 0, 0.248), (6.51, 4.83, 0.085), steel, 0.035, root)
    box('Upper deck', (-0.27, 0, 0.305), (6.464, 4.798, 0.086), body, 0.035, root)
    box('Output channel', (0, -0.63, 0.36), (2.481, 3.338, 0.092), bed, 0.043, root)
    for i in range(18):
        box('Rib', (-0.972 + 0.114 * i, -0.605, 0.412), (0.058, 3.22, 0.032), steel, 0.012, root)
    # The paper runs below the upper casting, then over the ribbed discharge tray.
    slip = obj('Slip / linear feed', parent=root)
    receipts = [
        surface(slip, 'Order no. 017 / ' + name, ORIGIN, (2.042, 2.127), sheet, 0.016, 0.004)
        for name, sheet in [('received', paper), ('issued', copy)]
    ]
    for sign in (-1, 1):
        x = 1.155 * sign
        box('Guide rail', (x, -0.497, 0.455), (0.174, 3.205, 0.162), steel, 0.035, root)
        box('Polished lip', (x, -0.484, 0.54), (0.09, 3.114, 0.018), brass, 0.008, root)
        for y in (-1.922, -0.81, 0.004, 0.639):
            fastener(root, x, y, 0.56, 0.042, m)
        box('Runner', (sign * 1.056, -0.478, 0.496), (0.023, 3.003, 0.039), rubber, 0.006, root)
    box('Hood seal', (0, 1.755, 0.72), (3.08, 1.78, 0.446), rubber, 0.077, root)
    box('Hood', (0, 1.831, 0.801), (3.313, 1.843, 0.565), ceramic, 0.116, root)
    box('Mouth', (0, 1.00, 0.77), (2.685, 0.311, 0.419), bed, 0.081, root)
    box('Lower knife', (0, 0.883, 0.528), (2.312, 0.119, 0.089), brass, 0.016, root)
    box('Warning strip', (0, 1.091, 1.083), (2.212, 0.061, 0.014), m['orange'], 0.005, root)
    for j in range(19):
        box('Breather', (-1.27 + j * 0.141, 1.91, 1.082), (0.045, 0.731, 0.016), bed, 0.008, root)
    feed = obj('Drive shaft', loc=(0, 0.677, 0.651), parent=root)
    feed.rotation_mode = 'QUATERNION'
    drum('Roller', ORIGIN, 0.143, 2.78, steel, 0.012, feed)
    for j in range(11):
        x = -1.037 + 0.208 * j
        drum('Grip', (0, 0, x), 0.168, 0.168, rubber, 0.012, feed, 64)
        for z in (-0.08, 0.08):
            ring('Witness line', (0, 0, x + z), 0.158, 0.006, brass, feed, 48)
        for k in range(4):
            a = k * pi / 2 + j * 0.17
            box(
                'Feed tooth',
                (0.169 * cos(a), 0.169 * sin(a), x),
                (0.003, 0.011, 0.159),
                steel,
                0.001,
                feed,
                a,
            )
    for sign in (-1, 1):
        x = 1.36 * sign
        box('Roller bearing', (x, 0.763, 0.61), (0.29, 0.583, 0.47), body, 0.06, root)
        fastener(root, x, 0.72, 0.853, 0.071, m)
        box('Fiducial light', (x, 0.358, 0.432), (0.216, 0.061, 0.041), light, 0.009, root)
    # Clock at the side, milled bezel and a real rotating seconds hand.
    dial = obj('Ship clock', loc=(2.102, -0.117, 0.509), parent=root)
    for rad, h, z, metal in [
        (0.691, 0.28, 0, steel),
        (0.635, 0.107, 0.152, brass),
        (0.587, 0.062, 0.218, bed),
        (0.552, 0.011, 0.251, stock('Dial / indices', 'clockface', 0.32, 0, 0.23)),
    ]:
        drum('Face', (0, 0, z), rad, h, metal, 0.009, dial, 128)
    for j in range(80):
        a = tau * j / 80
        box(
            'Bezel grip',
            (0.673 * cos(a), 0.673 * sin(a), 0.102),
            (0.049, 0.021, 0.114),
            steel if j % 5 else brass,
            0.004,
            dial,
            a,
        )
    for rad, metal in [(0.559, steel), (0.596, brass), (0.638, steel)]:
        ring('Chapter ring', (0, 0, 0.26), rad, 0.012, metal, dial)
    pointers = []
    for j, length in enumerate([0.328, 0.479, 0.505]):
        parent = obj('Pointer pivot', loc=(0, 0, 0.28 + j * 0.019), parent=dial)
        box(
            'Pointer',
            (0, length * 0.39, 0),
            (0.045 - j * 0.015, length * 1.13, 0.011),
            ceramic if j < 2 else light,
            0.004,
            parent,
        )
        pointers.append(parent)
    drum('Spindle', (0, 0, 0.344), 0.059, 0.06, brass, 0.006, dial)
    for x in (-2.84, -2.29, -1.76, 1.768, 2.336):
        for y in (-1.868, -1.295):
            drum('Key socket', (x, y, 0.389), 0.233, 0.111, bed, 0.019, root, 48)
            drum('Key rim', (x, y, 0.447), 0.209, 0.066, steel, 0.013, root, 48)
            drum(
                'Key cap',
                (x, y, 0.536),
                0.175,
                0.175,
                m['orange'] if x == -1.76 or (x == 2.336 and y < -1.5) else body,
                0.031,
                root,
                64,
            )
            ring('Key inlay', (x, y, 0.622), 0.127, 0.006, ceramic, root, 48)
            box('Key index', (x, y, 0.627), (0.093, 0.017, 0.01), ceramic, 0.004, root, a=x * 0.9)
    for x in (-2.794, -2.478, -2.162, -1.846, 1.928, 2.261, 2.594):
        box('Signal housing', (x, 1.705, 0.458), (0.237, 1.14, 0.229), steel, 0.038, root)
        for i in range(10):
            block = light if (i + round(x * 13)) % 5 else m['teal']
            box('Signal lamp', (x, 1.276 + i * 0.098, 0.581), (0.132, 0.043, 0.034), block, 0.011, root)
    for j in range(20):
        box('Cooling slot', (-2.348, -0.797 + 0.084 * j, 0.36), (1.476, 0.049, 0.036), bed, 0.015, root)
    for x in (-3.37, 2.796):
        for y in (-2.191, 2.203):
            fastener(root, x, y, 0.351, 0.069, m)
    keylight = lamp('West window', (-2.0, 0.99, 4.8), (0, 0, 0), 124, (1.33, 4.5), (0.8, 0.9, 1.0))
    lamp('Slot • reflected light', (2.118, -2.861, 2.48), ORIGIN, 73, (0.42, 3.71), (0.99, 0.49, 0.212))
    lamp('Blue edge', (2, 2, 2.16), ORIGIN, 63, (3.2, 0.21), (0.19, 0.822, 0.986))
    pilot = lamp('Activity lamp', (-0.97, 0.575, 0.53), (-0.91, -1, 0.486), 0.5, 0.106, AMBER, 'POINT')
    return slip, feed, pointers, keylight, pilot, receipts


def comparator(m):
    s.group('12   /   The missing corner')
    root = obj('Evidence tray', loc=(30, 0, 0))
    letter = grain(stock('Cotton / fragment', 'fold', 0.77), 200, 0.47, 0.004)
    chart = grain(stock('Map / inspection', 'chart', 0.68), 233, 0.22, 0.002)
    surface(root, 'Sea chart', ORIGIN, (7.68, 5.12), chart, 0.04).rotation_euler.z = 0.21
    envelope = obj('Post / sealed', loc=(0, 0, 0.084), parent=root)
    surface(envelope, 'Air mail', ORIGIN, (3.49, 2.282), letter, 0.135)
    cord = mat('Dyed twine', (0.181, 0.016, 0.001), 0.68)
    for k in (-1, 1):
        wire(
            'Cord',
            [
                (-1.75, -0.15 + 0.024 * k, 0.068),
                (-0.201, -0.144 + 0.024 * k, 0.072),
                (1.746, -0.165 + 0.024 * k, 0.069),
            ],
            0.011,
            cord,
            envelope,
        )
        wire('Fold', [(1.731 * k, 1.126, 0.069), (0.109 * k, -0.148, 0.069)], 0.009, m['brass'], envelope)
    waxseal(envelope)
    tag = insignia(root, 0.422, m['gold'], m['brass'], m['gold'], True)
    lamp(
        'Inspection strip', (-1.121, 1.406, 2.85), ORIGIN, 88, (2.6, 0.411), (0.974, 0.864, 0.68), parent=root
    )
    bar = lamp(
        'Comparison light', (1.61, -0.68, 2.124), ORIGIN, 68, (0.41, 2.1), (0.95, 0.68, 0.31), parent=root
    )
    lamp('North glass', (0.9, 0.551, 1.05), ORIGIN, 16, (0.82, 0.115), (0.369, 0.734, 1.0), parent=root)
    return tag, bar


def novels(m):
    s.group('13   /   Two stories • a common world')
    root = obj('Edwards / reading stand', loc=(60, 0, 0))
    velvet = grain(mat('Bookcloth / night', (0.006, 0.02, 0.026), 0.55, 0.33), 410, 0.17, 0.006)
    box('Press bed', (0, 0, -0.496), (17, 12, 0.68), velvet, 0.074, root)
    paper = grain(mat('End grain / deckle', (0.83, 0.696, 0.45), 0.71), 281, 0.44, 0.009, (1, 1, 4))
    foil = mat('Gilt / paper edges', (0.77, 0.385, 0.089), 0.31, 0.67)
    for j in range(9):
        ring('Survey ring', (0, 0, -0.156), 2.2 + 0.189 * j, 0.0035, m['steel'], root, 184, 6)
    for j in range(90):
        a = tau * j / 90
        box(
            'Bearing',
            (2.315 * cos(a), 2.315 * sin(a), -0.148),
            (0.187 if j % 5 == 0 else 0.061, 0.009, 0.009),
            foil if j % 5 == 0 else m['steel'],
            parent=root,
            a=a,
        )
    books = []
    for j in range(2):
        book = obj('West Light' if j == 0 else 'Night Ferry', parent=root)
        cover = grain(
            stock('Letterpress ' + str(j + 1), 'night-book' if j else 'west-book', 0.436, 0.014, 0.18),
            431,
            0.15,
            0.0025,
        )
        cloth = grain(
            mat('Spine • cloth', (0.011, 0.083, 0.101) if j == 0 else (0.38, 0.031, 0.006), 0.49),
            157,
            0.36,
            0.004,
        )
        box('Text block', (0, 0, 0), (1.688, 2.579, 0.285), paper, 0.016, book)
        for n in range(37):
            z = -0.134 + 0.00735 * n
            box(
                'Gathering',
                (0.001, 0.012 * sin(n * 2.3), z),
                (1.686 + 0.007 * cos(n), 2.553, 0.003),
                foil if not n % 5 else paper,
                0.001,
                book,
            )
        box('Spine', (-0.846, 0, 0), (0.122, 2.645, 0.389), cloth, 0.034, book)
        for y in (-1.152, -1.074, -0.69, 0.66, 1.068, 1.152):
            box('Raised band', (-0.853, y, 0), (0.123, 0.033, 0.392), foil, 0.013, book)
        box('Endboard', (0, 0, -0.165), (1.776, 2.664, 0.061), cloth, 0.015, book)
        box('Board', (0, 0, 0.167), (1.776, 2.664, 0.061), cloth, 0.012, book)
        surface(book, 'Dust jacket', (0.006, 0, 0.202), (1.743, 2.621), cover, 0.016, 0.005)
        box(
            'Ribbon',
            (0.528, -1.358, -0.051),
            (0.122, 0.306, 0.011),
            m['orange'] if j == 0 else m['teal'],
            0.003,
            book,
        )
        books.append(book)
    lamp('Press • wash', (-1.812, -2.87, 5.65), ORIGIN, 336, (4.08, 3.445), (0.98, 0.96, 0.87), parent=root)
    bar = lamp(
        'Press • foil', (2.641, 0.016, 2.661), ORIGIN, 36, (0.491, 3.982), (0.44, 0.913, 1.0), parent=root
    )
    lamp('Press • sunrise', (1.51, 4.14, 0.917), ORIGIN, 140, (4, 0.41), WARM, parent=root)
    return books, bar


def build():
    printshop.build()
    imprints.build()
    scene = s.start('The signal room')
    scene.world.node_tree.nodes['Background'].inputs[0].default_value = (0.037, 0.059, 0.07, 1)
    scene.world.node_tree.nodes['Background'].inputs[1].default_value = 0.27
    scene.cycles.max_bounces = 3
    scene.cycles.glossy_bounces = 2
    s.lens()
    m = {
        'steel': grain(mat('Steel / brushed', (0.148, 0.236, 0.25), 0.224, 0.91), 255, 0.084, 0.002),
        'brass': grain(mat('Bronze / patina', (0.34, 0.095, 0.012), 0.321, 0.76), 269, 0.154, 0.0018),
        'gold': grain(mat('Bronze / polished', (0.96, 0.511, 0.179), 0.21, 0.853, 0.053), 447, 0.091, 0.0014),
        'black': mat('Hard shell', (0.007, 0.017, 0.021), 0.271, 0.72),
        'orange': mat('Enamel / acid orange', AMBER, 0.254, 0.288, 0.44, 0.35),
        'teal': mat('Phosphor / cyan', (0.092, 0.746, 0.649), 0.24, 0.32, 1.28, 0.12),
    }
    slip, feed, pointers, window, pilot, receipts = machine(m)
    tag, sweep = comparator(m)
    books, strip = novels(m)

    def animate(name, f, p, i):
        u = sat(p)
        if name in ('dispatch', 'send'):
            sent = name == 'send'
            for n, receipt in enumerate(receipts):
                key(receipt, 'location', (0, 0, 0 if n == int(sent) else -3), f)
            # Three pulls of the same length. The two feed wheels travel the
            # corresponding arc, with the paper emerging underneath the hood.
            travel = sum(smooth(i, k, k + 10) for k in FEED) / len(FEED)
            pos = 1.571 - 2.082 * travel
            key(slip, 'location', (0, pos, 0.462), f)
            turn = Quaternion((0, 1, 0), pi / 2) @ Quaternion((0, 0, 1), -2.082 * travel / 0.168)
            key(feed, 'rotation_quaternion', turn, f)
            key(pilot.data, 'energy', 0.368 + 1.36 * sin(travel * 3 * pi) ** 2, f)
            key(window, 'location', (-1.29 - 1.72 * p, 1.12, 4.96), f)
            for hand, sec in zip(
                pointers, (0.5 if sent else 0.501, 0 if sent else 1 / 60, (i - 40) / (24 * 60))
            ):
                key(hand, 'rotation_euler', (0, 0, -sec * tau), f)
            t = 0.81 * out(p, 0, 0.62) + 0.19 * p
            eye = lerp((1.508, -2.461, 2.486), (0.62, -3.44, 9.16), t)
            aim = lerp((-0.039, 0.488, 0.644), (0.218, -0.364, 0.472), t)
            if sent:
                eye = lerp((-1.61, -2.59, 5.83), (-0.18, -1.31, 8.68), 0.76 * t + 0.24 * p)
                aim = (0.093, 0.012 - 0.51 * t, 0.492)
                look(f, eye, aim, 51, aim, 4.8, 0.369 - 0.285 * t, (-0.088, 0))
            else:
                look(f, eye, aim, 53, aim, 3.2 + 1.1 * t, 0.151 - 0.237 * t, (-0.172 * t, 0))
            return {'receipt': (0, pos, 0.471), 'pilot': (-1.36, 0.358, 0.45)}
        if name == 'match':
            move = smooth(i, 44, 80)
            drop = smooth(i, 74, MATCH)
            x = -0.883 + 0.883 * move
            h = 0.357 + 0.072 * sin(move * pi) - 0.094 * drop
            key(tag, 'location', (x, -0.15, h), f)
            key(tag, 'rotation_euler', (0.094 * (1 - drop), -0.273 * (1 - move), 0.318 - 0.488 * move), f)
            key(sweep, 'location', (1.914 - 3.498 * p, -0.633, 2.113), f)
            eye = lerp((28.926, -1.49, 1.468), (30.012, -0.591, 2.733), 0.69 * out(u, 0, 0.518) + 0.31 * u)
            aim = (29.61 + 0.39 * move, -0.135, 0.214)
            look(
                f,
                eye,
                aim,
                50 + 4 * move,
                (29.64 + 0.36 * move, -0.15, 0.265),
                6.8,
                -0.102 + 0.127 * u,
                (-0.031 - 0.148 * move, 0),
            )
            return {'wax': (30, -0.15, 0.219), 'bronze': (30 + x, -0.15, h + 0.03)}
        if name == 'editions':
            t = out(u, -0.035, 0.732)
            anchors = {'left': (59.029, 0.043, 0.212), 'right': (60.971, -0.043, 0.212)}
            for k, book in enumerate(books):
                sign = k * 2 - 1
                slide = out(u, 0.073 * k - 0.031, 0.642 + 0.055 * k)
                # Stacked cloth-bound copies separate, clearing one another
                # before the top volume settles onto the reading stand.
                z = 0.067 + (0.441 * (1 - smooth(p, 0.392, 0.817)) if k == 0 else 0)
                z += 0.228 * sin(pi * slide)
                pos = (sign * (0.098 + 0.871 * slide), -0.063 * sign * slide, z)
                angle = (
                    -0.13 * sin(pi * slide),
                    sign * 0.29 * sin(pi * slide),
                    -sign * (0.22 - 0.168 * slide),
                )
                key(book, 'location', pos, f)
                key(book, 'rotation_euler', angle, f)
                # Project the shared family die in jacket() onto the moving cover.
                stamp = Vector((0.006 + 1.743 * (0.251 - 0.5), 2.621 * (0.5 - 1266 / 1500), 0.21))
                p0 = Vector((60, 0, 0)) + Vector(pos) + Euler(angle).to_matrix() @ stamp
                anchors['die' + str(k)] = tuple(p0)
            key(strip, 'location', (-2.578 + p * 5.23, 0.47, 3.319), f)
            aim = (60, 0.019, 0.66 - 0.436 * t)
            eye = lerp((58.793, -2.531, 2.394), (60.119, -1.62, 9.789), 0.82 * t + 0.18 * p)
            look(f, eye, aim, 46, aim, 4.3, -0.132 + 0.091 * t, (-0.166 * t, 0))
            return anchors

    s.bake(SETS['press'], animate)
