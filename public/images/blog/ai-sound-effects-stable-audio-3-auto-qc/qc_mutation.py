"""檢查器自己的考試:拿已通過 QC 的音效,逐一注入 9 種已知瑕疵,看對應那道檢查抓不抓得到。"""
import json, sys
from collections import defaultdict
import numpy as np, soundfile as sf
import sfx_qc as Q
rng = np.random.default_rng(0)
def hit(x, sr, at, g=1.0):
    y = x.copy(); n = int(at * sr); m = min(len(x) - n, int(0.6 * sr)); y[n:n + m] += g * x[:m]; return y
M = {  # 名稱: (注入方式, 應該亮的檢查)
 "靜音": (lambda x, sr: x * 0.001, {"silent"}),
 "破音(增益 4 倍後截頂)": (lambda x, sr: np.clip(x / np.abs(x).max() * 4, -1, 1), {"clipped"}),
 "直流偏移 0.03": (lambda x, sr: x * 0.9 + 0.03, {"dc_offset"}),
 "底噪 -30 dB": (lambda x, sr: x + rng.normal(0, np.abs(x).max() * 10 ** (-30 / 20), x.shape), {"noisy", "cut_tail", "too_long"}),
 "底噪 -40 dB": (lambda x, sr: x + rng.normal(0, np.abs(x).max() * 10 ** (-40 / 20), x.shape), {"noisy", "cut_tail", "too_long"}),
 "尾巴被切(只留前 30%)": (lambda x, sr: (lambda e: np.concatenate([e[: int(len(e) * .3)]]))(Q.first_event(x, sr)[0]), {"cut_tail"}),
 "時間倒放": (lambda x, sr: x[::-1].copy(), {"wrong_shape", "too_long", "cut_tail", "slow_attack"}),
 "疊 40 Hz 嗡聲": (lambda x, sr: x * .2 + .5 * np.sin(2 * np.pi * 40 * np.arange(len(x)) / sr), {"sub60"}),
 "連打(0.12 秒一下,10 下)": (lambda x, sr: sum((hit(np.zeros_like(x), sr, 0) + np.pad(x, (int(k * .12 * sr), 0))[: len(x)] for k in range(1, 10)), x.copy()), {"too_long", "wrong_shape"}),
}
cat = {c["id"]: c for c in json.load(open("catalog.json", encoding="utf8"))}; rep = json.load(open(sys.argv[1], encoding="utf8"))
good = [r for r in rep if r.get("picked") and r["single"] and r["shape"] in ("impulse", "decay")]
res = defaultdict(lambda: [0, 0, 0])
for r in good:
    x, sr = sf.read(f"raw/{r['id']}__s{r['seed']}.wav"); x = Q.mono(x)
    for k, (f, want) in M.items():
        bad = set(Q.check(f(x, sr), sr, r["shape"], True)["bad"]); res[k][0] += 1; res[k][1] += bool(bad); res[k][2] += bool(bad & want)
print("底稿", len(good), "個")
for k, (n, a, b) in res.items(): print(f"{k}: 擋下 {a}/{n},理由正確 {b}/{n}")
json.dump({"n": len(good), "rows": {k: v for k, v in res.items()}}, open("mutation.json", "w", encoding="utf8"), ensure_ascii=False)
