"""Make compact Git previews and a separate UHD upload from the RGB masters."""

import argparse
import json
import subprocess
from fractions import Fraction

from master import MASTERS
from timeline import FFMPEG, FFPROBE, FPS, SHORT_LENGTH, VISION, VISION_LENGTH

# These are local encoding choices. The platform still performs its own transcodes.
CUTS = {
    'wide': ('Vision-4K', 'Web/West-Light-Vision-1080p.mp4', 1920, 1080, VISION_LENGTH),
    'tall': ('Vertical', 'Web/West-Light-Vertical.mp4', 1080, 1920, SHORT_LENGTH),
    'bilibili': ('Vision-4K', 'Bilibili/West-Light-Bilibili-4K.mp4', 3840, 2160, VISION_LENGTH),
}
CREDIT = (
    '愿景演示，含规划中的多作品、游戏与影像改编。'
    'Original score Tidal Relay. VSCO 2 CE samples by Versilian Studios / Sam Gossner, CC0. '
    'Paper foley from Old book by Cori Samuel, public domain.'
)


def media(name):
    reel, dest, width, height, count = CUTS[name]
    return MASTERS / f'West-Light-{reel}-Lossless.mkv', VISION / dest, width, height, count


def probe(path):
    info = subprocess.check_output(
        [FFPROBE, '-v', 'error', '-show_streams', '-show_format', '-of', 'json', path]
    )
    return json.loads(info)


def picture_filter(w, h):
    return (
        f'settb=1/{FPS},setpts=N,'
        f'scale={w}:{h}:in_range=full:out_range=tv:out_color_matrix=bt709:flags=lanczos+accurate_rnd,'
        'format=yuv420p,setsar=1'
    )


def check_source(path, w, h, count):
    info = probe(path)
    video, audio = info['streams']
    size = (1080, 1920) if h > w else (3840, 2160)
    if (
        video['codec_name'] != 'ffv1'
        or video['pix_fmt'] != 'bgr0'
        or (video['width'], video['height']) != size
        or Fraction(video['avg_frame_rate']) != FPS
        or audio['codec_name'] != 'pcm_s24le'
        or audio['sample_rate'] != '48000'
        or audio['channels'] != 2
        or float(info['format']['duration']) != count / FPS
    ):
        raise ValueError(f'Check input master {path}')


def encode(name, crf):
    master, dest, w, h, count = media(name)
    check_source(master, w, h, count)
    dest.parent.mkdir(exist_ok=True, parents=True)
    temp = dest.with_suffix('.partial.mp4')
    upload = name == 'bilibili'
    args = [
        FFMPEG,
        '-v',
        'warning',
        '-nostdin',
        '-y',
        '-xerror',
        '-threads',
        '5',
        '-i',
        str(master),
        '-map_metadata',
        '-1',
        '-map',
        '0:v:0',
        '-filter_threads',
        '4',
        '-vf',
        picture_filter(w, h),
        '-r',
        str(FPS),
        '-fps_mode',
        'cfr',
        '-c:v',
        'libx264',
        '-threads',
        '12',
        '-preset',
        'slower' if upload else 'slow',
        '-profile:v',
        'high',
        '-level:v',
        '5.1' if upload else '4.1',
        '-refs',
        '5' if upload else '4',
        '-g',
        str(FPS * 2),
        '-keyint_min',
        str(FPS // 2),
        '-sc_threshold',
        '40',
        '-bf',
        '4',
        '-aq-mode',
        '3',
        '-aq-strength',
        '0.9',
        '-x264-params',
        'open-gop=0:force-cfr=1:nal-hrd=vbr:rc-lookahead=72',
        '-colorspace',
        'bt709',
        '-color_trc',
        'bt709',
        '-color_primaries',
        'bt709',
        '-color_range',
        'tv',
    ]
    if upload:
        logs = VISION / 'Checks'
        logs.mkdir(parents=True, exist_ok=True)
        args += [
            '-b:v',
            '19800k',
            '-maxrate:v',
            '44000k',
            '-bufsize:v',
            '14000k',
            '-passlogfile',
            str(logs / 'avc-upload'),
        ]
        print('Analysing all frames', flush=True)
        subprocess.run([*args, '-pass', '1', '-an', '-f', 'null', '-'], check=True)
        args += ['-pass', '2']
    else:
        args += ['-crf', str(crf), '-maxrate:v', '10500k', '-bufsize:v', '16000k']
    print('Encoding', dest.name, flush=True)
    args += [
        '-map',
        '0:a:0',
        '-c:a',
        'aac',
        '-profile:a',
        'aac_low',
        '-b:a',
        '308k' if upload else '224k',
        '-aac_coder',
        'twoloop',
        '-ar',
        '48000',
        '-ac',
        '2',
        '-movflags',
        '+faststart',
        '-metadata',
        'title=西灯塔 | DSH World Engine',
        '-metadata',
        'comment=' + CREDIT,
        '-metadata:s:a:0',
        'language=zho',
        str(temp),
    ]
    subprocess.run(args, check=True)
    video, audio = probe(temp)['streams']
    if int(video['nb_frames']) != count or any(float(t['duration']) != count / FPS for t in (video, audio)):
        raise ValueError(f'Check frame count and duration of {temp}')
    if upload and (int(video['bit_rate']) > 20_000_000 or int(audio['bit_rate']) > 320_000):
        raise ValueError('Inspect rates before replacing the previous file.')
    if not upload and temp.stat().st_size >= 50 * 1024**2:
        raise ValueError('The web preview exceeds its size budget. Try a higher --crf.')
    temp.replace(dest)
    print(dest, dest.stat().st_size, video['bit_rate'], audio['bit_rate'])


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('targets', nargs='+', choices=CUTS)
    cli.add_argument('--crf', type=float, default=22.0, help='Only used for web previews')
    options = cli.parse_args()
    for target in options.targets:
        encode(target, options.crf)
