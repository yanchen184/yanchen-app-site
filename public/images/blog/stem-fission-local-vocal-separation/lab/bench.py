"""重測 stem-fission v1-Small 與 Demucs htdemucs：人聲 SDR、執行時間、整張顯示卡的記憶體峰值。

用法：python bench.py <small|demucs> <cuda|cpu> <inputs 資料夾> <輸出資料夾> <weights 資料夾> [案例 ...]
"""
import json
import subprocess
import sys
import threading
import time
from pathlib import Path

import numpy as np
import soundfile as sf
import torch

name, device = sys.argv[1:3]
inputs, out, weights = map(Path, sys.argv[3:6])
cases = sys.argv[6:]
TRUTH = {"s1-voice-even": "s1-voice-even", "s2-voice-buried": "s2-voice-buried", "s5-mp3": "s1-voice-even"}


def card_mb():
    q = ["nvidia-smi", "--query-gpu=memory.used", "--format=csv,noheader,nounits"]
    return int(subprocess.check_output(q, text=True).split()[0])


def read(path):
    return sf.read(path, dtype="float32", always_2d=True)


def sdr(truth, estimate):
    n = min(len(truth), len(estimate))
    truth, estimate = truth[:n].astype(float), estimate[:n].astype(float)
    return round(float(10 * np.log10((truth**2).sum() / ((truth - estimate) ** 2).sum())), 1)


def load():
    if name == "small":
        from stem_fission import StemSeparator
        model = StemSeparator.from_pretrained("v1-Small", device=device, weights_dir=weights)
        return model.separate
    import torchaudio.functional as AF
    from demucs.apply import apply_model
    from demucs.pretrained import get_model
    model = get_model("htdemucs").to(device).eval()

    def separate(x, rate):
        x = AF.resample(x, rate, model.samplerate)
        ref = x.mean(0)
        with torch.no_grad():
            y = apply_model(model, ((x - ref.mean()) / ref.std())[None].to(device), shifts=1, overlap=0.25)
        y = y[0].cpu() * ref.std() + ref.mean()
        return {k: AF.resample(v, model.samplerate, rate) for k, v in zip(model.sources, y)}

    return separate


peak, running = card_mb(), True
base = peak


def watch():
    global peak
    while running:
        peak = max(peak, card_mb())
        time.sleep(0.2)


watcher = threading.Thread(target=watch, daemon=True)
watcher.start()
began, started = time.strftime("%F %T"), time.perf_counter()
separate = load()
report = {"model": name, "device": device, "start": began, "load_s": round(time.perf_counter() - started, 2), "cases": {}}
for path in sorted(inputs.glob("s*-mix*")):
    case = path.stem.replace("-mix", "")
    if cases and case not in cases:
        continue
    audio, rate = read(path)
    x = torch.from_numpy(audio.T).clone()
    started = time.perf_counter()
    stems = separate(x, rate)
    if device == "cuda":
        torch.cuda.synchronize()
    row = {"song_s": round(x.shape[1] / rate, 1), "run_s": round(time.perf_counter() - started, 2)}
    vocals = stems["vocals"].float().cpu().numpy().T
    truth = TRUTH.get(case) or ("s1-voice-even" if case.startswith("s5-") else None)
    if truth:
        row["vocal_sdr_db"] = sdr(read(inputs / f"{truth}-vocals.wav")[0], vocals)
    level = lambda a: 20 * np.log10(np.sqrt((a.astype(float) ** 2).mean()) + 1e-9)
    row["vocal_vs_input_db"] = round(float(level(vocals) - level(audio)), 1)
    folder = out / f"{name}-{device}" / case
    folder.mkdir(parents=True, exist_ok=True)
    sf.write(folder / "vocals.wav", vocals, rate, subtype="PCM_16")
    sf.write(folder / "instrumental.wav", audio - vocals[: len(audio)], rate, subtype="PCM_16")
    report["cases"][case] = row
    print(case, row, flush=True)
running = False
watcher.join()
report |= {"end": time.strftime("%F %T"), "card_before_mb": base, "card_peak_mb": peak}
out.mkdir(parents=True, exist_ok=True)
(out / f"bench-{name}-{device}-{time.strftime('%H%M%S')}.json").write_text(json.dumps(report, indent=1), encoding="utf8")
print({k: v for k, v in report.items() if k != "cases"})
