"""替影片配音效並檢查:找素材 → 對位混音 → 檢查 → 對症修正。

依賴:Python 3.10+、numpy、ffmpeg(PATH 裡要找得到)。
  python sfx_pipeline.py fetch  --queries queries.json --out lib/openverse
  python sfx_pipeline.py mix    --cues "1.5:door,3.2:ball" --lib lib/openverse --mode naive|trim|loop --out out.wav [--video in.mp4]
  python sfx_pipeline.py check  --cues "1.5,3.2" out.wav
"""
import argparse, json, re, subprocess, sys, time, urllib.parse, urllib.request
from pathlib import Path
import numpy as np

SR = 48000
HOP = SR // 200                      # 5 毫秒
SYNC_MS, EXTRA_MS, EXTRA_DB = 45, 150, 12
LUFS_MIN, LUFS_MAX, TP_MAX = -24.0, -12.0, -1.0
TARGET_LUFS, TARGET_TP = -16.0, -1.5
UA = {"User-Agent": "sfx-pipeline/1.0"}


def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)


def save(path, x):
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "pcm_f32le", str(path)], input=x.astype(np.float32).tobytes(), check=True)


def envelope(x):
    n = len(x) // HOP
    return 20 * np.log10(np.sqrt((x[: n * HOP].reshape(n, HOP) ** 2).mean(1)) + 1e-6)


def onsets(x):
    """回傳 [(秒, dB)]:5 毫秒音量比前 40 毫秒的最小值高 12 dB 以上、且在全曲峰值 -30 dB 之內。"""
    if len(x) < HOP * 4: return []
    e = np.concatenate([np.full(8, -120.0), envelope(x), np.full(8, -120.0)])
    top, found, i = e.max(), [], 8
    while i < len(e) - 8:
        if e[i] > top - 30 and e[i] - e[i - 8:i].min() >= 12:
            peak = e[i:i + 8].max()
            j = i + int(np.argmax(e[i:i + 8] > peak - 20))
            found.append(((j - 8) * HOP / SR, float(peak))); i = j + 20
        else: i += 1
    return found


def loudness(path):
    err = subprocess.run(["ffmpeg", "-nostats", "-i", str(path), "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True, encoding="utf-8", errors="replace").stderr
    s = err[err.rfind("Summary:"):]
    return float(re.search(r"I:\s+(-?[\d.]+|-inf)", s)[1]), float(re.search(r"Peak:\s+(-?[\d.]+|-inf)", s)[1])


def check(path, cues):
    hits = onsets(load(path)); lufs, tp = loudness(path)
    offs = []
    for c in cues:
        near = min(hits, key=lambda h: abs(h[0] - c), default=None)
        offs.append(None if near is None or abs(near[0] - c) > 1 else round((near[0] - c) * 1000))
    top = max((h[1] for h in hits), default=0)
    extra = [round(t, 3) for t, db in hits if min(abs(t - c) for c in cues) * 1000 > EXTRA_MS and db > top - EXTRA_DB]
    problems = [f"第 {i + 1} 個撞擊點" + ("沒有聲音" if o is None else f"偏 {o:+d} 毫秒") for i, o in enumerate(offs) if o is None or abs(o) > SYNC_MS]
    problems += [f"多餘的聲音在 {t} 秒" for t in extra]
    if not LUFS_MIN <= lufs <= LUFS_MAX: problems.append(f"響度 {lufs} LUFS 超出 {LUFS_MIN}~{LUFS_MAX}")
    if tp > TP_MAX: problems.append(f"true peak {tp} dBTP 高於 {TP_MAX}")
    return {"pass": not problems, "offsets_ms": offs, "extra": extra, "lufs": lufs, "tp": tp, "problems": problems}


def head_silence(x):
    return int(np.argmax(np.abs(x) > np.abs(x).max() * 0.1))      # 第一個超過峰值 -20 dB 的取樣


def cut_second_hit(x):
    """第二下撞擊前 30 毫秒淡出,只留第一下。"""
    top = max((d for _, d in onsets(x)), default=0)
    later = [t for t, d in onsets(x) if t * 1000 > EXTRA_MS and d > top - EXTRA_DB]
    if not later: return x
    end, n = int((later[0] - 0.01) * SR), int(0.03 * SR)
    y = x[:end].copy(); y[-n:] *= np.linspace(1, 0, n)
    return y


def lay(cues, sounds, dur, gain=1.0):
    out = np.zeros(int(dur * SR))
    for t, kind in cues:
        s, at = sounds[kind], int(t * SR); n = min(len(s), len(out) - at)
        out[at:at + n] += s[:n]
    return out * gain


def squash(x, drive=3.0):
    """軟限幅:壓低尖峰,同樣的 true peak 下聽起來更大聲。"""
    top = np.abs(x).max() + 1e-9
    return np.tanh(x / top * drive) / np.tanh(drive) * top


def mix(cues, sounds, mode, out, dur, max_rounds=6):
    times = [t for t, _ in cues]; log = []
    if mode != "naive": sounds = {k: v[head_silence(v):] for k, v in sounds.items()}
    if mode == "loop": sounds = {k: v / (np.abs(v).max() + 1e-9) * 0.5 for k, v in sounds.items()}
    gain = 1.0
    for r in range(1, max_rounds + 1):
        save(out, lay(cues, sounds, dur, gain)); res = check(out, times); log.append(res)
        if mode != "loop" or res["pass"] or r == max_rounds: break
        if res["extra"]: sounds = {k: cut_second_hit(v) for k, v in sounds.items()}
        else:
            if res["lufs"] < LUFS_MIN and res["tp"] > TARGET_TP - 1: sounds = {k: squash(v) for k, v in sounds.items()}
            gain *= 10 ** (min(TARGET_LUFS - res["lufs"], TARGET_TP - res["tp"]) / 20)
    return {"mode": mode, "rounds": len(log), **log[-1], "history": [h["problems"] for h in log]}


def get(url, tries=3):
    for n in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r: return r.read()
        except OSError as e:
            if n == tries - 1: sys.exit(f"下載失敗 {url}:{e}")
            time.sleep(2 * (n + 1))


def fetch(queries, out):
    out.mkdir(parents=True, exist_ok=True); credits = {}
    for kind, q in queries.items():
        t0 = time.time()
        rows = json.loads(get("https://api.openverse.org/v1/audio/?" + urllib.parse.urlencode({"q": q, "page_size": 20})))["results"]
        ok = [r for r in rows if r["license"] in ("cc0", "by", "pdm") and 0.3 <= (r["duration"] or 0) / 1000 <= 4]
        if not ok: sys.exit(f"{q}:前 20 筆沒有合用的素材,換個關鍵字")
        r = ok[0]; (out / f"{kind}.src").write_bytes(get(r["url"])); save(out / f"{kind}.wav", load(out / f"{kind}.src")); (out / f"{kind}.src").unlink()
        credits[kind] = {"query": q, "title": r["title"], "creator": r["creator"], "license": f"{r['license']} {r['license_version'] or ''}".strip(), "url": r["foreign_landing_url"], "source": r["source"], "seconds": round(time.time() - t0, 2)}
    (out / "credits.json").write_text(json.dumps(credits, ensure_ascii=False, indent=1), encoding="utf-8")
    return credits


def main():
    p = argparse.ArgumentParser(); s = p.add_subparsers(dest="cmd", required=True)
    f = s.add_parser("fetch"); f.add_argument("--queries", required=True); f.add_argument("--out", required=True)
    m = s.add_parser("mix"); m.add_argument("--cues", required=True); m.add_argument("--lib", required=True); m.add_argument("--mode", choices=["naive", "trim", "loop"], default="loop"); m.add_argument("--out", required=True); m.add_argument("--dur", type=float, default=6.0); m.add_argument("--video")
    c = s.add_parser("check"); c.add_argument("--cues", required=True); c.add_argument("wav")
    a = p.parse_args()
    if a.cmd == "fetch": res = fetch(json.loads(Path(a.queries).read_text(encoding="utf-8")), Path(a.out))
    elif a.cmd == "check": res = check(a.wav, [float(t) for t in a.cues.split(",")])
    else:
        cues = [(float(t), k) for t, k in (c.split(":") for c in a.cues.split(","))]
        res = mix(cues, {k: load(Path(a.lib) / f"{k}.wav") for _, k in cues}, a.mode, a.out, a.dur)
        if a.video: subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", a.video, "-i", a.out, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", str(Path(a.out).with_suffix(".mp4"))], check=True)
    print(json.dumps(res, ensure_ascii=False, indent=1))


if __name__ == "__main__": main()
