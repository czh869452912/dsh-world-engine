"""Assemble the baseline, 90 s vision film or native 20 s portrait."""
import argparse
import subprocess
import time

import skia as sk

from timeline import OUT,FPS,LENGTH,VISION,VISION_LENGTH,SHORT_LENGTH,FFMPEG
from graphics import Canvas
from finish import chapter,island,train,seal,arrival,portrait
from motion import topology,clocks,rewind,choices
from future import note,vision,coast,identity

EDIT=((0,chapter),(120,island),(240,train),(300,seal),(390,arrival),
      (480,portrait),(600,topology),(720,clocks),(840,rewind),(900,choices),
      (1080,note),(1170,vision),(1290,coast),(1440,identity))


def compose(i,width,vertical=False,vision=False):
    if vertical:
        from vertical import shortfilm
        v=Canvas(1080,1920,width/1080)
        shortfilm(v,i)
    elif vision:
        from vision import feature
        v=Canvas(scale=width/1920)
        feature(v,i)
    else:
        v=Canvas(scale=width/1920)
        start,section=next(x for x in reversed(EDIT) if x[0]<=i)
        section(v,i-start)
    return v.snapshot().toarray(colorType=sk.ColorType.kBGRA_8888_ColorType,
                                alphaType=sk.AlphaType.kOpaque_AlphaType)


def encoder(width,height,paths,sound,fast,vision=False):
    credit=('愿景演示，含规划中的多作品、游戏与影像改编。'
            'Original score Tidal Relay. VSCO 2 CE samples by Versilian Studios / Sam Gossner, CC0. '
            'Paper foley from Old book by Cori Samuel, public domain.'
            if vision else '产品愿景短片 · 多模态生成场景为概念演示')
    command=[FFMPEG,'-hide_banner','-nostdin','-loglevel','warning','-y',
             '-f','rawvideo','-pixel_format','bgra','-video_size',f'{width}x{height}',
             '-framerate',str(FPS),'-i','pipe:0','-i',str(sound),'-filter_complex_threads','4']
    split=len(paths)>1
    filt='[0:v]split=2[high][low];' if split else ''
    for j,(w,h,path,q) in enumerate(paths):
        src=['[high]','[low]'][j] if split else '[0:v]'
        filt+=f'{src}scale={w}:{h}:in_range=full:out_range=tv:out_color_matrix=bt709:flags=lanczos+accurate_rnd,format=yuv420p[p{j}];'
    command+=['-filter_complex',filt.rstrip(';')]
    for j,(w,h,path,q) in enumerate(paths):
        command+=['-map',f'[p{j}]','-map','1:a','-c:v','libx264','-threads',str(12 if not j else 7),
                  '-preset','veryfast' if fast else 'medium','-crf',str(q),'-profile:v','high',
                  '-g','48','-keyint_min','12','-maxrate','79M' if w>1920 else '14M',
                  '-bufsize','140M' if w>1920 else '26M','-colorspace','bt709','-color_primaries','bt709',
                  '-color_trc','bt709','-color_range','tv','-c:a','aac','-ar','48000',
                  '-b:a','320k' if w>1920 else '256k','-movflags','+faststart',
                  '-map_metadata','-1','-metadata','title=西灯塔 | DSH World Engine',
                  '-metadata','comment='+credit,
                  '-metadata:s:a:0','language=zho',str(path.with_suffix('.in-progress.mp4'))]
    return command


def export(vertical=False,draft=False,web=False,vision=False):
    vision=vision or vertical
    root=VISION if vision else OUT
    release=root/'Release'
    release.mkdir(parents=True,exist_ok=True)
    duration=SHORT_LENGTH if vertical else VISION_LENGTH if vision else LENGTH
    prefix='West-Light-Vision' if vision else 'West-Light'
    if draft:
        w,h=(540,960) if vertical else (1280,720)
        jobs=[(w,h,root/('portrait-proxy.mp4' if vertical else 'offline-proxy.mp4'),19)]
    elif vertical:
        w,h=1080,1920
        jobs=[(w,h,release/'West-Light-Vertical.mp4',16)]
    elif web:
        w,h=1920,1080
        jobs=[(w,h,release/(prefix+'-1080p.mp4'),17)]
    else:
        w,h=3840,2160
        jobs=[(w,h,release/(prefix+'-4K.mp4'),15),(1920,1080,release/(prefix+'-1080p.mp4'),17)]
    audio=root/'Audio'/('Vertical.wav' if vertical else 'West Light.wav')
    if not audio.is_file():
        raise FileNotFoundError(audio)
    start=time.monotonic()
    cmd=encoder(w,h,jobs,audio,draft,vision)
    with subprocess.Popen(cmd,stdin=subprocess.PIPE,bufsize=2**20) as writer:
        for i in range(duration):
            img=compose(i,w,vertical,vision)
            assert img.shape==(h,w,4) and img.flags.c_contiguous
            writer.stdin.write(memoryview(img))
            if not i%24:
                print(f"FRAME {i:>4} / {duration} • {time.monotonic()-start:.1f}s",flush=True)
        writer.stdin.close()
        if writer.wait():
            raise subprocess.CalledProcessError(writer.returncode,cmd)
    for w,h,path,_ in jobs:
        path.with_suffix('.in-progress.mp4').replace(path)
        print('Saved',path,flush=True)


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--short',action='store_true')
    parser.add_argument('--vision',action='store_true',help='90-second vision film')
    parser.add_argument('--workprint',action='store_true',help='Use the low-sample plates with --draft')
    parser.add_argument('--draft',action='store_true')
    parser.add_argument('--web',action='store_true')
    args=parser.parse_args()
    if args.workprint:
        if not args.draft: parser.error('Limit --workprint to --draft.')
        import finish
        finish.PORT=OUT/'workprint'
    export(args.short,args.draft,args.web,args.vision)
