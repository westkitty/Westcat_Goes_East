#!/usr/bin/env python3
"""Three arrangements cut from the approved songs. Nothing here writes a new tune.

18_Boat_Escape     32 bars of "Eyes Above the Switchback" (06), with drums, a low octave and a
                   crash added underneath, so running from the otter is bigger than fighting it.
19_Whale_at_the_Bay  "Window Seat" (07): a bar of build, two beats of nothing, then 32 bars as big as
                   it goes. The leap lands on the first beat after the silence.
get_smudged_1      the last big chord of the boss song (08), for the pink wall.

Run from the repository root: python3 tools/music/arrange.py
"""
from __future__ import annotations

import subprocess
from pathlib import Path

import numpy as np

RATE = 44100
MUSIC = Path("assets/music")


def load(path: Path, extra: str = "anull") -> np.ndarray:
    out = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-af", extra, "-ac", "2", "-ar", str(RATE), "-f", "f32le", "-"], check=True, capture_output=True).stdout
    return np.frombuffer(out, dtype="f4").reshape(-1, 2).astype("f8")


def save(path: Path, sound: np.ndarray, quality: str = "192k") -> None:
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE), "-ac", "2", "-i", "-", "-map_metadata", "-1", "-b:a", quality, str(path)], input=sound.astype("f4").tobytes(), check=True)


def drum(pitch: float, seconds: float, snap: float, rng: np.random.Generator) -> np.ndarray:
    t = np.arange(int(seconds * RATE)) / RATE
    sweep = pitch * (1 + 1.6 * np.exp(-t * 38))
    body = np.sin(2 * np.pi * np.cumsum(sweep) / RATE) * np.exp(-t * 4.2 / seconds)
    skin = np.convolve(rng.standard_normal(len(t)), np.ones(9) / 9, "same") * np.exp(-t * 60) * snap
    return body + skin


def noise_hit(seconds: float, fall: float, rng: np.random.Generator) -> np.ndarray:
    t = np.arange(int(seconds * RATE)) / RATE
    n = rng.standard_normal(len(t))
    return (n - np.convolve(n, np.ones(6) / 6, "same")) * np.exp(-t * fall)


def bars(song: np.ndarray, first: float, beat: float, from_bar: int, count: int) -> np.ndarray:
    """Whole bars. The last few hundredths melt into what comes before the first, so it goes round without a tick."""
    a, n, tail = int((first + from_bar * 4 * beat) * RATE), int(round(count * 4 * beat * RATE)), int(0.03 * RATE)
    piece = song[a : a + n].copy()
    u = np.linspace(0, 1, tail)[:, None]
    piece[-tail:] = piece[-tail:] * (1 - u) + song[a - tail : a] * u
    return piece


def drummed(count: int, beat: float, n: int, busy: bool) -> np.ndarray:
    rng = np.random.default_rng(7)
    out = np.zeros((n, 2))

    def put(sound: np.ndarray, at_beat: float, loud: float, pan: float = 0.0) -> None:
        where = (int(at_beat * beat * RATE) + np.arange(len(sound))) % n
        out[where, 0] += sound * loud * (1 - max(0, pan))
        out[where, 1] += sound * loud * (1 + min(0, pan))

    big, mid, high = drum(52, 0.62, 0.8, rng), drum(92, 0.34, 1.0, rng), drum(138, 0.24, 1.1, rng)
    snare, crash = noise_hit(0.16, 34, rng), noise_hit(2.2, 2.6, rng)
    chase = ((0, big, 0.62, 0), (0.75, mid, 0.26, -0.4), (1.5, mid, 0.34, 0.4), (2, big, 0.5, 0), (2.5, high, 0.22, -0.5), (3, mid, 0.34, 0.3), (3.5, high, 0.26, 0.5))
    march = ((0, big, 0.62, 0), (2, big, 0.42, 0), (3.5, mid, 0.24, 0.3))
    for bar in range(count):
        b = bar * 4
        for at, hit, loud, pan in chase if busy else march:
            put(hit, b + at, loud, pan)
        for at in (1, 3):
            put(snare, b + at, 0.2)
        if bar % 4 == 3:  # a run up to the next line
            for i in range(8):
                put(high if i % 2 else mid, b + 2 + i / 4, 0.2 + i * 0.035, -0.5 + i / 7)
                put(snare, b + 2 + i / 4, 0.05 + i * 0.022)
        if bar % 8 == 0:
            put(crash, b, 0.17)
    return out


def bigger(source: Path, bpm: float, first: float, from_bar: int, count: int, busy: bool) -> np.ndarray:
    beat = 60 / bpm
    tune = bars(load(source), first, beat, from_bar, count)
    # The same music an octave down, kept to its low half: weight, not a second tune.
    low = bars(load(source, f"aresample={RATE},asetrate={RATE // 2},aresample={RATE},atempo=2.0,lowpass=f=420"), first, beat, from_bar, count)
    mix = tune * 0.8 + low * 0.55 + drummed(count, beat, len(tune), busy) * 0.62
    mix = np.tanh(mix * 1.25) / np.tanh(1.25)
    return mix * 0.89 / np.abs(mix).max()


def escape() -> None:
    mix = bigger(MUSIC / "06_Owl_Eyes_Above_the_Switchback_A.mp3", 155.52, 0.166, 32, 32, True)
    save(MUSIC / "18_Boat_Escape.mp3", mix)
    print(f"escape: {len(mix) / RATE:.4f} s")


def whale() -> None:
    source, bpm, first = MUSIC / "07_Bay_Window_Seat_B.mp3", 149.62, 0.119
    beat = 60 / bpm
    big = bigger(source, bpm, first, 4, 32, False)
    song = load(source)
    at = int((first + 2 * 4 * beat) * RATE)
    build = song[at : at + int(8 * beat * RATE)].copy()
    build[-int(0.03 * RATE) :] *= np.linspace(1, 0, int(0.03 * RATE))[:, None]
    nothing = np.zeros((int(2 * beat * RATE), 2))
    # The first crash is only in the way round again if it is there the first time too, so it is part of the loop.
    out = np.concatenate([build * 0.75, nothing, big])
    save(MUSIC / "19_Whale_at_the_Bay.mp3", out)
    print(f"whale: {len(out) / RATE:.4f} s, hit and loop start at {(len(build) + len(nothing)) / RATE:.4f}")


def sting() -> None:
    song = load(MUSIC / "08_Boss_Eyes_Above_the_Switchback_B.mp3")
    loud = np.abs(song).max(1)
    end = len(song) - np.argmax(loud[::-1] > 0.02)
    piece = song[end - int(2.05 * RATE) : end].copy()
    piece[: int(0.012 * RATE)] *= np.linspace(0, 1, int(0.012 * RATE))[:, None]
    piece[-int(0.25 * RATE) :] *= np.linspace(1, 0, int(0.25 * RATE))[:, None]
    save(Path("assets/sounds/get_smudged_1.mp3"), piece * 0.89 / np.abs(piece).max(), "128k")
    print(f"sting: {len(piece) / RATE:.2f} s")


if __name__ == "__main__":
    escape()
    whale()
    sting()
