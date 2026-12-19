"""Original printed matter for the teleprinter, comparator and two cloth-bound novels."""

from math import cos, pi, sin, tau

import skia as sk
from graphics import IMAGES, MINT, ORANGE, Canvas, polar
from printshop import TEX, engrave

NAVY = '072430'
DEEP = '051D29'
PARCHMENT = 'F1E8D2'
RUST = 'D54323'
GILT = 'E7BB76'


def family(c, x, y, w, color, back=None):
    """The same broken corner used on the wax and the metal pendant."""
    with c.group(x, y, sx=w / 68):
        shape = [(-34, -30), (32, -30), (32, 11), (14, 29), (-34, 29)]
        if back:
            c.poly(shape, back)
        c.poly(shape, color, width=4)
        c.poly(
            [(-21, 12), (-21, -12), (16, -12), (16, -2), (-12, -2), (-12, 13), (9, 13), (9, 8), (18, 8)],
            color,
            width=3.4,
            closed=False,
        )
        for a, b in [(-19, -8), (3, 18)]:
            c.line(0, a, 0, b, color, width=3.7)


def telegram(sent=False):
    c = Canvas(1056, 1100, 2, 'F5EDCC')
    c.box(68, 31, 920, 1031, NAVY, 0.88, 3)
    c.box(81, 43, 894, 1006, NAVY, 0.6, 1)
    for i in range(22):
        for x in (32, 1024):
            c.dot(x, i * 50 + 29, 13, '3E433E')
            c.dot(x + 1, i * 50 + 30, 11, '181D1E')
    for x in range(105, 960, 21):
        c.line(x, 206, x + 10, 206, NAVY, 0.7, 2)
        c.line(x, 672, x + 10, 672, NAVY, 0.7, 2)
    c.box(118, 88, 109, 70, RUST)
    c.word('急', 173, 145, 55, PARCHMENT, weight=870, align='center')
    c.word('港务处', 253, 143, 54, NAVY, weight=750, tracking=5)
    c.code('WEST  /  017', 936, 139, 36, NAVY, align='right', tracking=3, weight=700)
    c.word('封港令', 530, 432, 199, NAVY, weight=870, kind='serif', align='center', tracking=19)
    c.word('即刻封锁航道', 528, 576, 64, NAVY, weight=650, align='center', tracking=9)
    c.word('罗岚签发' if sent else '码头收讫', 123, 781, 41, RUST, weight=760, tracking=8)
    c.word('18:00' if sent else '18:01', 116, 956, 166, RUST, weight=670, kind='num', tracking=-3)
    with c.group(775, 854, rot=-12):
        c.dot(0, 0, 144, RUST, 0.85, 7)
        c.dot(0, 0, 131, RUST, 0.85, 3)
        for j in range(36):
            c.line(*polar(0, 0, 120, j * tau / 36), *polar(0, 0, 110, j * tau / 36), RUST, 0.8, 2.6)
        c.word('发' if sent else '收', 0, 50, 141, RUST, 0.95, 850, 'serif', 'center')
    c.save(TEX / ('issued.png' if sent else 'order.png'))


def dial():
    c = Canvas(820, 820, 1, '122732')
    for r in (242, 344, 364):
        c.dot(410, 410, r, GILT, 0.58, 2)
    for i in range(60):
        a = i * tau / 60 - pi / 2
        col = ORANGE if i == 0 else PARCHMENT
        c.line(
            *polar(410, 410, 340, a),
            *polar(410, 410, 300 if not i % 5 else 320, a),
            col,
            0.9,
            6 if not i % 5 else 3,
        )
        if not i % 5:
            c.word(
                str(i // 5 or 12), 410 + 270 * cos(a), 426 + 270 * sin(a), 39, col, 1, 560, 'num', 'center'
            )
    c.logo(367, 214, 86, GILT)
    c.code('HARBOUR', 410, 546, 30, PARCHMENT, align='center', tracking=8)
    c.code('CH.  02', 410, 594, 21, MINT, align='center')
    c.save(TEX / 'clockface.png')


def jacket(west):
    c = Canvas(1000, 1500, 2, PARCHMENT if west else 'E6532C')
    ink = NAVY if west else DEEP
    accent = RUST if west else PARCHMENT
    title, name, subtitle, code = (
        ('西灯塔', '沈澄', 'WEST LIGHT', '01') if west else ('夜航人', '陆七', 'NIGHT FERRY', '02')
    )
    # A half-tone hydrographic print under the foil and a common registration disc.
    engrave(c, 584, 897, 318, 36, ink)
    if west:
        arch = sk.Path()
        arch.moveTo(174, 1368)
        arch.lineTo(174, 761)
        arch.cubicTo(174, 281, 900, 281, 900, 761)
        arch.lineTo(900, 1368)
        arch.close()
        with c.group():
            c.c.clipPath(arch, doAntiAlias=True)
            c.image(IMAGES / 'west-light.png', 160, 349, 771, 1041, crop=(279, 0, 889, 1200))
            c.gradient((0, 753), (0, 1368), [(0, DEEP, 0), (0.62, DEEP, 0.08), (1, DEEP, 0.96)])
        for x in (160, 914):
            c.line(x, 758, x, 1368, ink, 1, 3)
        c.arc(537, 759, 377, 180, 180, ink, 1, 2.5)
        c.dot(812, 545, 48, ORANGE)
        for y in (561, 575, 589):
            c.line(741, y, 921, y, PARCHMENT, 1, 5)
    else:
        c.dot(569, 747, 319, PARCHMENT)
        c.dot(569, 747, 344, NAVY, 0.83, 3)
        for j in range(19):
            a = j * pi / 23 + 0.14
            c.line(
                569 + 318 * cos(a), 747 - 318 * sin(a), 569 + 340 * cos(a), 747 - 340 * sin(a), ink, 0.67, 3
            )
        for j in range(12):
            y = 731 + j * 20
            c.line(160, y, 938, y, RUST, 0.75, 1.75 + j * 0.98)
        # A two-ink linocut of the pilot launch in the 3D harbour.
        c.box(145, 1001, 791, 367, DEEP)
        for i in range(17):
            y = 985 + i * 19
            pts = [
                (158 + j * 8, y + 11 * sin(i * 0.24 + j * 0.16) + 4 * cos(i * 0.43 + j * 0.31))
                for j in range(97)
            ]
            c.poly(pts, ORANGE if i % 3 else PARCHMENT, 0.91, 4, False)
        with c.group(524, 943, rot=-6, sx=0.98):
            c.poly([(-316, -21), (352, -36), (251, 74), (-201, 87)], ink)
            c.line(-271, 14, 303, 3, ORANGE, 1, 12)
            c.box(-212, -183, 371, 165, ink)
            c.box(-234, -204, 416, 24, DEEP)
            c.box(-187, -223, 275, 20, DEEP)
            for j in range(5):
                c.box(-192 + j * 69, -157, 52, 72, ORANGE if j == 1 else PARCHMENT)
            c.line(-69, -223, -69, -426, DEEP, 1, 10)
            c.poly([(-75, -386), (-184, -374), (-174, -310), (-74, -329)], RUST)
            c.line(-69, -392, 219, -21, DEEP, 1, 4)
            c.line(-69, -361, -274, -21, DEEP, 1, 3)
            c.line(-281, -71, 239, -71, DEEP, 1, 6)
            for j in range(9):
                c.line(-278 + 64 * j, -71, -278 + 64 * j, -20, DEEP, 1, 6)
            c.dot(-69, -421, 13, ORANGE)
        for j in range(3):
            with c.group(559 + 119 * j, 567 + 46 * sin(j * 2.1), rot=-12 + j * 6):
                c.bez([(-49, -17), (-22, -13), (-10, -9), (0, 3)], 1, ink, 1, 6)
                c.bez([(0, 3), (8, -9), (20, -16), (46, -17)], 1, ink, 1, 6)
    c.box(53, 45, 905, 1412, ink, 0.91, 3)
    c.box(57, 48, 53, 1407, ink)
    c.word(code, 85, 129, 40, accent, 1, 700, 'num', 'center')
    c.word('潮 汐 来 信', 153, 124, 38, ink, 1, 700, tracking=3)
    c.code(subtitle, 900, 119, 37, ink, align='right', tracking=4, weight=700)
    c.line(154, 159, 918, 159, ink, 1, 3.8)
    c.word(title, 149, 341, 178, ink, 1, 900, 'serif', tracking=12)
    c.word(name + '篇', 910, 330, 47, ink, 1, 760, align='right', tracking=5)
    c.box(116, 1368, 835, 79, PARCHMENT if west else 'E6532C')
    c.code('WORLD  ENGINE    /    FICTION', 165, 1420, 27, ink, align='left', tracking=4)
    c.logo(831, 1383, 70, ink)
    family(c, 251, 1266, 104, GILT, DEEP)
    c.save(TEX / ('west-book.png' if west else 'night-book.png'))


def build():
    TEX.mkdir(exist_ok=True, parents=True)
    telegram()
    telegram(sent=True)
    dial()
    jacket(True)
    jacket(False)


if __name__ == '__main__':
    build()
