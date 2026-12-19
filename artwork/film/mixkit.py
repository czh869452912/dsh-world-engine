"""Make editable Blender timelines and replace audio without re-encoding the picture."""

import argparse
import csv
import hashlib
import json
import os
import shutil
import subprocess
import tempfile
import zipfile
from pathlib import Path

import cv2
import numpy as np
from check_film import hash_file, require, streams, sync
from frames import still
from scipy.io import wavfile
from soundstage import AUDIO, measure
from timeline import FFMPEG, FPS, HERE, OUT, SHORT_LENGTH, VISION, VISION_LENGTH

MOVIES = {
    'Landscape': ('West Light', VISION_LENGTH, 'West-Light-Vision-1080p.mp4', 'offline-proxy.mp4'),
    'Portrait': ('Vertical', SHORT_LENGTH, 'West-Light-Vertical.mp4', 'portrait-proxy.mp4'),
}

START = """西灯塔   /   DSH WORLD ENGINE

完整解压。用 Blender 4.5 LTS 打开 West-Light-Landscape.blend（横版）
或 West-Light-Portrait.blend（竖版）。使用工程布局。无需运行脚本。

鼠标停在下方时间线上，按空格试听，Home 显示全部音轨。
右上角选择场景。01 是配乐、拟音、环境声。02 展开到 21 条音轨。
两场景独立。选中音轨后按 N 调整音量，或在左侧声道名旁静音。
02 的第 19 轨用于原混音的精确还原，重新配器时请关闭这一轨。
具体乐器和声道见 TRACKS.txt。两个子目录内有相应的时间标记 CSV。
媒体均使用相对路径。保留 Media、Mix、Landscape 和 Portrait 文件夹。
请另存工作副本。如需保留工程引用，复制整个文件夹后编辑其中的 .blend。

画面使用已剪好的观看版，MP4 原音未放入时间线。这里只修改声音。
在 Blender 中可用“渲染音频”导出，或使用渲染动画预览改动。
完整制作工程中的 film/mixkit.py 可用新混音直接替换 MP4 音轨，
保持原视频数据。详见 docs/progress/west-light-handoff.md。
原始 3D 镜头和合成脚本位于另附的制作工程中。

CG、游戏及多作品部分为愿景演示。工作台使用虚构书库和固定回复。
项目 https://github.com/czh869452912/dsh-world-engine
"""


def command(args, folder, edition, *params):
    executable = args.blender or os.environ.get('BLENDER') or shutil.which('blender')
    if not executable:
        raise FileNotFoundError('Supply --blender with the path to Blender 4.5 LTS.')
    cmd = [
        str(executable),
        '--background',
        '--factory-startup',
        '--disable-autoexec',
        '--app-template',
        'Video_Editing',
        '--python-exit-code',
        '1',
        '--python',
        str(HERE / 'mix_session.py'),
        '--',
        str(folder),
        edition,
        *params,
    ]
    if args.draft:
        cmd.append('--draft')
    subprocess.run(cmd, check=True, creationflags=getattr(subprocess, 'CREATE_NO_WINDOW', 0))


def video(edition, draft):
    _, _, filename, preview = MOVIES[edition]
    if draft:
        return VISION / preview
    master = VISION / 'Release' / filename
    return master if master.is_file() else HERE / filename


def cropped(path, count):
    # Audaspace writes full blocks. Check and drop only the zero-padded end.
    rate, src = wavfile.read(path)
    end = count * (48000 // FPS)
    require(rate == 48000 and src.dtype == np.float32 and src.shape[1] == 2 and np.isfinite(src).all(), path)
    require(0 <= len(src) - end <= 1024 and not np.any(src[end:]), f'Unexpected audio length in {path}')
    wavfile.write(path, rate, src[:end])
    return src[:end], len(src) - end


def verify(args, folder):
    checks = OUT / 'check' / ('mix-draft' if args.draft else 'mix-check')
    checks.mkdir(parents=True, exist_ok=True)
    report = {}
    for edition, (prefix, count, filename, preview) in MOVIES.items():
        command(args, folder, edition, '--check', '--test', str(checks))
        _, ref = wavfile.read(AUDIO / (prefix + ' - Bus.wav'))
        for scene in ['01', '02']:
            name = edition + '-' + scene
            sound, padding = cropped(checks / (name + '.wav'), count)
            residual = float(np.max(abs(sound - ref)))
            require(residual < 1e-6, name)
            report[name] = {'samples': len(sound), 'zero_padding_trimmed': padding, 'error': residual}
        source = folder / 'Media' / (preview if args.draft else filename)
        require(hash_file(source) == hash_file(video(edition, args.draft)), f'Movie mismatch in {edition}')
        img = cv2.imread(str(checks / (edition + '-01.png')))
        require(img is not None, edition)
        picture = still(source, 157 if prefix == 'Vertical' else 748, img.shape[1], img.shape[0])
        error = float(cv2.absdiff(picture, img).mean())
        require(error < 5, f'Blender video reference mismatch {error}')
        report[edition] = {'picture_delta': round(error, 3)}
    (checks / 'results.json').write_text(json.dumps(report, indent=2) + '\n', 'utf8')
    print(report, flush=True)


def assemble(args, folder):
    if folder.exists():
        raise FileExistsError(f'Preserving existing mixes. Specify another --folder instead of {folder}.')
    source = VISION / 'West-Light-Multitrack.zip'
    with zipfile.ZipFile(source) as tracks:
        manifest = tracks.read('SHA256SUMS.txt').decode('utf8').splitlines()
        for line in manifest:
            digest, key = line.split('  ', 1)
            target = (folder / key).resolve()
            require(target.is_relative_to(folder) and ':' not in key, key)
            if key == 'START-HERE.txt':
                target = folder / 'TRACKS.txt'
            target.parent.mkdir(parents=True, exist_ok=True)
            with tracks.open(key) as src, target.open('xb') as dest:
                shutil.copyfileobj(src, dest)
            require(hash_file(target) == digest, target)
    (folder / 'START-HERE.txt').write_text(START, 'utf-8-sig')
    (folder / 'Media').mkdir()
    (folder / 'Mix').mkdir()
    for edition, (prefix, count, _, _) in MOVIES.items():
        with (folder / edition / 'markers.csv').open(encoding='utf-8-sig') as csvfile:
            marks = [int(row['frame']) for row in csv.DictReader(csvfile)]
        require(marks == sorted(set(marks)) and marks[0] == 0 and marks[-1] < count, edition)
        movie = video(edition, args.draft)
        shutil.copyfile(movie, folder / 'Media' / movie.name)
        for track in ('Score', 'Foley', 'Room'):
            name = f'{prefix} - {track}.wav'
            shutil.copyfile(AUDIO / name, folder / 'Mix' / name)
        command(args, folder, edition)
    verify(args, folder)
    if args.pack:
        archive = VISION / ('West-Light-Editing-preview.zip' if args.draft else 'West-Light-Editing.zip')
        partial = archive.with_suffix('.partial.zip')
        files = {f.relative_to(folder).as_posix(): f for f in sorted(folder.rglob('*')) if f.is_file()}
        require(len(files) == 59, 'Check files before packaging.')
        with zipfile.ZipFile(partial, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=2) as bundle:
            for key, src in files.items():
                require(src.suffix.lower() in ('.mp4', '.blend', '.wav', '.csv', '.txt', '.md'), key)
                bundle.write(
                    src,
                    key,
                    compress_type=zipfile.ZIP_STORED if key.endswith('.mp4') else zipfile.ZIP_DEFLATED,
                )
            bundle.writestr('SHA256SUMS.txt', ''.join(f'{hash_file(p)}  {k}\n' for k, p in files.items()))
        with zipfile.ZipFile(partial) as bundle:
            for key, src in files.items():
                with bundle.open(key) as member:
                    require(hashlib.file_digest(member, 'sha256').hexdigest() == hash_file(src), key)
        partial.replace(archive)
        print(archive, archive.stat().st_size)


def remix(args, folder):
    edition = args.remix
    _, count, filename, preview = MOVIES[edition]
    source = folder / 'Media' / (preview if args.draft else filename)
    if args.uhd:
        require(
            edition == 'Landscape' and not args.draft, '4K is available only for the full landscape movie.'
        )
        source = VISION / 'Release' / 'West-Light-Vision-4K.mp4'
    require(source.exists(), source)
    name = f'{edition}-{args.scene}' + ('-4K' if args.uhd else '')
    output = folder / 'Output'
    output.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=output) as work:
        printpath = Path(work) / (name + '.wav')
        temp = Path(work) / (name + '.mp4')
        command(args, folder, edition, '--print-audio', str(printpath), '--scene', args.scene)
        _, padding = cropped(printpath, count)
        reading = measure(printpath)
        print('Trimmed', padding, 'silent samples.', reading)
        require(reading['tp'] < 0, 'Reduce the mix level in Blender to avoid clipping.')
        subprocess.run(
            [
                FFMPEG,
                '-v',
                'error',
                '-nostdin',
                '-i',
                str(source),
                '-i',
                str(printpath),
                '-map',
                '0:v',
                '-map',
                '1:a',
                '-c:v',
                'copy',
                '-c:a',
                'aac',
                '-b:a',
                '320k',
                '-movflags',
                '+faststart',
                '-metadata:s:a:0',
                'language=zho',
                str(temp),
            ],
            check=True,
        )
        out = streams(temp)
        require(
            int(out['video']['nb_frames']) == count and float(out['audio']['duration']) == count / FPS, temp
        )
        print('Alignment', sync(temp, printpath, count, sparse=True))
        result = measure(temp)
        require(result['tp'] < 0, 'Reduce the mix level in Blender to avoid AAC clipping.')
        suffix = 1
        while any((output / f'{name}-{suffix:02d}.{ext}').exists() for ext in ('wav', 'mp4')):
            suffix += 1
        for path in (printpath, temp):
            target = output / f'{name}-{suffix:02d}{path.suffix}'
            path.rename(target)
            print(target, result)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--blender', type=Path, help='Path to Blender 4.5 executable')
    parser.add_argument(
        '--folder', type=Path, help='An empty destination name or an existing mix for --remix'
    )
    parser.add_argument('--pack', action='store_true')
    parser.add_argument('--draft', action='store_true')
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument(
        '--remix', choices=MOVIES.keys(), help='Keep the original pictures. Replace the soundtrack.'
    )
    mode.add_argument('--verify', action='store_true', help='Verify a fresh, unedited copy')
    parser.add_argument('--scene', choices=['01', '02'], default='01')
    parser.add_argument('--uhd', action='store_true')
    options = parser.parse_args()
    destination = options.folder or VISION / ('Editing-preview' if options.draft else 'Editing')
    if options.remix:
        remix(options, destination.resolve())
    elif options.verify:
        verify(options, destination.resolve())
    else:
        assemble(options, destination.resolve())
