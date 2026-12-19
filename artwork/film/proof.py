"""Print review sheets from delivered MP4s and compare the original negative."""

import argparse
import json

import cv2
import numpy as np
import skia as sk
from check_film import hash_file, qr_read, require
from frames import still
from graphics import FOG, IVORY, MINT, ORANGE, Canvas, bitmap
from PIL import Image
from timeline import FPS, HERE, LENGTH, OUT, VISION
from titles import REPO, brand

LANDSCAPE = (
    (43, '小说创作插件'),
    (202, '作者提问'),
    (319, '点亮塔灯'),
    (419, '父亲的信'),
    (508, '信使离港'),
    (626, '封港令晚到'),
    (739, '三线并行'),
    (873, '作者审阅'),
    (1018, '三种时间'),
    (1090, '回拨一分钟'),
    (1195, '两条世界线'),
    (1273, '采纳 B'),
    (1394, '缺角铜印'),
    (1467, '父亲的约定'),
    (1531, '铜印建模'),
    (1676, '两部小说'),
    (1808, '扮演信使'),
    (1896, '改编成影像'),
    (2019, '归航'),
    (2133, '项目主页'),
)

PORTRAIT = (
    (31, '世界引擎'),
    (109, '谁在行动'),
    (147, '三线并行'),
    (206, '封港令'),
    (305, '早到一分钟'),
    (322, '采纳 B'),
    (382, '跨作品与改编'),
    (460, '项目主页'),
)


def jpeg(path, array):
    Image.fromarray(array).save(path, quality=95, subsampling=0, optimize=True)
    print('Saved', path, flush=True)


def timecode(frame):
    sec, sub = divmod(frame, FPS)
    return f'{sec // 60:02}:{sec % 60:02}:{sub:02}'


def sheet(path, dest, portrait):
    frames = PORTRAIT if portrait else LANDSCAPE
    w, h = (360, 640) if portrait else (592, 333)
    margin, gap = 38, 17
    cols = 4
    W = cols * (w + gap) - gap + 2 * margin
    H = 121 + len(frames) // cols * (h + 70)
    v = Canvas(W, H, 1, '071117')
    brand(v, margin, 36, 0.89)
    tag = '20 s   /   9 × 16' if portrait else '90 s   /   16 × 9'
    v.word('西灯塔', W - 472, 71, 34, IVORY, 1, 760, tracking=3)
    v.code(tag, W - margin, 71, 28, MINT, 1, 'right', 1)
    v.line(margin, 96, W - margin, 96, FOG, 0.37, 1.4)
    for index, (frame, description) in enumerate(frames):
        img = still(path, frame, w, h)
        x = margin + (w + gap) * (index % cols)
        y = 118 + (h + 70) * (index // cols)
        v.image(bitmap(cv2.cvtColor(img, cv2.COLOR_BGR2BGRA)), x, y, w, h)
        v.box(x, y + h + 17, 4, 19, ORANGE)
        v.code(timecode(frame), x + 16, y + h + 35, 23, FOG, 1, tracking=0.54)
        v.word(description, x + w - 2, y + h + 35, 23, IVORY, 1, 610, align='right')
    jpeg(dest, v.snapshot().toarray(colorType=sk.ColorType.kRGBA_8888_ColorType)[:, :, :3])


def lens_join(path):
    cap = cv2.VideoCapture(str(path))
    cap.set(cv2.CAP_PROP_POS_FRAMES, 84)
    delta = {}
    last = None
    for i in range(84, 100):
        ok, img = cap.read()
        require(ok, path)
        now = cv2.resize(img, (960, 540), interpolation=cv2.INTER_AREA)
        if last is not None:
            delta[i] = round(float(cv2.absdiff(now, last).mean()), 3)
        last = now
    cap.release()
    require(delta[90] < 1.65 * np.median(list(delta.values())), f'Check lens transition: {delta}')
    return delta


def proofs(draft):
    helper = VISION / ('workprint-check.json' if draft else 'release-check.json')
    movies = json.loads(helper.read_text(encoding='utf8'))['movies']
    folder = VISION / ('Draft-proofs' if draft else 'Proofs')
    folder.mkdir(exist_ok=True)
    covers = VISION / ('Cover-tests' if draft else 'Covers')
    full = VISION / 'Release'
    report = {}
    for portrait, label, orientation in ((False, 'vision', 'landscape'), (True, 'vertical', 'portrait')):
        if draft:
            movie = VISION / ('portrait-proxy.mp4' if portrait else 'offline-proxy.mp4')
        else:
            movie = full / ('West-Light-Vertical.mp4' if portrait else 'West-Light-Vision-1080p.mp4')
        require(hash_file(movie) == movies[movie.name]['sha256'], f'Run check_film.py for {movie}')
        sheet(movie, folder / f'{label}-review.jpg', portrait)
        keyart = covers / f'West-Light-{orientation}.png'
        picture = cv2.imread(str(keyart))
        expected = (1920, 1080) if portrait else (1080, 1920)
        size = tuple(d // 2 if draft else 2 * d for d in expected)
        require(picture.shape[:2] == size, keyart)
        view = picture if draft else cv2.resize(picture, expected[::-1], interpolation=cv2.INTER_AREA)
        smaller = folder / f'{label}-cover.jpg'
        jpeg(smaller, cv2.cvtColor(view, cv2.COLOR_BGR2RGB))
        data = {'image': keyart.name, 'size': size[::-1], 'sha256': hash_file(keyart)}
        if portrait:
            for test in (picture, cv2.imread(str(smaller))):
                data['qr'] = qr_read(test)
                require(data['qr'] == 'https://' + REPO, f'Check poster QR in {smaller}')
        else:
            data['lens_delta'] = lens_join(movie)
            if not draft:
                data['lens_4k_delta'] = lens_join(full / 'West-Light-Vision-4K.mp4')
        report[label] = data
    (folder / 'keyart-check.json').write_text(json.dumps(report, indent=2) + '\n', encoding='utf8')


def compare():
    """Compare all 1,560 decoded frames by index without time resampling."""
    paths = [HERE / 'West-Light-1080p.mp4', OUT / 'Release' / 'West-Light-1080p.mp4']
    movies = [cv2.VideoCapture(str(p)) for p in paths]
    frames = (43, 348, 668, 984, 1139, 1288, 1289, 1290, 1291, 1354, 1529)
    diffs = []
    folder = OUT / 'check' / 'reference'
    folder.mkdir(parents=True, exist_ok=True)
    for index in range(LENGTH):
        pictures = []
        values = []
        for path, stream in zip(paths, movies, strict=True):
            ok, img = stream.read()
            require(ok and img.shape == (1080, 1920, 3), f'Missing frame {index}')
            values.append(cv2.resize(img, (480, 270), interpolation=cv2.INTER_AREA))
            if index in frames:
                pictures.append(still(path, index, 960, 540))
        diffs.append(float(cv2.absdiff(*values).mean()))
        if pictures:
            pair = np.hstack(pictures)
            jpeg(folder / f'{index:04}.jpg', cv2.cvtColor(pair, cv2.COLOR_BGR2RGB))
    for stream in movies:
        require(not stream.read()[0], 'Extra frame at end')
        stream.release()
    sections = {}
    for label, a, b in [
        ('pre-coast', 0, 1170),
        ('previz', 1170, 1290),
        ('dawn', 1290, 1440),
        ('end', 1440, LENGTH),
    ]:
        d = diffs[a:b]
        sections[label] = {
            'mean': round(float(np.mean(d)), 4),
            'max': round(max(d), 4),
            'frame': a + int(np.argmax(d)),
        }
    report = {'mean_absolute_rgb_delta_480x270': sections, 'frames': [round(d, 4) for d in diffs]}
    (folder / 'comparison.json').write_text(json.dumps(report, indent=2) + '\n', encoding='utf8')
    print(sections)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group()
    group.add_argument('--draft', action='store_true')
    group.add_argument('--baseline', action='store_true', help='Original 1080p on left and rebuild on right')
    args = parser.parse_args()
    if args.baseline:
        compare()
    else:
        proofs(args.draft)
