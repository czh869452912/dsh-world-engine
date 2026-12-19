"""The signal room. Picture sync is in frames; no musical samples or score sends."""

from math import pi, tau

import numpy as np
from score import clock, fade, filt, norm
from soundstage import Stage, automation, instrument, wash
from timeline import (
    FEED,
    FPS,
    GAME,
    JOURNEY,
    LAND,
    LOCK,
    MATCH,
    NOVELS,
    PICK,
    PLAY,
    PROP,
    SIGNATURE,
    VERTICAL_PICK,
)


class Harbour(Stage):
    def __init__(self, short):
        super().__init__(short)
        self.random = np.random.default_rng(381785)

    def pulse(self, frame, vol, pan, hard=False):
        """Contacts close twice. Very short and narrow, above the musical bass."""
        f = frame / FPS
        t = clock(0.113)
        basis = 1.18 if hard else 0.85
        a = self.noise(t, 970, 9920) * np.exp(-119 * t)
        a += 0.44 * np.sin(tau * t * 1610 * basis) * np.exp(-143 * t)
        a += 0.26 * np.sin(tau * t * 743 * basis) * np.exp(-86 * t)
        self.add('events', f, a * fade(t, 0, 0.00051), vol, pan)
        self.add('events', f + 0.021, a * fade(t, 0, 0.0012), vol * 0.46, pan * 0.86)

    def latch(self, frame, vol, pan):
        t = clock(0.55)
        v = self.noise(t, 351, 5530) * np.exp(-45 * t)
        for h, a, d in [
            (432, 0.24, 48),
            (861, 0.24, 92),
            (1488, 0.093, 37),
            (2687, 0.11, 35),
            (4477, 0.039, 14),
        ]:
            v += a * np.sin(tau * h * t + 0.61) * np.exp(-d * t)
        self.add('events', frame / FPS, v * fade(t, 0, 0.00084) * fade(t, 0.544, 0.49), vol, pan)
        self.pulse(frame + 0.64, 0.29 * vol, pan, True)

    def die(self, frame, level, pan, damped=False):
        """The casting has the same inharmonic partials on wax and on steel."""
        t = clock(0.729)
        contact = self.noise(t, 419, 8700) * np.exp(-153 * t)
        # The soft bed takes the energy out of the ring more quickly.
        decay = 1.89 if damped else 1.0
        for pitch, weight, rate in (
            (319, 0.41, 44),
            (656, 0.21, 29),
            (1231, 0.24, 17),
            (2428, 0.18, 9),
            (2451, 0.071, 11),
            (3881, 0.126, 16),
            (6941, 0.046, 32),
        ):
            contact += weight * np.sin(tau * pitch * t) * np.exp(-rate * decay * t)
        wave = norm(contact) * fade(t, 0, 0.00066) * fade(t, 0.727, 0.54)
        self.add('events', frame / FPS, wave, 0.154 * level, pan)
        # Rebound of the little bail and two short reflections from the bed.
        self.pulse(frame + 1.06, 0.086 * level, pan + 0.062, True)
        self.add('events', frame / FPS + 0.029, wave, 0.023 * level, -0.73 * pan)
        self.add('events', frame / FPS + 0.047, wave, 0.015 * level, 0.56 * pan)

    def accept(self, frame, level, pan):
        """Button bottom and return, drier and smaller than the prop."""
        t = clock(0.19)
        q = t + 0.0004 * (1 - np.exp(-238 * t))
        key = self.noise(t, 786, 7560) * np.exp(-132 * t)
        key += 0.63 * np.sin(tau * 615 * q) * np.exp(-91 * t)
        key += 0.3 * np.sin(tau * 1217 * q + 0.48) * np.exp(-142 * t)
        key += 0.19 * np.sin(tau * 3269 * q) * np.exp(-131 * t)
        self.add('events', frame / FPS, key * fade(t, 0, 0.0008), 0.147 * level, pan)
        self.pulse(frame + 1.45, 0.112 * level, pan + 0.04, True)

    def feed(self, frame, pan, level=1):
        # One feed wheel revolution, multiplied by the travel of each paper pull.
        sec = 0.431
        t = clock(sec)
        progress = fade(t, 0, sec)
        speed = (np.sin(pi * t / sec)).clip(0, 1)
        p = tau * (89 * t + 17.5 * progress)
        hiss = self.noise(t, 1156, 7720)
        motor = 0.138 * np.sin(3 * p) + 0.118 * np.sin(5.014 * p + 0.077) + 0.049 * np.sin(9 * p)
        fiber = self.noise(t, 333, 3521)
        scrape = (0.34 * norm(fiber) + 0.59 * hiss + motor) * speed
        self.add('events', frame / FPS, scrape, 0.091 * level, pan)
        for j in range(4):
            self.pulse(frame + (1.7 + j * 1.97), level * (0.053 if j % 2 else 0.076), pan, True)
        self.latch(frame + 9.9, 0.103 * level, pan - 0.07)

    def paper(self, frame, take, level, pan, speed=1):
        """Dry paper takes play at slightly different speeds for card, letter, cloth."""
        samples = instrument(take)
        p = np.arange(0, len(samples) - 1, speed)
        wave = np.interp(p, np.arange(len(samples)), samples).astype('float32')
        self.add('events', frame / FPS, wave, level, pan)

    def mechanism(self, frame, duration, level, pan):
        t = clock(duration)
        p = tau * (226 * t + 26 * np.sin(0.907 * t))
        servo = 0.094 * np.sin(p) + 0.19 * np.sin(2.07 * p) + 0.042 * np.sin(6 * p)
        air = self.noise(t, 469, 3913) * (0.67 + 0.21 * np.cos(47 * t))
        env = fade(t, 0, duration * 0.29) * fade(t, duration, duration * 0.61)
        self.add('events', frame / FPS, (servo + air) * env, level, pan)

    def turn(self, frame, length, level):
        for j in range(15):
            x = j / 15
            self.pulse(
                frame + length * (1 - (1 - x) ** 1.47), level * (0.92 - 0.42 * x), 0.69 - 1.38 * x, True
            )
        self.mechanism(frame - 0.7, length / FPS + 0.085, 0.044, 0.35)
        self.latch(frame + length, 0.143, -0.51)

    def sea(self):
        t = self.time
        if self.short:
            distance = [(0, 0.22), (5, 0.79), (11, 0.59), (18, 0.71), (23, 0.3), (26, 0.78), (32, 0.3)]
        else:
            distance = [
                (0, 0.31),
                (10, 0.97),
                (17, 0.21),
                (26, 0.31),
                (31, 1),
                (36, 0.38),
                (47, 0.37),
                (64, 0.17),
                (75, 0.53),
                (84, 0.78),
                (90, 0.1),
                (107, 0.15),
                (116, 0.56),
                (121, 0.21),
                (127, 0.95),
                (132, 1),
                (139, 0.41),
                (144, 0.16),
            ]
        sea = automation(t, distance)
        for side in (-1, 1):
            height = (
                0.56
                + 0.27 * np.sin(t * 1.174 + side * 0.33)
                + 0.079 * np.sin(t * 1.97)
                + 0.067 * np.sin(t * 0.72)
            )
            swell = self.noise(t, 89, 583) + 0.77 * self.noise(t, 486, 4230)
            crest = self.noise(t, 2080, 12630)
            self.add('shore', 0, (swell * 0.73 + crest * height * 0.81) * sea * height, 0.088, 0.86 * side)
            # A continuous quiet machine-room floor crosses every scene change.
            vent = self.noise(t, 173, 856) * 0.75 + self.noise(t, 1610, 5910) * 0.36
            self.add('shore', 0, vent * (1 - 0.64 * sea), 0.016, 0.67 * side)

    def landscape(self):
        self.latch(3, 0.145, 0.46)
        self.mechanism(31, 2.91, 0.024, 0.62)
        self.latch(97, 0.156, 0.49)
        # The two clauses of the writer's instruction.
        for k, frame in enumerate((137, 141, 145, 149, 153, 159, 164, 169, 175, 179)):
            self.pulse(frame, 0.083 + 0.024 * (k % 3), -0.55 + 0.026 * k)
        self.accept(212, 0.92, -0.42)
        self.paper(238, 'card', 0.113, -0.54, 1.33)
        self.die(299, 0.42, -0.17, True)
        self.paper(351, 'folio', 0.102, 0.36, 1.35)
        self.latch(374, 0.164, 0.42)
        t = clock(3.29)
        foam = self.noise(t, 279, 5374) + self.noise(t, 1631, 7123) * 0.31
        self.add(
            'events',
            18.92,
            foam * fade(t, 0, 0.8) * fade(t, 3.28, 2.28),
            0.074,
            0.74 * np.tanh(1.28 * (t - 1.31)),
        )
        for k in FEED:
            self.feed(540 + k, 0.48, 0.86)
        self.latch(580, 0.14, 0.52)
        for k in FEED:
            self.feed(660 + k, 0.57, 0.37)
        for k in (0, 1, 2):
            self.pulse(668 + 5 * k, 0.107, (k - 1) * 0.61, True)
        self.pulse(793, 0.094, 0.36)
        self.pulse(813, 0.163, 0.42, True)
        self.pulse(845, 0.138, 0.31)
        for k in range(3):
            self.pulse(914 + 20 * k, 0.103, (k - 1) * 0.67)
        self.turn(1052, 29, 0.153)
        self.latch(1111, 0.116, -0.12)
        self.pulse(1113, 0.09, 0.21)
        self.accept(1110 + PICK, 1.26, 0.61)
        self.paper(1285, 'block', 0.099, -0.37, 1.14)
        self.mechanism(1331, 1.79, 0.039, -0.18)
        self.die(1290 + MATCH, 1.04, 0.44, True)
        self.paper(1405, 'paper', 0.159, 0.25, 1.128)
        self.mechanism(PROP - 2, 2.245, 0.031, -0.46)
        self.latch(PROP + LOCK - 11, 0.091, -0.34)
        self.die(PROP + LOCK, 0.85, -0.31)
        self.paper(NOVELS + 11, 'folio', 0.133, -0.23, 0.85)
        self.paper(NOVELS + 25, 'block', 0.087, 0.51, 0.75)
        self.latch(NOVELS + 52, 0.097, 0.53)
        self.pulse(NOVELS + 70, 0.106, 0.56, True)
        self.latch(NOVELS + 88, 0.087, 0.16)
        self.pulse(GAME + 30, 0.128, -0.41, True)
        self.accept(GAME + PLAY, 1.22, -0.56)
        for n, k in enumerate((93, 97, 100, 103, 107, 110, 114)):
            self.pulse(GAME + k, 0.083, -0.13 + 0.079 * n, True)
        self.die(GAME + LAND, 0.67, 0.33)
        self.mechanism(JOURNEY + 11, 2.249, 0.037, -0.24)
        self.pulse(JOURNEY + 72, 0.131, 0.68, True)
        self.latch(SIGNATURE + 21, 0.129, 0.13)

    def portrait(self):
        self.latch(3, 0.124, 0.32)
        for j, f in enumerate((69, 73, 78, 83, 89, 94)):
            self.pulse(f, 0.089, -0.31 + 0.06 * j)
        for k in FEED:
            self.feed(139 + k, 0.35, 0.71)
        self.pulse(182, 0.129, -0.19)
        self.turn(237, 11, 0.089)
        self.accept(240 + VERTICAL_PICK, 1.34, 0.31)
        self.paper(327, 'card', 0.132, -0.32, 1.1)
        self.pulse(355, 0.096, 0.19, True)
        self.latch(433, 0.134, 0.22)

    def sound(self):
        self.sea()
        if self.short:
            self.portrait()
        else:
            self.landscape()
        events = filt(self.tracks['events'], 294, 11800)
        early = wash(events, 0.286, 0.012, 537, 6738)
        return 0.98 * events + 0.41 * early, self.tracks['shore']
