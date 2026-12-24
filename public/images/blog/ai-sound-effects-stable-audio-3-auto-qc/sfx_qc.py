"""音效自動 QC:10 道檢查 + 形狀分數。依賴 numpy、soundfile。
  python sfx_qc.py catalog.json raw/ report.json"""
import json, sys
from pathlib import Path
import numpy as np
FRAME = 0.010
TH = dict(silent_db=-45, clip_ratio=0.0005, dc=0.01, max_event_s=1.5, shape=0.55, tail_db=-26, noise_db=-38, sub60=0.6, dup=0.9995, attack_s=0.10)

def mono(x): return x.mean(1) if x.ndim > 1 else x
def envelope(x, sr):
    n = int(FRAME * sr); k = len(x) // n
    return np.sqrt((x[: k * n].reshape(k, n) ** 2).mean(1)) if k else np.zeros(1)
def db(v): return 20 * np.log10(max(float(v), 1e-9))

def first_event(x, sr):
    """從第一個接近峰值(6 dB 內)的位置往後,找到連續 50 ms 低於 -30 dB 就切。回傳 (音訊, 有沒有切到安靜處)。"""
    env = envelope(x, sr); top = env.max(); start = int(np.argmax(env >= top * 0.5)); thr = top * 10 ** (-30 / 20)
    head = start
    while head > 0 and env[head - 1] > thr: head -= 1
    quiet = 0; n = int(FRAME * sr)
    for i in range(start, len(env)):
        quiet = quiet + 1 if env[i] < thr else 0
        if quiet >= 5: return x[head * n: (i + 1) * n], True
    return x[head * n:], False

def template(shape, n):
    t = np.linspace(0, 1, n)
    return {"impulse": np.exp(-t * 12), "decay": np.exp(-t * 3), "swell": np.sin(np.pi * t) ** 2, "sustain": np.ones(n)}[shape]
def shape_match(env, shape):
    e = env / (env.max() + 1e-9)
    if shape == "sustain": return float(np.clip(np.mean(e > 10 ** (-20 / 20)), 0, 1))
    if shape == "swell":                                     # 峰值位置不固定,把峰值對到樣板中央再比
        p = int(np.argmax(e)); n = max(p, len(e) - p) * 2 + 1; w = np.zeros(n); w[n // 2 - p: n // 2 - p + len(e)] = e; e = w
    return float(1 - np.mean(np.abs(e - template(shape, len(e)))))

def check(x, sr, shape, single):
    x = mono(x); env = envelope(x, sr); full_top = env.max(); bad = []
    if db(np.sqrt(np.mean(x ** 2))) < TH["silent_db"] and db(np.abs(x).max()) < -30: bad.append("silent")
    pk = np.abs(x).max()
    if pk > 0.5 and np.mean(np.abs(x) >= pk * 0.999) > TH["clip_ratio"]: bad.append("clipped")
    if abs(x.mean()) > TH["dc"]: bad.append("dc_offset")
    ev, closed = first_event(x, sr) if single else (x, True)
    ev_env = envelope(ev, sr)
    if single and len(ev) / sr > TH["max_event_s"]: bad.append("too_long")
    sm = shape_match(ev_env, shape)
    if sm < TH["shape"]: bad.append("wrong_shape")
    if single and shape in ("impulse", "decay") and int(np.argmax(ev_env >= ev_env.max() * 0.7)) * FRAME > TH["attack_s"]: bad.append("slow_attack")
    tail = ev_env[-3:].mean() if len(ev_env) >= 3 else ev_env[-1]
    if (single and not closed) or (not single and shape in ("decay", "swell") and db(tail / (full_top + 1e-9)) > TH["tail_db"]): bad.append("cut_tail")
    if single and db(np.percentile(env, 10) / (full_top + 1e-9)) > TH["noise_db"]: bad.append("noisy")
    sp = np.abs(np.fft.rfft(ev)) ** 2; f = np.fft.rfftfreq(len(ev), 1 / sr)
    if sp[f < 60].sum() / (sp.sum() + 1e-12) > TH["sub60"]: bad.append("sub60")
    return {"bad": bad, "shape_score": round(sm, 3), "event_s": round(len(ev) / sr, 3), "env": env}

def run(cat, folder):
    import soundfile as sf
    rep = []
    for c in cat:
        kept = []; fs = sorted(Path(folder).glob(c["id"] + "__s*.wav"))
        for p in fs:
            x, sr = sf.read(str(p)); r = check(x, sr, c["shape"], c["single"]); e = r.pop("env"); e = e / (np.linalg.norm(e) + 1e-9)
            if any(len(k) == len(e) and float(k @ e) > TH["dup"] for k in kept): r["bad"].append("duplicate")
            kept.append(e); rep.append({"id": c["id"], "seed": int(p.stem.split("__s")[1]), "group": c["group"], "shape": c["shape"], "single": c["single"], "ok": not r["bad"], **r})
    for c in cat:                                            # 全過的版本裡挑形狀分數最高的
        ok = [r for r in rep if r["id"] == c["id"] and r["ok"]]
        if ok: max(ok, key=lambda r: r["shape_score"])["picked"] = True
    return rep
if __name__ == "__main__":
    rep = run(json.loads(Path(sys.argv[1]).read_text(encoding="utf-8")), sys.argv[2]); Path(sys.argv[3]).write_text(json.dumps(rep, ensure_ascii=False, indent=0), encoding="utf-8")
    from collections import Counter
    print(len(rep), "個,通過", sum(r["ok"] for r in rep), ";有合格版的音效", len({r["id"] for r in rep if r["ok"]})); print(Counter(b for r in rep for b in r["bad"]).most_common())
