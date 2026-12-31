"""用 --export v1 取得剪輯清單，對照標準答案算：停頓剩多長、字頭字尾被切掉多少。
用法：python measure.py <auto-editor.exe> <src 資料夾> <輸出.json>"""
import json, subprocess, sys, tempfile, time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

AE, SRC, OUT = sys.argv[1], Path(sys.argv[2]), sys.argv[3]
truth = json.load(open(SRC / "talk.json", encoding="utf8"))["lines"]
RUNS = [("talk", [])]
RUNS += [("talk", ["--margin", m]) for m in ("0s", "0.05s", "0.1s", "0.3s", "0.5s", "0.1s,0.3s")]
RUNS += [("talk", ["--edit", f"audio:{t}"]) for t in ("1%", "2%", "8%", "15%", "30%")]
RUNS += [("talk", ["--margin", "0s", "--edit", f"audio:{t}"]) for t in ("1%", "2%", "8%", "15%")]
RUNS += [("noisy", [])] + [("noisy", ["--edit", f"audio:{t}"]) for t in ("5%", "6%", "7%", "8%", "10%", "15%")]
RUNS += [("soft", [])] + [("soft", ["--edit", f"audio:{t}"]) for t in ("0.5%", "1%", "2%", "3%")]
RUNS += [("noisy", ["--edit", "audio:-24dB"])]

def run(job):
    clip, args = job
    with tempfile.TemporaryDirectory() as d:
        o = Path(d) / "o.v1"
        t = time.time()
        r = subprocess.run([AE, str(SRC / f"{clip}.mp4"), *args, "--export", "v1", "-o", str(o), "--no-cache"], capture_output=True, text=True, encoding="utf8")
        if not o.exists(): return dict(clip=clip, args=args, error=(r.stdout + r.stderr)[-400:])
        v = json.loads(o.read_text(encoding="utf8"))
    fps = eval(v["timebase"])
    kept = [(a / fps, b / fps) for a, b, s in v["chunks"] if s == 1]
    inside = lambda s, e: sum(max(0, min(e, b) - max(s, a)) for a, b in kept)
    gaps = [(r["gap_after"], round(inside(r["end"], r["end"] + r["gap_after"]), 2)) for r in truth]
    lost = []
    for i, r in enumerate(truth):
        seg = [(max(a, r["start"]), min(b, r["end"])) for a, b in kept if b > r["start"] and a < r["end"]]
        if not seg: lost.append(dict(line=i + 1, whole=True)); continue
        h, tl = seg[0][0] - r["start"], r["end"] - seg[-1][1]
        mid = r["end"] - r["start"] - h - tl - inside(r["start"], r["end"])
        if max(h, tl, mid) > .034: lost.append(dict(line=i + 1, head=round(h, 2), mid=round(mid, 2), tail=round(tl, 2)))
    return dict(clip=clip, args=args, seconds=round(time.time() - t, 2), kept=round(sum(b - a for a, b in kept), 2), pieces=len(kept), gaps=gaps, lost=lost, chunks=v["chunks"])

with ThreadPoolExecutor(4) as ex: res = list(ex.map(run, RUNS))
json.dump(res, open(OUT, "w", encoding="utf8"), ensure_ascii=False, indent=1)
for r in res:
    if "error" in r: print(r); continue
    print(r["clip"], " ".join(r["args"]) or "(default)", "|", r["kept"], "s", r["pieces"], "段", "| 剩", [g[1] for g in r["gaps"] if g[0] >= .8], "| 切字", [tuple(x.values()) for x in r["lost"]])
