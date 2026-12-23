"""量一支影片的音樂拍點與切鏡位置，算切點有幾個落在拍點上。

用法：python beat_cut_analysis.py <video.mp4> <out_dir>
需要：ffmpeg（PATH）、librosa 0.11、scenedetect 0.7、matplotlib、numpy
輸出：analysis.json、cuts.csv、beats.csv、beat-cut-alignment.png
"""
import csv
import json
import subprocess
import sys
from pathlib import Path

import librosa
import numpy as np
from scenedetect import AdaptiveDetector, ContentDetector, detect

SR = 22050
HOP = 512
MERGE_GAP_SEC = 0.5          # 相鄰切點小於這個間隔視為同一鏡裡的閃切
# ContentDetector 會把前景黑外套掃過畫面誤判成換鏡（本片 21.46s、26.75s），主結果用 AdaptiveDetector
RNG_SEED = 20261223
N_PERM = 20000
# librosa 0.11 beat_track 在 synth_track.py 合成的已知拍點曲上，拍點中位數晚 28 ms；分析前先扣掉
BEAT_SHIFT_S = -0.028


def extract_audio(video: Path, wav: Path) -> None:
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-i", str(video), "-vn", "-ac", "1",
         "-ar", str(SR), str(wav)],
        check=True,
    )


def detect_cuts(video: Path) -> dict:
    content = detect(str(video), ContentDetector(threshold=27.0))
    adaptive = detect(str(video), AdaptiveDetector())
    to_cuts = lambda scenes: [round(s[0].get_seconds(), 4) for s in scenes[1:]]
    return {"content": to_cuts(content), "adaptive": to_cuts(adaptive)}


def merge_flash_cuts(cuts: list[float]) -> list[float]:
    merged: list[float] = []
    for c in sorted(cuts):
        if merged and c - merged[-1] < MERGE_GAP_SEC:
            continue
        merged.append(c)
    return merged


def beat_grid(y: np.ndarray) -> dict:
    onset_env = librosa.onset.onset_strength(y=y, sr=SR, hop_length=HOP)
    tempo, beat_frames = librosa.beat.beat_track(
        onset_envelope=onset_env, sr=SR, hop_length=HOP)
    beats = librosa.frames_to_time(beat_frames, sr=SR, hop_length=HOP)
    tempo_alt = {
        f"start_bpm_{s}": float(np.atleast_1d(librosa.beat.beat_track(
            onset_envelope=onset_env, sr=SR, hop_length=HOP, start_bpm=s)[0])[0])
        for s in (60, 90, 120, 150)
    }
    ibi = np.diff(beats)
    return {
        "tempo_bpm": float(np.atleast_1d(tempo)[0]),
        "tempo_from_median_ibi": float(60.0 / np.median(ibi)),
        "ibi_std_ms": float(np.std(ibi) * 1000),
        "tempo_by_start_bpm": tempo_alt,
        "beats": beats,
        "onset_env": onset_env,
    }


def downbeat_phase(y: np.ndarray, beats: np.ndarray) -> dict:
    """啟發式：4/4 拍下，低頻能量最強的拍位當作小節第一拍。"""
    S = np.abs(librosa.stft(y, hop_length=HOP))
    freqs = librosa.fft_frequencies(sr=SR)
    low = S[freqs < 150].sum(axis=0)
    frames = librosa.time_to_frames(beats, sr=SR, hop_length=HOP)
    frames = frames[frames < low.size]
    energy = low[frames]
    by_phase = [float(energy[p::4].mean()) for p in range(4)]
    return {"low_freq_energy_by_phase": by_phase, "downbeat_phase": int(np.argmax(by_phase))}


def nearest_beat_offsets(cuts: np.ndarray, beats: np.ndarray) -> np.ndarray:
    idx = np.searchsorted(beats, cuts)
    left = beats[np.clip(idx - 1, 0, len(beats) - 1)]
    right = beats[np.clip(idx, 0, len(beats) - 1)]
    d_left, d_right = cuts - left, cuts - right
    return np.where(np.abs(d_left) <= np.abs(d_right), d_left, d_right)


def permutation_test(shot_lengths: np.ndarray, beats: np.ndarray, tol: float,
                     observed_hits: int) -> dict:
    """打亂鏡頭順序（鏡長分布不變）重建切點，看隨機剪輯有多少機率對得一樣好。"""
    rng = np.random.default_rng(RNG_SEED)
    hits = np.empty(N_PERM, dtype=int)
    for i in range(N_PERM):
        cuts = np.cumsum(rng.permutation(shot_lengths))[:-1]
        hits[i] = int((np.abs(nearest_beat_offsets(cuts, beats)) <= tol).sum())
    return {
        "tolerance_ms": round(tol * 1000),
        "observed_hits": observed_hits,
        "null_mean_hits": float(hits.mean()),
        "p_value": float((hits >= observed_hits).mean()),
    }


def plot(out: Path, y, onset_env, beats, cuts, downbeats, duration) -> None:
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    t = librosa.times_like(onset_env, sr=SR, hop_length=HOP)
    fig, ax = plt.subplots(figsize=(14, 4.2), dpi=120)
    ax.plot(t, onset_env / onset_env.max(), color="#9aa0a6", lw=0.8, label="onset strength")
    for b in beats:
        ax.axvline(b, color="#4c8bf5", lw=0.6, alpha=0.45)
    for b in downbeats:
        ax.axvline(b, color="#4c8bf5", lw=1.6, alpha=0.9)
    for c in cuts:
        ax.axvline(c, color="#e8453c", lw=2.2)
    ax.set_xlim(0, duration)
    ax.set_xlabel("seconds")
    ax.set_yticks([])
    ax.set_title("Beats (thin blue), estimated bar starts (thick blue), shot cuts (red)")
    fig.tight_layout()
    fig.savefig(out)
    plt.close(fig)


def main(video: Path, out_dir: Path) -> None:
    out_dir.mkdir(parents=True, exist_ok=True)
    wav = out_dir / "_audio.wav"
    extract_audio(video, wav)
    y, _ = librosa.load(str(wav), sr=SR)
    wav.unlink()
    duration = len(y) / SR

    grid = beat_grid(y)
    beats = grid["beats"] + BEAT_SHIFT_S
    period = 60.0 / grid["tempo_from_median_ibi"]
    db = downbeat_phase(y, beats)
    downbeats = beats[db["downbeat_phase"]::4]

    raw = detect_cuts(video)
    cuts = np.array(merge_flash_cuts(raw["adaptive"]))
    offsets = nearest_beat_offsets(cuts, beats)
    shot_lengths = np.diff(np.concatenate([[0.0], cuts, [duration]]))

    frame = 1 / 24
    tolerances = {"1_frame": frame, "50ms": 0.05, "100ms": 0.10}
    hits = {k: int((np.abs(offsets) <= v).sum()) for k, v in tolerances.items()}
    # 隨機切點落在 ±tol 內的機率 = 2*tol/拍長
    chance = {k: round(min(1.0, 2 * v / period), 4) for k, v in tolerances.items()}
    perm = {k: permutation_test(shot_lengths, beats, v, hits[k]) for k, v in tolerances.items()}
    raw_off = nearest_beat_offsets(cuts, grid["beats"])
    hits_uncorrected = {k: int((np.abs(raw_off) <= v).sum()) for k, v in tolerances.items()}

    on_downbeat = int((np.abs(nearest_beat_offsets(cuts, downbeats)) <= 0.1).sum())

    rows = []
    for i, (c, o) in enumerate(zip(cuts, offsets), start=1):
        beat_idx = int(np.argmin(np.abs(beats - c)))
        rows.append({
            "cut": i, "time_s": round(float(c), 3),
            "nearest_beat_s": round(float(beats[beat_idx]), 3),
            "offset_ms": round(float(o) * 1000), "offset_frames": round(float(o) / frame, 2),
            "beat_index": beat_idx,
            "bar_position": int((beat_idx - db["downbeat_phase"]) % 4) + 1,
        })
    with open(out_dir / "cuts.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=rows[0].keys())
        w.writeheader()
        w.writerows(rows)
    with open(out_dir / "beats.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["beat_index", "time_s"])
        w.writerows([[i, round(float(b), 3)] for i, b in enumerate(beats)])

    result = {
        "video": video.name, "duration_s": round(duration, 3),
        "tempo_bpm_librosa": round(grid["tempo_bpm"], 2),
        "tempo_bpm_median_ibi": round(grid["tempo_from_median_ibi"], 2),
        "beat_period_s": round(period, 4),
        "ibi_std_ms": round(grid["ibi_std_ms"], 1),
        "tempo_by_start_bpm": {k: round(v, 2) for k, v in grid["tempo_by_start_bpm"].items()},
        "beat_count": int(len(beats)), "first_beat_s": round(float(beats[0]), 3),
        "downbeat": db,
        "cuts_scenedetect_content_raw": raw["content"],
        "cuts_scenedetect_adaptive_raw": raw["adaptive"],
        "cuts_merged": [round(float(c), 3) for c in cuts],
        "shot_count": int(len(cuts) + 1),
        "shot_lengths_s": [round(float(s), 3) for s in shot_lengths],
        "shot_lengths_beats": [round(float(s / period), 2) for s in shot_lengths],
        "abs_offset_ms_median": round(float(np.median(np.abs(offsets)) * 1000), 1),
        "beat_shift_s": BEAT_SHIFT_S, "hits_uncorrected": hits_uncorrected,
        "hits": hits, "chance_rate": chance, "permutation": perm,
        "cuts_on_bar_start_100ms": on_downbeat,
    }
    (out_dir / "analysis.json").write_text(json.dumps(result, ensure_ascii=False, indent=2),
                                           encoding="utf-8")
    plot(out_dir / "beat-cut-alignment.png", y, grid["onset_env"], beats, cuts, downbeats, duration)
    print(json.dumps({k: v for k, v in result.items() if not k.startswith("cuts_scene")},
                     ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main(Path(sys.argv[1]), Path(sys.argv[2]))
