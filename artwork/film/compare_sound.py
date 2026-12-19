"""Measure the rewind in both edits and print a 25 s listening comparison."""

import argparse
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

import cv2
import numpy as np
import skia as sk
from frames import sequence
from graphics import FOG, GOLD, IVORY, MINT, Canvas, bitmap
from scipy.io import wavfile
from timeline import BEAT, FFMPEG, FPS, HERE, VISION
from titles import brand

SR = 48000
SPF = SR // FPS
BAR = BEAT * 4
LEAD = 90
LENGTH = 300
CUTS = (
    (HERE / 'Audio', 840, '原稿', 'Signal / Home'),
    (VISION / 'Audio', 1050, '愿景版', 'Tidal Relay'),
)


def levels(folder, rewind):
    """Stereo RMS, individual frames for the display and complete bars for the figures."""

    def track(key):
        rate, signal = wavfile.read(folder / f'West Light - {key}.wav')
        if rate != SR or signal.dtype != np.float32 or signal.shape[1] != 2:
            raise ValueError(f'Expected 48 kHz float stereo: {folder} / {key}')
        return np.mean(signal.reshape(-1, SPF, 2) ** 2, axis=(1, 2), dtype=np.float64)

    power = np.array([track('Score'), track('Foley')])
    bars = 10 * np.log10(power.reshape(2, -1, BAR).mean(axis=2) + 1e-14)
    part = power[:, rewind - LEAD : rewind - LEAD + LENGTH]
    return bars, 10 * np.log10(part + 1e-14)


def summary(tracks):
    v = Canvas(1680, 1020, 1, '061219')
    brand(v, 85, 60, 0.77)
    v.code('WEST LIGHT     /     96 BPM', 1595, 90, 25, FOG, 1, 'right', 2.4)
    v.line(85, 138, 1595, 138, FOG, 0.32, 1)
    v.word('回拨一分钟时，配乐还在走吗？', 80, 241, 63, IVORY, 1, 740)
    v.word('每格 1 小节，长 2.5 秒。各版以回拨前一小节的配乐为 0 dB。', 85, 308, 31, FOG, 1, 500)
    for j, (lbl, col) in enumerate([('配乐', MINT), ('拟音', GOLD)]):
        x = 1310 + 162 * j
        v.box(x, 279, 24, 24, col)
        v.word(lbl, x + 38, 302, 30, IVORY, 1, 640)
    for j, (_, rewind, name, _) in enumerate(CUTS):
        n = rewind // BAR
        w = rewind / FPS
        x = 87 + j * 799
        music, effects = tracks[j][0]
        ref = music[n - 1]
        db = music[n] - ref
        cel = effects[n] - music[n]
        zero = 525
        print(name, 'Score vs previous bar', round(db, 2), 'dB, Foley vs Score', round(cel, 2), 'dB')
        v.word(name, x, 409, 39, IVORY, 1, 740)
        v.code(f'{int(w // 60):02}:{w % 60:05.2f}', x + 156, 408, 29, FOG, 1, tracking=0.2)
        v.word(f'{db:+.2f} dB', x + 698, 409, 40, MINT if j else GOLD, 1, 670, 'num', 'right')
        xv = x + 64
        v.box(xv + 3 * 106, 452, 106, 302, '183036', 0.96)
        for step in [6, 0, -6, -12, -18, -24]:
            y = zero - step * 9
            v.code(f'{step:+}' if step else '0', xv - 18, y + 6, 20, IVORY, 1, 'right', 0.1)
            v.line(xv, y, xv + 636, y, FOG, 0.71 if not step else 0.25, 1.5)
        for i in range(6):
            px = xv + 106 * (i + 0.5)
            k = n + i - 3
            for ind, s in enumerate((music, effects)):
                value = s[k] - ref
                y = zero - max(-24, min(6, value)) * 9
                if value > -24:
                    v.box(
                        px - 34 + ind * 37,
                        y,
                        31,
                        zero + 24 * 9 - y,
                        GOLD if ind else MINT,
                        0.98 if i == 3 else 0.62,
                    )
            v.code(f'{k * 2.5:.1f}', px, 789, 23, IVORY if i == 3 else FOG, 1, 'center', 0)
            if i == 3:
                v.word('回拨', px, 837, 27, IVORY, 1, 650, align='center')
        v.line(xv, zero + 24 * 9, xv + 636, zero + 24 * 9, FOG, 0.52, 1.6)
    v.line(85, 877, 1595, 877, FOG, 0.31, 1.4)
    v.word(
        '横轴为各版小节起点（秒）。纵轴为双声道分轨的均方根电平相对值，低于 −24 dB 的部分省略。',
        85,
        936,
        26,
        FOG,
        1,
        530,
    )
    target = VISION / 'Proofs'
    target.mkdir(exist_ok=True)
    v.save(target / 'bar-comparison.png')
    return target / 'bar-comparison.png'


def plate(index, bars, frames):
    v = Canvas(bg='061219')
    _, rewind, _, score = CUTS[index]
    n = rewind // BAR
    brand(v, 64, 48, 0.77)
    v.line(515, 41, 515, 91, FOG, 0.53, 1.75)
    v.word('西灯塔  /  混音对照', 551, 79, 32, IVORY, 1, 600)
    for k, (_, _, name, _) in enumerate(CUTS):
        x = 1400 + k * 242
        tint = (GOLD if not k else MINT) if index == k else FOG
        v.code(f'0{k + 1}', x, 80, 34, tint, 1, tracking=0)
        v.word(name, x + 64, 80, 34, tint, 1, 720 if k == index else 440)
        if k == index:
            v.box(x, 109, 210, 4, tint)
    v.line(64, 114, 1856, 114, FOG, 0.32, 1)
    x = 1400
    v.word('回拨一分钟', x - 4, 213, 62, IVORY, 1, 790)
    v.code(score, x, 274, 34, FOG, 1, tracking=0.9)
    v.line(x, 326, 1856, 326, FOG, 0.32, 1.3)
    v.word(f'回拨出现在 {rewind / FPS:.2f} 秒', x, 391, 33, IVORY, 1, 630)
    v.word('取回拨所在小节（2.5 秒）', x, 441, 30, FOG, 1, 500)
    for k, (label, value, tint) in enumerate(
        [
            ('配乐与前一小节相比', bars[0, n] - bars[0, n - 1], MINT),
            ('拟音与同期配乐相比', bars[1, n] - bars[0, n], GOLD),
        ]
    ):
        y = 551 + 188 * k
        v.box(x, y - 28, 6, 33, tint)
        v.word(label, x + 26, y, 35, IVORY, 1, 610)
        v.word(f'{value:+.2f} dB', x + 16, y + 96, 78, tint, 1, 680, 'num')
    v.box(63, 145, 1282, 722, FOG, 0.35, 1)
    v.line(64, 899, 1856, 899, FOG, 0.28, 1.3)
    for j, (name, col) in enumerate([('配乐', MINT), ('拟音', GOLD)]):
        y = 952 + j * 69
        v.word(name, 64, y + 10, 28, col, 1, 650)
        for p, db in enumerate(frames[j]):
            r = max(1, min(26, (db + 55) * 0.5))
            v.box(145 + p * 4, y - r, 3, 2 * r, col, 0.84)
    v.word('双声道分轨电平', x, 965, 29, FOG, 1, 540)
    v.code('RMS   /   96 BPM', x, 1029, 25, FOG, 1, tracking=1.2)
    return v.snapshot()


def panel(background, frame, i, source):
    v = Canvas()
    v.image(background, 0, 0, 1920, 1080)
    v.image(bitmap(cv2.cvtColor(frame, cv2.COLOR_BGR2BGRA)), 64, 146, 1280, 720)
    x = 145 + i * 4
    v.box(x, 916, 1345 - x, 142, '061219', 0.53)
    v.box(x, 916, 3, 142, IVORY)
    v.poly([(x - 7, 914), (x + 10, 914), (x + 1.5, 923)], IVORY)
    v.code(f'{(source + i) / FPS:05.2f} s', 1856, 965, 34, IVORY, 1, 'right', 0)
    return v.snapshot().toarray(colorType=sk.ColorType.kBGRA_8888_ColorType)


def extract(video, start):
    # Decode each original mix at unity gain. Fade only the very edges of each excerpt.
    raw = subprocess.check_output(
        [
            FFMPEG,
            '-nostdin',
            '-v',
            'error',
            '-i',
            str(video),
            '-map',
            '0:a:0',
            '-ar',
            str(SR),
            '-ac',
            '2',
            '-f',
            'f32le',
            'pipe:1',
        ]
    )
    part = np.frombuffer(raw, '<f4').reshape(-1, 2)[start * SPF : (start + LENGTH) * SPF].copy()
    if part.shape != (LENGTH * SPF, 2):
        raise ValueError('Short mix for ' + str(video))
    part[:720] *= np.linspace(0, 1, 720)[:, None]
    part[-4080:] *= np.linspace(1, 0, 4080)[:, None]
    return part


def compare(tracks, draft):
    current = VISION / 'Release' / 'West-Light-Vision-1080p.mp4'
    if draft:
        current = VISION / 'offline-proxy.mp4'
    elif not current.exists():
        current = HERE / current.name
    movies = [HERE / 'West-Light-1080p.mp4', current]
    starts = [f - LEAD for _, f, _, _ in CUTS]
    sound = np.concatenate([extract(path, start) for path, start in zip(movies, starts, strict=True)])
    folder = VISION / 'Reviews'
    folder.mkdir(exist_ok=True)
    out = folder / ('Rewind-preview.mp4' if draft else 'West-Light-Rewind-AB.mp4')
    working = out.with_suffix('.partial.mp4')
    with TemporaryDirectory(dir=folder) as tmp:
        audio = Path(tmp) / 'samples.wav'
        wavfile.write(audio, SR, sound)
        cmd = [
            FFMPEG,
            '-nostdin',
            '-y',
            '-v',
            'error',
            '-f',
            'rawvideo',
            '-pixel_format',
            'bgra',
            '-video_size',
            '1920x1080',
            '-framerate',
            str(FPS),
            '-i',
            'pipe:0',
            '-i',
            str(audio),
            '-vf',
            'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p',
            '-c:v',
            'libx264',
            '-threads',
            '5',
            '-crf',
            '17',
            '-preset',
            'fast',
            '-g',
            '48',
            '-colorspace',
            'bt709',
            '-color_primaries',
            'bt709',
            '-color_trc',
            'bt709',
            '-c:a',
            'aac',
            '-b:a',
            '320k',
            '-movflags',
            '+faststart',
            '-map_metadata',
            '-1',
            '-metadata',
            'title=西灯塔 | 回拨一分钟 · 混音对照',
            str(working),
        ]
        with subprocess.Popen(cmd, stdin=subprocess.PIPE) as process:
            for index, (path, start) in enumerate(zip(movies, starts, strict=True)):
                static = plate(index, *tracks[index])
                for i, frame in enumerate(sequence(path, start, LENGTH, 1280, 720)):
                    process.stdin.write(memoryview(panel(static, frame, i, start)))
            process.stdin.close()
            if process.wait():
                raise subprocess.CalledProcessError(process.returncode, cmd)
    working.replace(out)
    print(out)
    return out


def render(draft=False, chart_only=False):
    tracks = [levels(folder, rewind) for folder, rewind, _, _ in CUTS]
    chart = summary(tracks)
    return chart, None if chart_only else compare(tracks, draft)


if __name__ == '__main__':
    options = argparse.ArgumentParser(description=__doc__)
    options.add_argument(
        '--draft', action='store_true', help='Monitor the workprint instead of the final cut'
    )
    options.add_argument('--chart-only', action='store_true', help='Use just the printed stems')
    args = options.parse_args()
    render(args.draft, args.chart_only)
