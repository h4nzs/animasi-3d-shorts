#!/usr/bin/env python3
"""Sintesis ambient + SFX orisinal untuk EP04 (tanpa musik, deterministik).

Semua suara dibuat dari noise tersaring + osilator sederhana (stdlib Python),
lalu ditulis ke public/sfx/ep04-*.wav (22050 Hz, mono, 16-bit PCM).

Pemakaian:
  python3 scripts/gen-ep04-ambient.py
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
        x = rng.uniform(-1.0, 1.0)
        y += a * (x - y)
        out[i] = y
    return out


def shaped_noise(rng: random.Random, n: int, cut_lo: float, cut_hi: float) -> list[float]:
    hi = smooth_noise(rng, n, cut_hi)
    lo = smooth_noise(rng, n, cut_lo)
    return [h - l for h, l in zip(hi, lo)]


def rms(xs: list[float]) -> float:
    if not xs:
        return 0.0
    return math.sqrt(sum(v * v for v in xs) / len(xs))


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


def add_tone(buf: list[float], start: float, dur: float, freq: float, amp: float,
             decay: float = 4.0, sweep: float = 0.0, harmonics: tuple[float, ...] = (),
             attack: float = 0.006) -> None:
    i0 = int(start * SR)
    n = int(dur * SR)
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


def add_noise_burst(buf: list[float], rng: random.Random, start: float, dur: float,
                    amp: float, cut_lo: float, cut_hi: float, attack: float = 0.02,
                    decay: float = 5.0) -> None:
    i0 = int(start * SR)
    n = int(dur * SR)
    if n <= 0:
        return
    x = shaped_noise(rng, n, cut_lo, cut_hi)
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
# Ambient loops
# --------------------------------------------------------------------------- #

def gen_library() -> list[float]:
    """Perpustakaan tua: room tone hangat, jam dinding, kertas, kayu berderit."""
    rng = random.Random(4101)
    L = int(14.0 * SR)
    X = int(0.9 * SR)
    n = L + X
    raw = [0.0] * n
    room = smooth_noise(rng, n, 0.022)
    air = smooth_noise(rng, n, 0.09)
    for i in range(n):
        t = i / SR
        raw[i] += 0.9 * room[i] + 0.07 * air[i] + 0.02 * math.sin(TAU * 50.0 * t)
    for k in range(14):
        t0 = 0.18 + k * 1.0
        freq = 1680.0 if k % 2 == 0 else 1360.0
        add_tone(raw, t0, 0.04, freq, 0.075, decay=85.0)
        add_noise_burst(raw, rng, t0, 0.016, 0.04, 0.35, 0.95, attack=0.001, decay=130.0)
    add_noise_burst(raw, rng, 4.9, 0.42, 0.13, 0.22, 0.85, attack=0.05, decay=8.0)
    add_noise_burst(raw, rng, 11.3, 0.36, 0.1, 0.25, 0.9, attack=0.04, decay=9.0)
    add_tone(raw, 8.2, 0.5, 210.0, 0.06, decay=9.0, sweep=-0.22)
    return apply_rms(loopify(raw, L, X), -37.0, -17.0)


def gen_classroom() -> list[float]:
    """Kelas kosong siang: room tone, angin jendela samar, burung jauh."""
    rng = random.Random(4102)
    L = int(14.0 * SR)
    X = int(0.9 * SR)
    n = L + X
    raw = [0.0] * n
    room = smooth_noise(rng, n, 0.03)
    air = shaped_noise(rng, n, 0.02, 0.14)
    for i in range(n):
        t = i / SR
        gust = 0.6 + 0.25 * math.sin(TAU * 0.08 * t + 0.4) + 0.15 * math.sin(TAU * 0.17 * t)
        raw[i] += 0.85 * room[i] + 0.22 * air[i] * max(0.2, gust)
    for t0, base in [(2.1, 3600.0), (5.7, 4100.0), (9.4, 3300.0), (12.2, 3900.0)]:
        for k in range(2):
            add_tone(raw, t0 + k * 0.07, 0.05, base * (0.94 + 0.12 * rng.random()), 0.13,
                     decay=40.0, sweep=0.18)
    for k in range(13):
        add_tone(raw, 0.3 + k * 1.0, 0.035, 1520.0 if k % 2 else 1840.0, 0.055, decay=90.0)
    return apply_rms(loopify(raw, L, X), -37.5, -17.0)


def gen_dream() -> list[float]:
    """Ruang mimpi: desiran kosong, pad halus samar, shimmer tinggi."""
    rng = random.Random(4103)
    L = int(14.0 * SR)
    X = int(0.9 * SR)
    n = L + X
    raw = [0.0] * n
    wash = smooth_noise(rng, n, 0.014)
    air = shaped_noise(rng, n, 0.05, 0.4)
    for i in range(n):
        t = i / SR
        swell = 0.65 + 0.25 * math.sin(TAU * 0.06 * t) + 0.1 * math.sin(TAU * 0.13 * t + 1.0)
        raw[i] += 0.8 * wash[i] * swell + 0.14 * air[i] * (0.5 + 0.5 * swell)
        raw[i] += 0.05 * math.sin(TAU * 110.0 * t) + 0.03 * math.sin(TAU * 164.8 * t + 0.8)
    for t0, f, amp in [(1.8, 1760.0, 0.05), (4.6, 2217.0, 0.04), (8.1, 1975.0, 0.045),
                       (11.2, 2637.0, 0.035)]:
        add_tone(raw, t0, 0.9, f, amp, decay=2.0, attack=0.25)
    return apply_rms(loopify(raw, L, X), -38.0, -18.0)


def gen_city() -> list[float]:
    """Trotoar kota siang: lalu lintas jauh, murmur kerumunan, klakson samar."""
    rng = random.Random(4104)
    L = int(14.0 * SR)
    X = int(0.9 * SR)
    n = L + X
    raw = [0.0] * n
    rumble = smooth_noise(rng, n, 0.016)
    murmur = shaped_noise(rng, n, 0.015, 0.16)
    air = smooth_noise(rng, n, 0.1)
    for i in range(n):
        t = i / SR
        swell = 0.7 + 0.2 * math.sin(TAU * 0.07 * t + 0.5) + 0.1 * math.sin(TAU * 0.21 * t)
        crowd = 0.55 + 0.25 * math.sin(TAU * 0.33 * t + 1.0) + 0.2 * math.sin(TAU * 0.71 * t)
        raw[i] += 0.62 * rumble[i] * swell + 0.5 * murmur[i] * max(0.15, crowd) + 0.1 * air[i]
    for t0, dur, amp in [(2.4, 2.0, 0.24), (7.6, 2.4, 0.2), (11.8, 1.6, 0.16)]:
        i0 = int(t0 * SR)
        m = int(dur * SR)
        x = shaped_noise(rng, m, 0.03, 0.2)
        norm = max(abs(v) for v in x) or 1.0
        for i in range(m):
            if i0 + i >= n:
                break
            u = i / m
            raw[i0 + i] += amp * math.sin(math.pi * u) ** 2 * x[i] / norm
    # Klakson/siren jauh (halus).
    add_tone(raw, 5.2, 0.9, 520.0, 0.05, decay=1.4, sweep=-0.12, attack=0.3)
    add_tone(raw, 9.1, 0.7, 610.0, 0.04, decay=1.8, sweep=0.08, attack=0.25)
    return apply_rms(loopify(raw, L, X), -36.5, -17.0)


def gen_cafe() -> list[float]:
    rng = random.Random(4105)
    L = int(14.0 * SR)
    X = int(0.9 * SR)
    n = L + X
    raw = [0.0] * n
    room = smooth_noise(rng, n, 0.05)
    murmur = shaped_noise(rng, n, 0.01, 0.12)
    air = smooth_noise(rng, n, 0.25)
    for i in range(n):
        t = i / SR
        m = (0.55 + 0.2 * math.sin(TAU * 0.31 * t) + 0.15 * math.sin(TAU * 0.77 * t + 1.0)
             + 0.1 * math.sin(TAU * 1.43 * t + 0.5))
        raw[i] += 0.45 * room[i] + 0.9 * murmur[i] * max(0.1, m) + 0.06 * air[i]
    for t0, f, amp in [(1.8, 2350.0, 0.16), (5.4, 2820.0, 0.13), (9.7, 2200.0, 0.15)]:
        add_tone(raw, t0, 0.4, f, amp, decay=19.0, harmonics=((2.76, 0.35),))
        add_tone(raw, t0 + 0.01, 0.24, f * 1.52, amp * 0.4, decay=26.0)
    add_noise_burst(raw, rng, 11.8, 0.32, 0.09, 0.08, 0.3, attack=0.03, decay=7.0)
    return apply_rms(loopify(raw, L, X), -37.5, -17.0)


def gen_night() -> list[float]:
    """Jalan kota malam: dengung neon, lalu lintas jauh, tetesan."""
    rng = random.Random(4106)
    L = int(14.0 * SR)
    X = int(0.9 * SR)
    n = L + X
    raw = [0.0] * n
    rumble = smooth_noise(rng, n, 0.013)
    air = smooth_noise(rng, n, 0.07)
    for i in range(n):
        t = i / SR
        swell = 0.72 + 0.18 * math.sin(TAU * 0.06 * t + 0.3) + 0.1 * math.sin(TAU * 0.16 * t)
        raw[i] += 0.78 * rumble[i] * swell + 0.09 * air[i]
        raw[i] += 0.028 * math.sin(TAU * 100.0 * t) + 0.012 * math.sin(TAU * 200.0 * t + 0.4)
    for _ in range(9):
        t0 = rng.uniform(0.2, L / SR - 0.3)
        add_tone(raw, t0, 0.04, rng.uniform(1500.0, 2600.0), 0.06, decay=80.0, attack=0.001)
    add_noise_burst(raw, rng, 3.6, 1.8, 0.14, 0.02, 0.09, attack=0.7, decay=1.5)
    add_noise_burst(raw, rng, 9.5, 1.5, 0.11, 0.02, 0.08, attack=0.6, decay=1.6)
    return apply_rms(loopify(raw, L, X), -37.5, -18.0)


# --------------------------------------------------------------------------- #
# One-shot SFX
# --------------------------------------------------------------------------- #

def gen_scale_ting() -> list[float]:
    n = int(1.6 * SR)
    raw = [0.0] * n
    add_tone(raw, 0.0, 1.4, 1568.0, 0.6, decay=3.2, harmonics=((2.0, 0.4), (2.76, 0.28), (5.4, 0.1)))
    add_tone(raw, 0.01, 1.0, 2349.3, 0.25, decay=4.5)
    add_tone(raw, 0.03, 0.8, 3136.0, 0.14, decay=6.0)
    return apply_peak(raw, -15.0)


def gen_scale_creak() -> list[float]:
    rng = random.Random(4202)
    n = int(1.15 * SR)
    raw = [0.0] * n
    for i in range(n):
        t = i / SR
        u = t / 1.15
        env = math.sin(math.pi * u) ** 1.2
        f = 190.0 + 50.0 * math.sin(TAU * 1.7 * t) + 25.0 * u
        s = math.sin(TAU * f * t) + 0.4 * math.sin(TAU * 2.3 * f * t)
        raw[i] += 0.3 * env * s * (0.7 + 0.3 * math.sin(TAU * 9.0 * t))
    add_noise_burst(raw, rng, 0.05, 0.9, 0.2, 0.03, 0.15, attack=0.15, decay=1.8)
    return apply_peak(raw, -17.0)


def gen_scale_tilt() -> list[float]:
    rng = random.Random(4203)
    n = int(1.25 * SR)
    raw = [0.0] * n
    add_tone(raw, 0.0, 0.7, 150.0, 0.35, decay=6.0, sweep=-0.25)
    add_noise_burst(raw, rng, 0.03, 0.7, 0.22, 0.02, 0.14, attack=0.12, decay=2.5)
    add_tone(raw, 0.72, 0.45, 240.0, 0.75, decay=12.0, sweep=-0.3)
    add_tone(raw, 0.72, 0.35, 118.0, 0.45, decay=15.0)
    add_noise_burst(raw, rng, 0.72, 0.12, 0.28, 0.05, 0.3, attack=0.004, decay=24.0)
    return apply_peak(raw, -14.0)


def gen_page_flip() -> list[float]:
    rng = random.Random(4204)
    n = int(0.62 * SR)
    raw = [0.0] * n
    add_noise_burst(raw, rng, 0.02, 0.35, 0.7, 0.18, 0.85, attack=0.05, decay=6.5)
    add_noise_burst(raw, rng, 0.16, 0.24, 0.4, 0.3, 0.95, attack=0.02, decay=10.0)
    add_noise_burst(raw, rng, 0.42, 0.1, 0.25, 0.08, 0.3, attack=0.004, decay=22.0)
    return apply_peak(raw, -16.0)


def gen_low_hit() -> list[float]:
    rng = random.Random(4205)
    n = int(1.1 * SR)
    raw = [0.0] * n
    add_tone(raw, 0.0, 0.95, 52.0, 0.95, decay=5.2, sweep=-0.25, attack=0.004)
    add_tone(raw, 0.0, 0.5, 104.0, 0.3, decay=9.0)
    add_noise_burst(raw, rng, 0.0, 0.3, 0.3, 0.01, 0.07, attack=0.006, decay=12.0)
    return apply_peak(raw, -12.5)


def gen_low_pulse() -> list[float]:
    n = int(1.7 * SR)
    raw = [0.0] * n
    for start, dur, f, amp in [(0.02, 0.8, 46.0, 0.7), (0.72, 0.9, 42.0, 0.55)]:
        i0 = int(start * SR)
        m = int(dur * SR)
        for i in range(m):
            if i0 + i >= n:
                break
            t = i / SR
            u = i / m
            env = math.sin(math.pi * min(1.0, u * 1.3)) ** 1.5
            s = math.sin(TAU * f * t) + 0.3 * math.sin(TAU * 2 * f * t)
            raw[i0 + i] += amp * env * s
    return apply_peak(raw, -15.5)


def gen_pop() -> list[float]:
    n = int(0.28 * SR)
    raw = [0.0] * n
    add_tone(raw, 0.0, 0.2, 520.0, 0.8, decay=20.0, sweep=-0.55, attack=0.002)
    add_tone(raw, 0.0, 0.12, 1040.0, 0.25, decay=28.0, sweep=-0.4)
    return apply_peak(raw, -15.0)


def gen_sparkle() -> list[float]:
    n = int(1.35 * SR)
    raw = [0.0] * n
    for k, (t0, f) in enumerate([(0.0, 1318.5), (0.1, 1760.0), (0.2, 2217.0), (0.31, 2637.0)]):
        add_tone(raw, t0, 0.9, f, 0.34 - k * 0.05, decay=4.0, harmonics=((2.0, 0.18),))
    return apply_peak(raw, -17.0)


def gen_chalk() -> list[float]:
    rng = random.Random(4208)
    n = int(0.72 * SR)
    raw = [0.0] * n
    for t0, dur, amp in [(0.02, 0.1, 0.8), (0.2, 0.34, 0.65)]:
        i0 = int(t0 * SR)
        m = int(dur * SR)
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


def gen_hollow_wind() -> list[float]:
    rng = random.Random(4209)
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
    return apply_peak(raw, -18.0)


def gen_rumble() -> list[float]:
    rng = random.Random(4210)
    n = int(1.7 * SR)
    raw = [0.0] * n
    deep = smooth_noise(rng, n, 0.006)
    for i in range(n):
        u = i / n
        env = min(1.0, u / 0.12) * math.exp(-2.4 * max(0.0, u - 0.12))
        raw[i] += (0.9 * deep[i] + 0.12 * math.sin(TAU * 38.0 * i / SR)) * env
    add_noise_burst(raw, rng, 0.02, 0.5, 0.2, 0.01, 0.05, attack=0.02, decay=5.0)
    return apply_peak(raw, -15.0)


def gen_heartbeat() -> list[float]:
    n = int(1.35 * SR)
    raw = [0.0] * n
    for base in (0.04, 0.72):
        for offset, amp, f in ((0.0, 0.95, 62.0), (0.17, 0.62, 52.0)):
            add_tone(raw, base + offset, 0.2, f, amp, decay=17.0, sweep=-0.18, attack=0.004)
            add_tone(raw, base + offset, 0.12, f * 2.0, amp * 0.22, decay=22.0, attack=0.003)
    return apply_peak(raw, -15.0)


def gen_mug_clink() -> list[float]:
    n = int(0.55 * SR)
    raw = [0.0] * n
    add_tone(raw, 0.02, 0.42, 2380.0, 0.7, decay=15.0, harmonics=((2.76, 0.4), (5.1, 0.16)))
    add_tone(raw, 0.035, 0.28, 3650.0, 0.3, decay=20.0)
    add_noise_burst(raw, random.Random(4211), 0.02, 0.04, 0.22, 0.4, 0.95, attack=0.001, decay=90.0)
    return apply_peak(raw, -16.0)


def gen_chair_creak() -> list[float]:
    rng = random.Random(4212)
    n = int(0.85 * SR)
    raw = [0.0] * n
    for i in range(n):
        t = i / SR
        u = t / 0.85
        env = math.sin(math.pi * u) ** 1.5
        f = 260.0 + 40.0 * math.sin(TAU * 2.4 * t)
        raw[i] += 0.3 * env * (math.sin(TAU * f * t) + 0.3 * math.sin(TAU * 2.9 * f * t))
    add_noise_burst(raw, rng, 0.02, 0.6, 0.15, 0.04, 0.2, attack=0.1, decay=2.0)
    return apply_peak(raw, -17.5)


def gen_glitch() -> list[float]:
    rng = random.Random(4213)
    n = int(0.55 * SR)
    raw = [0.0] * n
    for t0, dur, f in [(0.0, 0.07, 880.0), (0.09, 0.05, 440.0), (0.16, 0.09, 1320.0),
                       (0.28, 0.05, 330.0), (0.36, 0.08, 990.0)]:
        i0 = int(t0 * SR)
        m = int(dur * SR)
        for i in range(m):
            if i0 + i >= n:
                break
            t = i / SR
            raw[i0 + i] += 0.35 * math.sin(TAU * f * t) * (0.6 + 0.4 * math.sin(TAU * 60.0 * t))
        add_noise_burst(raw, rng, t0, dur, 0.2, 0.3, 0.9, attack=0.002, decay=18.0)
    return apply_peak(raw, -17.0)


def gen_flat_note() -> list[float]:
    n = int(0.9 * SR)
    raw = [0.0] * n
    add_tone(raw, 0.0, 0.8, 246.94, 0.6, decay=3.4, sweep=-0.012,
             harmonics=((2.0, 0.25), (3.0, 0.1)), attack=0.02)
    add_tone(raw, 0.0, 0.8, 261.6, 0.18, decay=3.4, sweep=-0.014, attack=0.02)
    return apply_peak(raw, -16.5)


def gen_warm_chime() -> list[float]:
    n = int(1.9 * SR)
    raw = [0.0] * n
    for k, (t0, f, amp) in enumerate([(0.0, 392.0, 0.5), (0.1, 493.9, 0.44),
                                      (0.2, 587.3, 0.4), (0.32, 784.0, 0.3)]):
        add_tone(raw, t0, 1.5, f, amp, decay=3.0, harmonics=((2.0, 0.2),), attack=0.02)
    return apply_peak(raw, -16.0)


def gen_tick() -> list[float]:
    n = int(0.3 * SR)
    raw = [0.0] * n
    add_tone(raw, 0.01, 0.18, 1180.0, 0.7, decay=36.0, attack=0.002)
    add_tone(raw, 0.05, 0.14, 1570.0, 0.4, decay=44.0, attack=0.002)
    return apply_peak(raw, -17.0)


def gen_click() -> list[float]:
    rng = random.Random(4217)
    n = int(0.22 * SR)
    raw = [0.0] * n
    add_tone(raw, 0.0, 0.15, 300.0, 0.8, decay=55.0, sweep=-0.35, attack=0.001)
    add_noise_burst(raw, rng, 0.0, 0.03, 0.35, 0.3, 0.9, attack=0.001, decay=80.0)
    return apply_peak(raw, -16.0)


def gen_sigh() -> list[float]:
    rng = random.Random(4218)
    n = int(1.0 * SR)
    raw = [0.0] * n
    x = shaped_noise(rng, n, 0.02, 0.22)
    norm = max(abs(v) for v in x) or 1.0
    for i in range(n):
        u = i / n
        env = min(1.0, u / 0.14) * math.exp(-3.0 * max(0.0, u - 0.14))
        raw[i] = 0.6 * env * x[i] / norm
    return apply_peak(raw, -19.0)


def gen_radio_static() -> list[float]:
    rng = random.Random(4219)
    n = int(0.9 * SR)
    raw = [0.0] * n
    x = shaped_noise(rng, n, 0.15, 0.75)
    norm = max(abs(v) for v in x) or 1.0
    for i in range(n):
        u = i / n
        gate = 1.0 if 0.04 < u < 0.3 or 0.42 < u < 0.88 else 0.08
        raw[i] = 0.4 * gate * x[i] / norm
    add_tone(raw, 0.12, 0.2, 1240.0, 0.12, decay=10.0, sweep=0.1)
    add_tone(raw, 0.6, 0.16, 980.0, 0.1, decay=12.0, sweep=-0.08)
    return apply_peak(raw, -17.5)


def gen_pencil_stop() -> list[float]:
    rng = random.Random(4220)
    n = int(0.45 * SR)
    raw = [0.0] * n
    add_noise_burst(raw, rng, 0.0, 0.2, 0.6, 0.25, 0.9, attack=0.02, decay=4.0)
    add_noise_burst(raw, rng, 0.16, 0.05, 0.5, 0.08, 0.35, attack=0.002, decay=40.0)
    return apply_peak(raw, -17.0)


def main() -> None:
    write_wav("ep04-library.wav", gen_library())
    write_wav("ep04-classroom.wav", gen_classroom())
    write_wav("ep04-dream.wav", gen_dream())
    write_wav("ep04-city.wav", gen_city())
    write_wav("ep04-cafe.wav", gen_cafe())
    write_wav("ep04-night.wav", gen_night())
    write_wav("ep04-scale-ting.wav", gen_scale_ting())
    write_wav("ep04-scale-creak.wav", gen_scale_creak())
    write_wav("ep04-scale-tilt.wav", gen_scale_tilt())
    write_wav("ep04-page-flip.wav", gen_page_flip())
    write_wav("ep04-low-hit.wav", gen_low_hit())
    write_wav("ep04-low-pulse.wav", gen_low_pulse())
    write_wav("ep04-pop.wav", gen_pop())
    write_wav("ep04-sparkle.wav", gen_sparkle())
    write_wav("ep04-chalk.wav", gen_chalk())
    write_wav("ep04-hollow-wind.wav", gen_hollow_wind())
    write_wav("ep04-rumble.wav", gen_rumble())
    write_wav("ep04-heartbeat.wav", gen_heartbeat())
    write_wav("ep04-mug-clink.wav", gen_mug_clink())
    write_wav("ep04-chair-creak.wav", gen_chair_creak())
    write_wav("ep04-glitch.wav", gen_glitch())
    write_wav("ep04-flat-note.wav", gen_flat_note())
    write_wav("ep04-warm-chime.wav", gen_warm_chime())
    write_wav("ep04-tick.wav", gen_tick())
    write_wav("ep04-click.wav", gen_click())
    write_wav("ep04-sigh.wav", gen_sigh())
    write_wav("ep04-radio-static.wav", gen_radio_static())
    write_wav("ep04-pencil-stop.wav", gen_pencil_stop())


if __name__ == "__main__":
    main()
