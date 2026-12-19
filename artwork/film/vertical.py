"""A native portrait cut. Titles and choices live inside the phone's action area."""

from finish import bracket, caption, carrier, glints, lensflare, lightcut, metadata, shade, texture, wipe
from graphics import FOG, GOLD, INK, IVORY, MINT, ORANGE, WHITE
from motion import arrow, link, node
from timeline import SHORT_LENGTH, VERTICAL_PICK, out, smooth
from titles import brand, crop, endcard


def bed(v, i):
    v.gradient((0, 0), (922, 1721), [(0, '09171C', 1), (0.51, '0B2930', 1), (1, '071116', 1)])
    texture(v, i, opacity=0.162, step=54, drift=0.102)


def strip(v, y, text, a=1, c=MINT):
    for j in range(3):
        x = 82 + 16 * j
        v.poly([(x, y), (x + 8, y), (x + 22, y - 34), (x + 14, y - 34)], c, a)
    v.word(text, 155, y, 44, IVORY, a, 670, tracking=2)


def matte(v, lo, hi, top, bottom):
    """Feather the negative into the same ink as the title's surround."""
    for edge, span in [(lo, top), (hi, -bottom)]:
        v.gradient(
            (0, edge),
            (0, edge + span),
            [(0, INK, 1), (0.09, INK, 1), (0.45, INK, 0.71), (1, INK, 0)],
            (0, min(edge, edge + span), 1080, abs(span)),
        )


def beacon(v, i):
    v.box(0, 0, 1080, 1920, INK)
    f = 12 + i * 1.75
    x, y, _ = metadata('optic', round(f))['optic']
    crop(v, 'optic', f, (0, 460, 1080, 950), x, y)
    matte(v, 460, 1410, 253, 232)
    shade(v, 0.33)
    glow = smooth(i, 19, 51)
    lensflare(v, 540, 935, 300 + 204 * glow, 0.1 + 0.93 * glow)
    glints(v, i, 0.54, n=90)
    a = 1 - smooth(i, 51, 60)
    brand(v, 81, 175, 1.13, a)
    v.word('世界引擎', 68, 442, 155, WHITE, a, 850, tracking=5)
    v.box(82, 514, 7, 52, ORANGE, a)
    v.word('DeepSeek Harness 小说创作插件', 109, 555, 49, IVORY, a, 620)
    caption(v, '你写主角，', 74, 1456, 98, i + 4, IVORY, 750, alpha=a, duration=7, delay=0.69)
    caption(v, 'AI 推演暗线。', 74, 1593, 105, i - 5, MINT, 830, alpha=a, duration=8, delay=0.8)
    v.line(83, 1660, 83 + 230 * out(i, 0, 40), 1660, ORANGE, a, 5)
    lightcut(v, i - 60, 7, 540, 935)


def author(v, i):
    v.box(0, 0, 1080, 1920, INK)
    f = round(19 + i * 1.68)
    x, y, _ = metadata('island', f)['optic']
    crop(v, 'island', f, (0, 377, 1080, 923), x, y + 119)
    matte(v, 377, 1300, 257, 313)
    shade(v, 0.28)
    texture(v, i, opacity=0.125, step=53, drift=0.1)
    a = 1 - smooth(i, 53, 61)
    strip(v, 221, '作者输入', a)
    caption(v, '让沈澄点亮塔灯。', 71, 386, 103, i, IVORY, 790, delay=1.62, duration=6, alpha=a)
    caption(v, '塔外，谁在行动？', 79, 527, 78, i - 14, MINT, 680, delay=0.61, duration=8, alpha=a)
    p = (178, 1382, 106)
    q = (515, 1330, 117)
    r = (854, 1382, 105)
    with v.group(alpha=a):
        link(v, p, q, -197, '携带', out(i, 9, 23), i, GOLD)
        link(v, q, r, -197, '收件人', out(i, 12, 27), i, MINT)
        node(v, *p, 'courier', '陆七', i - 3)
        node(v, *q, 'letter', '密信', i - 8)
        node(v, *r, 'keeper', '沈澄', i - 13)
    lightcut(v, i, 8, 540, 848)


def simultaneous(v, i):
    bed(v, i)
    a = 1 - smooth(i, 110, 121)
    strip(v, 219, '多线推演', a)
    caption(v, '同一刻，三条线。', 72, 356, 94, i + 2, WHITE, 820, delay=0.59, alpha=a)
    # Each row has its own local picture and shares one clock and one guide.
    for j, (name, f, key, place, event, c) in enumerate(
        (
            ('island', round(34 + i * 0.71), 'optic', '正文  /  西灯塔', '沈澄点灯', MINT),
            ('boat', round(i * 0.74), 'bow', '场外  /  码头', '陆七带信离港', GOLD),
            ('send', max(0, i - 19), 'receipt', '场外  /  港务处', '罗岚下令封港', ORANGE),
        )
    ):
        x, y, _ = metadata(name, f)[key]
        y += (121, -3, 0)[j]
        k = out(i, j * 5 - 3, j * 5 + 11)
        top = 442 + 390 * j
        with v.group(clip=(0, top, 1080, 384 * max(0.001, k))):
            # Extend the left edge out of frame so the plate, type and rule
            # need not compete for the centre of a narrow screen.
            crop(v, name, f, (218, top, 893, 384), x - 294, y, (1.06, 1.14, 1.02)[j])
            v.gradient(
                (218, 0),
                (742, 0),
                [(0, INK, 1), (0.34, INK, 0.95), (0.64, INK, 0.62), (1, INK, 0)],
                (218, top, 524, 384),
            )
            v.box(0, top, 219, 384, INK)
            wipe(v, 0, top, 1080, 50, 'top', 0.55)
            wipe(v, 0, top + 321, 1080, 63, 'bottom', 0.43)
            v.word(place, 141, top + 137, 42, c, a, 630, tracking=1)
            caption(v, event, 139, top + 245, 65, i - 3 - j * 5, IVORY, 740, delay=0.71, duration=7, alpha=a)
        if j:
            v.line(0, top - 3, 1080, top - 3, FOG, 0.29 * a, 1.7)
    v.line(82, 615, 82, 615 + 780 * out(i, 1, 33), FOG, 0.7 * a, 2)
    for j, c in enumerate((MINT, GOLD, ORANGE)):
        u = out(i, j * 5, j * 5 + 11) * a
        y = 617 + j * 390
        v.dot(82, y, 21, INK, u)
        v.dot(82, y, 16, c, u, 3)
        v.dot(82, y, 7, c, u)
        carrier(v, 82, y, i, 58, u * 0.76, c)
    v.word('18:00', 932, 242, 128, GOLD, out(i, -8, 10) * a, 710, 'num', 'right')
    if i >= 105:
        v.box(0, 0, 1080, 1920, ORANGE, 0.95 * smooth(i, 105, 121))


def trial(v, i):
    bed(v, i)
    strip(v, 217, '世界线试演', 1, ORANGE)
    caption(v, '封港令早到一分钟？', 74, 363, 93, i + 6, WHITE, 800, delay=0.53, duration=8)
    k = smooth(i, VERTICAL_PICK, VERTICAL_PICK + 9)
    for j, (name, number, stamp, clause, c) in enumerate(
        (('leave', 'A', '18:01', '陆七带信出海', IVORY), ('stay', 'B', '18:00', '陆七把信藏进灯塔', GOLD))
    ):
        f = round(5 + i * 1.44)
        x, y, _ = metadata(name, f)['bow']
        top = 455 + j * 564
        crop(v, name, f, (0, top, 1080, 554), x - 92, y + 9, 1.11)
        wipe(v, 0, top, 1080, 258, 'top', 0.88)
        wipe(v, 0, top + 276, 1080, 278, 'bottom', 0.97)
        v.word(number, 83, top + 117, 89, c, 1, 760, 'num')
        v.line(174, top + 49, 174, top + 118, c, 0.77, 2)
        v.word(stamp, 207, top + 111, 69, c, 1, 650, 'num')
        v.word('送达', 421, top + 107, 39, c, 1, 570)
        caption(v, clause, 79, top + 479, 76, i - 4 - 6 * j, c, 740, delay=0.51, duration=8)
        if j:
            bracket(v, 19, top + 20, 1042, 514, 64, MINT, k, 7)
        else:
            v.box(0, top, 1080, 554, INK, 0.69 * k)
    u = out(i, 37, 51)
    v.box(667, 1077, 259, 99, MINT, u, r=4)
    v.word('已采纳' if i >= VERTICAL_PICK else '采纳 B', 796, 1145, 51, INK, u, 790, align='center')
    if 49 < i < 85:
        t = smooth(i, 49, 70)
        with v.group(alpha=1 - smooth(i, 75, 85)):
            arrow(v, 970 - 107 * t, 1331 - 184 * t, 1.32)
            v.dot(865, 1147, out(i, 75, 87) * 128, MINT, k, 3.2)
    v.box(0, 0, 1080, 1920, ORANGE, 0.92 * (1 - smooth(i, -1, 8)))


def adapt(v, i):
    bed(v, i)
    strip(v, 217, '愿景演示')
    caption(v, '从同一个世界出发', 73, 362, 96, i, IVORY, 810, delay=0.63, duration=9)
    for j, (name, f, tag, description, c) in enumerate(
        (
            ('editions', i + 27, '小说', '换个主角', MINT),
            ('play', i + 57, '游戏', '扮演陆七', GOLD),
            ('dawn', i + 44, '影像', '拍下归航', IVORY),
        )
    ):
        top = 436 + 392 * j
        a = out(i, 6 * j - 4, 6 * j + 10)
        with v.group(clip=(0, top, 1080 * max(0.001, a), 386)):
            if name == 'editions':
                # Preserve both upright titles, including their top margin.
                crop(v, name, f, (0, top, 1080, 386), 960, 437, 1.012)
            if name == 'play':
                meta = metadata(name, f)
                mid = (meta['token'][1] + meta['goal'][1]) * 0.5
                crop(v, name, f, (0, top, 1080, 386), 960, mid, 1.033)
            if name == 'dawn':
                crop(v, name, f, (0, top, 1080, 386), 960, 563)
            wipe(v, 0, top, 642, 386, 'left', 0.98)
            v.line(0, top, 1080, top, FOG, 0.43, 2)
            v.word(tag, 82, top + 202, 99, c, 1, 830)
            v.word(description, 87, top + 289, 50, IVORY, 1, 620, tracking=1)
    lightcut(v, i - 90, 7, 679, 1376)


def portrait_card(v, i):
    endcard(v, i, True)
    lightcut(v, i, 7, 540, 431)


CUTS = ((0, beacon), (60, author), (120, simultaneous), (240, trial), (330, adapt), (420, portrait_card))


def shortfilm(v, i):
    if not 0 <= i < SHORT_LENGTH:
        raise IndexError(i)
    start, shot = next(x for x in reversed(CUTS) if x[0] <= i)
    shot(v, i - start)
