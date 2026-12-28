#!/usr/bin/env python3
"""Sintesis ambient + SFX orisinal untuk EP02 (tanpa musik, deterministik).

Semua suara dibuat dari noise tersaring + osilator sederhana (stdlib Python),
lalu ditulis ke public/sfx/ep02-*.wav (22050 Hz, mono, 16-bit PCM).

Pemakaian:
  python3 scripts/gen-ep02-ambient.py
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
    """White noise yang dilewatkan low-pass satu-pole (cutoff 0..1)."""
    out = [0.0] * n
    y = 0.0
    a = clamp(cutoff, 0.0001, 1.0)
    for i in range(n):
        x = rng.uniform(-1.0, 1.0)
        y += a * (x - y)
        out[i] = y
    return out


def shaped_noise(rng: random.Random, n: int, cut_lo: float, cut_hi: float) -> list[float]:
    """Band-limited noise kasar: lowpass(cut_hi) - lowpass(cut_lo)."""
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
    """Lipat raw (panjang loop_len + xfade) menjadi loop mulus tanpa klik."""
    assert len(raw) >= loop_len + xfade
    out = raw[:loop_len]
    for i in range(xfade):
        t = i / xfade
        out[i] = raw[loop_len + i] * (1.0 - t) + raw[i] * t
    return out


def add_tone(buf: list[float], start: float, dur: float, freq: float, amp: float,
             decay: float = 4.0, sweep: float = 0.0, harmonics: tuple[float, ...] = ()) -> None:
    i0 = int(start * SR)
    n = int(dur * SR)
    for i in range(n):
        idx = i0 + i
        if idx < 0 or idx >= len(buf):
            continue
        t = i / SR
        f = freq * (1.0 + sweep * (t / max(dur, 1e-4)))
        env = math.exp(-decay * t) * min(1.0, t / 0.006)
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

def gen_classroom() -> list[float]:
    rng = random.Random(101)
    L = int(12.0 * SR)
    X = int(0.8 * SR)
    n = L + X
    raw = [0.0] * n

    hum = smooth_noise(rng, n, 0.012)
    air = smooth_noise(rng, n, 0.22)
    for i in range(n):
        t = i / SR
        raw[i] += 0.55 * hum[i] + 0.12 * air[i]
        raw[i] += 0.10 * math.sin(TAU * 60.0 * t) + 0.05 * math.sin(TAU * 120.0 * t + 0.4)
        raw[i] += 0.025 * math.sin(TAU * 100.0 * t) * (0.7 + 0.3 * math.sin(TAU * 0.11 * t))

    # Jam dinding: tik halus tiap 1 detik.
    for k in range(12):
        t0 = 0.28 + k * 1.0
        add_tone(raw, t0, 0.05, 1650.0, 0.11, decay=70.0)
        add_noise_burst(raw, rng, t0, 0.02, 0.06, 0.3, 0.95, attack=0.001, decay=120.0)

    # Kertas / kursi samar.
    add_noise_burst(raw, rng, 3.15, 0.42, 0.07, 0.18, 0.65, attack=0.12, decay=4.5)
    add_noise_burst(raw, rng, 7.62, 0.28, 0.06, 0.08, 0.35, attack=0.05, decay=6.5)
    add_noise_burst(raw, rng, 10.4, 0.5, 0.06, 0.16, 0.6, attack=0.16, decay=4.0)
    return apply_rms(loopify(raw, L, X), -38.0, -18.0)


def gen_park() -> list[float]:
    rng = random.Random(202)
    L = int(14.0 * SR)
    X = int(0.9 * SR)
    n = L + X
    raw = [0.0] * n

    wind = smooth_noise(rng, n, 0.028)
    leaves = smooth_noise(rng, n, 0.35)
    air = smooth_noise(rng, n, 0.08)
    for i in range(n):
        t = i / SR
        gust = 0.55 + 0.25 * math.sin(TAU * 0.071 * t + 0.3) + 0.2 * math.sin(TAU * 0.137 * t + 1.1)
        flutter = 0.5 + 0.5 * math.sin(TAU * 0.19 * t + 1.7)
        raw[i] += 0.85 * wind[i] * max(0.15, gust) + 0.10 * leaves[i] * (0.4 + 0.6 * flutter) + 0.18 * air[i]

    # Burung-burung kecil (chirp pendek, jauh).
    birds = [(0.85, 4200.0, 3, 0.075), (2.35, 3600.0, 2, 0.09), (4.15, 4800.0, 4, 0.052),
             (5.8, 3900.0, 2, 0.085), (8.65, 4400.0, 3, 0.065), (10.55, 3500.0, 2, 0.09),
             (12.35, 4100.0, 3, 0.07)]
    for t0, base, count, gap in birds:
        for k in range(count):
            f = base * (0.92 + 0.16 * rng.random())
            add_tone(raw, t0 + k * gap, 0.055, f, 0.22, decay=38.0, sweep=0.22)
            add_tone(raw, t0 + k * gap + 0.045, 0.04, f * 1.12, 0.12, decay=48.0, sweep=-0.12)
    # Daun tertiup.
    add_noise_burst(raw, rng, 6.35, 0.9, 0.08, 0.12, 0.55, attack=0.3, decay=2.2)
    add_noise_burst(raw, rng, 11.2, 0.75, 0.07, 0.15, 0.6, attack=0.25, decay=2.5)
    return apply_rms(loopify(raw, L, X), -36.5, -17.0)


def gen_city() -> list[float]:
    rng = random.Random(303)
    L = int(14.0 * SR)
    X = int(0.9 * SR)
    n = L + X
    raw = [0.0] * n

    rumble = smooth_noise(rng, n, 0.016)
    air = smooth_noise(rng, n, 0.12)
    for i in range(n):
        t = i / SR
        swell = 0.72 + 0.18 * math.sin(TAU * 0.083 * t + 0.6) + 0.1 * math.sin(TAU * 0.21 * t)
        raw[i] += 0.95 * rumble[i] * swell + 0.22 * air[i] * (0.7 + 0.3 * math.sin(TAU * 0.12 * t + 2.0))

    # Dua mobil lewat (whoosh).
    for t0, dur, amp, lo, hi in [(1.7, 2.2, 0.5, 0.045, 0.28), (8.2, 2.6, 0.42, 0.035, 0.22)]:
        i0 = int(t0 * SR)
        m = int(dur * SR)
        x = shaped_noise(rng, m, lo, hi)
        norm = max(abs(v) for v in x) or 1.0
        for i in range(m):
            idx = i0 + i
            if idx >= n:
                break
            u = i / m
            env = math.sin(math.pi * u) ** 2 * (0.75 + 0.25 * math.sin(math.pi * u * 1.0))
            raw[idx] += amp * env * x[i] / norm

    # Klakson jauh samar.
    add_tone(raw, 10.15, 0.26, 330.0, 0.12, decay=3.0, harmonics=((2.0, 0.3), (3.0, 0.12)))
    add_tone(raw, 10.15, 0.26, 392.0, 0.08, decay=3.0)
    # Langkah / aktivitas jauh.
    add_noise_burst(raw, rng, 4.8, 0.5, 0.1, 0.06, 0.3, attack=0.15, decay=3.0)
    return apply_rms(loopify(raw, L, X), -36.0, -16.0)


def gen_cemetery() -> list[float]:
    rng = random.Random(404)
    L = int(16.0 * SR)
    X = int(1.0 * SR)
    n = L + X
    raw = [0.0] * n

    moan = smooth_noise(rng, n, 0.02)
    air = smooth_noise(rng, n, 0.09)
    hiss = shaped_noise(rng, n, 0.05, 0.2)
    for i in range(n):
        t = i / SR
        slow = 0.55 + 0.28 * math.sin(TAU * 0.047 * t + 0.8) + 0.17 * math.sin(TAU * 0.113 * t + 2.1)
        raw[i] += 1.0 * moan[i] * slow + 0.5 * air[i] * (0.6 + 0.4 * slow) + 0.07 * hiss[i] * (0.5 + 0.5 * math.sin(TAU * 0.16 * t))

    # Daun kering tertiup.
    add_noise_burst(raw, rng, 2.1, 0.8, 0.12, 0.18, 0.7, attack=0.22, decay=2.8)
    add_noise_burst(raw, rng, 6.45, 0.65, 0.1, 0.2, 0.75, attack=0.18, decay=3.0)
    add_noise_burst(raw, rng, 11.7, 0.9, 0.11, 0.16, 0.65, attack=0.26, decay=2.6)

    # Gagak jauh: 2 seri caw.
    for start, count, gap in [(4.55, 3, 0.36), (12.15, 2, 0.42)]:
        for k in range(count):
            t0 = start + k * gap
            i0 = int(t0 * SR)
            m = int(0.26 * SR)
            f0 = 520.0 - k * 12.0
            for i in range(m):
                idx = i0 + i
                if idx >= n:
                    break
                t = i / SR
                env = min(1.0, t / 0.03) * math.exp(-9.5 * max(0.0, t - 0.03))
                f = f0 * (1.0 - 0.22 * (t / 0.26)) + 22.0 * math.sin(TAU * 38.0 * t)
                saw = 2.0 * ((f * t) % 1.0) - 1.0
                raw[idx] += 0.16 * env * (0.55 * saw + 0.45 * math.sin(TAU * f * t))
    return apply_rms(loopify(raw, L, X), -38.5, -18.0)


def gen_cafe() -> list[float]:
    rng = random.Random(505)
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
        raw[i] += 0.45 * room[i] + 0.95 * murmur[i] * max(0.1, m) + 0.07 * air[i]

    # Cangkir berdenting lembut.
    for t0, f, amp in [(1.25, 2350.0, 0.22), (4.72, 2850.0, 0.18), (8.9, 2180.0, 0.2), (11.4, 2600.0, 0.13)]:
        add_tone(raw, t0, 0.42, f, amp, decay=18.0, harmonics=((2.76, 0.35), (5.4, 0.12)))
        add_tone(raw, t0 + 0.01, 0.25, f * 1.54, amp * 0.45, decay=26.0)

    # Uap mesin kopi (hiss).
    i0 = int(6.15 * SR)
    m = int(0.85 * SR)
    x = shaped_noise(rng, m, 0.2, 0.85)
    norm = max(abs(v) for v in x) or 1.0
    for i in range(m):
        u = i / m
        env = min(1.0, u / 0.12) * math.exp(-2.2 * max(0.0, u - 0.12))
        raw[i0 + i] += 0.28 * env * x[i] / norm

    # Kursi / kayu berderit tipis.
    add_noise_burst(raw, rng, 10.3, 0.32, 0.12, 0.08, 0.3, attack=0.03, decay=7.0)
    return apply_rms(loopify(raw, L, X), -37.0, -17.0)


def gen_rooftop() -> list[float]:
    rng = random.Random(606)
    L = int(14.0 * SR)
    X = int(0.9 * SR)
    n = L + X
    raw = [0.0] * n

    wind = smooth_noise(rng, n, 0.035)
    air = smooth_noise(rng, n, 0.16)
    deep = smooth_noise(rng, n, 0.015)
    for i in range(n):
        t = i / SR
        gust = (0.48 + 0.3 * math.sin(TAU * 0.1 * t + 0.4) + 0.22 * math.sin(TAU * 0.237 * t + 1.9)
                + 0.12 * math.sin(TAU * 0.43 * t + 0.2))
        g = max(0.12, gust)
        raw[i] += 0.9 * wind[i] * g + 0.16 * air[i] * (0.4 + 0.6 * g) + 0.38 * deep[i]

    # Kota jauh di bawah.
    add_noise_burst(raw, rng, 7.0, 1.8, 0.08, 0.02, 0.08, attack=0.7, decay=1.3)

    # Kabel / logam berderit pelan.
    for t0, f, amp in [(4.25, 880.0, 0.1), (10.85, 760.0, 0.08)]:
        add_tone(raw, t0, 0.35, f, amp, decay=9.0, sweep=-0.08)
        add_tone(raw, t0 + 0.08, 0.25, f * 1.04, amp * 0.6, decay=12.0, sweep=-0.05)
    return apply_rms(loopify(raw, L, X), -36.5, -16.0)


# --------------------------------------------------------------------------- #
# One-shot SFX
# --------------------------------------------------------------------------- #

def gen_door_open() -> list[float]:
    rng = random.Random(701)
    n = int(1.45 * SR)
    raw = [0.0] * n
    # Klik kait.
    add_tone(raw, 0.02, 0.06, 1250.0, 0.3, decay=70.0)
    add_noise_burst(raw, rng, 0.02, 0.05, 0.28, 0.25, 0.9, attack=0.001, decay=90.0)
    # Engsel berderit.
    add_tone(raw, 0.16, 0.75, 520.0, 0.22, decay=2.2, sweep=0.17, harmonics=((2.0, 0.25),))
    add_tone(raw, 0.3, 0.55, 660.0, 0.1, decay=2.8, sweep=0.1)
    add_noise_burst(raw, rng, 0.12, 0.8, 0.12, 0.07, 0.32, attack=0.08, decay=2.4)
    # Pintu menyentuh bingkai.
    add_tone(raw, 1.02, 0.22, 92.0, 0.45, decay=14.0)
    add_noise_burst(raw, rng, 1.02, 0.1, 0.25, 0.02, 0.25, attack=0.002, decay=24.0)
    return apply_peak(raw, -12.0)


def gen_chair_scrape() -> list[float]:
    rng = random.Random(702)
    n = int(0.55 * SR)
    raw = [0.0] * n
    add_noise_burst(raw, rng, 0.02, 0.46, 0.8, 0.08, 0.45, attack=0.03, decay=4.2)
    add_tone(raw, 0.05, 0.25, 180.0, 0.25, decay=6.0, sweep=0.08)
    return apply_peak(raw, -15.0)


def gen_page() -> list[float]:
    rng = random.Random(703)
    n = int(0.5 * SR)
    raw = [0.0] * n
    add_noise_burst(raw, rng, 0.01, 0.18, 0.7, 0.25, 0.9, attack=0.05, decay=8.0)
    add_noise_burst(raw, rng, 0.16, 0.22, 0.55, 0.3, 0.92, attack=0.03, decay=10.0)
    add_noise_burst(raw, rng, 0.32, 0.14, 0.35, 0.22, 0.8, attack=0.02, decay=14.0)
    return apply_peak(raw, -16.0)


def _footstep(raw: list[float], rng: random.Random, t0: float, soft: bool, amp: float) -> None:
    if soft:
        add_tone(raw, t0, 0.16, 74.0, 0.55 * amp, decay=18.0)
        add_noise_burst(raw, rng, t0, 0.13, 0.32 * amp, 0.03, 0.22 if not soft else 0.16, attack=0.008, decay=22.0)
        add_noise_burst(raw, rng, t0 + 0.01, 0.09, 0.12 * amp, 0.12, 0.5, attack=0.012, decay=30.0)
    else:
        add_tone(raw, t0, 0.1, 110.0, 0.5 * amp, decay=28.0)
        add_noise_burst(raw, rng, t0, 0.07, 0.6 * amp, 0.15, 0.8, attack=0.002, decay=48.0)
        add_noise_burst(raw, rng, t0 + 0.02, 0.05, 0.22 * amp, 0.05, 0.3, attack=0.003, decay=40.0)


def gen_steps_soft() -> list[float]:
    rng = random.Random(704)
    n = int(1.45 * SR)
    raw = [0.0] * n
    for k, t0 in enumerate([0.07, 0.4, 0.73, 1.06]):
        _footstep(raw, rng, t0, True, 0.85 - 0.06 * k)
    return apply_peak(raw, -15.0)


def gen_steps_pavement() -> list[float]:
    rng = random.Random(705)
    n = int(1.5 * SR)
    raw = [0.0] * n
    for k, t0 in enumerate([0.06, 0.4, 0.74, 1.08]):
        _footstep(raw, rng, t0, False, 0.85 - 0.06 * k)
    return apply_peak(raw, -14.0)


def gen_door_bell() -> list[float]:
    n = int(1.7 * SR)
    raw = [0.0] * n
    for t0, f, amp in [(0.02, 1318.5, 0.55), (0.26, 1568.0, 0.42)]:
        add_tone(raw, t0, 1.35, f, amp, decay=3.6, harmonics=((2.0, 0.34), (3.0, 0.16), (4.16, 0.08)))
    return apply_peak(raw, -14.0)


def gen_bottle_rattle() -> list[float]:
    rng = random.Random(707)
    n = int(0.9 * SR)
    raw = [0.0] * n
    for k in range(7):
        t0 = 0.04 + k * 0.085 + rng.uniform(-0.012, 0.012)
        f = 1900.0 + rng.uniform(0, 1300.0)
        add_tone(raw, t0, 0.05, f, 0.35 + rng.uniform(-0.08, 0.08), decay=70.0)
        add_noise_burst(raw, rng, t0, 0.035, 0.3, 0.3, 0.9, attack=0.001, decay=90.0)
    # Gesekan plastik.
    add_noise_burst(raw, rng, 0.02, 0.5, 0.12, 0.08, 0.35, attack=0.03, decay=4.0)
    return apply_peak(raw, -15.0)


def main() -> None:
    write_wav("ep02-classroom.wav", gen_classroom())
    write_wav("ep02-park.wav", gen_park())
    write_wav("ep02-city.wav", gen_city())
    write_wav("ep02-cemetery.wav", gen_cemetery())
    write_wav("ep02-cafe.wav", gen_cafe())
    write_wav("ep02-rooftop.wav", gen_rooftop())
    write_wav("ep02-door-open.wav", gen_door_open())
    write_wav("ep02-chair-scrape.wav", gen_chair_scrape())
    write_wav("ep02-page.wav", gen_page())
    write_wav("ep02-steps-soft.wav", gen_steps_soft())
    write_wav("ep02-steps-pavement.wav", gen_steps_pavement())
    write_wav("ep02-door-bell.wav", gen_door_bell())
    write_wav("ep02-bottle-rattle.wav", gen_bottle_rattle())


if __name__ == "__main__":
    main()
