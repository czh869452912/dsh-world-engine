"""Validate compact previews or the local 4K upload against the production timeline."""

import argparse
import json
import struct
import subprocess
from fractions import Fraction

import numpy as np
from check_film import output, require
from delivery import CUTS, media, picture_filter, probe
from timeline import FFMPEG, FFPROBE, FPS, VISION

CHECKS = VISION / 'Checks'


def packet_report(path, video, count):
    raw = subprocess.check_output(
        [
            FFPROBE,
            '-v',
            'error',
            '-select_streams',
            'v:0',
            '-show_packets',
            '-show_entries',
            'packet=pts,dts,duration,size,flags',
            '-of',
            'json',
            path,
        ]
    )
    packets = json.loads(raw)['packets']
    require(len(packets) == count, 'Missing video packets')
    step = 1 / (FPS * Fraction(video['time_base']))
    ordered = sorted(packets, key=lambda item: item['pts'])
    keys = []
    for i, frame in enumerate(ordered):
        require(frame['pts'] == i * step and frame['duration'] == step, f'PTS at frame {i}')
        require(packets[i]['dts'] == packets[0]['dts'] + i * step, f'DTS at frame {i}')
        if 'K' in frame['flags']:
            keys.append(i)
    require(keys and keys[0] == 0, 'Not independently decodable at start')
    distance = int(np.diff([*keys, count]).max())
    require(distance <= FPS * 2, 'GOP longer than 2 seconds')

    def peak(sequence):
        # Constant frame rate, sliding one-second window at every frame.
        bits = np.array([int(frame['size']) * 8 for frame in sequence], dtype=np.int64)
        return int(np.convolve(bits, np.ones(FPS, dtype=np.int64), 'valid').max())

    return {
        'keyframes': len(keys),
        'max_gop': distance,
        'peak_1s_pts': peak(ordered),
        'peak_1s_dts': peak(packets),
    }


def check_moov(path):
    with path.open('rb') as fp:
        while header := fp.read(8):
            size, kind = struct.unpack('>I4s', header)
            if kind == b'moov':
                return
            require(kind != b'mdat', 'Late moov atom')
            if size == 1:
                size = struct.unpack('>Q', fp.read(8))[0] - 8
            require(size >= 8, 'Malformed MP4 box')
            fp.seek(size - 8, 1)
    raise ValueError('No movie header')


def picture_report(name, path, master, w, h, count):
    # Compare each decoded sample against the RGB negative after the same
    # Rec.709 conversion and downsampling. No resizing of the delivered stream.
    model = 'vmaf_4k_v0.6.1' if w == 3840 else 'vmaf_v0.6.1'
    filename = f'{name}-vmaf.json'
    graph = (
        f'[0:v]settb=1/{FPS},setpts=N[d];[1:v]{picture_filter(w, h)}[r];'
        f'[d][r]libvmaf=log_path={filename}:log_fmt=json:model=version={model}:'
        'feature=name=psnr:n_threads=6:shortest=1'
    )
    subprocess.run(
        [
            FFMPEG,
            '-nostdin',
            '-xerror',
            '-v',
            'error',
            '-threads',
            '4',
            '-i',
            path,
            '-threads',
            '5',
            '-i',
            master,
            '-filter_complex_threads',
            '4',
            '-filter_complex',
            graph,
            '-an',
            '-f',
            'null',
            '-',
        ],
        check=True,
        cwd=CHECKS,
    )
    report = json.loads((CHECKS / filename).read_text('utf8'))
    values = np.asarray([row['metrics']['vmaf'] for row in report['frames']])
    require(len(values) == count and np.isfinite(values).all(), f'Incomplete comparison for {path}')
    return {
        'model': model,
        'samples': count,
        'mean': round(float(values.mean()), 4),
        'lowest': round(float(values.min()), 4),
        'lowest_frame': int(values.argmin()),
        'p01': round(float(np.percentile(values, 1)), 4),
        'mean_psnr_y_db': report['pooled_metrics']['psnr_y']['mean'],
    }


def check(name, vmaf):
    _, filename, w, h, count = CUTS[name]
    master, path, *_ = media(name)
    info = probe(path)
    video, audio = info['streams']
    check_moov(path)
    require(
        video['profile'] == 'High'
        and video['field_order'] == 'progressive'
        and video['sample_aspect_ratio'] == '1:1'
        and video['bits_per_raw_sample'] == '8',
        'Expect 8-bit High profile with square pixels and progressive scan',
    )
    require(audio['profile'] == 'LC' and audio['channel_layout'] == 'stereo', 'Check stereo AAC-LC')
    report = packet_report(path, video, count)
    report.update(file=filename, video_bps=int(video['bit_rate']), audio_bps=int(audio['bit_rate']))
    if name == 'bilibili':
        require(video['level'] == 51, 'Check AVC level')
        require(report['video_bps'] <= 20_000_000 and report['audio_bps'] <= 320_000, 'Check average rates')
        require(max(report['peak_1s_pts'], report['peak_1s_dts']) <= 60_000_000, 'Check 1 s peak')
    else:
        require(path.stat().st_size < 50 * 1024**2, 'Preview size budget')
    print(name, report, flush=True)
    report.update(output(path, w, h, count))
    if vmaf:
        report['vmaf'] = picture_report(name, path, master, w, h, count)
        print(report['vmaf'], flush=True)
    out = CHECKS / f'{name}-delivery.json'
    out.write_text(json.dumps(report, indent=2, ensure_ascii=False) + '\n', encoding='utf8')
    print('Verified', out, flush=True)


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('targets', nargs='+', choices=CUTS)
    cli.add_argument('--vmaf', action='store_true', help='Requires FFmpeg with libvmaf and the RGB master')
    options = cli.parse_args()
    CHECKS.mkdir(parents=True, exist_ok=True)
    for target in options.targets:
        check(target, options.vmaf)
