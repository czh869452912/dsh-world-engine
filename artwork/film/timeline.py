"""WEST LIGHT / 西灯塔. 24 fps, 96 bpm. Frames are zero-based, ends exclusive."""
from pathlib import Path
from shutil import which
import sys

HERE = Path(__file__).resolve().parent
ART = HERE.parent
OUT = ART / "build" / "film"
IMAGES = ART.parent / "docs" / "overview" / "images"
# An unactivated venv on Windows uses a launcher, not the venv as PATH.
_BIN = str(Path(sys.executable).parent)
FFMPEG = which("ffmpeg", path=_BIN) or "ffmpeg"
FFPROBE = which("ffprobe", path=_BIN) or "ffprobe"
FPS, BEAT = 24, 15
LENGTH = 26 * BEAT * 4
VISION = OUT / 'Vision'
VISION_LENGTH = 36 * BEAT * 4
SHORT_LENGTH = 8 * BEAT * 4
# Start in the master edit, plate length (the two trials overlap in split screen).
PLATES = {
    "optic": (0, 120), "island": (120, 120), "rail": (240, 60),
    "seal": (300, 90), "boat": (390, 90), "profile": (480, 120),
    "leave": (900, 135), "stay": (900, 180), "letter": (1080, 90),
    "previz": (1170, 120), "dawn": (1290, 150), "mark": (1440, 120),
    # Additional sets in the 90-second vision film. Older starts above stay
    # relative to the 65-second negative so the original edit can be rebuilt.
    "dispatch": (540, 120), "match": (1290, 120), "send": (660, 120),
    "relic": (1500, 90), "editions": (1575, 120), "play": (1680, 150),
    "volume": (0, 90)
}
SETS = {
    "harbor": ("optic", "island", "rail", "boat", "leave", "stay"),
    "paper": ("seal", "profile", "letter", "mark"),
    "coast": ("previz","dawn"),
    "press": ("dispatch", "match", "editions", "send"),
    "voyage": ("play",), "relic": ("relic",), "volume": ("volume",)
}

# Mechanical cues are zero-based, in their own shot. Foley uses the same clock.
FEED = (4, 17, 30)
MATCH = 86
PICK = 107
PLAY = 84
LAND = 123
VERTICAL_PICK = 75
LOCK = 53
PROP = PLATES['relic'][0]
NOVELS = PLATES['editions'][0]
GAME = PLATES['play'][0]
JOURNEY = GAME + PLATES['play'][1]
DAYBREAK = JOURNEY + PLATES['previz'][1]
SIGNATURE = VISION_LENGTH - 90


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
