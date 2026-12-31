#!/usr/bin/env python3
"""Sintesis ambient outpost + SFX orisinal untuk Clip01Loot (tanpa musik, deterministik).

Semua suara dibuat dari noise tersaring + osilator sederhana (stdlib Python),
lalu ditulis ke public/sfx/clip01loot-*.wav (22050 Hz, mono, 16-bit PCM).

Pemakaian:
  python3 scripts/gen-clip01loot-ambient.py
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
        s = math.sin(TAU * f * t + 0.12 * math.sin(TAU * 5.0 * t))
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


def add_click(buf: list[float], start: float, freq: float, amp: float,
              dur: float = 0.05, decay: float = 60.0) -> None:
    i0 = int(start * SR)
    n = int(dur * SR)
    for i in range(n):
        idx = i0 + i
        if idx < 0 or idx >= len(buf):
            continue
        t = i / SR
        env = math.exp(-decay * t)
        s = math.sin(TAU * freq * t) + 0.45 * math.sin(TAU * freq * 2.37 * t)
        buf[idx] += amp * env * s


# --------------------------------------------------------------------------- #
# Ambient outpost gurun (12 detik, loop; angin + hum jauh jauh)
# --------------------------------------------------------------------------- #
def gen_camp() -> list[float]:
    rng = random.Random(1301)
    L = int(12.0 * SR)
    X = int(0.9 * SR)
    n = L + X
    raw = [0.0] * n

    wind = smooth_noise(rng, n, 0.024)
    grit = smooth_noise(rng, n, 0.12)
    low = smooth_noise(rng, n, 0.008)
    for i in range(n):
        t = i / SR
        gust = 0.5 + 0.3 * math.sin(TAU * 0.071 * t + 0.2) + 0.16 * math.sin(TAU * 0.17 * t + 1.9)
        g = max(0.16, gust)
        raw[i] += 0.95 * wind[i] * g + 0.12 * grit[i] * (0.3 + 0.7 * g) + 0.32 * low[i]

    # Hum generator/mesin jauh yang samar.
    for i in range(n):
        t = i / SR
        hum = 0.05 * math.sin(TAU * 54.0 * t) + 0.03 * math.sin(TAU * 81.0 * t + 0.8)
        raw[i] += hum * (0.6 + 0.22 * math.sin(TAU * 0.21 * t))
    add_noise_burst(raw, rng, 2.4, 1.5, 0.05, 0.012, 0.075, attack=0.6, decay=1.4)
    add_noise_burst(raw, rng, 7.8, 1.8, 0.05, 0.012, 0.07, attack=0.7, decay=1.2)
    return apply_rms(loopify(raw, L, X), -36.5, -16.0)


# --------------------------------------------------------------------------- #
# Rummage peti logam (0.9 detik)
# --------------------------------------------------------------------------- #
def gen_rustle() -> list[float]:
    rng = random.Random(1302)
    dur = 0.9
    n = int(dur * SR)
    buf = [0.0] * n
    # Gesekan kain/foam + logam.
    add_noise_burst(buf, rng, 0.0, 0.85, 0.35, 0.03, 0.42, attack=0.06, decay=2.0)
    add_noise_burst(buf, rng, 0.12, 0.4, 0.18, 0.12, 0.75, attack=0.02, decay=6.0)
    add_noise_burst(buf, rng, 0.45, 0.35, 0.15, 0.15, 0.7, attack=0.02, decay=5.0)
    for t0, f, a in [(0.16, 1520.0, 0.11), (0.31, 980.0, 0.09), (0.58, 1310.0, 0.1)]:
        add_click(buf, t0, f, a, dur=0.11, decay=34.0)
    return apply_peak(buf, -9.0)


# --------------------------------------------------------------------------- #
# Cocking senapan (0.75 detik): klik, slide, klik
# --------------------------------------------------------------------------- #
def gen_rack() -> list[float]:
    rng = random.Random(1303)
    dur = 0.75
    n = int(dur * SR)
    buf = [0.0] * n
    add_click(buf, 0.02, 1240.0, 0.5, dur=0.08, decay=55.0)
    add_click(buf, 0.05, 640.0, 0.35, dur=0.1, decay=38.0)
    # slide logam
    i0 = int(0.14 * SR)
    slide_n = int(0.22 * SR)
    slide = shaped_noise(rng, slide_n, 0.18, 0.7)
    norm = max(abs(v) for v in slide) or 1.0
    for i in range(slide_n):
        idx = i0 + i
        if idx < n:
            t = i / slide_n
            env = math.sin(math.pi * t) ** 0.7
            buf[idx] += 0.28 * env * slide[i] / norm
    add_click(buf, 0.42, 880.0, 0.55, dur=0.12, decay=40.0)
    add_click(buf, 0.44, 1760.0, 0.22, dur=0.1, decay=55.0)
    return apply_peak(buf, -6.0)


# --------------------------------------------------------------------------- #
# Jet menukik (2.1 detik): whine makin tinggi + whoosh Doppler
# --------------------------------------------------------------------------- #
def gen_jet() -> list[float]:
    rng = random.Random(1304)
    dur = 2.1
    n = int(dur * SR)
    buf = [0.0] * n
    noise = shaped_noise(rng, n, 0.015, 0.5)
    norm = max(abs(v) for v in noise) or 1.0
    phase = 0.0
    for i in range(n):
        u = i / n
        # mendekat lalu lewat: swell puncak di u~0.86
        if u < 0.86:
            env = (u / 0.86) ** 2.6
        else:
            env = ((1.0 - u) / 0.14) ** 1.4
        f = 190.0 + 720.0 * (u ** 2.4)
        phase += TAU * f / SR
        turbine = 0.18 * math.sin(phase) + 0.07 * math.sin(2 * phase + 0.4)
        buf[i] += env * (0.62 * noise[i] / norm + turbine)
    add_noise_burst(buf, rng, 1.55, 0.55, 0.35, 0.05, 0.8, attack=0.03, decay=4.0)
    return apply_peak(buf, -6.0)


# --------------------------------------------------------------------------- #
# Ledakan gedung + runtuhan (3.2 detik)
# --------------------------------------------------------------------------- #
def gen_impact() -> list[float]:
    rng = random.Random(1305)
    dur = 3.2
    n = int(dur * SR)
    buf = [0.0] * n
    # Boom utama
    add_tone(buf, 0.0, 1.8, 62.0, 0.95, decay=2.4, sweep=-0.38, harmonics=((1.5, 0.38), (2.03, 0.22)))
    add_tone(buf, 0.02, 1.5, 104.0, 0.42, decay=3.6, sweep=-0.48)
    # Crunch broadband + tail puing
    add_noise_burst(buf, rng, 0.0, 2.0, 1.0, 0.006, 0.32, attack=0.005, decay=2.1)
    add_noise_burst(buf, rng, 0.01, 1.1, 0.7, 0.04, 0.85, attack=0.003, decay=4.8)
    add_noise_burst(buf, rng, 0.35, 2.5, 0.42, 0.01, 0.16, attack=0.1, decay=1.5)
    add_noise_burst(buf, rng, 0.85, 2.0, 0.24, 0.1, 0.55, attack=0.06, decay=2.6)
    # Runtuhan bertahap
    for t0 in (0.55, 0.95, 1.3, 1.7, 2.1):
        add_noise_burst(buf, rng, t0, 0.65, 0.22, 0.02, 0.28, attack=0.04, decay=4.5)
    # Pecahan kaca / logam
    for t0, f, amp in [
        (0.06, 1040.0, 0.14), (0.14, 1560.0, 0.1), (0.26, 780.0, 0.08),
        (0.52, 1320.0, 0.07), (0.88, 940.0, 0.06), (1.24, 1720.0, 0.05),
    ]:
        add_tone(buf, t0, 0.5, f, amp, decay=12.0, sweep=-0.18, harmonics=((2.2, 0.35),))
    return apply_peak(buf, -2.5)


def main() -> None:
    write_wav("clip01loot-camp.wav", gen_camp())
    write_wav("clip01loot-rustle.wav", gen_rustle())
    write_wav("clip01loot-rack.wav", gen_rack())
    write_wav("clip01loot-jet.wav", gen_jet())
    write_wav("clip01loot-impact.wav", gen_impact())


if __name__ == "__main__":
    main()
