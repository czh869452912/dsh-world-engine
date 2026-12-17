from PIL import Image, ImageDraw, ImageFont, ImageFilter
from pathlib import Path
import math
from argparse import ArgumentParser
import os
from brand import paths

import numpy as np

base = Path(__file__).resolve().parent
parser = ArgumentParser(description="Compose the cover and square catalog icon")
parser.add_argument("--input", type=Path, default=base / "build" / "coast.png")
parser.add_argument("--out", type=Path, default=base / "build")
parser.add_argument(
    "--fonts", type=Path, default=Path(os.getenv("WINDIR", "C:/Windows")) / "Fonts"
)
parser.add_argument("--icon-only", action="store_true")
args = parser.parse_args()
out = args.out
out.mkdir(parents=True, exist_ok=True)
icon = Image.new("RGB", (1024, 1024), "#0b161b")
idraw = ImageDraw.Draw(icon)
for polygon in paths():
    idraw.polygon([(98 + x * 36, 224 + y * 36) for x, y in polygon], fill="#ff682d")
icon.resize((256, 256), Image.Resampling.LANCZOS).save(out / "icon.png", optimize=True)
if args.icon_only:
    raise SystemExit()
im = Image.open(args.input).convert("RGB")
W, H = im.size
if W != H * 3:
    raise SystemExit("Expected a 3:1 image")

s = W / 1800


def pt(*p):
    return tuple(round(k * s) for k in p)


def pts(p):
    return [pt(x, y) for x, y in p]


def col(c, alpha=255):
    c = c.strip("#")
    return tuple(int(c[i : i + 2], 16) for i in [0, 2, 4]) + (alpha,)


orange = "ff682d"
aqua = "8be1db"
ice = "edf1ec"
dim = "9bacb0"
back = "0b161b"
X = np.arange(W) / W
t = (np.clip((X - 0.24) / 0.25, 0, 1) * 0.91 + 0.09)[None, :, None]
rgb = np.asarray(im).astype("float32") * t + (1 - t) * np.array([11, 21, 26])
im = Image.fromarray(np.uint8(rgb.clip(0, 255))).convert("RGBA")
L = Image.new("RGBA", im.size, (0, 0, 0, 0))
D = ImageDraw.Draw(L)


def line(p, c, w=1, alpha=255):
    D.line(pts(p), fill=col(c, alpha), width=max(1, round(w * s)), joint="curve")


def circ(x, y, r, c, w=1, alpha=255, fill=None):
    D.ellipse(
        pt(x - r, y - r, x + r, y + r),
        outline=col(c, alpha),
        fill=col(fill) if fill else None,
        width=round(w * s),
    )


def text(x, y, font, sz, txt, c=ice, tracking=0, alpha=255):
    alternatives = {
        "consolab.ttf": "DejaVuSansMono-Bold.ttf",
        "consola.ttf": "DejaVuSansMono.ttf",
        "arialbd.ttf": "DejaVuSans-Bold.ttf",
        "msyh.ttc": "NotoSansCJK-Regular.ttc",
    }
    candidate = args.fonts / font
    if not candidate.exists():
        candidate = args.fonts / alternatives[font]
    f = ImageFont.truetype(str(candidate), round(sz * s))
    for ch in txt:
        D.text(pt(x, y), ch, font=f, fill=col(c, alpha), anchor="ls")
        x += f.getlength(ch) / s + tracking
    return x


def curve(p, q, r, b, c, w, alpha):
    xy = []
    for j in range(150):
        t = j / 149
        xy.append(
            tuple(
                p[i] * (1 - t) ** 3
                + 3 * q[i] * t * (1 - t) ** 2
                + 3 * r[i] * (1 - t) * t * t
                + b[i] * t**3
                for i in (0, 1)
            )
        )
    line(xy, c, w, alpha)


# Light signal, bearing and geodesic overlays
ox, oy = 1305, 121
for i in range(4):
    circ(ox, oy, 46 + 10 * i, "ffd991", 1, 80 - 15 * i)
for end in [(814, 144), (1603, 70)]:
    line([(ox, oy), end], ice, 1, 128)
for x, y in [(1089, 108), (1567, 154), (852, 253)]:
    circ(x, y, 6, orange, 2, 220)
    circ(x, y, 14, ice, 1, 140)
curve((853, 254), (953, 101), (997, 110), (1089, 108), orange, 2, 219)
curve((1089, 108), (1156, 49), (1242, 86), (ox, oy), orange, 2, 219)
curve((ox, oy), (1424, 88), (1483, 68), (1567, 154), aqua, 2, 206)
curve((1089, 108), (1030, 71), (965, 61), (898, 89), aqua, 1, 220)
circ(898, 89, 5, aqua, 2, 240)
for a in range(-129, 34, 3):
    r = math.radians(a)
    line(
        [
            (1305 + math.cos(r) * v, 279 + math.sin(r) * v * 0.52)
            for v in (460, 470 if a % 15 == 0 else 464)
        ],
        ice,
        0.7,
        123,
    )
for i in range(5):
    circ(ox, oy, i * 5 + 2, "ff9833", 3, 114)
im = Image.alpha_composite(im, L.filter(ImageFilter.GaussianBlur(6)))
im = Image.alpha_composite(im, L)
L = Image.new("RGBA", im.size, (0, 0, 0, 0))
D = ImageDraw.Draw(L)
for x in range(38, 750, 35):
    for y in range(40, 569, 35):
        D.ellipse(pt(x - 1, y - 1, x + 1, y + 1), fill=col(dim, 37))


def mark(x, y, S):
    for p in paths():
        D.polygon(pts([(x + i * S, y + j * S) for i, j in p]), fill=col(orange))


mark(90, 87, 3.55)
text(200, 126, "consolab.ttf", 25, "DSH   /   WORLD ENGINE", ice, 2.6)
line([(90, 177), (207, 177)], orange, 3)
line([(219, 177), (644, 177)], dim, 0.6, 115)
text(82, 327, "arialbd.ttf", 155, "WORLD", ice, -6)
text(82, 455, "arialbd.ttf", 155, "ENGINE", ice, -6)
text(93, 531, "msyh.ttc", 33, "世界模拟与叙事引擎", ice, 6)
for i in range(3):
    line([(537 + i * 18, 506), (524 + i * 18, 529)], orange, 6)
for x, y, signX, signY in [
    (38, 38, 1, 1),
    (1762, 38, -1, 1),
    (38, 562, 1, -1),
    (1762, 562, -1, -1),
]:
    line([(x + signX * 17, y), (x, y), (x, y + signY * 17)], ice, 1, 158)
text(1460, 562, "consola.ttf", 15, "FIELD STUDY   /   01", ice, 2, 189)
im = Image.alpha_composite(im, L).convert("RGB")
im.resize((2400, 800), Image.Resampling.LANCZOS).save(
    out / "harbor.jpg", quality=94, subsampling=0, optimize=True
)
im.resize((1200, 400), Image.Resampling.LANCZOS).save(out / "preview.png")
