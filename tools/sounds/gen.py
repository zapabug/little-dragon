"""Make the place sounds of dress the dragon (GAM-07) from filtered noise and tones:
beach, storm, windy, snowy, night -> public/sounds/*.mp3. Each one loops cleanly.
No recordings are used, so there is nothing to license. Usage: gen.py OUT_DIR"""
import subprocess, sys
from pathlib import Path

import numpy as np

R = 32000
OUT = Path(sys.argv[1])
rng = np.random.default_rng(7)


def band(n, lo, hi, slope=0.0):
    """noise between lo and hi Hz with soft edges; circular, so it loops. slope: dB per octave"""
    f = np.fft.rfftfreq(n, 1 / R)
    spec = rng.normal(size=f.size) + 1j * rng.normal(size=f.size)
    gain = 1 / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4)
    x = np.fft.irfft(spec * np.sqrt(gain) * (np.maximum(f, 20) / 1000) ** (slope / 6), n)
    return x / x.std()


def slow(n, cycles, lo, hi, power=1.0):
    """a smooth random curve between lo and hi that loops"""
    t = np.arange(n) / n
    c = sum(rng.normal() / k * np.sin(2 * np.pi * (k * t + rng.random())) for k in range(1, cycles + 1))
    c = (c - c.min()) / (c.max() - c.min())
    return lo + (hi - lo) * c ** power


def put(x, at, y):
    """mix y into x at `at` seconds, wrapping round the end"""
    np.add.at(x, (int(at * R) + np.arange(y.size)) % x.size, y)


def drops(n, count, lo, hi, amp):
    x = np.zeros(n)
    for _ in range(count):
        d = int(R * rng.uniform(0.004, 0.02))
        t = np.arange(d) / R
        put(x, rng.random() * n / R, amp * rng.random() ** 2 * np.exp(-t * 6 / (d / R)) * np.sin(2 * np.pi * rng.uniform(lo, hi) * t))
    return x


def storm():
    n = 12 * R
    x = 0.10 * band(n, 500, 9000, -2) * slow(n, 4, 0.75, 1) + 0.05 * band(n, 120, 500) + drops(n, 2600, 1200, 5200, 0.22)
    for at, power, crack in ((1.6, 0.75, 1), (7.4, 0.5, 0)):
        d = int(4.2 * R)
        t = np.arange(d) / R
        roll = np.convolve(np.abs(rng.normal(size=d)), np.ones(3200) / 3200, 'same')
        rumble = band(d, 28, 130, -3) * np.exp(-t * 0.95) * np.minimum(t / 0.05, 1) * (0.5 + 3 * np.abs(roll - roll.mean()) / roll.std() / 4)
        put(x, at, power * 0.55 * rumble)
        if crack:
            put(x, at, 0.45 * band(d, 200, 3500, -4) * np.exp(-t * 7) * (1 + np.sin(2 * np.pi * 19 * t) * 0.6))
    return x


def windy():
    n = 12 * R
    gust = slow(n, 7, 0.12, 1, 1.4)
    x = 0.22 * band(n, 120, 700, -3) * gust
    # the whistle: narrow noise whose pitch follows the gusts
    pitch = 420 + 420 * gust
    phase = 2 * np.pi * np.cumsum(pitch) / R
    wob = band(n, 1, 14)
    return x + 0.05 * np.sin(phase + 1.2 * wob) * gust ** 2 * (1 + 0.4 * wob) + 0.05 * band(n, 1500, 6000, -3) * gust ** 2


def beach():
    n = 14 * R
    x = 0.03 * band(n, 200, 3000, -3)
    for at, size in ((0.2, 1), (4.9, 0.8), (9.4, 0.95)):
        d = int(5.6 * R)
        t = np.arange(d) / R
        swell = np.interp(t, [0, 1.7, 2.1, 5.6], [0, 1, 0.9, 0]) ** 1.6
        hiss = np.interp(t, [0, 1.8, 2.5, 5.6], [0, 0.25, 1, 0]) ** 1.4
        put(x, at, size * (0.22 * band(d, 120, 1200, -4) * swell + 0.09 * band(d, 1800, 9000, -2) * hiss))
    for at, base in ((2.6, 1250), (3.05, 1200), (3.5, 1150), (11.2, 1320), (11.6, 1260)):  # gulls
        d = int(0.36 * R)
        t = np.arange(d) / d
        f = base * (1 + 0.45 * np.sin(np.pi * np.minimum(t * 1.5, 1)) - 0.25 * t)
        ph = 2 * np.pi * np.cumsum(f) / R
        put(x, at, 0.09 * np.sin(np.pi * t) ** 0.7 * sum(np.sin(k * ph) / k for k in (1, 2, 3, 4)))
    return x


def snowy():
    n = 10 * R
    x = 0.07 * band(n, 150, 600, -3) * slow(n, 5, 0.2, 1)
    for i in range(12):  # steps: two crunches, heel and toe
        for off, amp in ((0, 1), (0.13, 0.7)):
            d = int(0.19 * R)
            t = np.arange(d) / R
            grain = (rng.random(d) < 0.03) * rng.normal(size=d)
            grain = np.convolve(grain, np.exp(-np.arange(90) / 16), 'same')
            crunch = band(d, 900, 5200, -2) * (0.35 + np.abs(grain) * 1.6)
            put(x, 0.3 + i * 10 / 12 + off, amp * 0.13 * crunch * np.sin(np.pi * np.minimum(t / 0.19, 1)) ** 0.8)
    return x


def night():
    n = 12 * R
    t = np.arange(n) / R
    x = 0.012 * band(n, 200, 1500, -3)
    for f, rate, amp, ph in ((4200, 2.0, 0.05, 0), (4650, 1.5, 0.03, 0.4)):  # crickets: chirps of fast pulses
        chirp = ((t * rate + ph) % 1) < 0.42
        chirp = np.convolve(chirp, np.ones(200) / 200, 'same')
        x += amp * np.sin(2 * np.pi * f * t) * chirp * np.maximum(np.sin(2 * np.pi * 28 * t), 0)
    for at, secs in ((2.0, 0.35), (2.6, 0.75), (7.9, 0.35), (8.5, 0.75)):  # an owl
        d = int(secs * R)
        u = np.arange(d) / d
        ph = 2 * np.pi * np.cumsum(385 + 25 * np.sin(np.pi * u)) / R
        put(x, at, 0.17 * np.sin(np.pi * u) ** 0.6 * (np.sin(ph) + 0.18 * np.sin(2 * ph) + 0.06 * band(d, 300, 900)))
    return x


OUT.mkdir(parents=True, exist_ok=True)
for make in (beach, storm, windy, snowy, night):
    x = make()
    x = np.tanh(x * (0.09 / np.sqrt((x ** 2).mean())) * 1.0)
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 's16le', '-ar', str(R), '-ac', '1', '-i', '-', '-b:a', '64k',
                    '-map_metadata', '-1', str(OUT / f'{make.__name__}.mp3')], input=(x * 32000).astype(np.int16).tobytes(), check=True)
    print(make.__name__, f'{x.size / R:.0f} s, peak {np.abs(x).max():.2f}')
