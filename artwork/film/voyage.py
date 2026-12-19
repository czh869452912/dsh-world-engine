"""The same harbour under the same order, now from a player's perspective."""

from math import cos, pi, sin

import port
import studio as s
from paper import insignia
from studio import drum, key, lamp, look, mat, obj, ring, wire
from timeline import LAND, PLAY, lerp, out, sat, smooth


def board():
    s.group('14   /   Night Ferry • playable model')
    amber = mat('Harbour closed', (1, 0.094, 0.009), 0.28, 0.31, 3.2)
    green = mat('Footpath', (0.031, 0.778, 0.636), 0.23, 0.51, 2.7)
    black = mat('Cast iron', (0.013, 0.039, 0.044), 0.24, 0.71)
    gold = mat('Clue / gold', (1, 0.537, 0.14), 0.26, 0.71, 0.27)
    # Physical breakwater. Dotted buoys, rotating lights and mooring chains.
    gate = (-1.243, -4.853, 0.286)
    for j in range(8):
        x = gate[0] + (j - 3.5) * 0.423
        y = gate[1] + (j - 3.5) * 0.331
        drum('Gate • float', (x, y, 0.061), 0.088, 0.119, black, 0.013, n=32)
        drum('Mast', (x, y, 0.203), 0.021, 0.291, black, 0.006, n=20)
        for z in (0.093, 0.226, 0.253):
            ring('Running lamp', (x, y, z), 0.084 if z < 0.1 else 0.021, 0.007, amber, n=32)
        drum('Hazard light', (x, y, 0.36), 0.027, 0.068, amber, 0.006, n=20)
        if not j % 2:
            lamp('Red reflection', (x, y, 0.223), (x, y, 0), 0.269, 0.067, (1, 0.039, 0.008), 'POINT')
        if j:
            wire(
                'Chain',
                [
                    (x - 0.423 * k / 16, y - 0.331 * k / 16, 0.312 - 0.097 * sin(pi * k / 16))
                    for k in range(17)
                ],
                0.009,
                gold,
            )
    route = [
        (-3.09, -3.749, 0.259),
        (-3.09, -2.915, 0.284),
        (-3.389, -2.057, 0.58),
        (-2.856, -1.334, 0.823),
        (-2.163, -1.129, 0.983),
        (-1.618, -0.762, 1.168),
        (-0.769, -0.353, 1.427),
        (-0.132, -0.356, 1.727),
        (0.392, -0.38, 1.823),
    ]
    wire('Trail inlay', route, 0.016, black)
    flag = obj('Player token • Lu Qi')
    drum('Base', (0, 0, 0.049), 0.151, 0.109, black, 0.019, flag, n=56)
    for z, r in [(0, 0.146), (0.081, 0.144), (0.115, 0.107)]:
        ring('Mint rim', (0, 0, z), r, 0.011, green, flag, n=44)
    drum('Pedestal', (0, 0, 0.207), 0.029, 0.26, gold, 0.006, flag, 24)
    tag = insignia(flag, 0.338, gold, black, green, False)
    tag.location.z = 0.369
    tag.rotation_euler.x = 0.592
    lamp('Player light', (0, 0, 0.192), (0, 0, 0), 0.51, 0.146, (0.011, 1, 0.78), 'POINT', flag)
    for k, (x, y, z) in enumerate(route):
        ring('Station', (x, y, z), 0.069 if k < 8 else 0.231, 0.013, green, n=40)
        if k % 2 == 0:
            lamp('Pilots', (x, y, z + 0.041), (x, y, 0), 0.454, 0.112, (0.012, 0.811, 0.64), 'POINT')

    # Camera moves from the launch to a legible strategy view, then follows the
    # chosen path. All UI points use actual camera projections at shutter centre.
    def animate(f, t, i):
        p = smooth(i, PLAY, LAND)
        loc = p * (len(route) - 1)
        j = min(int(loc), len(route) - 2)
        xyz = lerp(route[j], route[j + 1], loc - j)
        key(flag, 'location', (xyz[0], xyz[1], xyz[2] + 0.051 + 0.033 * cos(i * 0.139)), f)
        key(flag, 'rotation_euler', (0, 0, -0.112 + 0.34 * sin(i * 0.073)), f)
        u = 0.84 * out(i, 0, 50) + 0.16 * sat(i, 0, PLAY)
        a = smooth(i, 94, 153)
        eye = lerp((-3.65, -6.75, 1.575), (1.63, -10.22, 12.11), u)
        eye = lerp(eye, (3.676, -5.658, 4.471), a)
        target = lerp((-3.09, -3.947, 0.381), (-1.027, -1.929, 0.469), u)
        target = lerp(target, (0.401, -0.031, 2.256), a)
        focus = lerp((-3.09, -3.80, 0.49), (-1.967, -2.718, 0.65), u)
        focus = lerp(focus, (0.392, -0.314, 2.027), a)
        look(
            f,
            eye,
            target,
            48 - 16.3 * u + 4.2 * a,
            focus,
            5.4 - 0.54 * u,
            -0.092 + 0.116 * u - 0.067 * a,
            (-0.127 * u, 0.009 + 0.082 * a),
        )
        return dict(
            gate=gate,
            token=tuple(flag.location),
            goal=route[-1],
            **{f'r{k}': loc for k, loc in enumerate(route)},
        )

    return animate


def build():
    port.build(game=True)
