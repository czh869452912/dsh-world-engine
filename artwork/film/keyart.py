"""Photograph the moving book in two dedicated aspect ratios for the campaign."""

import argparse
import json
from math import cos, sin

import cv2
from finish import glints, lensflare, process, shade
from graphics import FOG, IVORY, MINT, ORANGE, WHITE, Canvas, bitmap
from timeline import VISION
from titles import REPO, brand, project
from vision import beacon_lines

FORMATS = {'landscape': (1920, 1080), 'portrait': (1080, 1920)}


def photograph(dest, draft, cpu):
    import bpy
    import studio as s
    import volume
    from render import device

    volume.build()
    scene = s.scene
    device(scene, cpu)
    camera = scene.camera
    camera.data.sensor_fit = 'HORIZONTAL'
    camera.data.sensor_width = 36
    scene.render.use_motion_blur = False
    scene.cycles.samples = 4 if draft else 64
    poses = {
        'landscape': (36, 0.411, 16.5, 33.25, -0.218, 0.0175, -0.026),
        'portrait': (50, 0.338, 17.87, 54.25, -0.029, 0.002, -0.047),
    }
    for name, (index, azimuth, altitude, focal, sx, sy, tilt) in poses.items():
        w, h = FORMATS[name]
        scene.render.resolution_x = w // 2 if draft else w * 2
        scene.render.resolution_y = h // 2 if draft else h * 2
        f = next(f for f, (shot, i, _) in s.tracking.items() if i == index and shot == 'volume')
        scene.frame_set(f)
        eye = (29.55 * sin(azimuth), -29.55 * cos(azimuth), altitude)
        s.look(f, eye, (0, -0.08, 0.23), focal, (0, -0.1, 0.56), 9.35, tilt, (sx, sy))
        scene.frame_set(f)
        path = dest / f'{name}.png'
        scene.render.filepath = str(path)
        bpy.ops.render.render(write_still=True)
        # studio.project returns the editorial 1920x1080 coordinate space.
        points = {tag: (x * w / 1920, y * h / 1080, z) for tag, (x, y, z) in s.project(f).items()}
        path.with_suffix('.json').write_text(json.dumps(points), encoding='utf8')


def compose(dest, name, draft):
    w, h = FORMATS[name]
    path = dest / 'Raw' / f'{name}.png'
    img = cv2.imread(str(path), cv2.IMREAD_COLOR)
    scale = 0.5 if draft else 2
    if img is None or img.shape[:2] != (int(h * scale), int(w * scale)):
        raise ValueError(f'Check raw plate resolution for {path}')
    p = json.loads(path.with_suffix('.json').read_text(encoding='utf8'))
    v = Canvas(w, h, scale)
    base = process('volume', img)
    v.image(bitmap(cv2.cvtColor(base, cv2.COLOR_BGR2BGRA)), 0, 0, w, h)
    # The steeper framing can see past the table, into the studio beyond.
    height = 633 if h > w else 365
    v.gradient(
        (0, 0), (0, height), [(0, '06151E', 1), (0.604, '06131C', 1), (1, '06131C', 0)], (0, 0, w, height)
    )
    shade(v, 0.25)
    v.glow(w * 0.822, 0, 0.71 * w, '36716C', 0.24, 0.58)
    glints(v, 27, 0.5, 104, 184)
    beacon_lines(v, p, 53, 0.91)
    lensflare(v, *p['optic'][:2], 159, 0.71)
    if name == 'portrait':
        poster(v)
    else:
        cover(v)
    path = dest / f'West-Light-{name}.png'
    v.save(path)
    print('Saved', path, flush=True)


def catalogue(v, x, y):
    v.line(x - 296, y - 12, x - 271, y - 12, ORANGE, 1, 5)
    v.word('西灯塔', x - 250, y, 31, IVORY, 1, 670, tracking=2)
    v.word('/', x - 130, y, 33, ORANGE, 1, 620, 'num')
    v.word('产品愿景', x - 93, y, 30, FOG, 1, 590, tracking=1.6)


def media(v, x, y):
    v.box(x, y - 28, 7, 31, ORANGE)
    for index, form in enumerate(('小说', '游戏', '影像')):
        v.word(form, x + 37 + 136 * index, y, 34, FOG, 1, 640, tracking=3.7)
        if index < 2:
            v.line(x + 127 + index * 136, y - 13, x + 151 + index * 136, y - 13, FOG, 0.61, 1.7)


def poster(v):
    brand(v, 76, 96, 0.94)
    catalogue(v, 963, 133)
    v.line(75, 190, 1002, 190, FOG, 0.41, 1.4)
    v.word('世界引擎', 65, 398, 197, WHITE, 1, 880, tracking=13)
    v.word('DeepSeek Harness 小说创作插件', 77, 487, 54, IVORY, 1, 590)
    media(v, 81, 588)
    v.word('你写主角，', 74, 1452, 81, IVORY, 1, 690)
    v.word('AI 推演每条暗线。', 75, 1560, 81, MINT, 1, 750)
    project(v, 78, 1611, 7, 1)
    v.word('在 GitHub 查看项目', 378, 1725, 37, IVORY, 1, 640)
    v.code(REPO, 378, 1788, 27, FOG, tracking=0.12)


def cover(v):
    brand(v, 108, 99, 1)
    v.line(710, 124, 1398, 124, FOG, 0.35, 1.3)
    catalogue(v, 1770, 136)
    v.word('世界引擎', 96, 436, 164, WHITE, 1, 880, tracking=6)
    v.word('DeepSeek Harness 小说创作插件', 108, 522, 44, IVORY, 1, 620)
    v.box(111, 590, 86, 7, ORANGE)
    v.word('你写主角，', 101, 733, 77, IVORY, 1, 680)
    v.word('AI 推演每条暗线。', 106, 834, 79, MINT, 1, 740)
    media(v, 110, 969)


def main():
    options = argparse.ArgumentParser(description=__doc__)
    options.add_argument('--render', action='store_true', help='Re-shoot the two book stills')
    options.add_argument('--cpu', action='store_true')
    options.add_argument('--draft', action='store_true')
    args = options.parse_args()
    dest = VISION / ('Cover-tests' if args.draft else 'Covers')
    raw = dest / 'Raw'
    raw.mkdir(parents=True, exist_ok=True)
    if args.render or any(
        not (raw / f'{shape}.{ext}').is_file() for shape in FORMATS for ext in ('png', 'json')
    ):
        photograph(raw, args.draft, args.cpu)
    for name in FORMATS:
        compose(dest, name, args.draft)


if __name__ == '__main__':
    main()
