"""Print an intraframe RGB master from the original plates and 24-bit mix."""

import argparse
from concurrent.futures import ProcessPoolExecutor
from multiprocessing.shared_memory import SharedMemory
from subprocess import PIPE, Popen
from time import monotonic

from timeline import FFMPEG, FPS, SHORT_LENGTH, VISION, VISION_LENGTH

MASTERS = VISION / 'Masters'


def render(i, vertical, name):
    # Import the compositor in workers, leaving the muxing process light.
    from edit import compose

    frame = compose(i, 1080 if vertical else 3840, vertical=vertical, vision=True)
    slot = SharedMemory(name=name)
    try:
        if frame.nbytes != slot.size or not frame.flags.c_contiguous:
            raise ValueError(f'Unexpected frame layout at {i}')
        slot.buf[:] = memoryview(frame).cast('B')
    finally:
        slot.close()
    return i


def feed(pipe, vertical, w, h, count, workers):
    # A bounded ring of slots keeps BGRA frames out of the pickled task queue.
    # Never let a later render reuse a slot before its old frame is written.
    slots = []
    start = monotonic()
    try:
        with ProcessPoolExecutor(max_workers=workers) as pool:
            pending = {}
            depth = min(workers + 2, count)
            for i in range(depth):
                slots.append(SharedMemory(create=True, size=w * h * 4))
                pending[i] = pool.submit(render, i, vertical, slots[i].name)
            for i in range(count):
                block = slots[i % depth]
                if pending.pop(i).result() != i:
                    raise ValueError('Out-of-order frame')
                if pipe.write(block.buf) != block.size:
                    raise OSError('Short write')
                if i + depth < count:
                    pending[i + depth] = pool.submit(render, i + depth, vertical, block.name)
                if i % FPS == 0 or i + 1 == count:
                    print(f'{i + 1:4d}/{count}  {monotonic() - start:.1f}s', flush=True)
    finally:
        for block in slots:
            block.close()
            block.unlink()


def print_master(vertical, workers):
    width, height, count, name, mix = (
        (1080, 1920, SHORT_LENGTH, 'Vertical', 'Vertical.wav')
        if vertical
        else (3840, 2160, VISION_LENGTH, 'Vision-4K', 'West Light.wav')
    )
    audio = VISION / 'Audio' / mix
    if not audio.is_file():
        raise FileNotFoundError(audio)
    MASTERS.mkdir(parents=True, exist_ok=True)
    master = MASTERS / f'West-Light-{name}-Lossless.mkv'
    temp = master.with_suffix('.partial.mkv')
    args = [
        FFMPEG,
        '-nostdin',
        '-v',
        'error',
        '-xerror',
        '-y',
        '-f',
        'rawvideo',
        '-pix_fmt',
        'bgra',
        '-s',
        f'{width}x{height}',
        '-framerate',
        str(FPS),
        '-i',
        'pipe:0',
        '-i',
        str(audio),
        '-map',
        '0:v:0',
        '-map',
        '1:a:0',
        '-map_metadata',
        '-1',
        '-c:v',
        'ffv1',
        '-level',
        '3',
        '-threads',
        '6',
        '-slices',
        '16',
        '-slicecrc',
        '1',
        '-pix_fmt',
        'bgr0',
        '-g',
        '1',
        '-colorspace',
        'rgb',
        '-color_range',
        'pc',
        '-color_trc',
        'bt709',
        '-color_primaries',
        'bt709',
        '-c:a',
        'copy',
        '-metadata',
        'title=西灯塔 | DSH World Engine',
        '-metadata:s:a:0',
        'language=zho',
        str(temp),
    ]
    with Popen(args, stdin=PIPE, bufsize=2**20) as writer:
        feed(writer.stdin, vertical, width, height, count, workers)
        writer.stdin.close()
        if writer.wait():
            raise RuntimeError('FFV1 encoding failed')
    temp.replace(master)
    print('Saved', master, master.stat().st_size)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--short', action='store_true')
    parser.add_argument('--workers', type=int, choices=range(1, 9), default=2)
    args = parser.parse_args()
    print_master(args.short, args.workers)
