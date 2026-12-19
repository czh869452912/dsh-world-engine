"""Instruments and transparent stereo mastering for the vision film, at 48 kHz."""

import itertools
import json
import re
import subprocess
from fractions import Fraction
from functools import lru_cache
from math import tau

import numpy as np
from pedalboard import Reverb
from pedalboard.io import AudioFile
from scipy.io import wavfile
from scipy.signal import resample_poly
from score import SR, B, clock, fade, filt, hz, norm, place, stereo
from timeline import FFMPEG, FPS, HERE, SHORT_LENGTH, VISION, VISION_LENGTH

LIBRARY = HERE / 'Instruments'
AUDIO = VISION / 'Audio'
MIDI = {
    'key': (49, 53, 57, 61, 65, 69, 73, 77, 81, 85),
    'vc': (43, 47, 50, 53, 57, 60, 64),
    'va': (55, 59, 62, 65, 69),
    'vn': (66, 69, 72, 76, 79, 83),
}


def gain(db):
    return 10 ** (db / 20)


def rms(x):
    return np.sqrt(np.mean(np.square(x), dtype=np.float64))


def automation(time, points):
    """Smoothstep segments in beats. No per-shot resets or per-bar gating."""
    curve = np.empty_like(time)
    for (b0, y0), (b1, y1) in itertools.pairwise(points):
        i, j = round(b0 * B * SR), round(b1 * B * SR)
        curve[i:j] = y0 + (y1 - y0) * fade(time[i:j], b0 * B, b1 * B)
    curve[round(points[-1][0] * B * SR) :] = points[-1][1]
    return curve


@lru_cache(maxsize=72)
def instrument(kind, note=0):
    """Resample the nearest recorded root. Keep the source's bow and hammer attacks."""
    root = min(MIDI[kind], key=lambda n: abs(n - note)) if kind in MIDI else 0
    stem = kind + str(root) if root else kind
    with AudioFile(str(LIBRARY / (stem + '.flac'))) as f:
        take = f.read(f.frames)
        speed = 2 ** ((note - root) / 12)
        ratio = Fraction(SR / (f.samplerate * speed)).limit_denominator(500)
    a = resample_poly(take, ratio.numerator, ratio.denominator, axis=-1)
    if kind == 'key':
        # Preserve a solid centre even for the upper notes recorded wide of the hammers.
        mid = 0.63 * a[0] + 0.37 * a[1]
        side = 0.185 * (a[0] - a[1])
        x = filt(np.stack([mid + side, mid - side]), 81, 7350)
        return x.astype('float32') / max(0.001, rms(x[:, :14880]))
    x = a[0]
    if kind in MIDI:
        x = filt(x, 73, 7550)
        return x / max(0.001, rms(x[18000:104000]))
    return norm(x)


@lru_cache(maxsize=80)
def glass(note, color):
    """A brushed FM tine. The upper pair dies away before the floating fundamental."""
    t = clock(2.3)
    p = tau * hz(note) * t
    index = (0.42 + 0.22 * color) * np.exp(-7.1 * t)
    mod = index * (np.sin(p * 3.004) + 0.41 * np.sin(p * 6.941))
    wave = np.sin(p + 0.065 * (1 - np.exp(-44 * t)) + mod) + 0.36 * np.sin(p * 1.0029 + 0.24)
    wave += 0.26 * np.sin(2.002 * p + 0.2) * np.exp(-3.7 * t)
    wave += (0.21 + 0.05 * color) * np.sin(5.013 * p + 0.18) * np.exp(-12 * t)
    return norm(wave * fade(t, 0, 0.006) * np.exp(-(2.6 + 0.42 * color) * t) * fade(t, 2.29, 1.9))


def velvet(note, seconds, texture):
    """A sine sub plus two softly folded harmonics, all locked to one mono oscillator."""
    t = clock(seconds + 0.234)
    phase = tau * hz(note) * (t + 0.00067 * (1 - np.exp(-64 * t)))
    a = np.sin(phase) + 0.4 * np.sin(2 * phase - 0.36) + 0.14 * np.sin(3 * phase)
    a += texture * (0.18 * np.sin(4 * phase + 0.36) + 0.091 * np.sin(6 * phase)) * np.exp(-2.68 * t)
    return np.tanh(1.27 * a) * fade(t, 0, 0.032) * fade(t, seconds + 0.227, seconds - 0.02)


def wash(wave, size, delay, lo, hi):
    """Return only the wet tail. Each source family has its own acoustic space."""
    effect = Reverb(room_size=size, damping=0.54, wet_level=0.29, dry_level=0, width=0.94)
    out = effect(np.ascontiguousarray(wave), SR)
    out = filt(out, lo, hi)
    frames = round(delay * SR)
    return np.pad(out[:, :-frames], ((0, 0), (frames, 0)))


class Stage:
    def __init__(self, short):
        self.short = short
        self.frames = SHORT_LENGTH if short else VISION_LENGTH
        self.seconds = self.frames / FPS
        self.time = clock(self.seconds)
        self.size = len(self.time)
        self.tracks = {}
        self.random = np.random.default_rng(7591 if short else 87591)

    def channel(self, name):
        if name not in self.tracks:
            self.tracks[name] = np.zeros((2, self.size), dtype=np.float32)
        return self.tracks[name]

    def add(self, name, at, wave, level, pan=0):
        if wave.ndim == 2 and pan != 0:
            wave = np.asarray([wave[0] * (1 - max(0, pan)), wave[1] * (1 + min(0, pan))])
        place(self.channel(name), at, stereo(wave, pan) * level)

    def noise(self, t, lo, hi):
        return norm(filt(self.random.standard_normal(len(t), dtype=np.float32), lo, hi))


def measure(path):
    cmd = [
        FFMPEG,
        '-hide_banner',
        '-nostdin',
        '-i',
        str(path),
        '-vn',
        '-af',
        'loudnorm=I=-14:TP=-1.6:LRA=11:print_format=json',
        '-f',
        'null',
        '-',
    ]
    data = subprocess.run(cmd, stderr=subprocess.PIPE, check=True).stderr
    read = json.loads(re.findall(rb'\{[^{}]+\}', data)[-1])
    return {key[6:]: float(value) for key, value in read.items() if key.startswith('input_')}


def write(path, signal):
    assert np.isfinite(signal).all()
    wavfile.write(path, SR, np.ascontiguousarray(signal.T, dtype=np.float32))


def knee(signal, start, limit):
    """Transparent below the knee and bounded above it. No release tail."""
    excess = np.maximum(0, np.abs(signal) - start)
    extent = limit - start
    return signal + np.sign(signal) * (extent * np.tanh(excess / extent) - excess)


def master_fade(stage):
    ending = fade(stage.time, stage.seconds - 0.034, stage.seconds - (1.02 if stage.short else 1.98))
    return fade(stage.time, 0, 0.037) * ending


def finish(stage, score, fx, room):
    """The score is mastered alone. Foley cannot change its gain or its reverb."""
    AUDIO.mkdir(parents=True, exist_ok=True)
    name = 'Vertical' if stage.short else 'West Light'

    def path(suffix):
        return AUDIO / f'{name} - {suffix}.wav'

    roll = master_fade(stage)
    music = filt(score, 26) * roll
    write(path('Score'), music)
    target = -14.34
    g = gain(target - measure(path('Score'))['i'])
    threshold, limit = gain(-4.1), gain(-2.05)
    for run in range(3):
        printed = knee(music * g, threshold, limit)
        write(path('Score'), printed)
        solo = measure(path('Score'))
        if abs(target - solo['i']) < 0.05 or run == 2:
            break
        g *= gain(target - solo['i'])
    contacts = filt(fx, 177) * roll * (1.76 * g)
    field = filt(room, 112) * roll * (0.68 * g)
    # Leave the music intact even if a mechanical impact hits a kick transient.
    # Only reduce the portion of the effects that would exceed the remaining
    # headroom on *that sample*. The three printed stems sum to Bus at unity.
    residual = contacts + field
    room_left = gain(-1.78) - printed * np.sign(residual)
    bounded = knee(residual, room_left * 0.72, room_left)
    trim = np.divide(bounded, residual, out=np.ones_like(residual), where=residual != 0)
    contacts *= trim
    field *= trim
    stems = {'Score': printed, 'Foley': contacts, 'Room': field}
    bus = sum(stems.values())
    for label, signal in [('Foley', contacts), ('Room', field), ('Bus', bus)]:
        write(path(label), signal)
    loudness = measure(path('Bus'))
    np.save(AUDIO / (name + '.npy'), np.max(abs(bus.reshape(2, -1, 250)), axis=(0, 2)))
    # Dither only the fixed-point print. The floating-point stems stay unquantised.
    rng = np.random.default_rng(858)
    bus += (rng.random(bus.shape, dtype='float32') - rng.random(bus.shape, dtype='float32')) / 2**23
    with AudioFile(str(AUDIO / (name + '.wav')), 'w', SR, 2, bit_depth=24) as master:
        master.write(np.ascontiguousarray(bus, dtype=np.float32))
    stats = dict(
        seconds=stage.seconds,
        **loudness,
        gain_db=20 * np.log10(g),
        music=solo,
        music_knee_percent=100 * np.mean(abs(music) * g > threshold),
        fx_knee_percent=100 * np.mean(trim < 0.99999),
        rms_db={k: 20 * np.log10(rms(v)) for k, v in stems.items()},
    )
    print(name, json.dumps(stats, indent=2), flush=True)
    (AUDIO / (name + '.json')).write_text(json.dumps(stats, indent=2) + '\n', encoding='utf8')
