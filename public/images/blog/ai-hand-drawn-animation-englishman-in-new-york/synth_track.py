"""合成一段已知拍點的測試曲：鼓組＋貝斯＋和弦，拍點時間由參數決定，當作量測工具的標準答案。

用法：python synth_track.py <out.wav> [bpm] [first_beat_s] [bars]
預設 96 BPM、第一拍 0.5 秒、16 小節（4/4）。同時輸出 <out>.truth.json 記錄每一拍的時間。
"""
import json
import sys
import wave
from pathlib import Path

import numpy as np

SR = 44100


def env(n: int, decay: float) -> np.ndarray:
    return np.exp(-np.arange(n) / (decay * SR))


def kick(n: int) -> np.ndarray:
    t = np.arange(n) / SR
    freq = 50 + 90 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(freq) / SR) * env(n, 0.12)


def snare(n: int, rng: np.random.Generator) -> np.ndarray:
    t = np.arange(n) / SR
    return (0.6 * rng.standard_normal(n) + 0.4 * np.sin(2 * np.pi * 190 * t)) * env(n, 0.07)


def hat(n: int, rng: np.random.Generator) -> np.ndarray:
    noise = rng.standard_normal(n)
    return np.diff(noise, prepend=0) * env(n, 0.02) * 0.25


def tone(freq: float, n: int, decay: float) -> np.ndarray:
    t = np.arange(n) / SR
    return (np.sin(2 * np.pi * freq * t) + 0.3 * np.sin(4 * np.pi * freq * t)) * env(n, decay)


def render(bpm: float, first_beat: float, bars: int) -> tuple[np.ndarray, list[float]]:
    rng = np.random.default_rng(7)
    beat = 60.0 / bpm
    n_beats = bars * 4
    total = int((first_beat + (n_beats + 2) * beat) * SR)
    out = np.zeros(total)
    progression = [(110.0, [220.0, 261.63, 329.63]), (87.31, [174.61, 220.0, 261.63]),
                   (130.81, [261.63, 329.63, 392.0]), (98.0, [196.0, 246.94, 293.66])]

    def add(sig: np.ndarray, at: float, gain: float) -> None:
        i = int(at * SR)
        j = min(total, i + len(sig))
        out[i:j] += gain * sig[: j - i]

    beats = [first_beat + k * beat for k in range(n_beats)]
    for k, b in enumerate(beats):
        pos = k % 4
        bass_f, chord = progression[(k // 4) % 4]
        add(kick(int(0.3 * SR)), b, 0.9 if pos in (0, 2) else 0.0)
        if pos in (1, 3):
            add(snare(int(0.25 * SR), rng), b, 0.55)
        add(hat(int(0.08 * SR), rng), b, 0.6)
        add(hat(int(0.08 * SR), rng), b + beat / 2, 0.35)
        add(tone(bass_f, int(beat * SR), 0.25), b, 0.35)
        if pos == 0:
            for f in chord:
                add(tone(f, int(4 * beat * SR), 1.2), b, 0.12)
    out /= np.max(np.abs(out)) * 1.1
    return out, beats


def main() -> None:
    out_path = Path(sys.argv[1])
    bpm = float(sys.argv[2]) if len(sys.argv) > 2 else 96.0
    first = float(sys.argv[3]) if len(sys.argv) > 3 else 0.5
    bars = int(sys.argv[4]) if len(sys.argv) > 4 else 16
    audio, beats = render(bpm, first, bars)
    with wave.open(str(out_path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((audio * 32767).astype("<i2").tobytes())
    truth = {"bpm": bpm, "first_beat_s": first, "beats_per_bar": 4,
             "beats_s": [round(b, 4) for b in beats]}
    out_path.with_suffix(".truth.json").write_text(json.dumps(truth, indent=1), encoding="utf-8")
    print(f"{out_path} {len(audio) / SR:.2f}s, {len(beats)} beats @ {bpm} BPM")


if __name__ == "__main__":
    main()
