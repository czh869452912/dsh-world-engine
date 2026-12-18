"""WEST LIGHT / 西灯塔. 24 fps, 96 bpm. Frames are zero-based, ends exclusive."""
from pathlib import Path
from math import pi, sin, cos, tau

HERE = Path(__file__).resolve().parent
ART = HERE.parent
OUT = ART / "build" / "film"
IMAGES = ART.parent / "docs" / "overview" / "images"
FPS, BEAT = 24, 15
LENGTH = 26 * BEAT * 4
# Start in the master edit, plate length (the two trials overlap in split screen).
PLATES = {
    "optic": (0, 120), "island": (120, 120), "rail": (240, 60),
    "seal": (300, 90), "boat": (390, 90), "profile": (480, 120),
    "leave": (900, 135), "stay": (900, 180), "letter": (1080, 90),
    "previz": (1170, 120), "dawn": (1290, 150), "mark": (1440, 120)
}
SETS = {
    "harbor": ("optic", "island", "rail", "boat", "leave", "stay"),
    "paper": ("seal", "profile", "letter", "mark"),
    "coast": ("previz","dawn")
}


def clamp(t):
    return min(1.0, max(0.0, t))


def sat(t, a=0, b=1):
    return clamp((t - a) / (b - a))


def smooth(t, a=0, b=1):
    x = sat(t, a, b)
    return x * x * (3 - 2 * x)


def out(t, a=0, b=1, order=3):
    return 1 - (1 - sat(t, a, b)) ** order


def mix(a, b, t):
    return a + (b - a) * t


def lerp(p, q, t):
    return tuple(mix(a, b, t) for a, b in zip(p, q, strict=True))


def envelope(t, *points):
    if t <= points[0][0]:
        return points[0][1]
    for (a, x), (b, y) in zip(points, points[1:]):
        if t < b:
            return mix(x, y, smooth(t, a, b))
    return points[-1][1]
