"""TIDAL RELAY / 潮汐回路. Original continuous score, 4/4 at 96 BPM.

The vertical has its own eight-bar arrangement. Run from artwork with
.venv/Scripts/python.exe film/music.py [--short]. No network or external VST.
"""

import argparse
from functools import lru_cache
from math import pi, sin, tau

import numpy as np
from scipy.signal import butter, sosfilt
from score import SR, B, clock, fade, filt, hz, norm, place
from soundstage import Stage, automation, finish, glass, instrument, velvet, wash

# Bass, cello, two inner voices and a common-tone top. Middle C is 60.
# Same voicing is inherited by the synth, bowed section and arpeggiator.
VOICES = {
    'D': (38, 50, 57, 65, 69, 76),  # Dm(add9)
    'B': (34, 53, 58, 62, 69, 74),  # Bbmaj7
    'F': (29, 48, 57, 60, 67, 72),  # Fadd9
    'A': (33, 53, 57, 60, 67, 72),  # F/A
    'C': (36, 48, 55, 62, 67, 76),  # Cadd9
    'G': (31, 43, 58, 62, 69, 74),  # Gm9
    'E': (36, 48, 57, 64, 67, 72),  # Am7/C
    'P': (41, 50, 57, 65, 69, 74),  # Dm/F
    'L': (33, 45, 57, 62, 65, 76),  # Dm/A
    'R': (29, 53, 57, 62, 67, 72),  # F6/9
}
LONG = 'DBACDEBLGPBCDEBAGBDCBCADBACFGBLCFBRR'
SHORT = 'DBACGBFR'

# Fader order is also the floating-point summation order in the music bus.
PARTS = (
    ('pad', 0.83),
    ('bow', 1.08),
    ('keys', 0.85),
    ('pulse', 1.23),
    ('bass', 1.0),
    ('kick', 0.96),
    ('kit', 0.99),
    ('echo', 1.0),
    ('hall', 0.88),
    ('motor', 1.0),
    ('steel', 1.14),
    ('lift', 1.0),
    ('seq', 1.0),
    ('bloom', 1.0),
    ('horn', 1.0),
    ('machine', 1.21),
    ('air', 1.0),
    ('lead', 1.0),
)

# Sparse eight-bar antecedents and replies. Onsets in beats, velocities relative
# to the opening A. The one-bar question returns stretched over the final lift.
PIANO = [
    (0, [(0, 69, 1), (1.5, 76, 0.75), (2.25, 74, 0.98), (3.5, 69, 0.52)]),
    (1, [(0.5, 65, 0.86), (2.5, 62, 0.7)]),
    (2, [(0, 69, 0.86), (1.5, 72, 0.74), (2.25, 67, 0.78)]),
    (3, [(1, 64, 0.76), (2.5, 67, 0.63), (3.5, 69, 0.44)]),
    (4, [(0, 74, 1.09), (1.5, 76, 0.79), (2.25, 77, 0.91), (3.5, 72, 0.58)]),
    (5, [(0, 69, 0.86), (2.5, 67, 0.67)]),
    (6, [(0.5, 65, 0.84), (2, 62, 0.86), (3.5, 60, 0.61)]),
    (7, [(1, 57, 0.72), (2.5, 64, 0.66)]),
    (8, [(0, 67, 0.86), (1.5, 74, 0.71), (2.25, 70, 0.8)]),
    (9, [(0.5, 69, 0.92), (2.5, 65, 0.63), (3.5, 69, 0.47)]),
    (10, [(0, 74, 1.04), (1.5, 77, 0.81), (2.25, 81, 0.67)]),
    (11, [(0.5, 79, 0.83), (2, 76, 0.78), (3, 72, 0.61)]),
    (12, [(0, 69, 0.96), (1.5, 76, 0.76), (2.25, 74, 1.05)]),
    (13, [(0.5, 72, 0.72), (2.5, 67, 0.5)]),
    (14, [(0, 65, 0.98), (1.5, 69, 0.73), (2.25, 70, 0.85), (3.5, 74, 0.6)]),
    (15, [(0.5, 72, 0.83), (2.5, 69, 0.58)]),
    (16, [(0, 67, 0.78), (2.25, 69, 0.67), (3, 70, 0.51)]),
    (17, [(0.5, 74, 0.83), (2, 77, 0.84)]),
    (18, [(0, 76, 0.68), (0.75, 74, 0.81), (2.25, 69, 0.86), (3.5, 65, 0.6)]),
    (19, [(1, 64, 0.73), (2.5, 67, 0.69)]),
    (20, [(0, 65, 1.12), (1.5, 72, 0.74), (2.25, 70, 0.92)]),
    (21, [(0, 67, 0.98), (1.5, 74, 0.81), (2.25, 72, 0.82)]),
    (22, [(0, 69, 1.02), (2.25, 67, 0.68), (3.5, 65, 0.56)]),
    (23, [(0, 62, 1.19), (1.5, 69, 1.03), (2.25, 74, 1.08)]),
    (24, [(0.5, 77, 0.97), (2.5, 74, 0.7), (3.5, 70, 0.53)]),
    (25, [(0, 72, 0.95), (2, 69, 0.77), (3.25, 65, 0.54)]),
    (26, [(0, 67, 0.96), (1.5, 76, 0.77), (2.25, 74, 0.95)]),
    (27, [(0.5, 72, 0.92), (2.5, 69, 0.76), (3.5, 72, 0.55)]),
    (28, [(0, 70, 0.97), (1.5, 74, 0.74), (2.25, 79, 0.93)]),
    (29, [(0.5, 77, 0.93), (1.5, 74, 0.7), (3, 70, 0.65)]),
    (30, [(0, 69, 1.11), (1.5, 76, 0.89), (2.25, 74, 1.15), (3.5, 69, 0.76)]),
    (31, [(0, 67, 0.99), (1.5, 72, 0.84), (2.25, 76, 0.94), (3.5, 79, 0.72)]),
    (32, [(0, 81, 0.89), (1.5, 79, 0.76), (2.25, 77, 1.03), (3.5, 72, 0.66)]),
    (33, [(0.5, 74, 0.91), (2.5, 69, 0.86)]),
    (34, [(0, 65, 0.97), (1.5, 72, 0.81), (2.25, 69, 0.91)]),
    (35, [(0, 65, 0.88), (0.05, 77, 0.5)]),
]


@lru_cache(maxsize=6)
def kick(strength):
    t = clock(0.65)
    p = tau * (51.91 * t + 127 * (1 - np.exp(-33 * t)) / 33 + 282 * (1 - np.exp(-296 * t)) / 296)
    signal = np.sin(p) * np.exp(-8.86 * t) + 0.24 * np.sin(2 * p + 0.3) * np.exp(-18 * t)
    tick = np.random.default_rng(301).normal(size=len(t))
    signal += norm(filt(tick, 1800, 6270)) * np.exp(-240 * t) * 0.44 * strength
    return np.tanh(1.61 * signal) * fade(t, 0, 0.001) * fade(t, 0.65, 0.46)


@lru_cache(maxsize=36)
def reactor(note, color):
    """A pair of detuned band-limited ramps through a closing resonant filter."""
    t = clock(0.784)
    freq = hz(note)
    p = tau * freq * t
    cutoff = 335 + (1330 + color * 390) * np.exp(-10.8 * t)
    signal = np.zeros_like(t)
    for j in range(1, 24):
        r = j * freq / cutoff
        weight = (1 + 0.97 * np.exp(-(((r - 0.835) / 0.17) ** 2))) / np.sqrt(1 + r**6)
        wave = np.sin(j * p) + 0.62 * np.sin(j * (p * 1.008 + 0.31)) + 0.31 * np.sin(j * (p * 0.994 + 0.96))
        signal += wave * weight * j ** (-0.76)
    signal = np.tanh(signal * 0.99)
    signal = filt(signal, 126, 3690)
    return norm(signal) * fade(t, 0, 0.011) * np.exp(-5.1 * t) * fade(t, 0.777, 0.493)


@lru_cache(maxsize=6)
def hammer(pitch):
    """Short tuned steel struck over a damped drum skin."""
    t = clock(0.74)
    base = tau * pitch * (t + 0.0011 * (1 - np.exp(-132 * t)))
    ring = np.sin(base) * np.exp(-18 * t) + 0.42 * np.sin(2.051 * base + 0.21) * np.exp(-19 * t)
    ring += 0.18 * np.sin(3.73 * base - 0.5) * np.exp(-24 * t)
    ring += 0.16 * np.sin(6.494 * base) * np.exp(-54 * t)
    return norm(np.tanh(1.1 * ring)) * fade(t, 0, 0.0007)


@lru_cache(maxsize=52)
def inductor(note, odd):
    """Short pulse-width sweeps. Odd and even taps use different envelopes."""
    t = clock(0.59)
    p = tau * hz(note) * t
    d = 0.14 + 0.2 * np.exp(-13.3 * t) + (0.044 if odd else -0.031) * np.sin(t * 27)
    x = np.zeros_like(t)
    # A Fourier series keeps the carrier band-limited on the high notes too.
    for k in range(1, min(23, int(14100 / hz(note)))):
        roll = 1 / (1 + (k * hz(note) / (793 + (2185 if odd else 3520) * np.exp(-14 * t))) ** 4)
        cycle = np.sin(k * p + 0.47) + 0.48 * np.sin(k * p * 0.997 - 0.31)
        x += cycle * roll * np.sin(k * d * tau * 0.5) / k**0.78
    x = filt(np.tanh(1.48 * x), 287, 6780)
    return norm(x) * fade(t, 0, 0.009) * np.exp(-(12 if odd else 8) * t) * fade(t, 0.58, 0.39)


@lru_cache(maxsize=28)
def bow_wave(note):
    """A wide, slow filter opening behind the sampled strings."""
    t = clock(3.56)
    p = tau * hz(note) * t
    signal = np.zeros((2, len(t)), dtype='float32')
    for j, side in enumerate((-1, 1)):
        offset = (0.0032 * t + 0.00021 * np.sin(t * 7 + side * 2)) * tau * hz(note)
        cutoff = 481 + 1291 * fade(t, 0.082, 1.75) * fade(t, 3.26, 1.94)
        for n in range(1, 16):
            harmonics = (
                np.sin(n * (p + side * offset) + 0.36)
                + 0.66 * np.sin(n * (p - side * 0.61 * offset) - 0.4)
                + 0.48 * np.sin(n * (p + side * 0.22 * offset) + 0.15)
            )
            resonance = 1 + 0.65 * np.exp(-(((n * hz(note) - cutoff + 36) / 314) ** 2))
            signal[j] += resonance * harmonics / ((1 + (n * hz(note) / cutoff) ** 4) * n**0.81)
    env = fade(t, 0, 0.79) * fade(t, 3.53, 2.47)
    return norm(filt(np.tanh(0.73 * signal), 162, 4750)) * env


@lru_cache(maxsize=24)
def beacon(note, bright):
    """A reed-like horn. Symmetric sidebands open very slowly under a bowed attack."""
    t = clock(3.94)
    f = hz(note)
    w = tau * f
    vibrato = 0.118 * np.sin(30.57 * t + 0.19) * fade(t, 0.27, 1.35)
    drift = w * (t - 0.00165 * (1 - np.exp(-12 * t))) + vibrato
    x = np.zeros((2, len(t)), dtype='float32')
    for j, side in enumerate((-1, 1)):
        p = drift * (1 + 0.00196 * side) + side * 0.21
        depth = (0.39 + 0.25 * bright) * fade(t, 0.02, 0.49) * np.exp(-1.13 * t)
        ramp = p + depth * np.sin(2 * p + 0.14)
        y = np.sin(ramp) + 0.58 * np.sin(ramp * 2 + 0.35) + 0.37 * np.sin(3 * ramp - 0.5)
        y += 0.17 * np.sin(5 * p + 0.33) * np.exp(-2.2 * t)
        y += 0.55 * np.sin(p * (1 - side * 0.004) + 0.17)
        x[j] = np.tanh(y * 1.45)
    return norm(filt(x, 121, 3550)) * fade(t, 0, 0.214) * fade(t, 3.9, 1.96)


@lru_cache(maxsize=19)
def armature(note, sharp):
    """Damped oscillation in a steel tube, keyed to the written bass."""
    t = clock(0.768)
    p = tau * hz(note) * (t + 0.00198 * (1 - np.exp(-67 * t)))
    matrix = np.sin(p + 0.83 * np.sin(p * 2.006) * np.exp(-10 * t))
    matrix += 0.36 * np.sin(p * 2 + 0.18) + 0.28 * np.sin(p * 3 + 0.24) * np.exp(-5 * t)
    matrix += 0.23 * np.sin(p * 4.01 - 0.17) * np.exp(-9 * t)
    out = np.tanh(2.21 * matrix)
    return norm(filt(out, 109, 2670)) * np.exp(-(16 if sharp else 7.1) * t) * fade(t, 0, 0.007)


@lru_cache(maxsize=28)
def lead(note, color):
    """Slowly folding carrier with a struck, resonant pickup."""
    t = clock(1.91)
    f = hz(note)
    p = tau * f * (t - 0.00061 * (1 - np.exp(-27 * t))) + 0.088 * np.sin(tau * 4.2 * t) * fade(t, 0.22, 0.85)
    wave = np.zeros_like(t)
    cutoff = 782 + (2314 + 741 * color) * np.exp(-7.883 * t)
    duty = 0.39 + 0.19 * np.sin(9 * t) - 0.14 * np.exp(-13 * t)
    for i in range(1, 17):
        harmonic = np.sin(p * i) + 0.521 * np.sin(1.0031 * p * i + 0.33) + 0.37 * np.sin(0.995 * p * i - 0.47)
        weight = (1 + 0.947 * np.exp(-(((f * i - cutoff * 0.86) / 413) ** 2))) / (1 + (f * i / cutoff) ** 4)
        wave += weight * harmonic * np.sin(pi * i * duty) * i ** (-0.96)
    wave = filt(np.tanh(1.46 * wave), 294, 6090)
    return norm(wave) * fade(t, 0, 0.018) * np.exp(-2.28 * t) * fade(t, 1.89, 1.12)


class Relay(Stage):
    def __init__(self, short):
        super().__init__(short)
        self.chords = [VOICES[name] for name in (SHORT if short else LONG)]
        assert self.seconds == len(self.chords) * 4 * B
        # The arrangement breathes over phrases, independent of the picture cuts.
        if short:
            density = [(0, 0.43), (4, 0.71), (11, 0.87), (18, 0.99), (23, 0.91), (26, 1), (30, 0.21), (32, 0)]
            bows = [(0, 0.26), (8, 0.49), (17, 0.78), (24, 1), (29, 0.56), (32, 0.15)]
        else:
            density = [
                (0, 0.21),
                (6, 0.34),
                (15, 0.57),
                (26, 0.7),
                (43, 0.92),
                (54, 0.83),
                (60, 0.81),
                (72, 0.88),
                (82, 0.95),
                (94, 0.51),
                (98, 0.55),
                (109, 0.79),
                (125, 1),
                (132, 0.86),
                (138, 0.32),
                (142, 0.04),
                (144, 0),
            ]
            bows = [
                (0, 0.16),
                (8, 0.32),
                (17, 0.55),
                (25, 0.48),
                (34, 0.57),
                (47, 0.67),
                (64, 0.56),
                (76, 0.66),
                (87, 0.78),
                (95, 0.49),
                (104, 0.72),
                (119, 0.91),
                (129, 1),
                (136, 0.83),
                (144, 0.23),
            ]
        self.drive = automation(self.time, density)
        self.bows = automation(self.time, bows)
        # Interlocking sequencers emerge over many bars and recede under the
        # letter. They all derive from this *one* transport.
        glasswork = (
            [(0, 0.47), (6, 0.8), (15, 1), (23, 0.86), (28, 0.59), (32, 0)]
            if short
            else [
                (0, 0.29),
                (10, 0.57),
                (23, 0.68),
                (35, 0.84),
                (44, 0.99),
                (56, 0.88),
                (65, 0.94),
                (74, 1),
                (86, 0.84),
                (94, 0.22),
                (104, 0.51),
                (119, 0.96),
                (125, 0.81),
                (133, 0.32),
                (141, 0.02),
                (144, 0),
            ]
        )
        self.machine = automation(self.time, glasswork)

    def pad(self):
        # Three continuous, phase-integrated pairs. Only moving voices change
        # pitch; common tones survive every barline without restarting an LFO.
        t = self.time
        n = self.size
        for j, (idx, level) in enumerate([(2, 0.028), (3, 0.025), (4, 0.018)]):
            hz_line = np.empty(n, dtype='float32')
            prior = self.chords[0][idx]
            for i, chord in enumerate(self.chords):
                a, b = round(i * 4 * B * SR), round((i + 1) * 4 * B * SR)
                # The step is smoothed only for a few ms. Longer slides are audible glissandi.
                hz_line[a:b] = hz(prior) + (hz(chord[idx]) - hz(prior)) * fade(
                    t[a:b], i * 4 * B, i * 4 * B + 0.037
                )
                prior = chord[idx]
            p = np.cumsum(hz_line, dtype='float64') * (tau / SR)
            swell = 0.84 + 0.1 * np.sin(t * (0.63 + 0.029 * j) + j) + 0.06 * np.cos(t * 1.4286 + j)
            for side in (-1, 1):
                angle = p * (1 + side * (0.00184 + 0.00014 * j)) + 0.118 * np.sin(t * (3.5 + 0.3 * j) + side)
                angle += 0.28 * np.sin(t * 0.29 + j * 2) + side * j * 1.7
                signal = np.sin(angle) + 0.245 * np.sin(2 * angle + 0.21) + 0.106 * np.sin(3 * angle)
                signal += self.drive * (0.088 * np.sin(4 * angle) + 0.039 * np.sin(6 * angle - 0.22))
                self.add('pad', 0, (signal * swell).astype('float32'), level, side * 0.71)
        self.tracks['pad'] *= (0.77 + 0.68 * self.bows) * fade(t, 0, 0.73)
        # An air band moves above the strings, without whooshes at edits.
        for side in (-1, 1):
            n = self.noise(t, 561, 5122)
            n = sosfilt(butter(2, [1210, 1980], btype='bandpass', fs=SR, output='sos'), n)
            wave = n * (0.72 + 0.28 * np.sin(0.56 * t + side))
            self.add('pad', 0, wave.astype('float32'), 0.034, side * 0.84)

    def strings(self):
        for idx, kind, vol, pan, pre in [(1, 'vc', 0.041, 0.19, 0.31), (3, 'va', 0.027, -0.31, 0.39)]:
            for i, chord in enumerate(self.chords):
                note = chord[idx]
                if kind == 'va' and note > 70:
                    note -= 12
                a = instrument(kind, note)
                t = clock(4.14)
                env = fade(t, 0.02, 0.86) * fade(t, 3.88, 2.24)
                wave = a[: len(t)] * env * (0.92 + 0.09 * sin(i * 2.44))
                self.add('bow', i * 4 * B - pre, wave, vol, pan)
        # A single violin line arcs over the upper register. It picks up the
        # piano's last note, then anticipates the next chord a half-beat early.
        violin = (
            [
                (5.3, 69, 4.4),
                (9.4, 67, 4.2),
                (13.5, 72, 3.8),
                (17.2, 74, 4.2),
                (21.3, 77, 4.5),
                (25.5, 79, 2.2),
                (27.5, 77, 4),
            ]
            if self.short
            else [
                (10, 72, 3.3),
                (13.3, 67, 3.9),
                (17.4, 69, 6),
                (23.6, 65, 4.2),
                (28.4, 69, 4.2),
                (32.5, 70, 4.1),
                (36.4, 69, 3.8),
                (40.3, 74, 5.8),
                (46, 72, 2.2),
                (48.2, 69, 5.8),
                (54, 67, 2.4),
                (56.4, 65, 4.2),
                (60.4, 69, 3.7),
                (64.2, 70, 6),
                (70.1, 74, 5.5),
                (75.5, 72, 3.53),
                (79.3, 74, 4.3),
                (83.5, 76, 4.4),
                (88, 77, 3.8),
                (91.8, 74, 4.3),
                (95.9, 69, 3.9),
                (99.8, 72, 4.1),
                (103.9, 76, 4),
                (108.1, 77, 4.1),
                (112.1, 79, 4.1),
                (116.1, 77, 4.15),
                (120, 76, 2.1),
                (122, 74, 2.2),
                (124, 76, 2.1),
                (126, 79, 2.1),
                (128, 81, 3.8),
                (131.8, 77, 4.35),
                (136, 72, 4.1),
                (140, 69, 4.1),
            ]
        )
        for j, (at, n, dur) in enumerate(violin):
            a = instrument('vn', n)
            t = clock(min(len(a) / SR, dur * B + 1.58))
            env = fade(t, 0.02, 0.82) * fade(t, dur * B + 1.33, dur * B + 0.05)
            self.add('bow', at * B - 0.52, a[: len(t)] * env, 0.023 + 0.003 * sin(j * 1.92), -0.34)
        self.tracks['bow'] *= self.bows**1.18

    def theme(self):
        bars = [0, 1, 2, 3, 8, 10, 32, 34] if self.short else range(36)
        for j, b in enumerate(bars):
            for offset, note, v in PIANO[b][1]:
                at = (j * 4 + offset) * B + self.random.uniform(-0.007, 0.012)
                if at < 0.05:
                    at = 0.119
                level = 0.065 * v * (0.89 + 0.23 * self.drive[round(at * SR)])
                sustain = 2.44 if offset < 1 else 1.9
                a = instrument('key', note)
                t = clock(min(3.8, len(a[0]) / SR))
                env = fade(t, 3.64, sustain) * np.exp(-0.21 * t)
                self.add('keys', at, a[:, : len(t)] * env, level, (note - 70) * 0.006)
                # A narrow synthetic overtone lends the recorded piano a glass edge.
                self.add('keys', at + 0.011, glass(note, 1), 0.037 * v, -0.1)
                if v >= 0.95:
                    self.add('keys', at + 0.025, glass(note + 12, 0), 0.022 * v, 0.16)
            if (not self.short and j in (0, 4, 8, 12, 18, 20, 23, 24, 28, 30, 32, 34, 35)) or (
                self.short and j in (0, 4, 7)
            ):
                for k, n in enumerate(self.chords[j][1:4]):
                    at = j * 4 * B + 0.076 + k * 0.049
                    a = instrument('key', n + 12 if n < 49 else n)
                    self.add('keys', at, a, 0.018, -0.15 + k * 0.14)
        echoes = self.channel('echo')
        for lag, vol, flip in [(0.75, 0.177, True), (1.5, 0.096, False), (2.25, 0.048, True)]:
            src = self.channel('keys')
            place(echoes, lag * B, (src[::-1] if flip else src) * vol)
        self.tracks['echo'] = filt(echoes, 281, 4760)

    def pulse(self):
        # 3+3+2 accents with a second, quieter, interlocking sixteenth part.
        for i, notes in enumerate(self.chords):
            at = 4 * B * i
            for k, index in enumerate([2, 3, 4, 3, 2, 4, 3, 5]):
                j = round((at + k * 0.5 * B) * SR)
                d = self.drive[j]
                accent = [1, 0.44, 0.55, 0.88, 0.46, 0.54, 0.79, 0.38][k]
                n = notes[index] - (12 if index == 5 else 0)
                l = (0.012 + 0.097 * d**1.47) * accent
                t = at + k * 0.5 * B + self.random.uniform(-0.002, 0.004) + 0.004 * (k % 2)
                self.add('pulse', t, glass(n, 3), l, 0.37 * sin(k * 1.57 + 0.27 * i))
                if k in (0, 2, 3, 5, 7):
                    v = max(0, (d - 0.39) / 0.61)
                    n2 = notes[(1, 3, 2, 3, 2, 2, 3, 4)[k]] + 12
                    self.add('pulse', t + 0.25 * B + 0.006, glass(n2, 2), v * 0.042, -0.38)
        left, right = self.channel('pulse')
        for ch, src in zip(self.channel('echo'), (right, left)):
            lag = round(B * 0.75 * SR)
            ch[lag:] += src[:-lag] * 0.17

    def bass(self):
        for i, notes in enumerate(self.chords):
            d = self.drive[round(i * 4 * B * SR)]
            vol = 0.093 + 0.066 * d
            for off, dur, amt, octave in [
                (0, 1.32, 1, 0),
                (1.5, 0.75, 0.84, 0),
                (2.5, 1.21, 0.92, 0),
                (3.75, 0.14, 0.23, 12),
            ]:
                t = (i * 4 + off) * B
                # Bass notes breathe with the written kick pattern only.
                self.add('bass', t + 0.029, velvet(notes[0] + octave, dur * B, d), amt * vol)
        self.tracks['bass'] *= 0.52 + 0.38 * self.drive

    def circuit(self):
        # Clockwork counter-rhythm grows into a second bass voice. It follows
        # the harmonic roots, never a picture edit or an action sound.
        for i, (root, vc, third, inner, high, top) in enumerate(self.chords):
            start = i * 4 * B
            notes = (root + 12, root + 19, third, root + 24)
            taps = [(0, 0, 0.7), (0.75, 1, 0.41), (1.5, 0, 1), (2.25, 3, 0.72), (3.5, 0, 0.87)]
            if i % 4 in (1, 3):
                taps = [(0, 0, 0.65), (0.5, 1, 0.63), (1.5, 0, 0.86), (2.75, 0, 0.81), (3.25, 2, 0.62)]
            if i % 4 == 3:
                taps += [(3.75, 1, 0.42)]
            for j, (off, k, loud) in enumerate(taps):
                self.add(
                    'motor',
                    start + off * B + 0.018,
                    reactor(notes[k], (i + j) % 2),
                    loud * 0.155,
                    0.2 * sin(1.5 * j),
                )
            for k, velocity in [(0, 1), (2.75, 0.49), (3.5, 0.62)]:
                self.add(
                    'steel',
                    start + B * k,
                    hammer(110 if not k else 147),
                    0.126 * velocity,
                    (-0.31 if k else 0.24),
                )
            # Pick-ups into eight-bar phrases, in the score's stereo field.
            if i in ((0, 3, 5) if self.short else (2, 6, 10, 16, 19, 25, 29, 31)):
                size = 2.5 * B
                t = clock(size)
                sample = instrument('key', inner + 12)[:, : len(t)][:, ::-1]
                self.add(
                    'lift', start + 1.46 * B, sample * fade(t, 0, size) * fade(t, size, size - 0.104), 0.027
                )
                for hand, pan in [(-1, -0.7), (1, 0.7)]:
                    noise = self.noise(t, 770, 4600)
                    lift = noise * fade(t, 0, size - 0.129) * fade(t, size, size - 0.076)
                    self.add('lift', start + (1.375 + 0.05 * hand) * B, lift, 0.064, pan)
        self.tracks['motor'] *= self.drive**1.57
        self.tracks['steel'] *= self.drive**1.31
        self.tracks['lift'] *= self.drive

    def loom(self):
        """Two dotted eighths and a quarter, displaced across the backbeat."""
        # Upper and lower arpeggios cross on alternate pairs of bars. Vary
        # the counterpoint instead of retriggering the melody at scene cuts.
        for i, chord in enumerate(self.chords):
            start = i * 4 * B
            root, _vc, third, inner, high, top = chord
            phrase = (root + 24, inner, third, high, third + 12, top)
            order = (
                (0, 1, 2, 3, 1, 4, 2, 1),
                (2, 3, 1, 2, 3, 4, 1, 2),
                (0, 1, 4, 1, 2, 3, 1, 2),
                (2, 1, 3, 4, 3, 2, 4, 5),
            )[i % 4]
            for j, (off, amp) in enumerate(
                (
                    (0, 0.61),
                    (0.75, 0.94),
                    (1.25, 0.36),
                    (1.5, 0.62),
                    (2.25, 0.92),
                    (2.75, 0.39),
                    (3, 0.63),
                    (3.5, 0.56),
                )
            ):
                t = start + off * B + 0.005 * (j % 2)
                self.add(
                    'seq',
                    t,
                    inductor(phrase[order[j]], j in (0, 2, 3, 5, 7)),
                    amp * 0.134,
                    0.52 * sin(j * 2.15 + i * 0.42),
                )
            # A bow-like swell travels into the new bass note across the barline.
            for n, v in [(third, 0.038), (inner, 0.032), (high, 0.026)]:
                self.add('bloom', start - 0.43, bow_wave(n), v)
            if i % 2 == 1:
                # Scrape across a brake drum with the onset removed. It reads
                # as a pitched musical afterbeat, distinct from a switch.
                metal = instrument('rim')
                t = clock(len(metal) / SR)
                self.add(
                    'steel', start + 2.71 * B, metal * fade(t, 0, 0.036) * fade(t, 0.61, 0.22), 0.036, 0.49
                )
        self.tracks['seq'] *= self.machine**1.62
        delay = self.channel('echo')
        for lag, vol in [(0.75, 0.31), (1.5, 0.135), (2.25, 0.069)]:
            place(delay, lag * B, self.tracks['seq'][::-1] * vol)
        self.tracks['bloom'] *= self.bows**2.9

    def drums(self):
        for i in range(len(self.chords)):
            at = 4 * i * B
            d = self.drive[round(at * SR)]
            # The backbeat does not disappear on the time shift or the letter.
            kicks = [(0, 1), (1.5, 0.76), (2.5, 0.79), (3.75, 0.34 if i % 4 == 3 else 0.11)]
            if i % 4 == 1:
                kicks = [(0, 1), (1.5, 0.65), (2.25, 0.75), (3.5, 0.39)]
            if i % 4 == 3:
                kicks = [(0, 1), (0.75, 0.47), (2, 0.84), (2.5, 0.56), (3.75, 0.36)]
            for k, v in kicks:
                amp = (1 if k == 0 else 0.59 + 0.48 * d) * v
                self.add('kick', at + k * B, kick(1), 0.42 * amp)
            for k in (1, 3):
                onset = at + k * B + 0.009 + self.random.uniform(-0.002, 0.003)
                t = clock(0.4)
                noise = self.noise(t, 715, 10140)
                skin = np.sin(tau * (184 * t + 0.35 * (1 - np.exp(-98 * t)))) * np.exp(-20 * t)
                shell = 0.44 * skin + 0.98 * noise * np.exp(-18 * t)
                for offset in (0.008, 0.014, 0.024):
                    a = self.noise(t, 1250, 8000)
                    shell += (
                        a * 0.54 * fade(t, offset, offset + 0.001) * np.exp(-58 * np.maximum(t - offset, 0))
                    )
                strength = 0.251 * (0.78 + 0.28 * d) * (1 if k == 3 else 0.93)
                self.add('kit', onset, shell * fade(t, 0, 0.0012), strength)
                self.add('kit', onset - 0.01, instrument('disc'), strength * 0.32, 0.15)
                self.add('kit', onset, hammer(219), strength * 0.42, 0.06)
                if i % 2 and k == 3:
                    self.add('kit', onset - 0.25 * B, shell * 0.18, strength, -0.26)
            for k in range(16):
                level = (0.35, 0.22, 0.98, 0.29)[k % 4] * (1 if k % 2 == 0 else d**2)
                t = clock(0.37)
                hiss = self.noise(t, 7200, 16900)
                decay = 0.093 if k in (6, 14) else 0.038
                tick = hiss * np.exp(-t / decay) * fade(t, 0, 0.0014) * fade(t, 0.37, 0.22)
                when = at + k * B / 4 + 0.007 * (k % 2) + self.random.uniform(0, 0.006)
                self.add('kit', when, tick, level * 0.119, 0.37 * (-1) ** (k // 2))
                if k % 4 == 2:
                    src, lead = ('shake', 0.029) if k in (2, 10) else ('sift', 0.077)
                    self.add('kit', when - lead, instrument(src), level * 0.098 * d, (-1) ** (k // 4) * 0.42)
            if i in ((3, 5) if self.short else (3, 11, 19, 27, 31)):
                self.add('kit', at + 2.42 * B, instrument('shimmer'), 0.042, -0.45)
        self.tracks['kick'] *= np.minimum(1, 0.24 + 1.04 * self.drive)
        self.tracks['kit'] *= self.drive**1.32

    def counterpoint(self):
        # A lower voice remembers the same rising fifth heard at the opening.
        # Its reply rides above the moving bass even when the piano steps back.
        phrases = (
            [
                (0, 57, 2.9, 0.47),
                (3.76, 65, 3.2, 0.43),
                (7.6, 60, 4.25, 0.52),
                (12.2, 55, 3.63, 0.74),
                (15.71, 58, 3.04, 0.68),
                (19.57, 65, 4.59, 0.63),
                (24, 69, 2.58, 0.79),
                (27.74, 65, 3.41, 0.58),
            ]
            if self.short
            else [
                (0, 57, 4.6, 0.56),
                (3.81, 62, 3.46, 0.45),
                (7.74, 60, 3.8, 0.38),
                (11.71, 55, 4.62, 0.36),
                (16.08, 57, 4.2, 0.37),
                (20.4, 60, 3.34, 0.32),
                (30, 65, 1.91, 0.41),
                (32, 55, 3.7, 0.66),
                (35.8, 57, 4.7, 0.57),
                (39.8, 62, 4.55, 0.69),
                (44.3, 64, 3.51, 0.72),
                (47.58, 69, 4.1, 0.8),
                (52, 67, 3.78, 0.61),
                (55.9, 65, 3.2, 0.53),
                (59, 60, 4.7, 0.46),
                (64.1, 58, 3.7, 0.61),
                (67.8, 62, 4.1, 0.76),
                (72, 57, 3.8, 0.9),
                (75.74, 64, 4.1, 0.85),
                (79.8, 65, 4.1, 0.82),
                (84, 67, 3.82, 0.61),
                (87.89, 69, 3.92, 0.54),
                (92, 62, 4.55, 0.36),
                (101.9, 60, 1.87, 0.32),
                (104.4, 67, 3.5, 0.54),
                (107.75, 65, 4.25, 0.69),
                (112.08, 62, 3.65, 0.74),
                (115.91, 65, 3.68, 0.91),
                (119.74, 69, 3.73, 0.98),
                (123.9, 67, 3.79, 0.9),
                (127.67, 72, 4, 0.86),
                (131.85, 70, 4.28, 0.63),
                (136.03, 69, 4.13, 0.45),
            ]
        )
        for j, (at, note, length, v) in enumerate(phrases):
            a = beacon(note, int(v > 0.65))
            t = clock(a.shape[1] / SR)
            env = fade(t, length * B + 0.56, length * B - 0.46)
            self.add('horn', at * B - 0.12, a * env, v * 0.047, 0.09 * sin(j))

        # Long crescendos, independent of score/sound cue positions.
        envelope = (
            [(0, 0.45), (5, 0.74), (14, 0.89), (21, 1), (26, 0.81), (31, 0), (32, 0)]
            if self.short
            else [
                (0, 0.56),
                (13, 0.54),
                (19, 0.35),
                (27, 0.68),
                (39, 0.92),
                (51, 1),
                (60, 0.5),
                (71, 0.88),
                (79, 0.97),
                (87, 0.76),
                (94, 0.08),
                (101, 0.31),
                (111, 0.9),
                (120, 1),
                (129, 0.88),
                (136, 0.18),
                (143, 0),
                (144, 0),
            ]
        )
        energy = automation(self.time, envelope)
        for i, (root, vc, third, inner, high, top) in enumerate(self.chords):
            at = i * 4 * B
            # Displace the shadow by a sixteenth. It is mono compatible, yet
            # different enough on each side to leave a hole for dry clicks.
            taps = (
                (0, 0.66),
                (0.25, 0.29),
                (0.75, 0.88),
                (1.5, 1),
                (1.75, 0.32),
                (2.25, 0.67),
                (2.75, 0.97),
                (3.5, 0.66),
                (3.75, 0.21),
            )
            if i % 4 == 3:
                taps = (
                    (0, 0.97),
                    (0.5, 0.36),
                    (0.75, 0.69),
                    (1.5, 0.81),
                    (2, 1),
                    (2.25, 0.24),
                    (2.75, 0.63),
                    (3.25, 0.86),
                    (3.75, 0.37),
                )
            for j, (beat, amt) in enumerate(taps):
                n = root + 12 if j not in (2, 5, 7) else root + 19
                wave = armature(n, amt < 0.65)
                self.add('machine', at + B * beat + 0.039, wave, amt * 0.119, 0.37 * sin(j * 2.17))
            if i % 4 == 0:
                t = clock(B * 3.36)
                for side in (-1, 1):
                    washout = self.noise(t, 213, 4110)
                    rumble = np.sin(tau * hz(vc) * t + side * 0.37) + 0.35 * np.sin(tau * hz(vc) * 1.5 * t)
                    brush = washout * 0.42 + 0.123 * rumble
                    self.add('air', at, brush * fade(t, 0, 0.086) * fade(t, 2.08, 0.17), 0.077, 0.68 * side)
        self.tracks['machine'] *= energy**1.58
        self.tracks['air'] *= energy
        self.tracks['seq'] *= 0.77 + 0.73 * energy
        self.tracks['kick'] *= 1.029 - 0.145 * energy
        self.tracks['kit'] *= 0.75 + 0.225 * energy
        self.tracks['pulse'] *= 1.07 - 0.41 * energy
        self.tracks['keys'] *= 1.114 - 0.48 * energy

    def response(self):
        # A second, asymmetrical answer to the first three piano notes. It is
        # written in long phrases over the edit, with gaps for the steel line.
        motif = [
            (0, 69, 0.69),
            (1.5, 76, 0.72),
            (2.25, 74, 0.97),
            (3.75, 69, 0.57),
            (4.5, 65, 0.77),
            (5.75, 62, 0.86),
            (6.5, 65, 0.57),
            (7.75, 69, 0.76),
            (8.75, 72, 0.92),
            (10, 69, 0.76),
            (10.75, 67, 0.58),
            (11.5, 65, 0.89),
            (12, 64, 0.8),
            (13.25, 67, 0.67),
            (14.75, 69, 0.53),
        ]
        answer = [
            (0, 67, 0.57),
            (1, 74, 0.89),
            (1.75, 70, 0.71),
            (3, 69, 0.62),
            (3.5, 67, 0.78),
            (4.5, 65, 0.79),
            (5.25, 69, 0.57),
            (6, 72, 0.92),
            (7.75, 69, 0.41),
            (8, 74, 1),
            (9.5, 77, 0.73),
            (10.25, 76, 0.65),
            (11.5, 74, 0.61),
            (12, 72, 0.92),
            (13.75, 67, 0.67),
            (14.5, 64, 0.57),
        ]
        climb = [
            (0, 65, 0.62),
            (1.5, 69, 0.81),
            (2.25, 70, 0.74),
            (3.75, 74, 0.54),
            (4.5, 76, 0.73),
            (5.25, 79, 0.66),
            (6.5, 76, 0.84),
            (7.5, 72, 0.46),
            (8, 69, 0.87),
            (9.5, 72, 0.91),
            (11, 74, 0.54),
            (11.75, 72, 0.47),
            (12, 69, 0.72),
            (13.5, 65, 0.59),
            (14.25, 60, 0.63),
        ]
        entries = (
            [(0, motif, 0.79), (16, answer, 0.86)]
            if self.short
            else [
                (0, motif, 0.29),
                (16, motif, 0.53),
                (32, answer, 0.88),
                (48, motif, 1.04),
                (64, answer, 1.12),
                (80, climb, 0.87),
                (96, climb, 0.32),
                (112, answer, 0.97),
            ]
        )
        for part, (start, notes, v) in enumerate(entries):
            for index, (b, n, strength) in enumerate(notes):
                if start == 96 and b < 6:
                    continue
                t = (start + b) * B + 0.017
                attack = lead(n, index % 2)
                dur = (0.75 if index % 4 in (0, 2) else 0.46) * B
                env = fade(clock(len(attack) / SR), dur + 0.153, dur - 0.153)
                self.add('lead', t, attack * env, 0.069 * v * strength, 0.23 * sin(part + index * 2.51))
        for delay, amt in [(0.75, 0.29), (1.5, 0.15), (2.25, 0.079)]:
            place(self.channel('echo'), delay * B, self.channel('lead')[::-1] * amt)
        for i in range(3, len(self.chords) - 2, 4):
            at = (i * 4 + 3) * B
            for j, k in enumerate((0.375, 0.5, 0.75, 0.875)):
                t = clock(0.19)
                pitch = (252, 215, 178, 151)[j]
                noise = self.noise(t, 372, 4819) * np.exp(-25 * t)
                membrane = np.sin(tau * pitch * t + 0.76 * (1 - np.exp(-84 * t)))
                wave = 0.29 * noise + membrane * np.exp(-26 * t)
                self.add(
                    'kit',
                    at + k * B + 0.01,
                    wave * fade(t, 0, 0.0017) * fade(t, 0.19, 0.161),
                    [0.042, 0.079, 0.058, 0.034][j],
                    0.52 - 0.33 * j,
                )
        self.tracks['kit'] *= 0.67 + 0.51 * self.machine

    def print_score(self):
        self.pad()
        self.strings()
        self.theme()
        self.pulse()
        self.bass()
        self.drums()
        self.circuit()
        self.loom()
        self.counterpoint()
        self.response()
        tr = self.tracks
        tr['keys'] *= 1 - 0.45 * self.machine**2
        tr['pulse'] *= 1 - 0.36 * self.machine
        tr['motor'] *= 0.85 + 0.94 * self.machine
        # Keep the drum low end in the middle. Slightly round the steel band
        # that would otherwise compete with the teleprinter and dial contacts.
        tr['kit'] = 0.65 * tr['kit'] + 0.35 * filt(tr['kit'], 0, 7120)
        send = (
            0.77 * tr['keys'] + 0.34 * tr['pulse'] + 0.51 * tr['bow'] + 0.29 * tr['echo'] + 0.12 * tr['kit']
        )
        tr['hall'] = wash(
            send
            + 0.19 * tr['motor']
            + 0.32 * tr['steel']
            + 0.49 * tr['seq']
            + 0.74 * tr['horn']
            + 0.48 * tr['lead'],
            0.827,
            0.046,
            197,
            8300,
        )
        music = sum(level * tr[name] for name, level in PARTS)
        # Gentle parallel tape colour. Keep the rhythmic transient in the dry path.
        music = 0.68 * music + 0.32 * np.tanh(2.7 * music) / 2.7
        return music


def record(short):
    from foley import Harbour

    score = Relay(short).print_score()
    scene = Harbour(short)
    effects, field = scene.sound()
    finish(scene, score, effects, field)


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--short', action='store_true')
    record(p.parse_args().short)
