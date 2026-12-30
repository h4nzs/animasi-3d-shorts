#!/usr/bin/env python3
"""Sintesis ambient + SFX orisinal untuk EP03 (tanpa musik, deterministik).

Semua suara dibuat dari noise tersaring + osilator sederhana (stdlib Python),
lalu ditulis ke public/sfx/ep03-*.wav (22050 Hz, mono, 16-bit PCM).

Pemakaian:
  python3 scripts/gen-ep03-ambient.py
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

def gen_rooftop() -> list[float]:
    rng = random.Random(1101)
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
    add_noise_burst(raw, rng, 6.4, 1.8, 0.08, 0.02, 0.08, attack=0.7, decay=1.3)
    # Kabel / logam berderit pelan.
    for t0, f, amp in [(4.25, 880.0, 0.1), (10.85, 760.0, 0.08)]:
        add_tone(raw, t0, 0.35, f, amp, decay=9.0, sweep=-0.08)
        add_tone(raw, t0 + 0.08, 0.25, f * 1.04, amp * 0.6, decay=12.0, sweep=-0.05)
    return apply_rms(loopify(raw, L, X), -36.5, -16.0)


def gen_cafe() -> list[float]:
    rng = random.Random(1102)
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

    for t0, f, amp in [(1.25, 2350.0, 0.22), (4.72, 2850.0, 0.18), (8.9, 2180.0, 0.2), (11.4, 2600.0, 0.13)]:
        add_tone(raw, t0, 0.42, f, amp, decay=18.0, harmonics=((2.76, 0.35), (5.4, 0.12)))
        add_tone(raw, t0 + 0.01, 0.25, f * 1.54, amp * 0.45, decay=26.0)

    i0 = int(6.15 * SR)
    m = int(0.85 * SR)
    x = shaped_noise(rng, m, 0.2, 0.85)
    norm = max(abs(v) for v in x) or 1.0
    for i in range(m):
        u = i / m
        env = min(1.0, u / 0.12) * math.exp(-2.2 * max(0.0, u - 0.12))
        raw[i0 + i] += 0.28 * env * x[i] / norm

    add_noise_burst(raw, rng, 10.3, 0.32, 0.12, 0.08, 0.3, attack=0.03, decay=7.0)
    return apply_rms(loopify(raw, L, X), -37.0, -17.0)


def gen_park() -> list[float]:
    rng = random.Random(1103)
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

    birds = [(0.85, 4200.0, 3, 0.075), (2.35, 3600.0, 2, 0.09), (4.15, 4800.0, 4, 0.052),
             (5.8, 3900.0, 2, 0.085), (8.65, 4400.0, 3, 0.065), (10.55, 3500.0, 2, 0.09),
             (12.35, 4100.0, 3, 0.07)]
    for t0, base, count, gap in birds:
        for k in range(count):
            f = base * (0.92 + 0.16 * rng.random())
            add_tone(raw, t0 + k * gap, 0.055, f, 0.22, decay=38.0, sweep=0.22)
            add_tone(raw, t0 + k * gap + 0.045, 0.04, f * 1.12, 0.12, decay=48.0, sweep=-0.12)
    add_noise_burst(raw, rng, 6.35, 0.9, 0.08, 0.12, 0.55, attack=0.3, decay=2.2)
    add_noise_burst(raw, rng, 11.2, 0.75, 0.07, 0.15, 0.6, attack=0.25, decay=2.5)
    return apply_rms(loopify(raw, L, X), -36.5, -17.0)


def gen_city() -> list[float]:
    """Hujan malam di trotoar kota: rintik + rumble kendaraan jauh."""
    rng = random.Random(1104)
    L = int(14.0 * SR)
    X = int(0.9 * SR)
    n = L + X
    raw = [0.0] * n

    rumble = smooth_noise(rng, n, 0.014)
    air = smooth_noise(rng, n, 0.1)
    hiss = shaped_noise(rng, n, 0.18, 0.72)
    for i in range(n):
        t = i / SR
        swell = 0.72 + 0.18 * math.sin(TAU * 0.077 * t + 0.6) + 0.1 * math.sin(TAU * 0.19 * t)
        raw[i] += 0.7 * rumble[i] * swell + 0.12 * air[i] + 0.42 * hiss[i] * (0.82 + 0.18 * math.sin(TAU * 0.23 * t))

    # Rintik droplet acak di genangan.
    for _ in range(54):
        t0 = rng.uniform(0.0, L / SR - 0.1)
        f = rng.uniform(1400.0, 3200.0)
        add_tone(raw, t0, 0.035, f, 0.08 + rng.uniform(0.0, 0.06), decay=85.0, attack=0.001)

    for t0, dur, amp, lo, hi in [(2.2, 2.2, 0.34, 0.04, 0.24), (8.6, 2.5, 0.28, 0.03, 0.2)]:
        i0 = int(t0 * SR)
        m = int(dur * SR)
        x = shaped_noise(rng, m, lo, hi)
        norm = max(abs(v) for v in x) or 1.0
        for i in range(m):
            if i0 + i >= n:
                break
            u = i / m
            env = math.sin(math.pi * u) ** 2
            raw[i0 + i] += amp * env * x[i] / norm

    return apply_rms(loopify(raw, L, X), -36.0, -17.0)


def gen_room() -> list[float]:
    """Kamar malam: room tone hangat, jam dinding, lalu lintas jauh samar."""
    rng = random.Random(1105)
    L = int(12.0 * SR)
    X = int(0.85 * SR)
    n = L + X
    raw = [0.0] * n

    room = smooth_noise(rng, n, 0.02)
    air = smooth_noise(rng, n, 0.1)
    for i in range(n):
        t = i / SR
        raw[i] += 0.8 * room[i] + 0.1 * air[i]
        raw[i] += 0.03 * math.sin(TAU * 60.0 * t) + 0.015 * math.sin(TAU * 120.0 * t + 0.3)

    # Jam dinding: tik-tak halus bergantian.
    for k in range(12):
        t0 = 0.22 + k * 1.0
        freq = 1750.0 if k % 2 == 0 else 1420.0
        add_tone(raw, t0, 0.045, freq, 0.1, decay=80.0)
        add_noise_burst(raw, rng, t0, 0.018, 0.05, 0.35, 0.95, attack=0.001, decay=120.0)

    # Lalu lintas jauh.
    add_noise_burst(raw, rng, 4.4, 2.2, 0.16, 0.015, 0.07, attack=0.9, decay=1.1)
    add_noise_burst(raw, rng, 9.1, 1.6, 0.12, 0.02, 0.08, attack=0.6, decay=1.4)
    return apply_rms(loopify(raw, L, X), -38.0, -18.0)


# --------------------------------------------------------------------------- #
# One-shot SFX
# --------------------------------------------------------------------------- #

def gen_pigeon_coo() -> list[float]:
    n = int(1.05 * SR)
    raw = [0.0] * n
    # Dua suku coo lembut (~330 Hz) dengan vibrato lambat + harmonik.
    for start, dur, f0, amp in [(0.04, 0.38, 332.0, 0.8), (0.46, 0.46, 300.0, 0.65)]:
        i0 = int(start * SR)
        m = int(dur * SR)
        for i in range(m):
            if i0 + i >= n:
                break
            t = i / SR
            u = i / m
            env = math.sin(math.pi * min(1.0, u * 1.15)) ** 1.4
            f = f0 * (1.0 - 0.1 * u) + 7.0 * math.sin(TAU * 19.0 * t)
            s = math.sin(TAU * f * t) + 0.32 * math.sin(TAU * 2 * f * t) + 0.12 * math.sin(TAU * 3 * f * t)
            raw[i0 + i] += amp * env * s
    return apply_peak(raw, -15.0)


def gen_bird_flap() -> list[float]:
    rng = random.Random(1202)
    n = int(0.85 * SR)
    raw = [0.0] * n
    for k in range(7):
        t0 = 0.03 + k * 0.085 + rng.uniform(-0.008, 0.008)
        amp = 0.9 - k * 0.07
        add_noise_burst(raw, rng, t0, 0.1, amp, 0.05, 0.38, attack=0.01, decay=16.0)
        add_noise_burst(raw, rng, t0 + 0.015, 0.06, amp * 0.35, 0.2, 0.7, attack=0.006, decay=22.0)
    return apply_peak(raw, -15.0)


def gen_sparkle_ding() -> list[float]:
    n = int(1.15 * SR)
    raw = [0.0] * n
    for k, (t0, f) in enumerate([(0.0, 1568.0), (0.07, 2093.0), (0.14, 2637.0), (0.21, 3136.0)]):
        add_tone(raw, t0, 0.75, f, 0.5 - k * 0.06, decay=5.5, harmonics=((2.0, 0.22),))
    return apply_peak(raw, -16.0)


def gen_needle_scratch() -> list[float]:
    rng = random.Random(1204)
    n = int(0.4 * SR)
    raw = [0.0] * n
    add_noise_burst(raw, rng, 0.01, 0.12, 0.9, 0.3, 0.95, attack=0.002, decay=26.0)
    add_tone(raw, 0.04, 0.3, 520.0, 0.5, decay=18.0, sweep=-0.7)
    add_noise_burst(raw, rng, 0.13, 0.16, 0.35, 0.15, 0.6, attack=0.004, decay=20.0)
    return apply_peak(raw, -13.0)


def gen_heartbeat() -> list[float]:
    n = int(1.35 * SR)
    raw = [0.0] * n
    for base in (0.04, 0.72):
        for offset, amp, f in ((0.0, 0.95, 62.0), (0.17, 0.62, 52.0)):
            add_tone(raw, base + offset, 0.2, f, amp, decay=17.0, sweep=-0.18, attack=0.004)
            add_tone(raw, base + offset, 0.12, f * 2.0, amp * 0.22, decay=22.0, attack=0.003)
    return apply_peak(raw, -14.0)


def gen_phone_buzz() -> list[float]:
    n = int(0.95 * SR)
    raw = [0.0] * n
    for start, dur in [(0.02, 0.3), (0.44, 0.34)]:
        i0 = int(start * SR)
        m = int(dur * SR)
        for i in range(m):
            if i0 + i >= n:
                break
            t = i / SR
            env = min(1.0, t / 0.015) * min(1.0, (dur - t) / 0.04)
            am = 0.55 + 0.45 * math.sin(TAU * 27.0 * t)
            s = (math.sin(TAU * 165.0 * t) + 0.5 * math.sin(TAU * 330.0 * t)
                 + 0.22 * math.sin(TAU * 495.0 * t))
            raw[i0 + i] += 0.6 * max(0.0, env) * am * s
    return apply_peak(raw, -15.0)


def gen_mug_clink() -> list[float]:
    n = int(0.6 * SR)
    raw = [0.0] * n
    add_tone(raw, 0.02, 0.45, 2380.0, 0.7, decay=15.0, harmonics=((2.76, 0.4), (5.1, 0.16)))
    add_tone(raw, 0.035, 0.3, 3650.0, 0.32, decay=20.0)
    add_noise_burst(raw, random.Random(1207), 0.02, 0.04, 0.25, 0.4, 0.95, attack=0.001, decay=90.0)
    return apply_peak(raw, -15.0)


def _footstep(raw: list[float], rng: random.Random, t0: float, amp: float) -> None:
    add_tone(raw, t0, 0.16, 74.0, 0.55 * amp, decay=18.0)
    add_noise_burst(raw, rng, t0, 0.13, 0.32 * amp, 0.03, 0.16, attack=0.008, decay=22.0)
    add_noise_burst(raw, rng, t0 + 0.01, 0.09, 0.12 * amp, 0.12, 0.5, attack=0.012, decay=30.0)


def gen_steps_soft() -> list[float]:
    rng = random.Random(1208)
    n = int(1.45 * SR)
    raw = [0.0] * n
    for k, t0 in enumerate([0.07, 0.4, 0.73, 1.06]):
        _footstep(raw, rng, t0, 0.85 - 0.06 * k)
    return apply_peak(raw, -15.0)


def gen_bag_rustle() -> list[float]:
    rng = random.Random(1209)
    n = int(0.95 * SR)
    raw = [0.0] * n
    for t0, dur, amp, lo, hi in [(0.02, 0.22, 0.8, 0.2, 0.85), (0.24, 0.16, 0.55, 0.28, 0.92),
                                 (0.42, 0.26, 0.7, 0.18, 0.8), (0.68, 0.18, 0.4, 0.25, 0.9)]:
        add_noise_burst(raw, rng, t0, dur, amp, lo, hi, attack=0.018, decay=11.0)
    return apply_peak(raw, -16.0)


def gen_warm_chime() -> list[float]:
    n = int(2.0 * SR)
    raw = [0.0] * n
    for k, (t0, f, amp) in enumerate([(0.0, 523.25, 0.55), (0.09, 659.25, 0.46),
                                      (0.18, 783.99, 0.42), (0.27, 1046.5, 0.38), (0.42, 1318.5, 0.24)]):
        add_tone(raw, t0, 1.5, f, amp, decay=3.2, harmonics=((2.0, 0.24), (3.0, 0.08)))
    return apply_peak(raw, -15.0)


def main() -> None:
    write_wav("ep03-rooftop.wav", gen_rooftop())
    write_wav("ep03-cafe.wav", gen_cafe())
    write_wav("ep03-park.wav", gen_park())
    write_wav("ep03-city.wav", gen_city())
    write_wav("ep03-room.wav", gen_room())
    write_wav("ep03-pigeon-coo.wav", gen_pigeon_coo())
    write_wav("ep03-bird-flap.wav", gen_bird_flap())
    write_wav("ep03-sparkle-ding.wav", gen_sparkle_ding())
    write_wav("ep03-needle-scratch.wav", gen_needle_scratch())
    write_wav("ep03-heartbeat.wav", gen_heartbeat())
    write_wav("ep03-phone-buzz.wav", gen_phone_buzz())
    write_wav("ep03-mug-clink.wav", gen_mug_clink())
    write_wav("ep03-steps-soft.wav", gen_steps_soft())
    write_wav("ep03-bag-rustle.wav", gen_bag_rustle())
    write_wav("ep03-warm-chime.wav", gen_warm_chime())


if __name__ == "__main__":
    main()
