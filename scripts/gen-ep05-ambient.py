#!/usr/bin/env python3
"""Sintesis ambient + SFX orisinal untuk EP05 (tanpa musik, deterministik).

Semua suara dibuat dari noise tersaring + osilator sederhana (stdlib Python),
lalu ditulis ke public/sfx/ep05-*.wav (22050 Hz, mono, 16-bit PCM).

Pemakaian:
  python3 scripts/gen-ep05-ambient.py
"""
from __future__ import annotations

import math
import random
import struct
import wave
from pathlib import Path

SR = 22050
OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "sfx"
TAU = math.pi * 2.0


def clamp(v: float, lo: float, hi: float) -> float:
    return lo if v < lo else hi if v > hi else v


def smooth_noise(rng: random.Random, n: int, cutoff: float) -> list[float]:
    out = [0.0] * n
    y = 0.0
    a = clamp(cutoff, 0.0001, 1.0)
    for i in range(n):
        y += a * (rng.uniform(-1.0, 1.0) - y)
        out[i] = y
    return out


def shaped_noise(rng: random.Random, n: int, lo: float, hi: float) -> list[float]:
    h = smooth_noise(rng, n, hi)
    l = smooth_noise(rng, n, lo)
    return [a - b for a, b in zip(h, l)]


def rms(xs: list[float]) -> float:
    return math.sqrt(sum(v * v for v in xs) / len(xs)) if xs else 0.0


def apply_rms(xs: list[float], target_db: float, peak_ceiling_db: float = -8.0) -> list[float]:
    cur = rms(xs)
    if cur <= 1e-9:
        return xs
    gain = (10 ** (target_db / 20.0)) / cur
    peak = max(abs(v) for v in xs) * gain
    ceiling = 10 ** (peak_ceiling_db / 20.0)
    if peak > ceiling:
        gain *= ceiling / peak
    return [v * gain for v in xs]


def apply_peak(xs: list[float], peak_db: float) -> list[float]:
    peak = max(abs(v) for v in xs) or 1.0
    gain = (10 ** (peak_db / 20.0)) / peak
    return [v * gain for v in xs]


def write_wav(name: str, xs: list[float]) -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    path = OUT_DIR / name
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        frames = bytearray()
        for v in xs:
            frames += struct.pack("<h", int(clamp(v, -1.0, 1.0) * 32767.0))
        w.writeframes(bytes(frames))
    print(f"wrote {path.relative_to(OUT_DIR.parent.parent)}  {len(xs) / SR:.2f}s")


def loopify(raw: list[float], loop_len: int, xfade: int) -> list[float]:
    assert len(raw) >= loop_len + xfade
    out = raw[:loop_len]
    for i in range(xfade):
        t = i / xfade
        out[i] = raw[loop_len + i] * (1.0 - t) + raw[i] * t
    return out


def add_tone(buf, start, dur, freq, amp, decay=4.0, sweep=0.0, harmonics=(), attack=0.006):
    i0, n = int(start * SR), int(dur * SR)
    for i in range(n):
        idx = i0 + i
        if idx < 0 or idx >= len(buf):
            continue
        t = i / SR
        f = freq * (1.0 + sweep * (t / max(dur, 1e-4)))
        env = math.exp(-decay * t) * min(1.0, t / max(attack, 1e-4))
        s = math.sin(TAU * f * t + 0.15 * math.sin(TAU * 6.0 * t))
        for h, ha in harmonics:
            s += ha * math.sin(TAU * f * h * t)
        buf[idx] += amp * env * s


def add_noise_burst(buf, rng, start, dur, amp, lo, hi, attack=0.02, decay=5.0):
    i0, n = int(start * SR), int(dur * SR)
    if n <= 0:
        return
    x = shaped_noise(rng, n, lo, hi)
    norm = max(abs(v) for v in x) or 1.0
    x = [v / norm for v in x]
    for i in range(n):
        idx = i0 + i
        if idx < 0 or idx >= len(buf):
            continue
        t = i / SR
        a = min(1.0, t / max(attack, 1e-4)) if attack > 0 else 1.0
        env = a * math.exp(-decay * max(0.0, t - attack))
        buf[idx] += amp * env * x[i]


# --------------------------------------------------------------------------- #
# Ambient loops (12 dtk, loop mulus)
# --------------------------------------------------------------------------- #

def gen_cafe() -> list[float]:
    rng = random.Random(5101)
    L, X = int(12.0 * SR), int(0.9 * SR)
    n = L + X
    raw = [0.0] * n
    room = smooth_noise(rng, n, 0.025)
    murmur = shaped_noise(rng, n, 0.01, 0.12)
    for i in range(n):
        t = i / SR
        swell = 0.75 + 0.2 * math.sin(TAU * 0.11 * t + 0.3) + 0.08 * math.sin(TAU * 0.3 * t)
        raw[i] += 0.8 * room[i] + 0.22 * murmur[i] * swell
    for t0, f in [(1.4, 2350.0), (4.8, 2080.0), (8.3, 2520.0)]:
        add_tone(raw, t0, 0.42, f, 0.055, decay=16.0, harmonics=((2.7, 0.35),))
        add_noise_burst(raw, rng, t0, 0.03, 0.02, 0.4, 0.95, attack=0.001, decay=80.0)
    add_tone(raw, 6.2, 0.5, 180.0, 0.03, decay=9.0, sweep=-0.2)
    return apply_rms(loopify(raw, L, X), -37.5, -18.0)


def gen_city() -> list[float]:
    rng = random.Random(5102)
    L, X = int(12.0 * SR), int(0.9 * SR)
    n = L + X
    raw = [0.0] * n
    hum = smooth_noise(rng, n, 0.018)
    air = shaped_noise(rng, n, 0.03, 0.22)
    for i in range(n):
        t = i / SR
        swell = 0.72 + 0.2 * math.sin(TAU * 0.08 * t) + 0.1 * math.sin(TAU * 0.21 * t + 0.6)
        raw[i] += 0.85 * hum[i] * swell + 0.18 * air[i]
        raw[i] += 0.03 * math.sin(TAU * 54.0 * t)
    add_noise_burst(raw, rng, 2.2, 1.9, 0.16, 0.015, 0.09, attack=0.7, decay=1.4)
    add_noise_burst(raw, rng, 8.1, 1.6, 0.13, 0.015, 0.08, attack=0.6, decay=1.5)
    add_tone(raw, 5.0, 0.32, 392.0, 0.035, decay=7.0, sweep=-0.04, harmonics=((2.0, 0.2),))
    return apply_rms(loopify(raw, L, X), -36.8, -17.5)


def gen_office() -> list[float]:
    rng = random.Random(5103)
    L, X = int(12.0 * SR), int(0.9 * SR)
    n = L + X
    raw = [0.0] * n
    room = smooth_noise(rng, n, 0.024)
    air = smooth_noise(rng, n, 0.07)
    for i in range(n):
        t = i / SR
        raw[i] += 0.9 * room[i] + 0.1 * air[i] + 0.022 * math.sin(TAU * 60.0 * t) + 0.012 * math.sin(TAU * 120.0 * t)
    for k in range(18):
        t0 = 0.35 + k * 0.62 + rng.uniform(-0.05, 0.05)
        add_noise_burst(raw, rng, t0, 0.035, 0.08, 0.3, 0.95, attack=0.001, decay=90.0)
        add_tone(raw, t0, 0.03, rng.uniform(1400.0, 2200.0), 0.03, decay=110.0, attack=0.001)
    for k in range(12):
        add_tone(raw, 0.2 + k * 1.0, 0.035, 1720.0 if k % 2 else 1440.0, 0.04, decay=95.0)
    return apply_rms(loopify(raw, L, X), -37.6, -18.0)


def gen_classroom() -> list[float]:
    rng = random.Random(5104)
    L, X = int(12.0 * SR), int(0.9 * SR)
    n = L + X
    raw = [0.0] * n
    room = smooth_noise(rng, n, 0.03)
    air = shaped_noise(rng, n, 0.02, 0.14)
    for i in range(n):
        t = i / SR
        gust = 0.6 + 0.25 * math.sin(TAU * 0.09 * t + 0.4) + 0.15 * math.sin(TAU * 0.2 * t)
        raw[i] += 0.85 * room[i] + 0.2 * air[i] * max(0.2, gust)
    for t0, base in [(1.8, 3500.0), (5.1, 4000.0), (8.9, 3250.0)]:
        for k in range(2):
            add_tone(raw, t0 + k * 0.07, 0.05, base * (0.94 + 0.12 * rng.random()), 0.11, decay=42.0, sweep=0.18)
    for k in range(12):
        add_tone(raw, 0.25 + k * 1.0, 0.035, 1500.0 if k % 2 else 1820.0, 0.045, decay=95.0)
    return apply_rms(loopify(raw, L, X), -37.5, -17.5)


def gen_rooftop() -> list[float]:
    rng = random.Random(5105)
    L, X = int(12.0 * SR), int(0.9 * SR)
    n = L + X
    raw = [0.0] * n
    wind = smooth_noise(rng, n, 0.014)
    air = shaped_noise(rng, n, 0.04, 0.2)
    city = smooth_noise(rng, n, 0.02)
    for i in range(n):
        t = i / SR
        swell = 0.68 + 0.22 * math.sin(TAU * 0.07 * t + 0.5) + 0.1 * math.sin(TAU * 0.18 * t)
        raw[i] += 0.82 * wind[i] * swell + 0.14 * air[i] * swell + 0.25 * city[i]
    for t0, f in [(2.6, 659.3), (7.3, 784.0)]:
        add_tone(raw, t0, 1.4, f, 0.016, decay=3.0, harmonics=((2.0, 0.18),), attack=0.05)
    return apply_rms(loopify(raw, L, X), -37.8, -19.0)


# --------------------------------------------------------------------------- #
# One-shot SFX
# --------------------------------------------------------------------------- #

def gen_coin_drop() -> list[float]:
    n = int(0.7 * SR)
    raw = [0.0] * n
    for t0, f, amp in [(0.0, 2900.0, 0.35), (0.11, 3400.0, 0.3), (0.2, 3900.0, 0.24), (0.3, 4400.0, 0.16)]:
        add_tone(raw, t0, 0.22, f, amp, decay=28.0, harmonics=((1.5, 0.25),))
    return apply_peak(raw, -16.0)


def gen_cash_ding() -> list[float]:
    n = int(1.1 * SR)
    raw = [0.0] * n
    add_tone(raw, 0.0, 0.9, 1046.5, 0.55, decay=4.5, harmonics=((2.0, 0.3), (3.0, 0.12)))
    add_tone(raw, 0.13, 0.8, 1568.0, 0.45, decay=5.0, harmonics=((2.0, 0.22),))
    add_tone(raw, 0.24, 0.6, 2093.0, 0.25, decay=6.5)
    return apply_peak(raw, -15.0)


def gen_whoosh() -> list[float]:
    rng = random.Random(5203)
    n = int(0.75 * SR)
    raw = [0.0] * n
    x = shaped_noise(rng, n, 0.03, 0.35)
    norm = max(abs(v) for v in x) or 1.0
    for i in range(n):
        u = i / n
        env = math.sin(math.pi * u) ** 1.4
        raw[i] = 0.8 * env * x[i] / norm
    return apply_peak(raw, -17.0)


def gen_pop() -> list[float]:
    n = int(0.28 * SR)
    raw = [0.0] * n
    add_tone(raw, 0.0, 0.2, 520.0, 0.8, decay=20.0, sweep=-0.55, attack=0.002)
    add_tone(raw, 0.0, 0.12, 1040.0, 0.25, decay=28.0, sweep=-0.4)
    return apply_peak(raw, -15.0)


def gen_tick() -> list[float]:
    n = int(0.3 * SR)
    raw = [0.0] * n
    add_tone(raw, 0.01, 0.18, 1180.0, 0.7, decay=36.0, attack=0.002)
    add_tone(raw, 0.05, 0.14, 1570.0, 0.4, decay=44.0, attack=0.002)
    return apply_peak(raw, -17.0)


def gen_low_pulse() -> list[float]:
    n = int(1.7 * SR)
    raw = [0.0] * n
    for start, dur, f, amp in [(0.02, 0.8, 46.0, 0.7), (0.72, 0.9, 42.0, 0.55)]:
        i0, m = int(start * SR), int(dur * SR)
        for i in range(m):
            if i0 + i >= n:
                break
            t, u = i / SR, i / m
            env = math.sin(math.pi * min(1.0, u * 1.3)) ** 1.5
            raw[i0 + i] += amp * env * (math.sin(TAU * f * t) + 0.3 * math.sin(TAU * 2 * f * t))
    return apply_peak(raw, -15.5)


def gen_low_hit() -> list[float]:
    rng = random.Random(5207)
    n = int(1.1 * SR)
    raw = [0.0] * n
    add_tone(raw, 0.0, 0.95, 52.0, 0.95, decay=5.2, sweep=-0.25, attack=0.004)
    add_tone(raw, 0.0, 0.5, 104.0, 0.3, decay=9.0)
    add_noise_burst(raw, rng, 0.0, 0.3, 0.3, 0.01, 0.07, attack=0.006, decay=12.0)
    return apply_peak(raw, -12.5)


def gen_glitch() -> list[float]:
    rng = random.Random(5208)
    n = int(0.55 * SR)
    raw = [0.0] * n
    for t0, dur, f in [(0.0, 0.07, 880.0), (0.09, 0.05, 440.0), (0.16, 0.09, 1320.0),
                       (0.28, 0.05, 330.0), (0.36, 0.08, 990.0)]:
        i0, m = int(t0 * SR), int(dur * SR)
        for i in range(m):
            if i0 + i >= n:
                break
            t = i / SR
            raw[i0 + i] += 0.35 * math.sin(TAU * f * t) * (0.6 + 0.4 * math.sin(TAU * 60.0 * t))
        add_noise_burst(raw, rng, t0, dur, 0.2, 0.3, 0.9, attack=0.002, decay=18.0)
    return apply_peak(raw, -17.0)


def gen_sparkle() -> list[float]:
    n = int(1.35 * SR)
    raw = [0.0] * n
    for k, (t0, f) in enumerate([(0.0, 1318.5), (0.1, 1760.0), (0.2, 2217.0), (0.31, 2637.0)]):
        add_tone(raw, t0, 0.9, f, 0.34 - k * 0.05, decay=4.0, harmonics=((2.0, 0.18),))
    return apply_peak(raw, -17.0)


def gen_chalk() -> list[float]:
    rng = random.Random(5210)
    n = int(0.72 * SR)
    raw = [0.0] * n
    for t0, dur, amp in [(0.02, 0.1, 0.8), (0.2, 0.34, 0.65)]:
        i0, m = int(t0 * SR), int(dur * SR)
        x = shaped_noise(rng, m, 0.25, 0.9)
        norm = max(abs(v) for v in x) or 1.0
        for i in range(m):
            if i0 + i >= n:
                break
            u = i / m
            env = min(1.0, u / 0.05) * min(1.0, (1.0 - u) / 0.1)
            raw[i0 + i] += amp * env * x[i] / norm
    add_tone(raw, 0.05, 0.08, 1900.0, 0.18, decay=50.0)
    return apply_peak(raw, -17.0)


def gen_calculator() -> list[float]:
    n = int(0.65 * SR)
    raw = [0.0] * n
    for k, t0 in enumerate([0.0, 0.11, 0.22, 0.34]):
        add_tone(raw, t0, 0.08, 920.0 + (k % 2) * 160.0, 0.55, decay=30.0, attack=0.002)
        add_tone(raw, t0, 0.05, 1840.0, 0.2, decay=45.0, attack=0.002)
    return apply_peak(raw, -17.0)


def gen_door() -> list[float]:
    rng = random.Random(5212)
    n = int(0.95 * SR)
    raw = [0.0] * n
    add_noise_burst(raw, rng, 0.02, 0.25, 0.5, 0.03, 0.16, attack=0.02, decay=6.0)
    add_tone(raw, 0.38, 0.45, 180.0, 0.65, decay=13.0, sweep=-0.3)
    add_tone(raw, 0.38, 0.3, 95.0, 0.4, decay=15.0)
    add_noise_burst(raw, rng, 0.38, 0.12, 0.25, 0.05, 0.3, attack=0.004, decay=24.0)
    return apply_peak(raw, -15.5)


def gen_box_thud() -> list[float]:
    rng = random.Random(5213)
    n = int(0.55 * SR)
    raw = [0.0] * n
    add_tone(raw, 0.0, 0.4, 88.0, 0.85, decay=11.0, sweep=-0.25, attack=0.003)
    add_tone(raw, 0.0, 0.22, 176.0, 0.25, decay=16.0)
    add_noise_burst(raw, rng, 0.0, 0.16, 0.3, 0.02, 0.12, attack=0.004, decay=18.0)
    return apply_peak(raw, -14.0)


def gen_radio_static() -> list[float]:
    rng = random.Random(5214)
    n = int(0.9 * SR)
    raw = [0.0] * n
    x = shaped_noise(rng, n, 0.15, 0.75)
    norm = max(abs(v) for v in x) or 1.0
    for i in range(n):
        u = i / n
        gate = 1.0 if 0.04 < u < 0.3 or 0.42 < u < 0.88 else 0.08
        raw[i] = 0.4 * gate * x[i] / norm
    add_tone(raw, 0.12, 0.2, 1240.0, 0.12, decay=10.0, sweep=0.1)
    return apply_peak(raw, -18.0)


def gen_warm_chime() -> list[float]:
    n = int(1.9 * SR)
    raw = [0.0] * n
    for k, (t0, f, amp) in enumerate([(0.0, 392.0, 0.5), (0.1, 493.9, 0.44),
                                      (0.2, 587.3, 0.4), (0.32, 784.0, 0.3)]):
        add_tone(raw, t0, 1.5, f, amp, decay=3.0, harmonics=((2.0, 0.2),), attack=0.02)
    return apply_peak(raw, -16.0)


def gen_flat_note() -> list[float]:
    n = int(0.9 * SR)
    raw = [0.0] * n
    add_tone(raw, 0.0, 0.8, 246.94, 0.6, decay=3.4, sweep=-0.012, harmonics=((2.0, 0.25), (3.0, 0.1)), attack=0.02)
    add_tone(raw, 0.0, 0.8, 261.6, 0.18, decay=3.4, sweep=-0.014, attack=0.02)
    return apply_peak(raw, -16.5)


def gen_sigh() -> list[float]:
    rng = random.Random(5217)
    n = int(1.0 * SR)
    raw = [0.0] * n
    x = shaped_noise(rng, n, 0.02, 0.22)
    norm = max(abs(v) for v in x) or 1.0
    for i in range(n):
        u = i / n
        env = min(1.0, u / 0.14) * math.exp(-3.0 * max(0.0, u - 0.14))
        raw[i] = 0.6 * env * x[i] / norm
    return apply_peak(raw, -19.0)


def gen_wind_gust() -> list[float]:
    rng = random.Random(5218)
    n = int(2.4 * SR)
    raw = [0.0] * n
    wind = smooth_noise(rng, n, 0.016)
    air = shaped_noise(rng, n, 0.08, 0.35)
    for i in range(n):
        u = i / n
        env = math.sin(math.pi * u) ** 1.3
        t = i / SR
        lfo = 0.7 + 0.3 * math.sin(TAU * 0.8 * t)
        raw[i] += env * (0.85 * wind[i] * lfo + 0.12 * air[i])
    return apply_peak(raw, -18.5)


def main() -> None:
    loops = {
        'ep05-cafe.wav': gen_cafe,
        'ep05-city.wav': gen_city,
        'ep05-office.wav': gen_office,
        'ep05-classroom.wav': gen_classroom,
        'ep05-rooftop.wav': gen_rooftop,
    }
    shots = {
        'ep05-coin-drop.wav': gen_coin_drop,
        'ep05-cash-ding.wav': gen_cash_ding,
        'ep05-whoosh.wav': gen_whoosh,
        'ep05-pop.wav': gen_pop,
        'ep05-tick.wav': gen_tick,
        'ep05-low-pulse.wav': gen_low_pulse,
        'ep05-low-hit.wav': gen_low_hit,
        'ep05-glitch.wav': gen_glitch,
        'ep05-sparkle.wav': gen_sparkle,
        'ep05-chalk.wav': gen_chalk,
        'ep05-calculator.wav': gen_calculator,
        'ep05-door.wav': gen_door,
        'ep05-box-thud.wav': gen_box_thud,
        'ep05-radio-static.wav': gen_radio_static,
        'ep05-warm-chime.wav': gen_warm_chime,
        'ep05-flat-note.wav': gen_flat_note,
        'ep05-sigh.wav': gen_sigh,
        'ep05-wind-gust.wav': gen_wind_gust,
    }
    for name, fn in {**loops, **shots}.items():
        write_wav(name, fn())


if __name__ == '__main__':
    main()
