"""Ninety seconds in one world. Film plates remain local-time, zero-based."""

import itertools
from functools import lru_cache
from math import pi, sin

import numpy as np
from finish import (
    BLACK,
    PAPER,
    RED,
    bracket,
    caption,
    carrier,
    film,
    glints,
    island,
    lensflare,
    lightcut,
    metadata,
    shade,
    texture,
    transmit,
    wipe,
)
from future import afterlight, note, screen
from graphics import FOG, GOLD, INK, IVORY, MINT, ORANGE, WHITE
from motion import arrow, choices, rewind, time_icon
from timeline import (
    DAYBREAK,
    GAME,
    HERE,
    JOURNEY,
    LAND,
    LOCK,
    MATCH,
    NOVELS,
    PLAY,
    PROP,
    SIGNATURE,
    VISION,
    VISION_LENGTH,
    lerp,
    mix,
    out,
    sat,
    smooth,
)
from titles import brand, crop, endcard, heading, route, status

STILLS = HERE / 'Stills'
SEA = '097974'
RUST = 'C84821'
ICEMIST = 'ACD0CD'


def beacon_lines(v, p, i, alpha=1):
    """A single light sets several routes in motion on the open pages."""
    for src, dst, start, dt, lift, c in (
        ('optic', 'mast0', 5, 20, 151, MINT),
        ('optic', 'mast2', 12, 16, 126, GOLD),
        ('mast0', 'dock', 24, 14, 66, GOLD),
        ('mast2', 'train', 27, 18, 68, MINT),
    ):
        k = i - start
        transmit(v, p[src], p[dst], k / dt, k, c, lift, alpha * 0.92)


def opening(v, i):
    name = 'volume' if i < 90 else 'optic'
    film(v, name, i)
    shade(v, 0.28)
    p = metadata(name, i)
    x, y, _ = p['optic']
    a = 1 - smooth(i, 58, 66)
    glints(v, i, 0.65)
    if i < 71:
        beacon_lines(v, p, i, 1 - smooth(i, 58, 69))
    glow = smooth(i, 41, 112)
    k = smooth(i, 74, 91)
    lensflare(
        v, x, y, mix(114, 380 + 172 * glow, k), mix(0.58 + 0.16 * sin(i * 0.14), 0.069 + 0.84 * glow, k)
    )
    # Name the tool and its host before entering the story through the lens.
    if a:
        v.gradient((414, 0), (895, 0), [(0, INK, 0), (0.55, INK, 0.31 * a), (1, INK, 0)], (414, 0, 481, 1080))
        brand(v, 119, 100, 0.94, a)
        v.line(119, 190, 119 + 561 * out(i, -21, 41), 190, IVORY, 0.29 * a, 1.2)
        v.code('WEST LIGHT   /   VISION FILM', 121, 245, 22, FOG, a, tracking=2.1)
        u = out(i, -23, 13)
        v.word('世界引擎', 108, 480 + 23 * (1 - u), 146, WHITE, a * u, 860, tracking=4)
        v.box(120, 188, 50 * out(i, -7, 11), 4, ORANGE, a)
        v.word('DeepSeek Harness 小说创作插件', 119, 556, 38.5, IVORY, a, 600)
        caption(v, '你写主角，', 114, 714, 65, i + 6, IVORY, 660, delay=0.61, duration=11, alpha=a)
        caption(v, 'AI 推演每条暗线。', 116, 804, 66, i + 2, MINT, 720, delay=0.61, duration=11, alpha=a)
        for n in range(47):
            xx = 121 + 12.2 * n
            length = 22 if n % 10 == 0 else 11 if n % 5 == 0 else 6
            v.line(xx, 950 - length, xx, 950, ORANGE if n / 46 < sat(i, 0, 64) else FOG, 0.69 * a, 1.8)
    lightcut(v, i - 119, 9, x, y)


def writer(v, i):
    island(v, i, True)
    a = 1 - smooth(i, 108, 121)
    k = a * smooth(i, 8, 25)
    v.gradient(
        (0, 0),
        (1130, 0),
        [(0, INK, 0.91 * k), (0.65, INK, 0.79 * k), (0.79, INK, 0.58 * k), (1, INK, 0)],
        (0, 0, 1130, 1080),
    )
    heading(v, 117, 218, '01', '小说创作', i - 10, MINT, a)
    v.word('作者输入', 118, 342, 37, ICEMIST, out(i, 9, 24) * a, 590, tracking=3)
    for row, (clause, t, spacing, size, y, c) in enumerate(
        [('让沈澄点亮塔灯。', 16, 2.22, 88, 488, IVORY), ('塔外的人在做什么？', 38, 2.48, 75, 609, MINT)]
    ):
        caption(
            v,
            clause,
            114,
            y,
            size,
            i - t,
            c,
            720 if row == 0 else 640,
            alpha=a,
            delay=spacing,
            duration=4,
            rise=0.079,
        )
        if (11 <= i < 38 and row == 0) or (38 <= i < 88 and row == 1):
            n = min(len(clause), max(0, int((i - t + spacing) / spacing)))
            v.box(118 + size * n, y - size * 0.9, 4, size * 0.94, ORANGE, a * (0.79 + 0.21 * sin(i * 0.24)))
    w = 805 * out(i, 11, 49)
    v.line(120, 672, 120 + w, 672, FOG, 0.53 * a, 1.42)
    v.box(120, 670, 141 * out(i, 51, 99), 4, ORANGE, a)
    ready = out(i, 76, 89)
    if ready:
        with v.group(121, 718, alpha=a * ready):
            route(v, 0, 0, '开始推演' if i < 92 else '推演中', 260, i - 72, i >= 92)
    if i >= 73:
        with v.group(alpha=a * (1 - smooth(i, 94, 108))):
            k = smooth(i, 73, 89)
            arrow(v, 402 - 102 * k, 1111 - 339 * k, 1.23)
            if i >= 92:
                v.dot(300, 772, 86 * out(i, 92, 106), IVORY, 1 - smooth(i, 92, 106), 2.67)
    if i >= 92:
        x, y, _ = metadata('island', i)['optic']
        carrier(v, x, y, 2 * (i - 92), 233, a * 0.94, MINT)


def keeper(v, i):
    film(v, 'profile', i)
    shade(v, 0.24)
    glints(v, i, 0.34, 21, 62, MINT)
    x0 = 1101
    a = 1 - smooth(i, 108, 121)
    wipe(v, 930, 0, 990, 1080, 'right', 0.83 * a)
    heading(v, x0, 237, None, '正文  /  西灯塔', i - 9, MINT, a)
    caption(v, '沈澄点亮塔灯，', x0 - 4, 406, 84, i - 13, IVORY, 720, alpha=a)
    caption(v, '等失踪的父亲回家。', x0 - 4, 530, 77, i - 23, IVORY, 670, 'serif', alpha=a)
    v.line(x0, 606, x0 + 661 * out(i, 17, 53), 606, FOG, 0.45 * a, 1.5)
    u = smooth(i, 23, 44) * a
    v.word('人物档案', x0, 693, 32, FOG, u, 590, tracking=3)
    v.word('西灯塔守塔人', x0 + 198, 695, 42, IVORY, u, 640)
    x, y, _ = metadata('profile', i)['pendant']
    u = out(i, 43, 61) * a
    if u:
        v.line(x + 69, y, 1085, 821, GOLD, 0.92 * u, 1.75)
        v.dot(x + 69, y, 6, GOLD, u)
        v.dot(1085, 821, 4, GOLD, u)
        v.word('伏笔', x0 + 10, 836, 34, GOLD, u, 680, tracking=2)
        v.word('缺角铜印', x0 + 198, 837, 45, IVORY, u, 720)
        carrier(v, x, y, i, 179, u * 0.45, GOLD)


def handoff(v, i):
    film(v, 'seal', i)
    shade(v, 0.18)
    x, y, _ = metadata('seal', i)['seal']
    a = smooth(i, 9, 25) * (1 - smooth(i, 82, 91))
    wipe(v, 0, 0, 1204, 1080, 'left', 0.98 * a)
    heading(v, 118, 354, None, '场外  /  码头', i - 13, GOLD, a)
    caption(v, '父亲留给她的信，', 111, 514, 80, i - 12, IVORY, 710, 'serif', alpha=a)
    caption(v, '在信使陆七手里。', 111, 642, 84, i - 22, IVORY, 740, alpha=a)
    r = mix(406, 254, out(i, 27, 86))
    for j in range(4):
        v.arc(x, y, r, 30 + j * 90 - 32 * i / 90, 22 * sat(i, 24, 49), WHITE, a * 0.84, 2)
    v.dot(x, y, r, WHITE, a * 0.23, 1.2)
    glints(v, i, 0.39, 122)


def launch(v, i):
    film(v, 'boat', i)
    shade(v, 0.39)
    a = 1 - smooth(i, 82, 91)
    wipe(v, 0, 0, 1163, 1080, 'left', 0.93 * a)
    heading(v, 118, 324, None, '场外  /  码头', i + 8, GOLD, a)
    caption(v, '18:00', 108, 536, 182, i - 1, GOLD, 650, 'num', track=-2, alpha=a)
    caption(v, '陆七带信离港。', 111, 675, 84, i - 11, IVORY, 760, alpha=a)
    x, y, _ = metadata('boat', i)['bow']
    b = out(i, 15, 32) * a
    v.line(x - 65, y - 185, x - 65, y - 264, ORANGE, b, 2)
    v.dot(x - 65, y - 185, 5.4, ORANGE, b)
    v.box(x - 189, y - 315, 248, 61, INK, 0.91 * b)
    v.word('信使  陆七', x - 65, y - 272, 33, IVORY, b, 640, align='center', tracking=2)
    carrier(v, x - 65, y - 185, i, 55, b * 0.91, ORANGE)


def dispatch(v, i):
    film(v, 'dispatch', i)
    shade(v, 0.32)
    a = 1 - smooth(i, 108, 122)
    u = 0.93 * a * out(i, 4, 28)
    v.gradient(
        (0, 0),
        (904, 0),
        [(0, INK, u), (0.68, INK, 0.73 * u), (0.94, INK, 0.18 * u), (1, INK, 0)],
        (0, 0, 904, 1080),
    )
    heading(v, 118, 315, None, '场外  /  港务处', i - 9, ORANGE, a)
    caption(v, '罗岚要拦住陆七。', 112, 471, 78, i - 13, IVORY, 720, alpha=a)
    caption(v, '封港令晚到一分钟。', 110, 598, 78, i - 29, GOLD, 830, alpha=a)
    b = out(i, 39, 61) * a
    v.line(120, 692, 641, 692, FOG, 0.52 * b, 1.5)
    v.word('发令', 120, 758, 32, IVORY, b, 600)
    v.word('18:00', 210, 760, 46, IVORY, b, 600, 'num')
    v.poly([(359, 731), (370, 742), (359, 753)], ORANGE, b, 3, False)
    v.word('送达', 426, 758, 32, IVORY, b, 600)
    v.word('18:01', 516, 760, 46, GOLD, b, 640, 'num')
    if i > 35:
        x, y, _ = metadata('dispatch', i)['receipt']
        v.glow(x - 164, y + 182, 184, GOLD, 0.16 * smooth(i, 40, 55) * a)


def divider(v, x, y0, y1, c, a):
    v.box(x - 2, y0, 4, y1 - y0, INK, a)
    v.box(x, y0, 1.6, y1 - y0, c, 0.82 * a)


def lanes(v, i):
    """Three moving plates, one shared ruler. Equal timing, not alternate outcomes."""
    v.gradient((0, 0), (1920, 870), [(0, INK, 1), (0.62, '0C2B30', 1), (1, INK, 1)])
    texture(v, i, opacity=0.15, step=58, drift=0.061)
    a = 1 - smooth(i, 111, 123)
    u = out(i, -1, 17)
    heading(v, 117, 115, '02', '多线推演', i + 5, MINT, a)
    caption(v, '同一刻，三条故事线。', 111, 246, 91, i - 1, IVORY, 770, alpha=a, delay=0.64)
    v.word('18:00', 1799, 230, 141, GOLD, a * u, 640, 'num', 'right', -1.1)
    top, bottom = 307, 803
    for n, (shot, frame, loc, event, color) in enumerate(
        [
            ('island', min(119, 32 + i * 0.73), '正文  /  西灯塔', '沈澄点灯', MINT),
            ('boat', min(89, i * 0.74), '场外  /  码头', '陆七带信离港', GOLD),
            ('send', i, '场外  /  港务处', '罗岚下令封港', ORANGE),
        ]
    ):
        meta = metadata(shot, round(frame))
        x, y, _ = meta[('optic', 'bow', 'receipt')[n]]
        y = y + 176 if n == 0 else y + 10
        cx = 320 + 640 * n
        q = out(i, 2 * n - 3, 15 + 2 * n)
        with v.group(clip=(cx - 320, top, 640, (bottom - top) * max(0.001, q))):
            crop(v, shot, frame, (cx - 320, top, 640, bottom - top), x, y, (1.05, 1.18, 1.0)[n])
            wipe(v, cx - 320, top, 640, 231, 'top', 0.72)
            wipe(v, cx - 320, 636, 640, 167, 'bottom', 0.78)
            v.box(cx - 272, top + 46, 7, 34, color, a)
            v.word(loc, cx - 248, top + 77, 34, WHITE, a * q, 640)
        if n:
            divider(v, cx - 320, top, bottom, color, q)
        v.line(cx, bottom, cx, 868, color, a * u * 0.47, 1.5)
        v.word(event, cx, 955 + 18 * (1 - q), 60, IVORY, a * q, 780, align='center')
    v.line(0, 847, 1920, 847, FOG, 0.51 * a, 1.6)
    for j in range(161):
        v.line(j * 12, 847, j * 12, 847 - (13 if not j % 5 else 6), FOG, 0.43 * a, 1.1)
    for j, c in enumerate((MINT, GOLD, ORANGE)):
        x = 320 + j * 640
        v.dot(x, 847, 19, INK, a)
        v.dot(x, 847, 15, c, a, 2)
        v.dot(x, 847, 7, c, a)
        carrier(v, x, 847, i - 15, 69, a * 0.61, c)
    # One scan passes through all three strips at once.
    k = sat(i, 3, 42)
    if 0 < k < 1:
        y = mix(top, bottom, k)
        v.glow(960, y, 1177, WHITE, 0.34 * sin(pi * k), 0.029)
        v.box(0, y, 1920, 2, IVORY, 0.59 * sin(pi * k))
    if i > 111:
        v.box(0, 0, 1920, 1080, INK, smooth(i, 111, 121) * 0.92)


def review(v, i):
    # Native DSH Web review, captured from a disposable book with fixed replies.
    v.gradient((0, 100), (1599, 1080), [(0, INK, 1), (0.51, '0B222A', 1), (1, '081A20', 1)])
    texture(v, i, opacity=0.19, step=47, drift=0.09)
    v.glow(1483, 511, 831, '148687', 0.28)
    a = 1 - smooth(i, 107, 121)
    u = out(i, -4, 23)
    heading(v, 116, 240, '03', '作者审阅', i, MINT, a)
    caption(v, '你看见了暗线。', 111, 407, 78, i - 5, IVORY, 740, alpha=a, delay=0.8)
    caption(v, '沈澄还不知情。', 111, 527, 78, i - 21, MINT, 790, alpha=a, delay=0.84)
    v.line(117, 614, 117 + 513 * u, 614, FOG, 0.42 * a, 1.3)
    v.word('DSH 工作台实机', 118, 698, 42, IVORY, smooth(i, 9, 22) * a, 650)
    v.word('《西灯塔》示例数据', 101, 765, 33, ICEMIST, smooth(i, 10, 25) * a, 520)
    x = 784 + 64 * (1 - u)
    y = 186
    w = 1025
    # Crop at the real inspector boundary. The three source images have the
    # same tab geometry, so switching tabs does not move the panel itself.
    with v.group(x, y, alpha=u * a):
        v.box(-14, -14, w + 28, 742, BLACK, 0.64, blur=21)
        for name, opacity in [('tracks1', 1), ('tracks2', smooth(i, 31, 35)), ('cast', smooth(i, 63, 69))]:
            if opacity:
                v.image(STILLS / (name + '.png'), 0, 0, w, 714, opacity, crop=(0, 0, 1434, 999))
        v.box(0, 0, w, 714, FOG, 0.62, line=1.4)
        bracket(v, -12, -12, w + 24, 738, 26, MINT, 0.9, 2.3)
        if 17 < i < 83:
            first = smooth(i, 17, 32)
            second = smooth(i, 42, 64)
            xx = mix(594, 127, second)
            yy = mix(mix(571, 425, first), 110, second)
            arrow(v, xx, yy, 1.09)
            for k in (33, 65):
                v.dot(xx, yy, 58 * out(i, k, k + 12), MINT, 1 - smooth(i, k, k + 13), 2.7)
    if i > 103:
        v.dot(958, 556, 1216 * smooth(i, 104, 120) ** 2, PAPER)


def three_times(v, i):
    v.box(0, 0, 1920, 1080, PAPER)
    texture(v, 0, '113740', 0.131, 47)
    for j in range(17):
        y = 662 + j * 7
        v.bez(
            [
                (-60, y - 80 * sin(0.021 * i + j * 0.12)),
                (484, 920 - 131 * sin(0.02 * i)),
                (1454, 208 + j * 23),
                (1985, 690),
            ],
            1,
            '0C7E83',
            0.096,
            1.31,
        )
    a = 1 - smooth(i, 137, 150)
    heading(v, 119, 152, '04', '叙事时间', i + 4, SEA, a, INK)
    caption(v, '同一封信，', 111, 321, 107, i - 1, INK, 730, alpha=a, delay=0.73)
    caption(v, '三种时间。', 647, 321, 107, i - 5, RUST, 820, alpha=a, delay=0.73)
    v.logo(1700, 93, 102, INK, a)
    v.box(120, 643, 1680 * out(i, 3, 68), 2, INK, 0.49 * a)
    for k in range(169):
        x = 120 + k * 10
        h = 15 if k % 6 == 0 else 6
        v.line(x, 643 - h, x, 643 + h, INK, 0.42 * a * smooth(i, 8 + k * 0.2, 12 + k * 0.2), 1.1)
    for j, (time, role, example, col) in enumerate(
        [
            ('18:00', '事件发生', '陆七带信离港', RUST),
            ('18:07', '人物得知', '沈澄才听说船开了', SEA),
            ('第二章', '读者知晓', '读者才看见信的内容', INK),
        ]
    ):
        x = 356 + j * 604
        t = i - 14 - j * 20
        if t < 0:
            continue
        u = out(t, 0, 11)
        v.dot(x, 643, 49, PAPER)
        v.dot(x, 643, 37 * u, col, a)
        v.dot(x, 643, 47 * u, col, 0.46 * a, 1.51)
        if t < 31:
            v.dot(x, 643, 47 + out(t, 0, 30) * 72, col, 0.63 * (1 - smooth(t, 2, 30)), 1.85)
        with v.group(x, 643, sx=max(0.001, u)):
            time_icon(v, j, 0, 0, PAPER)
        kind = 'sans' if j == 2 else 'num'
        v.word(time, x, 553 + (1 - u) * 32, 99 if j == 2 else 138, col, a * u, 720, kind, 'center')
        caption(v, role, x, 802, 57, t - 2, INK, 710, align='center', alpha=a, duration=10, delay=0.45)
        caption(
            v, example, x, 890, 43, t - 5, '264347', 570, align='center', alpha=a, duration=10, delay=0.46
        )
    v.dot(960, 643, 1261 * smooth(i, 136, 150) ** 1.6, RED)


def forks(v, i):
    choices(v, i, vision=True)


def proof(v, i):
    film(v, 'match', i)
    shade(v, 0.18)
    x, y, _ = metadata('match', i)['wax']
    tx, ty, _ = metadata('match', i)['bronze']
    a = smooth(i, -1, 12) * (1 - smooth(i, 47, 61))
    v.box(0, 0, 1920, 1080, 'F7EBCC', 0.48 * (1 - smooth(i, 0, 9)))
    wipe(v, 0, 662, 1920, 418, 'bottom', 0.91 * a)
    v.word('第二章  /  西灯塔', 116, 853, 35, GOLD, a, 630, tracking=2)
    caption(v, '她在塔里找到了信。', 108, 977, 75, i - 6, IVORY, 690, 'serif', alpha=a)
    if i < 78:
        b = smooth(i, 21, 37) * (1 - smooth(i, 59, 77))
        v.line(tx + 163, ty, x - 168, y, INK, 0.61 * b, 1.41)
        for xx, yy in [(x, y), (tx, ty)]:
            for j in range(4):
                v.arc(xx, yy, 268, 90 * j + 0.59 * i, 17, IVORY, b, 3)
    u = smooth(i, 58, 78)
    wipe(v, 0, 0, 1009, 1080, 'left', 0.94 * u)
    heading(v, 118, 336, '06', '伏笔回收', i - 65, GOLD, u)
    caption(v, '缺口吻合。', 109, 504, 103, i - 77, WHITE, 790, delay=0.73, duration=9)
    caption(v, '是父亲的印。', 116, 617, 61, i - 81, IVORY, 620, 'serif', delay=0.63, duration=9)
    if i >= MATCH:
        v.dot(x, y, out(i, MATCH, 117) * 531, WHITE, 0.8 * (1 - smooth(i, MATCH, 112)), 2.55)
        v.glow(x, y, 618, GOLD, 0.49 * (1 - smooth(i, MATCH, 112)))
    lightcut(v, i - 120, 9, x, y)


def relic(v, i):
    """One identifiable prop turns into a reusable, versioned production asset."""
    film(v, 'relic', i)
    shade(v, 0.32)
    m = metadata('relic', i)
    a = 1 - smooth(i, 82, 94)
    b = out(i, 3, 16)
    v.gradient(
        (870, 0),
        (1763, 0),
        [(0, INK, 0), (0.27, INK, 0.72 * b), (0.78, INK, 0.81 * b), (1, INK, 0.53 * b)],
        (870, 0, 1050, 1080),
    )
    glints(v, i, 0.35, 41, 65, MINT)
    with v.group(alpha=a):
        x = 1108
        status(v, x, 262, '道具档案  /  愿景演示', i - 6)
        caption(v, '把这枚铜印，', x - 6, 431, 89, i - 9, IVORY, 770, delay=0.73, duration=10)
        caption(v, '带进每部作品。', x - 4, 554, 83, i - 16, IVORY, 760, delay=0.76, duration=10)
        for j, (label, c) in enumerate([('原画', MINT), ('音效', GOLD), ('CG 模型', MINT)]):
            xx = x + (0, 173, 350)[j]
            k = out(i, 23 + 6 * j, 37 + 6 * j)
            v.line(xx, 650, xx + 152 * k, 650, c, k, 3.3)
            v.word(label, xx, 731, 43, IVORY, k, 680, tracking=2)
        u = out(i, 33, 54)
        xx, yy, _ = m['edge']
        v.poly([(xx + 14, yy), (1058, 855), (x + 543 * u, 855)], GOLD, 0.93 * u, 1.83, False)
        v.dot(xx + 14, yy, 7, GOLD, u)
        v.dot(xx + 14, yy, 16, GOLD, u, 1.41)
        v.code('WEST LIGHT  /  PROP  001', x, 834, 25, GOLD, u, tracking=2.6)
    if i >= LOCK:
        x, y, _ = m['origin']
        v.dot(x, y, 612 * out(i, LOCK, LOCK + 28), MINT, 1 - smooth(i, LOCK, LOCK + 22), 2.43)
        v.glow(x, y, 691, 'FFD68D', 0.36 * (1 - smooth(i, LOCK, LOCK + 14)))


def library(v, i):
    i += 15
    film(v, 'editions', i)
    shade(v, 0.21)
    a = 1 - smooth(i, 110, 121)
    wipe(v, 0, 0, 858, 1080, 'left', 0.83 * a * smooth(i, 10, 26))
    status(v, 114, 273, '多部作品  /  愿景演示', i - 14)
    caption(v, '同一个世界，', 108, 434, 84, i - 19, IVORY, 710, delay=0.76, alpha=a)
    caption(v, '写成两本书。', 106, 552, 88, i - 27, IVORY, 800, delay=0.76, alpha=a)
    for j, (who, book, c) in enumerate([('沈澄', '西灯塔', MINT), ('陆七', '夜航人', GOLD)]):
        y = 711 + 87 * j
        k = out(i, 36 + 7 * j, 52 + 7 * j) * a
        v.box(120, y - 34, 7, 36, c, k)
        v.word(who, 148, y, 39, c, k, 680)
        v.word('《' + book + '》', 256, y, 45, IVORY, k, 590, 'serif')
        t = i - (52 + j * 18)
        if 0 < t < 48:
            x, y, _ = metadata('editions', i)['die' + str(j)]
            g = out(t, 0, 8) * (1 - smooth(t, 32, 48))
            v.dot(x, y, 64 + 67 * out(t, 3, 29), GOLD, 0.68 * (1 - smooth(t, 3, 29)), 1.96)
            for w in range(4):
                v.arc(x, y, 58, w * 90 + 0.68 * t, 41, GOLD, g, 3)
    if i > 106:
        v.glow(1490, 684, 618, ORANGE, 0.21 * smooth(i, 105, 120))


def game(v, i):
    i += 15
    film(v, 'play', i)
    shade(v, 0.339)
    meta = metadata('play', i)
    x, y, _ = meta['optic']
    tx, ty, _ = meta['token']
    gx, gy, _ = meta['gate']
    ox, oy, _ = meta['goal']
    lensflare(v, x, y, 168, 0.76 * smooth(i, 26, 56))
    wipe(v, 0, 0, 923, 1080, 'left', 0.93 * out(i, 1, 21))
    status(v, 117, 174, '互动游戏  /  愿景演示', i - 3)
    caption(v, '这次，你是陆七。', 110, 331, 74, i - 8, IVORY, 810, delay=0.8)
    caption(v, '封港了，信藏在哪？', 114, 427, 51, i - 18, ICEMIST, 590, delay=0.72)
    a = out(i, 18, 34)
    v.line(117, 504, 117 + 483 * a, 504, FOG, 0.44 * a, 1.4)
    if i >= 22:
        col = 'FF8A60'
        v.box(118, 573, 452, 71, INK, 0.91 * a)
        v.box(118, 573, 452, 71, col, 0.63 * a, 1.8)
        v.word('出海', 148, 622, 38, FOG, a, 580)
        v.word('航道已封锁', 535, 621, 31, col, a, 580, align='right')
    hot = 63 <= i < PLAY
    route(
        v,
        118,
        669,
        '前往西灯塔' if i < PLAY else '带信上塔' if i < LAND else '密信已藏好',
        452,
        i - 28,
        hot or i >= LAND,
        done=i >= LAND,
    )
    if 42 < i < 96:
        k = smooth(i, 43, 76)
        cx, cy = mix(328, 517, k), mix(594, 727, k)
        arrow(v, cx, cy, 1.11)
        if i >= PLAY:
            v.dot(cx, cy, 93 * out(i, PLAY, 95), IVORY, 1 - smooth(i, PLAY, 95), 2.8)
    # The lock is owned by world B. The only possible move is up the pier.
    if 21 < i < 113:
        b = smooth(i, 22, 38) * (1 - smooth(i, 94, 111))
        v.box(gx - 108, gy - 28, 216, 56, INK, 0.94 * b)
        v.word('航道封锁', gx, gy + 12, 31, 'FF9368', b, 740, align='center')
    if 28 < i < 144:
        points = [meta['r' + str(k)][:2] for k in range(9)]
        progress = 8 * smooth(i, 53, 89)
        for k, (pt, to) in enumerate(itertools.pairwise(points)):
            end = lerp(pt, to, sat(progress - k))
            v.line(*pt, *end, MINT, 0.61, 12, 8, True)
            v.line(*pt, *end, MINT, 0.94, 3.07)
    if i > 45:
        b = smooth(i, 45, 62) * (1 - smooth(i, 101, 114))
        v.box(ox - 133, oy + 44, 266, 61, INK, b * 0.96)
        v.word('目标   西灯塔', ox, oy + 86, 34, MINT, b, 740, align='center')
    carrier(v, tx, ty, i, 95, 0.77, MINT)
    if i >= LAND:
        v.glow(tx, ty, 342, MINT, 0.57 * (1 - smooth(i, LAND, 149)))
        v.dot(tx, ty, 187 * out(i, LAND, 147), MINT, 1 - smooth(i, LAND, 147), 2.87)
    if i > 142:
        v.box(0, 0, 1920, 1080, INK, 0.81 * smooth(i, 142, 150))


@lru_cache(maxsize=1)
def master():
    return np.load(VISION / 'Audio' / 'West Light.npy')


def cinema(v, i):
    v.gradient((0, 0), (1599, 885), [(0, INK, 1), (0.46, '0F3039', 1), (1, '061016', 1)])
    texture(v, i, opacity=0.18, step=48)
    v.glow(1792, 107, 945, MINT, 0.14)
    glints(v, i, 0.51, 75, 74, MINT)
    a = 1 - smooth(i, 77, 96)
    with v.group(alpha=a):
        status(v, 116, 279, '多模态生成  /  概念演示', i)
        caption(v, '把信里的话，', 106, 471, 93, i - 5, IVORY, 740, delay=0.81)
        caption(v, '拍成一幕归航。', 105, 604, 88, i - 14, IVORY, 780, delay=0.78)
        for j, text in enumerate(('分镜', '配乐', '影像')):
            x = 116 + 183 * j
            k = out(i, 20 + 9 * j, 38 + 9 * j)
            v.line(x, 736, x + 148 * k, 736, MINT if j < 2 else ORANGE, 1, 3)
            v.code('0' + str(j + 1), x, 804, 24, FOG, k)
            v.word(text, x + 49, 805, 40, IVORY, k, 620)
    screen(
        v,
        i,
        master(),
        JOURNEY,
        [
            ('optic', 49),
            ('seal', 60),
            ('dispatch', 65),
            ('letter', 55),
            ('relic', 62),
            ('editions', 85),
            ('play', 113),
            ('dawn', 61),
        ],
    )
    v.box(0, 0, 1920, 1080, INK, 0.76 * (1 - smooth(i, 0, 8)))


def home(v, i):
    afterlight(v, 'dawn', i, 0.45 + 0.55 * smooth(i, 0, 28))
    x, y, _ = metadata('dawn', i)['beacon']
    a = 1 - smooth(i, 102, 118)
    v.glow(490, 339, 896, 'FFE4B8', 0.43 * smooth(i, 21, 43) * a, 0.56)
    caption(v, '你写下一句，', 113, 274, 80, i - 22, '0B2832', 650, 'serif', alpha=a, track=2)
    caption(v, '整个世界随之而动。', 105, 408, 94, i - 34, INK, 820, alpha=a, track=1)
    v.box(117, 471, 144 * out(i, 46, 71), 6, RUST, a)
    v.glow(x, y, 1203, 'FFEAAB', 0.44 * smooth(i, 103, 120))
    lightcut(v, i - 120, 8, x, y)


def identity(v, i):
    endcard(v, i + 30 * smooth(i, 0, 65))


CUTS = (
    (0, opening),
    (120, writer),
    (240, keeper),
    (360, handoff),
    (450, launch),
    (540, dispatch),
    (660, lanes),
    (780, review),
    (900, three_times),
    (1050, rewind),
    (1110, forks),
    (1290, proof),
    (1410, note),
    (PROP, relic),
    (NOVELS + 15, library),
    (GAME + 15, game),
    (JOURNEY, cinema),
    (DAYBREAK, home),
    (SIGNATURE, identity),
)


def feature(v, i):
    if not 0 <= i < VISION_LENGTH:
        raise IndexError(i)
    start, shot = next(x for x in reversed(CUTS) if x[0] <= i)
    shot(v, i - start)
