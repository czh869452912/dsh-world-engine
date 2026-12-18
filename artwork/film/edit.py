"""Assemble the 65-second film and a separately framed 20-second vertical cut."""
import argparse
import os
from pathlib import Path
import subprocess
import time

import skia as sk
import cv2
import numpy as np

from timeline import OUT,FPS,LENGTH
from graphics import Canvas
from finish import chapter,island,train,seal,arrival,portrait
from motion import topology,clocks,rewind,choices
from future import note,vision,coast,identity

RELEASE=OUT/'Release'
EDIT=((0,chapter),(120,island),(240,train),(300,seal),(390,arrival),
      (480,portrait),(600,topology),(720,clocks),(840,rewind),(900,choices),
      (1080,note),(1170,vision),(1290,coast),(1440,identity))


def compose(i,width,vertical=False):
    if vertical:
        from vertical import shortfilm
        v=Canvas(1080,1920,width/1080)
        shortfilm(v,i)
    else:
        v=Canvas(scale=width/1920)
        start,section=next(x for x in reversed(EDIT) if x[0]<=i)
        section(v,i-start)
    return v.snapshot().toarray(colorType=sk.ColorType.kBGRA_8888_ColorType,
                                alphaType=sk.AlphaType.kOpaque_AlphaType)


def encoder(width,height,paths,sound,fast):
    command=['ffmpeg','-hide_banner','-nostdin','-loglevel','warning','-y',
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
                  '-metadata','comment=产品愿景短片 · 多模态生成场景为概念演示',
                  '-metadata:s:a:0','language=zho',str(path.with_suffix('.in-progress.mp4'))]
    return command


def export(vertical=False,draft=False,web=False):
    RELEASE.mkdir(parents=True,exist_ok=True)
    duration=480 if vertical else LENGTH
    if draft:
        w,h=(540,960) if vertical else (1280,720)
        jobs=[(w,h,OUT/('portrait-proxy.mp4' if vertical else 'offline-proxy.mp4'),19)]
    elif vertical:
        w,h=1080,1920
        jobs=[(w,h,RELEASE/'West-Light-Vertical.mp4',16)]
    elif web:
        w,h=1920,1080
        jobs=[(w,h,RELEASE/'West-Light-1080p.mp4',17)]
    else:
        w,h=3840,2160
        jobs=[(w,h,RELEASE/'West-Light-4K.mp4',15),(1920,1080,RELEASE/'West-Light-1080p.mp4',17)]
    audio=OUT/'Audio'/('Vertical.wav' if vertical else 'West Light.wav')
    if not audio.is_file():
        raise FileNotFoundError(audio)
    start=time.monotonic()
    cmd=encoder(w,h,jobs,audio,draft)
    with subprocess.Popen(cmd,stdin=subprocess.PIPE,bufsize=2**20) as writer:
        for i in range(duration):
            img=compose(i,w,vertical)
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
    parser.add_argument('--draft',action='store_true')
    parser.add_argument('--web',action='store_true')
    args=parser.parse_args()
    export(args.short,args.draft,args.web)
