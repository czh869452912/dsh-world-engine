"""Build a local screening window with real thumbnails, chapter marks and stem peaks."""

import argparse
import base64
import json
import os
import subprocess
import zipfile
from pathlib import Path

import cv2
import numpy as np
from frames import still
from scipy.io import wavfile
from timeline import FFMPEG, FPS, HERE, VISION

# Label, first frame, thumbnail frame. The last column is for display only.
MAIN = (
    ('开场与提问', 0, 42),
    ('信使与封港令', 360, 616),
    ('同刻三线', 660, 751),
    ('三种时间', 900, 1016),
    ('回拨与采纳', 1050, 1080),
    ('铜印与家书', 1290, 1393),
    ('小说与游戏', 1590, 1680),
    ('归航', 1830, 2011),
)
SHORT = (
    ('世界引擎', 0, 28),
    ('作者提问', 60, 106),
    ('同刻三线', 120, 205),
    ('两条世界线', 240, 306),
    ('小说、游戏与影像', 330, 381),
    ('项目主页', 420, 460),
)
ORIGINAL = (
    ('灯塔与港口', 0, 95),
    ('信使与铜印', 300, 349),
    ('关系图谱', 600, 687),
    ('三种时间', 720, 801),
    ('回拨与采纳', 840, 879),
    ('父亲的信', 1080, 1149),
    ('影像改编', 1170, 1237),
    ('归航', 1290, 1350),
)


def relative(path):
    if not path.is_file():
        raise FileNotFoundError(path)
    return Path(os.path.relpath(path, VISION)).as_posix()


def sound(video, path, seconds, solo):
    sr, samples = wavfile.read(path)
    if sr != 48000 or len(samples) != sr * seconds:
        raise ValueError(f'Check sound length: {path}')
    # Four independent peak traces. Keep the scale constant when soloing a sound.
    samples = samples.reshape(seconds * 60, -1)
    peaks = np.max(abs(samples.astype(np.float32)), axis=1)
    if samples.dtype == np.int32:
        peaks /= 2**31
    # Give each solo its own multiplexed A/V clock. Two independently playing
    # HTML elements can drift by several frames on a busy editing machine.
    playable = video
    if solo:
        folder = VISION / 'Monitor'
        folder.mkdir(exist_ok=True)
        playable = folder / f'{video.stem}-{solo}.mp4'
        if not playable.is_file() or playable.stat().st_mtime_ns < max(
            f.stat().st_mtime_ns for f in (path, video)
        ):
            temporary = playable.with_suffix('.partial.mp4')
            subprocess.run(
                [
                    FFMPEG,
                    '-nostdin',
                    '-v',
                    'error',
                    '-y',
                    '-i',
                    str(video),
                    '-i',
                    str(path),
                    '-map',
                    '0:v:0',
                    '-map',
                    '1:a:0',
                    '-c:v',
                    'copy',
                    '-c:a',
                    'aac',
                    '-b:a',
                    '320k',
                    '-movflags',
                    '+faststart',
                    '-map_metadata',
                    '-1',
                    str(temporary),
                ],
                check=True,
            )
            temporary.replace(playable)
    return {'file': relative(playable), 'wave': np.minimum(255, np.rint(peaks * 255)).astype(int).tolist()}


def cut(video, name, seconds, chapters, poster=None, old=False):
    audio = (HERE if old else VISION) / 'Audio'
    cap = cv2.VideoCapture(str(video))
    if not cap.isOpened() or int(cap.get(cv2.CAP_PROP_FRAME_COUNT)) != seconds * FPS:
        raise ValueError(f'Check movie: {video}')
    cap.release()
    shots = []
    for label, start, frame in chapters:
        img = still(video, frame, *((252, 142) if seconds != 20 else (81, 144)))
        ok, jpg = cv2.imencode('.jpg', img, [cv2.IMWRITE_JPEG_QUALITY, 89])
        if not ok:
            raise ValueError('JPEG encoding')
        shots.append([label, start, 'data:image/jpeg;base64,' + base64.b64encode(jpg).decode('ascii')])
    tracks = [
        sound(video, audio / (f'{name} - {solo}.wav' if solo else f'{name}.wav'), seconds, solo)
        for solo in ('', 'Score', 'Foley', 'Room')
    ]
    return {
        'poster': relative(poster) if poster else '',
        'seconds': seconds,
        'chapters': shots,
        'tracks': tracks,
    }


def page(template, cuts):
    data = json.dumps(cuts, ensure_ascii=False, separators=(',', ':'))
    return template.replace('/* CUTS */[]', data)


def portable(template, cuts, posters, dest, draft):
    """Keep the page, media and mix comparison together, using relative links."""
    from compare_sound import render

    chart, comparison = render(draft)
    archive = VISION / f'West-Light-{dest.stem}.zip'
    temporary = archive.with_suffix('.partial.zip')
    instructions = f"""《西灯塔》 / DSH World Engine

请先完整解压，再用浏览器打开 {dest.name}。无须安装制作软件或联网。
Media 里的三个 MP4 可直接播放。保留 Monitor 和 Proofs 文件夹以便单听分轨和查看封面。
审片时用空格播放或暂停，左右键逐帧，Shift 加左右键前后移动一秒。
在“回拨与采纳”比较新版和原稿。先单听配乐，再切回成片听棘轮和分支选择。
也可直接看 Proofs/{comparison.name}。前 12.5 秒听原稿，后 12.5 秒听新版。
多作品、游戏与影像为愿景演示。工作台使用虚构故事和固定模型回复。

配乐《潮汐回路》使用 VSCO 2 CE，Versilian Studios 与 Sam Gossner，CC0。
https://versilian-studios.com/vsco-community/
纸张拟音取自 Cori Samuel 的 Old book，公有领域。
https://commons.wikimedia.org/wiki/File:Old_book.ogg
项目与当前功能 https://github.com/czh869452912/dsh-world-engine
"""
    with zipfile.ZipFile(temporary, 'w') as package:
        for item in cuts:
            for index, track in enumerate(item['tracks']):
                source = VISION / track['file']
                target = ('Monitor/' if index else 'Media/') + source.name
                package.write(source, target)
                track['file'] = target
            if item['poster']:
                item['poster'] = 'Proofs/' + Path(item['poster']).name
        for name in ('vision', 'vertical'):
            for kind in ('cover', 'review'):
                image = posters / f'{name}-{kind}.jpg'
                package.write(image, 'Proofs/' + image.name)
        for appendix in (chart, comparison):
            package.write(appendix, 'Proofs/' + appendix.name)
        package.write(HERE.parents[1] / 'LICENSE', 'LICENSE.txt')
        package.writestr('START-HERE.txt', instructions.encode('utf-8-sig'))
        package.writestr(dest.name, page(template, cuts), compress_type=zipfile.ZIP_DEFLATED)
    with zipfile.ZipFile(temporary) as package:
        bad = package.testzip()
        if bad:
            raise ValueError(f'Corrupt screening archive member: {bad}')
    temporary.replace(archive)
    print(archive)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--draft', action='store_true')
    parser.add_argument('--pack', action='store_true', help='Also export a self-contained screening ZIP')
    args = parser.parse_args()
    if args.draft:
        wide = VISION / 'offline-proxy.mp4'
        tall = VISION / 'portrait-proxy.mp4'
        posters = VISION / 'Draft-proofs'
        dest = VISION / 'Preview.html'
    else:
        source = VISION / 'Release'
        if not (source / 'West-Light-Vision-1080p.mp4').exists():
            source = HERE
        wide = source / 'West-Light-Vision-1080p.mp4'
        tall = source / 'West-Light-Vertical.mp4'
        posters = VISION / 'Proofs' if source != HERE else HERE
        dest = VISION / 'Screening.html'
    cuts = [
        cut(wide, 'West Light', 90, MAIN, posters / 'vision-cover.jpg'),
        cut(tall, 'Vertical', 20, SHORT, posters / 'vertical-cover.jpg'),
        cut(HERE / 'West-Light-1080p.mp4', 'West Light', 65, ORIGINAL, old=True),
    ]
    template = (HERE / 'screening.template.html').read_text('utf8')
    dest.write_text(page(template, cuts), encoding='utf8')
    print(dest)
    if args.pack:
        portable(template, cuts, posters, dest, args.draft)


if __name__ == '__main__':
    main()
