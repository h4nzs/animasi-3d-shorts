#!/usr/bin/env python3
"""Sintesis ambient langit + SFX orisinal untuk Clip01 (tanpa musik, deterministik).

Semua suara dibuat dari noise tersaring + osilator sederhana (stdlib Python),
lalu ditulis ke public/sfx/clip01-*.wav (22050 Hz, mono, 16-bit PCM).

Pemakaian:
  python3 scripts/gen-clip01-ambient.py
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


# --------------------------------------------------------------------------- #
# Sky ambient loop (12 detik, sejajar durasi audio klip)
# --------------------------------------------------------------------------- #
def gen_sky() -> list[float]:
    rng = random.Random(1201)
    L = int(12.0 * SR)
    X = int(0.8 * SR)
    n = L + X
    raw = [0.0] * n

    wind = smooth_noise(rng, n, 0.03)
    air = smooth_noise(rng, n, 0.18)
    deep = smooth_noise(rng, n, 0.012)
    for i in range(n):
        t = i / SR
        gust = 0.5 + 0.28 * math.sin(TAU * 0.083 * t + 0.4) + 0.18 * math.sin(TAU * 0.19 * t + 1.6)
        g = max(0.14, gust)
        # Desiran angin ketinggian + dengung mesin jet tipis.
        raw[i] += 0.95 * wind[i] * g + 0.14 * air[i] * (0.35 + 0.65 * g) + 0.35 * deep[i]

    # Dengung jet jauh (dua osilator rendah yang berdenyut pelan).
    for i in range(n):
        t = i / SR
        hum = 0.06 * math.sin(TAU * 46.0 * t) + 0.035 * math.sin(TAU * 69.0 * t + 0.6)
        pulse = 0.55 + 0.25 * math.sin(TAU * 0.25 * t + 0.9)
        raw[i] += hum * pulse

    # Kilatan angin tipis supaya loop tidak monoton.
    add_noise_burst(raw, rng, 3.1, 1.4, 0.06, 0.015, 0.09, attack=0.55, decay=1.5)
    add_noise_burst(raw, rng, 8.4, 1.7, 0.055, 0.015, 0.08, attack=0.65, decay=1.3)
    return apply_rms(loopify(raw, L, X), -36.5, -16.0)


# --------------------------------------------------------------------------- #
# Whoosh jet mendekat (1.1 detik)
# --------------------------------------------------------------------------- #
def gen_whoosh() -> list[float]:
    rng = random.Random(1202)
    dur = 1.1
    n = int(dur * SR)
    buf = [0.0] * n

    x = shaped_noise(rng, n, 0.02, 0.45)
    norm = max(abs(v) for v in x) or 1.0
    for i in range(n):
        u = i / n
        # envelope: naik cepat, puncak di ~55%, lalu hilang
        if u < 0.55:
            env = (u / 0.55) ** 1.7
        else:
            env = (1.0 - (u - 0.55) / 0.45) ** 2.2
        whine = 0.18 * math.sin(TAU * (340.0 + 520.0 * u) * (i / SR))
        buf[i] += env * (0.55 * x[i] / norm + whine)

    # Ledakan kecil turbin di puncak pass.
    add_noise_burst(buf, rng, 0.5, 0.6, 0.22, 0.08, 0.75, attack=0.02, decay=4.2)
    return apply_peak(buf, -8.0)


# --------------------------------------------------------------------------- #
# Ledakan tabrakan (2.4 detik)
# --------------------------------------------------------------------------- #
def gen_explosion() -> list[float]:
    rng = random.Random(1203)
    dur = 2.4
    n = int(dur * SR)
    buf = [0.0] * n

    # Boom frekuensi rendah yang turun cepat.
    add_tone(buf, 0.0, 1.5, 68.0, 0.9, decay=2.8, sweep=-0.35, harmonics=((1.5, 0.35), (2.02, 0.2)))
    add_tone(buf, 0.02, 1.2, 120.0, 0.35, decay=4.0, sweep=-0.45)
    # Ledakan broadband awal (crunch).
    add_noise_burst(buf, rng, 0.0, 1.6, 0.95, 0.008, 0.35, attack=0.006, decay=2.5)
    add_noise_burst(buf, rng, 0.02, 0.9, 0.65, 0.05, 0.85, attack=0.004, decay=5.5)
    # Reruntuhan / desis puing setelah ledakan.
    add_noise_burst(buf, rng, 0.35, 1.9, 0.35, 0.012, 0.16, attack=0.12, decay=1.7)
    add_noise_burst(buf, rng, 0.65, 1.4, 0.18, 0.12, 0.55, attack=0.08, decay=2.8)

    # Kilatan logam.
    for t0, f, amp in [(0.05, 980.0, 0.12), (0.14, 1450.0, 0.09), (0.28, 760.0, 0.07)]:
        add_tone(buf, t0, 0.3, f, amp, decay=14.0, sweep=-0.2, harmonics=((2.3, 0.4),))

    return apply_peak(buf, -3.0)


def main() -> None:
    write_wav("clip01-sky.wav", gen_sky())
    write_wav("clip01-whoosh.wav", gen_whoosh())
    write_wav("clip01-explosion.wav", gen_explosion())


if __name__ == "__main__":
    main()
