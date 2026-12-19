"""Print editable music channels and the two effects tracks from both masters.

Run after music.py and music.py --short. This does not change the reference mixes.
"""

import hashlib
import io
import json
import zipfile

import numpy as np
from music import PARTS, Relay
from scipy.io import wavfile
from score import SR, filt
from soundstage import AUDIO, gain, knee, master_fade
from timeline import FPS, GAME, HERE, LAND, LOCK, MATCH, PICK, PLAY, PROP, VERTICAL_PICK, VISION

NOTES = """《西灯塔》 / 潮汐回路     96 BPM   4/4   48 kHz   24 fps

Landscape 为 90 秒横版，Portrait 为 20 秒竖版。选择其中一个文件夹。
把同一版本的立体声 WAV 分别导入独立音轨，从零点对齐，保持 0 dB。
请关闭自动变速、标准化和母线插件。保留原声像，不要再叠加成片的声音。

复原原片时打开全部 21 轨。只听配乐时关闭 20 和 21。
重新配器时先关闭 19，它只用来还原本次配乐总线的饱和与峰值处理。
08 与 09 是按原编曲录下的延时和混响，替换某件乐器时可重新制作这两轨。
16 是跟随节拍的机械声部。需要调整纸张、棘轮或印章，在 20 轨处理。
各版 markers.csv 为画面或拟音提示。时间码采用 时:分:秒:帧。帧和采样从零起算。

01 pad      持续合成音            02 bow      弦乐组
03 keys     钢琴与叠加的钟声      04 pulse    玻璃质感的脉冲
05 bass     低音                  06 kick     底鼓
07 kit      鼓组与打击            08 echo     延时返回
09 hall     混响返回              10 motor    合成器律动
11 steel    金属敲击              12 lift     渐强
13 seq      音序                  14 bloom    渐入和弦
15 horn     低声部对旋律          16 machine  机械节拍
17 air      高频扫声              18 lead     主奏合成器
19 color    配乐总线处理差值      20 foley    动作拟音
21 room     海风与机房环境

音色及素材说明见 Credits。采样清单中的相对路径指向完整制作工程。
"""


def cues(short):
    if short:
        return [
            (0, '世界引擎'),
            (60, '作者提问'),
            (120, '三线并行'),
            (237, '回拨'),
            (240, '世界线对比'),
            (240 + VERTICAL_PICK, '采纳 B'),
            (330, '小说、游戏与影像'),
            (420, '项目主页'),
        ]
    return [
        (0, '书页港城'),
        (90, '透镜'),
        (120, '作者提问'),
        (212, '开始推演'),
        (240, '沈澄点灯'),
        (360, '火漆'),
        (450, '信使离港'),
        (540, '码头收令'),
        (660, '三线并行'),
        (780, '工作台'),
        (813, '查看暗线'),
        (845, '查看关系'),
        (900, '三种时间'),
        (1050, '回拨一分钟'),
        (1081, '回拨停止'),
        (1110, '世界线对比'),
        (1110 + PICK, '采纳 B'),
        (1290, '铜印与火漆'),
        (1290 + MATCH, '缺口吻合'),
        (1410, '父亲的信'),
        (PROP, '铜印模型'),
        (PROP + LOCK, '组件锁止'),
        (1590, '两部小说'),
        (GAME + 15, '扮演陆七'),
        (GAME + PLAY, '选择灯塔'),
        (GAME + LAND, '藏信'),
        (1830, '分镜与影像'),
        (1950, '归航'),
        (2070, '项目主页'),
    ]


def markers(short):
    rows = ['timecode,frame,sample,marker']
    for frame, name in cues(short):
        seconds, f = divmod(frame, FPS)
        tc = f'00:{seconds // 60:02d}:{seconds % 60:02d}:{f:02d}'
        rows.append(f'{tc},{frame},{frame * (SR // FPS)},{name}')
    return ('\n'.join(rows) + '\n').encode('utf-8-sig')


def sources(short):
    name = 'Vertical' if short else 'West Light'

    def read(suffix):
        rate, pcm = wavfile.read(AUDIO / f'{name} - {suffix}.wav')
        if rate != SR or pcm.dtype != np.float32:
            raise ValueError(f'Check {name} - {suffix}.wav')
        return pcm.T

    stage = Relay(short)
    settings = json.loads((AUDIO / f'{name}.json').read_text('utf8'))
    drive = gain(settings['gain_db'])
    roll = master_fade(stage)
    score = read('Score')
    music = stage.print_score()
    exact = knee(filt(music, 26) * roll * drive, gain(-4.1), gain(-2.05))
    if np.max(abs(exact - score)) > 1e-6:
        raise ValueError(f'Rebuild {name} with music.py before exporting parts.')
    # High-pass filtering, master fade and scalar gain are linear. Keep the
    # non-linear tape and peak response separate so the clean tracks can be remixed.
    summed = np.zeros_like(score)
    for key, level in PARTS:
        data = filt(level * stage.tracks.pop(key), 26) * roll * drive
        summed += data
        yield key, data
    yield 'color', score - summed
    yield 'foley', read('Foley')
    yield 'room', read('Room')


def check(package, folder, name):
    """Read the actual zipped WAVs back and add them at unity."""
    names = sorted(f for f in package.namelist() if f.startswith(folder + '/') and f.endswith('.wav'))
    if len(names) != 21:
        raise ValueError(f'Missing tracks for {name}')
    errors = {}
    total = None
    for index, key in enumerate(names, 1):
        rate, data = wavfile.read(io.BytesIO(package.read(key)))
        peak = float(np.max(np.abs(data)))
        if rate != SR or data.dtype != np.float32 or data.shape[1] != 2 or not 0 < peak < 1:
            raise ValueError(f'Check {key}, peak {peak}')
        if total is None:
            total = np.zeros_like(data)
        total += data
        if index in (19, 21):
            label = 'Score' if index == 19 else 'Bus'
            _, ref = wavfile.read(AUDIO / f'{name} - {label}.wav')
            error = float(np.max(abs(total - ref)))
            if not error <= 1e-6:
                raise ValueError(f'{folder} {label} sum error {error}')
            errors[label] = error
    print(folder, len(names), errors, flush=True)


def main():
    out = VISION / 'West-Light-Multitrack.zip'
    temp = out.with_suffix('.partial.zip')
    sha = {}
    mixes = [('Portrait', 'Vertical', True), ('Landscape', 'West Light', False)]
    with zipfile.ZipFile(temp, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=2) as package:

        def add(key, body):
            package.writestr(key, body)
            sha[key] = hashlib.sha256(body).hexdigest()

        add('START-HERE.txt', NOTES.encode('utf-8-sig'))
        add('LICENSE.txt', (HERE.parents[1] / 'LICENSE').read_bytes())
        for key in ('README.md', 'LICENSE.txt'):
            add('Credits/' + key, (HERE / 'Instruments' / key).read_bytes())
        for folder, _, short in mixes:
            add(folder + '/markers.csv', markers(short))
            for i, (key, track) in enumerate(sources(short), 1):
                raw = io.BytesIO()
                wavfile.write(raw, SR, np.ascontiguousarray(track.T, dtype=np.float32))
                add(f'{folder}/{i:02d}-{key}.wav', raw.getvalue())
                print(folder, i, key, flush=True)
        package.writestr('SHA256SUMS.txt', ''.join(f'{d}  {k}\n' for k, d in sha.items()))
    with zipfile.ZipFile(temp) as package:
        for key, digest in sha.items():
            with package.open(key) as file:
                if hashlib.file_digest(file, 'sha256').hexdigest() != digest:
                    raise ValueError(f'Corrupt member {key}')
        for folder, name, _ in mixes:
            check(package, folder, name)
    temp.replace(out)
    print(out, out.stat().st_size)


if __name__ == '__main__':
    main()
