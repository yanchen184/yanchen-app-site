"""讀 twin.py 的輸出算命中率。用法：python score.py <輸出資料夾>
命中率＝和「本人第一次作答」相同的題數比例；信賴區間以受訪者為單位做 bootstrap。"""
import json
import random
import statistics as st
import sys
from collections import Counter
from pathlib import Path

P = [json.loads(f.read_text(encoding="utf-8")) for f in sorted(Path(sys.argv[1]).glob("p*.json"))]
hit = lambda a, b: sum(x == y for x, y in zip(a, b)) / len(b)


def majority(i: int) -> list[str]:
    others = [p["truth"] for k, p in enumerate(P) if k != i]
    return [Counter(col).most_common(1)[0][0] for col in zip(*others)]


per = {"majority": [hit(majority(i), p["truth"]) for i, p in enumerate(P)]}
for c in ("demo", "survey", "interview", "both"):
    per[c] = [st.mean(hit(run, p["truth"]) for run in p["pred"][c]) for p in P]
per["retest"] = [hit(p["retest"], p["truth"]) for p in P]
rng = random.Random(0)


def ci(xs: list[float]) -> tuple[float, float]:
    m = sorted(st.mean(rng.choices(xs, k=len(xs))) for _ in range(5000))
    return round(m[125], 3), round(m[4874], 3)


out = {c: {"mean": round(st.mean(v), 3), "ci95": ci(v), "per_person": [round(x, 3) for x in v]} for c, v in per.items()}
for a, b in (("survey", "demo"), ("interview", "demo"), ("both", "demo"), ("interview", "survey"), ("both", "interview")):
    d = [x - y for x, y in zip(per[a], per[b])]
    out[f"{a}-{b}"] = {"mean": round(st.mean(d), 3), "ci95": ci(d), "wins": sum(x > 0 for x in d), "losses": sum(x < 0 for x in d)}
Path(sys.argv[1], "summary.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
for k, v in out.items():
    print(k, {x: y for x, y in v.items()})
