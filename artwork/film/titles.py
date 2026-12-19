"""Shared marks, reframing and end cards for both vision formats."""

from functools import lru_cache
from math import ceil, sin

import cv2
import numpy as np
from finish import BLACK, caption, film
from future import brandplate
from graphics import FOG, INK, IVORY, MINT, ORANGE
from timeline import mix, out, smooth

REPO = 'github.com/czh869452912/dsh-world-engine'


def crop(v, name, i, box, cx=960, cy=540, zoom=1):
    """Cover a window at its native aspect, tracking a point on the negative."""
    _x, _y, w, h = box
    cw = min(1920, 1080 * w / h) / zoom
    ch = cw * h / w
    left = max(0, min(cx - cw * 0.5, 1920 - cw))
    top = max(0, min(cy - ch * 0.5, 1080 - ch))
    # Read enough pixels for the particular crop including portrait closeups.
    res = min(3840, 32 * ceil(v.surf.width() / v.w * w * 1920 / cw / 32))
    film(v, name, i, (left, top, cw, ch), box, width=res)


def brand(v, x, y, s=1, a=1):
    with v.group(x, y, sx=s):
        v.logo(0, 0, 71, ORANGE, a)
        v.word('DSH WORLD ENGINE', 99, 40, 43, IVORY, a, 700, 'display', tracking=-0.26)


def heading(v, x, y, index, text, i, c=MINT, opacity=1, ink=IVORY):
    a = out(i, -2, 13) * opacity
    for k in range(3):
        px = x + k * 15
        v.poly([(px, y), (px + 8, y), (px + 20, y - 29), (px + 12, y - 29)], c, a)
    if index is None:
        v.word(text, x + 69, y, 38, ink, a, 670, tracking=3)
        return
    v.word(index, x + 69, y, 36, c, a, 630, 'num', tracking=1)
    v.line(x + 130, y - 27, x + 130, y + 1, ink, 0.44 * a, 1.5)
    v.word(text, x + 153, y, 34, ink, a, 610, tracking=2)


def status(v, x, y, label, i, active=False, ink=IVORY, accent=MINT):
    """A small register common to the multi-work, play and screen sequences."""
    a = out(i, 0, 14)
    v.box(x, y - 36, 8, 42, accent, a)
    v.word(label, x + 29, y, 35, ink, a, 640, tracking=1.5)
    if active:
        v.dot(x + 309, y - 13, 5, accent, a)
        v.dot(x + 309, y - 13, 13 + 4 * sin(0.12 * i), accent, a * 0.63, 1.32)


def route(v, x, y, label, w, i, hot=False, c=MINT, done=False):
    a = out(i, 0, 10)
    v.box(x, y, w, 78, c if hot else INK, 0.96 * a, r=3)
    v.box(x, y, w, 78, c, 0.88 * a, line=1.9, r=3)
    v.word(label, x + 30, y + 52, 37, INK if hot else IVORY, a, 680)
    if done:
        v.poly([(x + w - 69, y + 39), (x + w - 53, y + 54), (x + w - 26, y + 25)], INK, a, 5.2, False)
    else:
        v.poly(
            [(x + w - 52, y + 25), (x + w - 37, y + 39), (x + w - 52, y + 53)],
            INK if hot else c,
            a,
            3.45,
            False,
        )


@lru_cache(maxsize=1)
def qr():
    code = cv2.QRCodeEncoder_create().encode('https://' + REPO)
    # Four clear modules around the symbol, including OpenCV's own two.
    return np.pad(code == 0, 2)


def project(v, x, y, unit, alpha):
    matrix = qr()
    size = len(matrix) * unit
    # Use integer modules. Antialiasing the bars during zoom would break the quiet zone.
    v.box(x, y, size, size, 'F8F7ED', alpha)
    for j, row in enumerate(matrix):
        for i, on in enumerate(row):
            if on:
                v.box(x + i * unit, y + j * unit, unit, unit, '04151A', alpha)


def endcard(v, i, portrait=False):
    if portrait:
        a = smooth(i, -1, 10)
        brandplate(v, min(119, round(i * 1.48) + 16), 464, 1, 1.13)
        caption(
            v, '世界引擎', 540, 800, 132, i + 2, IVORY, 840, align='center', track=8, duration=10, delay=0.78
        )
        v.word('DSH WORLD ENGINE', 540, 909, 68, IVORY, a, 700, 'display', 'center', -0.8)
        v.word('DeepSeek Harness 社区插件', 540, 997, 42, FOG, a, 570, align='center')
        v.box(488, 1062, 104, 5, ORANGE, a)
        project(v, 392, 1136, 8, a)
        v.code(REPO, 540, 1533, 35, IVORY, a, 'center', 0.21)
        v.word('在 GitHub 查看项目', 540, 1612, 38, MINT, a, 610, align='center')
    else:
        u = smooth(i, 7, 32)
        # Leave the logo physically centred, then shift the complete lockup
        # as the source link appears. A held URL is still legible without audio.
        x = mix(960, 787, u)
        with v.group(x - 960, 0):
            brandplate(v, i, 540 - 261 * u, u, 0.942)
        v.gradient((1638, 0), (1920, 0), [(0, INK, 0), (1, INK, 1)], (1638, 0, 282, 1080))
        a = smooth(i, 12, 28)
        caption(
            v, 'DSH WORLD ENGINE', x, 537, 108, i - 10, IVORY, 700, 'display', 'center', 0.46, 13, -2.13, a
        )
        caption(v, '世界引擎', x, 662, 73, i - 17, IVORY, 770, align='center', track=11, alpha=a)
        v.word(
            'DeepSeek Harness 社区插件', x, 748, 39, FOG, smooth(i, 20, 34), 560, align='center', tracking=2
        )
        v.line(x - 49, 809, x - 49 + 98 * out(i, 23, 42), 809, ORANGE, a, 4)
        v.code(REPO, x, 898, 37, IVORY, smooth(i, 28, 42), 'center', 0.43)
        q = smooth(i, 22, 35)
        v.line(1391, 360, 1391, 736, FOG, 0.33 * q, 1.3)
        project(v, 1492, 394, 7, q)
        v.word('GitHub 项目主页', 1621, 719, 33, MINT, q, 630, align='center')
        v.box(0, 0, 1920, 1080, 'FFF0C9', 0.61 * (1 - smooth(i, 0, 7)))
    v.box(0, 0, v.w, v.h, BLACK, 0.28 * smooth(i, 55 if portrait else 113, 61 if portrait else 121))
