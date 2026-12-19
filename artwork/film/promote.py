"""Compose the README masthead and both Bilibili covers from the book photograph."""

import json
from functools import lru_cache

import cv2
import skia as sk
from finish import glints, lensflare, process, shade
from graphics import FOG, INK, IVORY, MINT, ORANGE, WHITE, Canvas, bitmap
from PIL import Image
from timeline import VISION
from titles import brand
from vision import beacon_lines

NEGATIVE = VISION / 'Covers' / 'Raw' / 'landscape.png'


@lru_cache(maxsize=1)
def plate():
    src = cv2.imread(str(NEGATIVE), cv2.IMREAD_COLOR)
    if src is None or src.shape[:2] != (2160, 3840):
        raise ValueError('Run film/keyart.py --render to prepare the UHD photograph.')
    graded = process('volume', src)
    return bitmap(cv2.cvtColor(graded, cv2.COLOR_BGR2BGRA))


def book(v, x, y, zoom, shade_end):
    coords = json.loads(NEGATIVE.with_suffix('.json').read_text('utf8'))
    ox, oy = coords['optic'][:2]
    dx, dy = x - zoom * ox, y - zoom * oy
    v.image(plate(), dx, dy, 1920 * zoom, 1080 * zoom)
    v.gradient(
        (0, 0), (0, max(130, dy + 365 * zoom)), [(0, '08212B', 1), (0.51, '091C29', 0.93), (1, '091C29', 0)]
    )
    v.gradient(
        (0, 0),
        (shade_end, 0),
        [
            (0, '07151D', 1),
            (0.63, '07151D', 0.86),
            (1, '07151D', 0),
        ],
    )
    v.glow(x, y, 820, '2A8187', 0.22, 0.66)
    shade(v, 0.28)
    glints(v, 27, 0.6, 104, 137)
    with v.group(dx, dy, sx=zoom):
        beacon_lines(v, coords, 53, 1)
    lensflare(v, x, y, 203 * zoom, 0.93)


def masthead():
    v = Canvas(1920, 780, 1.5)
    book(v, 1428, 181, 0.966, 951)
    brand(v, 88, 85, 0.94)
    v.word('世界引擎', 76, 361, 182, WHITE, 1, 860, tracking=3)
    v.word('DeepSeek Harness 小说创作插件', 86, 450, 47, IVORY, 1, 610)
    v.word('你写主角，', 82, 567, 62, IVORY, 1, 690)
    v.word('AI 推演每条暗线。', 397, 567, 62, MINT, 1, 710)
    v.dot(119, 677, 32, ORANGE)
    v.poly([(111, 662), (111, 692), (134, 677)], INK)
    v.word('西灯塔', 179, 693, 43, WHITE, 1, 710, tracking=2)
    v.line(350, 658, 350, 697, FOG, 0.67, 2)
    v.word('产品愿景片', 388, 691, 38, IVORY, 1, 540)
    v.code('01:30', 622, 692, 40, MINT, 1, tracking=1.8)
    return v


def thumbnail(compact):
    v = Canvas(1440 if compact else 1920, 1080, 1.5)
    if compact:
        book(v, 1082, 492, 1.003, 962)
        x, y, size = 66, 344, 138
        brand(v, x, 93, 0.91)
    else:
        book(v, 1512, 386, 1.055, 1222)
        x, y, size = 89, 444, 161
        brand(v, x, 104, 1.1)
    v.glow(x + size * 4.55, y + size * 0.93, 2.7 * size, '03101A', 0.98, 0.95, False)
    v.word('你写主角', x - 6, y, size, WHITE, 1, 880)
    v.word('AI 推演暗线', x - 6, y + size * 1.21, size, MINT, 1, 900)
    sub = y + size * 1.93
    v.box(x + 4, sub - 39, 8, 46, ORANGE)
    v.word('世界引擎', x + 39, sub, 56, IVORY, 1, 770)
    v.word('小说创作插件', x + 295, sub, 49, IVORY, 1, 630)
    return v


def save(v, dest, size):
    dest.parent.mkdir(exist_ok=True, parents=True)
    rgb = v.snapshot().toarray(colorType=sk.ColorType.kRGBA_8888_ColorType)
    im = Image.fromarray(rgb[:, :, :3]).resize(size, Image.Resampling.LANCZOS)
    im.save(dest, quality=93, optimize=True, subsampling=0)
    print(dest, dest.stat().st_size)


if __name__ == '__main__':
    out = VISION / 'Bilibili' / 'Covers'
    save(masthead(), VISION / 'Web' / 'west-light.jpg', (2400, 975))
    save(thumbnail(False), out / 'West-Light-16x9.jpg', (1920, 1080))
    save(thumbnail(True), out / 'West-Light-4x3.jpg', (1200, 900))
