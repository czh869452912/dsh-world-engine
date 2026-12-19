"""Assemble or check the optional Blender editing timeline.

blender --background --factory-startup --disable-autoexec --app-template Video_Editing
        --python-exit-code 1 --python film/mix_session.py -- <folder> <Landscape|Portrait>
The folder must contain the contents of the multi-track ZIP, the two MP4s in Media
and the music / foley / room prints in Mix. No non-Blender modules are needed.
"""

import argparse
import csv
import sys
from pathlib import Path
from uuid import uuid4

import bpy

CHANNELS = (
    '铺底',
    '弦乐',
    '钢琴',
    '脉冲',
    '低音',
    '底鼓',
    '鼓组',
    '延时',
    '混响',
    '律动',
    '金属',
    '渐强',
    '音序',
    '和弦',
    '对旋律',
    '机械',
    '高频',
    '主奏',
    '总线差值',
    '拟音',
    '环境声',
)
COLORS = (6, 6, 6, 4, 7, 2, 2, 8, 8, 4, 3, 3, 4, 6, 6, 4, 6, 4, 1, 3, 5)
CATEGORIES = ('配乐  /  Score', '动作  /  Foley', '环境  /  Room')
SESSION = 'West-Light-'
FPS = 24


def materials(options):
    folder = options.folder.resolve(strict=True)
    tall = options.cut == 'Portrait'
    size = (1080, 1920) if tall else (1920, 1080)
    n = 480 if tall else 2160
    if options.draft:
        name = 'portrait-proxy.mp4' if tall else 'offline-proxy.mp4'
        size = (540, 960) if tall else (1280, 720)
    else:
        name = 'West-Light-Vertical.mp4' if tall else 'West-Light-Vision-1080p.mp4'
    return folder, folder / 'Media' / name, folder / (SESSION + options.cut + '.blend'), size, n


def relative(folder, f):
    return '//' + f.relative_to(folder).as_posix()


def logline(scene):
    return (
        scene.name,
        scene.frame_start,
        scene.frame_end,
        len(scene.sequence_editor.strips),
        len(scene.timeline_markers),
        scene.render.resolution_x,
        scene.render.resolution_y,
    )


def listen(options, temporary):
    root, video, _, size, n = materials(options)
    if bpy.context.window.workspace.name != 'Video Editing':
        raise RuntimeError('Load Blender with --app-template Video_Editing')
    bpy.context.preferences.filepaths.save_version = 0
    # Establish a base directory before resolving // relative media names.
    bpy.ops.wm.save_as_mainfile(filepath=str(temporary), relative_remap=False, compress=True)
    main = bpy.context.scene
    main.name = '01  成片混音   ·   Mix'
    layers = bpy.data.scenes.new('02  配乐声部   ·   Parts')
    markers = list(csv.DictReader((root / options.cut / 'markers.csv').read_text('utf-8-sig').splitlines()))
    for scene in [main, layers]:
        detailed = scene == layers
        scene.view_settings.view_transform = 'Standard'
        scene.sequencer_colorspace_settings.name = 'sRGB'
        scene.render.fps = FPS
        scene.render.fps_base = 1
        scene.render.resolution_x, scene.render.resolution_y = size
        scene.render.resolution_percentage = 100
        scene.frame_start = 0
        scene.frame_end = n - 1
        scene.frame_set(0)
        scene.sync_mode = 'AUDIO_SYNC'
        scene.use_audio = True
        scene.audio_volume = 1
        scene.render.use_sequencer = True
        scene.render.image_settings.file_format = 'FFMPEG'
        scene.render.ffmpeg.format = 'MPEG4'
        scene.render.ffmpeg.codec = 'H264'
        scene.render.ffmpeg.audio_codec = 'AAC'
        scene.render.ffmpeg.audio_mixrate = 48000
        scene.render.ffmpeg.audio_bitrate = 320
        scene.render.ffmpeg.audio_channels = 'STEREO'
        scene.render.ffmpeg.constant_rate_factor = 'HIGH'
        scene.render.filepath = '//Output/' + options.cut + ('-Parts-' if detailed else '-Mix-')
        seq = scene.sequence_editor_create()
        seq.use_prefetch = False
        for row in markers:
            f = int(row['frame'])
            if int(row['sample']) != f * 2000:
                raise ValueError(row)
            scene.timeline_markers.new(row['marker'], frame=f)
        path = root / options.cut
        if detailed:
            tracks = sorted(path.glob('*.wav'))
            labels = [
                f'{i:02d}   {key}  /  {track.stem[3:]}'
                for i, (key, track) in enumerate(zip(CHANNELS, tracks, strict=True), 1)
            ]
            tags = COLORS
        else:
            prefix = 'Vertical' if options.cut == 'Portrait' else 'West Light'
            tracks = [root / 'Mix' / f'{prefix} - {key}.wav' for key in ['Score', 'Foley', 'Room']]
            labels = CATEGORIES
            tags = (5, 2, 6)
        count = len(tracks)
        image = seq.strips.new_movie('画面  /  ' + options.cut, relative(root, video), count + 1, 0)
        image.filepath = relative(root, video)
        seq.channels[count + 1].name = '画面'
        image.color_tag = 'COLOR_09'
        image.select = False
        if image.frame_duration != n:
            raise ValueError(f'Unexpected duration {image.frame_duration} / {n}')
        for i, (track, label, color) in enumerate(zip(tracks, labels, tags, strict=True)):
            ch = count - i
            strip = seq.strips.new_sound(label, relative(root, track), ch, 0)
            strip.sound.filepath = relative(root, track)
            strip.volume = 1
            strip.show_waveform = True
            strip.color_tag = f'COLOR_{color:02d}'
            strip.select = False
            seq.channels[ch].name = label.split('/')[0].strip()
            if strip.frame_duration != n:
                raise ValueError(f'Unexpected duration {track} {strip.frame_duration}')
        seq.active_strip = None
        print(logline(scene), flush=True)

    window = bpy.context.window
    helpfile = bpy.data.texts.new('西灯塔  /  审听说明')
    helpfile.write(f"""西灯塔   /   TIDAL RELAY
{options.cut}   ·   24 fps   96 BPM

空格键   播放与暂停
N        属性和音量
Home     显示整条时间线

右上角场景选择
01   成片混音
     配乐 / 拟音 / 环境声
02   配乐声部
     可独立调整 21 条音轨
     修改配器时关闭 19

左侧喇叭   单轨静音
切换到 02 后按 Home
可看到全部 21 条音轨
音量 1.0 为原混音

画面使用已经剪好的 MP4
音频只使用外部 WAV
两套混音独立，分别保存
输出前请另存工程
""")
    helpfile.cursor_set(0, character=0)
    for area in window.screen.areas:
        if area.type == 'FILE_BROWSER':
            if area.spaces.active.params:
                area.spaces.active.params.directory = b'/' * 256
                area.spaces.active.params.directory = b'//'
            area.type = 'TEXT_EDITOR'
            helper = area.spaces.active
            helper.text = helpfile
            helper.show_line_numbers = False
            helper.show_word_wrap = True
            helper.show_syntax_highlight = False
            helper.font_size = 14
        elif area.type == 'SEQUENCE_EDITOR':
            space = area.spaces.active
            space.show_region_ui = False
            space.show_region_toolbar = False
            space.show_region_channels = True
            space.show_markers = True
            space.show_overlays = True
            space.timeline_overlay.show_strip_name = True
            space.timeline_overlay.show_strip_source = False
            space.timeline_overlay.show_strip_duration = False
            space.timeline_overlay.show_thumbnails = True
            space.timeline_overlay.show_strip_tag_color = True
            space.timeline_overlay.waveform_display_type = 'ALL_WAVEFORMS'
            if space.view_type == 'SEQUENCER':
                region = next(r for r in area.regions if r.type == 'WINDOW')
                space.show_seconds = True
                with bpy.context.temp_override(window=window, area=area, region=region):
                    bpy.ops.sequencer.view_all()
                print(
                    'Bounds',
                    region.view2d.region_to_view(0, 0),
                    region.view2d.region_to_view(region.width, region.height),
                )
            else:
                space.use_zoom_to_fit = True
    bpy.ops.wm.save_as_mainfile(filepath=str(temporary), relative_remap=False, compress=True)


def mixdown(path):
    result = bpy.ops.sound.mixdown(
        filepath=str(path),
        container='WAV',
        codec='PCM',
        format='F32',
        channels='STEREO',
        mixrate=48000,
        accuracy=256,
    )
    if result != {'FINISHED'}:
        raise RuntimeError(result)
    print('Readback', path, flush=True)


def inspect(options):
    folder, _, blend, size, n = materials(options)
    bpy.ops.wm.open_mainfile(filepath=str(blend), load_ui=True, use_scripts=False)
    if len(bpy.data.scenes) != 2 or len(bpy.data.texts) != 1:
        raise ValueError('Wrong number of scenes or texts')
    for scene in bpy.data.scenes:
        print(logline(scene), flush=True)
        count = 22 if scene.name.startswith('02') else 4
        if len(scene.sequence_editor.strips) != count:
            raise ValueError('Wrong number of strips')
        for strip in scene.sequence_editor.strips:
            name = strip.filepath if strip.type == 'MOVIE' else strip.sound.filepath
            if not name.startswith('//') or not Path(bpy.path.abspath(name)).resolve(
                strict=True
            ).is_relative_to(folder):
                raise ValueError(name)
            if strip.frame_final_start != 0 or strip.frame_final_end != n or strip.mute:
                raise ValueError(strip.name)
        if (scene.render.resolution_x, scene.render.resolution_y) != size:
            raise ValueError(size)
        bpy.context.window.scene = scene
        if options.test:
            options.test.mkdir(parents=True, exist_ok=True)
            base = options.test.resolve() / f'{options.cut}-{scene.name[:2]}'
            mixdown(base.with_suffix('.wav'))
            if count == 4:
                scene.frame_set(157 if n == 480 else 748)
                scene.render.image_settings.file_format = 'PNG'
                scene.render.filepath = str(base) + '.png'
                bpy.ops.render.render(write_still=True)


def export(options):
    _, _, blend, _, n = materials(options)
    active = options.print_audio.resolve()
    bpy.ops.wm.open_mainfile(filepath=str(blend), load_ui=False, use_scripts=False)
    (scene,) = [scene for scene in bpy.data.scenes if scene.name.startswith(options.scene)]
    if (scene.frame_start, scene.frame_end, scene.render.fps / scene.render.fps_base) != (0, n - 1, FPS):
        raise ValueError('Remixing requires the same picture duration and frame rate.')
    bpy.context.window.scene = scene
    mixdown(active)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path)
    parser.add_argument('cut', choices=['Landscape', 'Portrait'])
    parser.add_argument('--draft', action='store_true')
    parser.add_argument('--replace', action='store_true', help='Replace an existing editing session')
    parser.add_argument('--check', action='store_true')
    parser.add_argument('--test', type=Path)
    parser.add_argument('--print-audio', type=Path)
    parser.add_argument('--scene', choices=('01', '02'), default='01')
    args = parser.parse_args(sys.argv[sys.argv.index('--') + 1 :])
    if args.print_audio:
        export(args)
    elif args.check:
        inspect(args)
    else:
        destination = materials(args)[2]
        if destination.exists() and not args.replace:
            raise FileExistsError(f'Keep your edits. Back up {destination} before using --replace.')
        staging = destination.with_name(f'staging-{uuid4().hex}.blend')
        try:
            listen(args, staging)
            staging.replace(destination)
            print('Saved', destination)
        finally:
            staging.unlink(missing_ok=True)
