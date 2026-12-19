"""Decode BT.709 footage for the review materials without an implicit BT.601 conversion."""

import subprocess

import numpy as np
from timeline import FFMPEG, FPS


def sequence(path, first, count, width, height):
    # Seek just before the desired timestamp. All masters have zero start time
    # and integer frame numbers on the 24 fps clock.
    start = max(0, first - 0.25) / FPS
    scale = (
        f'scale={width}:{height}:flags=lanczos+accurate_rnd:'
        'in_color_matrix=bt709:in_range=tv:out_range=full,format=bgr24'
    )
    command = [
        FFMPEG,
        '-v',
        'error',
        '-nostdin',
        '-ss',
        f'{start:.9f}',
        '-threads',
        '4',
        '-i',
        str(path),
        '-map',
        '0:v:0',
        '-frames:v',
        str(count),
        '-filter_threads',
        '2',
        '-vf',
        scale,
        '-fps_mode',
        'passthrough',
        '-f',
        'rawvideo',
        'pipe:1',
    ]
    size = width * height * 3
    with subprocess.Popen(command, stdout=subprocess.PIPE) as decoder:
        with decoder.stdout as pipe:
            for i in range(count):
                data = pipe.read(size)
                if len(data) != size:
                    raise ValueError(f'Cannot read frame {first + i} in {path}')
                yield np.frombuffer(data, dtype=np.uint8).reshape(height, width, 3)
        if decoder.wait():
            raise subprocess.CalledProcessError(decoder.returncode, command)


def still(path, index, width, height):
    (image,) = sequence(path, index, 1, width, height)
    return image
