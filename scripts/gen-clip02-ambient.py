#!/usr/bin/env python3
"""Generator SFX orisinal Clip02 (FPS map) — Python stdlib, 22050 Hz mono 16-bit."""
import math
import random
import struct
import wave
from pathlib import Path

SR = 22050
OUT = Path(__file__).resolve().parent.parent / 'public' / 'sfx'
OUT.mkdir(parents=True, exist_ok=True)


def write(name: str, samples: list[float]) -> None:
    path = OUT / name
    with wave.open(str(path), 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        frames = bytearray()
        for s in samples:
            v = max(-1.0, min(1.0, s))
            frames += struct.pack('<h', int(v * 32767))
        w.writeframes(bytes(frames))
    print(f'wrote {path.name} ({len(samples) / SR:.2f}s)')


def env(i: int, n: int, attack: float = 0.005, decay: float = 4.0) -> float:
    t = i / SR
    return min(1.0, t / attack) * math.exp(-decay * t)


def lowpass(samples: list[float], cut: float) -> list[float]:
    a = math.exp(-2 * math.pi * cut / SR)
    y = 0.0
    out = []
    for s in samples:
        y = (1 - a) * s + a * y
        out.append(y)
    return out


def map_ambient() -> None:
    rng = random.Random(20270101)
    n = int(SR * 26)
    raw = [rng.uniform(-1, 1) for _ in range(n)]
    wind = lowpass(lowpass(raw, 420), 420)
    out = []
    for i in range(n):
        t = i / SR
        gust = 0.55 + 0.45 * math.sin(2 * math.pi * t / 6.5) * math.sin(2 * math.pi * t / 17.0 + 0.6)
        hum = 0.05 * math.sin(2 * math.pi * 55 * t) + 0.025 * math.sin(2 * math.pi * 110 * t)
        out.append(wind[i] * 0.75 * gust + hum)
    peak = max(abs(x) for x in out) or 1.0
    write('clip02-map.wav', [x / peak * 0.5 for x in out])


def run_step() -> None:
    rng = random.Random(11)
    n = int(SR * 0.55)
    raw = lowpass([rng.uniform(-1, 1) for _ in range(n)], 1800)
    out = []
    for i in range(n):
        t = i / SR
        thump = math.sin(2 * math.pi * (95 - 60 * t) * t) * math.exp(-16 * t)
        crunch = raw[i] * (math.exp(-22 * t) + 0.4 * math.exp(-8 * max(0.0, t - 0.09)) * (1 if t > 0.09 else 0))
        out.append(thump * 0.5 + crunch * 0.45)
    write('clip02-run.wav', out)


def shot(name: str, base: float, seed: int) -> None:
    rng = random.Random(seed)
    n = int(SR * 0.42)
    raw = [rng.uniform(-1, 1) for _ in range(n)]
    out = []
    for i in range(n):
        t = i / SR
        body = math.sin(2 * math.pi * (base * math.exp(-9 * t) + 48) * t) * math.exp(-15 * t)
        crack = raw[i] * math.exp(-42 * t)
        tail = raw[i] * 0.22 * math.exp(-6 * t)
        out.append(body * 0.65 + crack * 0.55 + tail * 0.35)
    write(name, out)


def hit() -> None:
    rng = random.Random(31)
    n = int(SR * 0.3)
    out = []
    for i in range(n):
        t = i / SR
        ping = math.sin(2 * math.pi * (1300 - 2200 * t) * t) * math.exp(-18 * t)
        tick = rng.uniform(-1, 1) * math.exp(-70 * t)
        thud = math.sin(2 * math.pi * 120 * t) * math.exp(-24 * t)
        out.append(ping * 0.32 + tick * 0.35 + thud * 0.4)
    write('clip02-hit.wav', out)


def fall() -> None:
    rng = random.Random(41)
    n = int(SR * 0.75)
    raw = lowpass([rng.uniform(-1, 1) for _ in range(n)], 600)
    out = []
    for i in range(n):
        t = i / SR
        drop = math.sin(2 * math.pi * (120 - 90 * min(t, 0.35)) * t) * math.exp(-9 * t)
        cloth = raw[i] * math.exp(-11 * t)
        out.append(drop * 0.55 + cloth * 0.3)
    write('clip02-fall.wav', out)


def reload() -> None:
    rng = random.Random(51)
    n = int(SR * 0.7)
    out = [0.0] * n
    for start, freq, amp in [(0.02, 900, 0.3), (0.2, 620, 0.34), (0.42, 1100, 0.32)]:
        s = int(start * SR)
        for i in range(s, min(n, s + int(SR * 0.12))):
            t = (i - s) / SR
            out[i] += (math.sin(2 * math.pi * freq * t) * 0.6 + rng.uniform(-1, 1) * 0.4) * math.exp(-45 * t) * amp
    write('clip02-reload.wav', out)


def whoosh() -> None:
    rng = random.Random(61)
    n = int(SR * 0.55)
    raw = lowpass([rng.uniform(-1, 1) for _ in range(n)], 900)
    out = []
    for i in range(n):
        t = i / SR
        shape = math.sin(math.pi * min(1.0, t / 0.55)) ** 1.6
        out.append(raw[i] * shape * 0.7)
    write('clip02-whoosh.wav', out)


def ping() -> None:
    n = int(SR * 0.45)
    out = []
    for i in range(n):
        t = i / SR
        out.append((math.sin(2 * math.pi * 1240 * t) * 0.5 + math.sin(2 * math.pi * 1860 * t) * 0.3) * math.exp(-9 * t))
    write('clip02-ping.wav', out)


if __name__ == '__main__':
    map_ambient()
    run_step()
    shot('clip02-shot.wav', 150, 21)
    shot('clip02-shot2.wav', 185, 22)
    hit()
    fall()
    reload()
    whoosh()
    ping()
