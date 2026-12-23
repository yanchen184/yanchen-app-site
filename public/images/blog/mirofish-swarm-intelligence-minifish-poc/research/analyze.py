"""彙整回測：python -X utf8 analyze.py → results.json"""
import json
import random
import re
import statistics as st
from collections import Counter
from pathlib import Path

from label import CATS, real_units

THEMES = {
    "漲了還是比別家便宜": r"還是便宜|比.{0,8}便宜|CP|算便宜|很便宜|良心",
    "撐很久、早該漲": r"撐很久|很久沒漲|早該漲|本來就該|撐了|多年沒漲",
    "不喝、少喝、自己泡": r"自己泡|不喝|少喝|白開水|戒|不買",
    "改買別家／超商／罐裝": r"超商|便利商店|罐裝|北投紅茶|別家|其他家|隔壁|手搖.{0,4}換",
    "怪工資、電費、政策": r"基本工資|工資|電費|政府|通膨|CPI|政策|執政",
    "南北價差": r"南部|中部|北部.{0,6}貴|南北",
    "XX嵐 改名梗": None,
}


def dist(labels):
    c = Counter(labels)
    n = sum(c[k] for k in CATS) or 1
    return {k: c[k] / n for k in CATS}


def tvd(p, q):
    return sum(abs(p[k] - q[k]) for k in CATS) / 2


def renamed_lan(t):
    return any(m not in ("50", "五十") for m in re.findall(r"([0-9一二三四五六七八九十百]+[塊元]?)嵐", t))


def themes(texts):
    return {name: sum(bool(re.search(rx, t)) if rx else renamed_lan(t) for t in texts) for name, rx in THEMES.items()}


def sim_group(path):
    runs = []
    for f in sorted(Path(path).glob("run*.json")):
        r = json.loads(f.read_text(encoding="utf-8"))
        posts = [t for t in r["timeline"] if t["action"] != "silent" and t.get("content")]
        by_round = {k: [t for t in r["timeline"] if t["round"] == k] for k in (1, 2, 3)}
        runs.append({
            "run": f.stem, "posts": len(posts), "seconds": r["seconds"], "cost_usd": r["cost_usd"],
            "json_fail": sum(not t.get("json_ok", True) for t in r["timeline"]),
            "dist": dist([t["stance"] for t in posts]),
            "sentiment_r1": st.mean(float(t.get("sentiment") or 0) for t in by_round[1]),
            "buy_r1": st.mean(float(t.get("buy_probability") or 0) for t in by_round[1]),
            "buy_r3": st.mean(float(t.get("buy_probability") or 0) for t in by_round[3]),
            "themes": themes([t["content"] for t in posts]),
            "conclusion": r["report"].get("conclusion", ""),
        })
    return runs


def summarize(runs, real):
    for r in runs:
        r["tvd"] = round(tvd(r["dist"], real), 4)
    tv = [r["tvd"] for r in runs]
    out = {"n_runs": len(runs), "tvd_mean": round(st.mean(tv), 4), "tvd_sd": round(st.pstdev(tv), 4),
           "tvd_min": min(tv), "tvd_max": max(tv),
           "dist_mean": {k: round(st.mean(r["dist"][k] for r in runs), 4) for k in CATS},
           "dist_sd": {k: round(st.pstdev(r["dist"][k] for r in runs), 4) for k in CATS},
           "runs": runs}
    if "buy_r1" in runs[0]:
        for key in ("sentiment_r1", "buy_r1", "buy_r3", "seconds", "cost_usd"):
            vals = [r[key] for r in runs]
            out[key] = {"mean": round(st.mean(vals), 4), "sd": round(st.pstdev(vals), 4)}
        out["theme_hit_runs"] = {name: sum(r["themes"][name] > 0 for r in runs) for name in THEMES}
        out["json_fail_total"] = sum(r["json_fail"] for r in runs)
    return out


def main():
    texts, gold = real_units()
    real = dist(gold)
    rng = random.Random(42)
    boot = sorted(tvd(dist(rng.choices(gold, k=len(gold))), real) for _ in range(2000))
    uniform = {k: 1 / len(CATS) for k in CATS}
    res = {
        "queried": "2026-12-24",
        "real": {"n": len(gold), "dist": {k: round(v, 4) for k, v in real.items()},
                 "themes": themes(texts),
                 "bootstrap_tvd_median": round(boot[len(boot) // 2], 4),
                 "bootstrap_tvd_p95": round(boot[int(len(boot) * 0.95)], 4)},
        "uniform_guess_tvd": round(tvd(uniform, real), 4),
        "A_fixed": summarize(sim_group("runs/A_fixed"), real),
        "B_auto": summarize(sim_group("runs/B_auto"), real),
    }
    one = []
    for f in sorted(Path("runs/C_oneshot").glob("run*.json")):
        d = json.loads(f.read_text(encoding="utf-8"))
        one.append({"run": f.stem, "dist": d["share"], "top_themes": d.get("top_themes", []),
                    "cost_usd": d["usage"]["cost_usd"]})
    res["C_oneshot"] = summarize(one, real)
    res["D_tuned"] = summarize(sim_group("runs/D_tuned"), real)
    Path("results.json").write_text(json.dumps(res, ensure_ascii=False, indent=1), encoding="utf-8")
    print("real", res["real"]["dist"], "boot p50/p95", res["real"]["bootstrap_tvd_median"], res["real"]["bootstrap_tvd_p95"])
    print("uniform", res["uniform_guess_tvd"])
    for g in ("A_fixed", "B_auto", "C_oneshot", "D_tuned"):
        s = res[g]
        print(g, "TVD", s["tvd_mean"], "±", s["tvd_sd"], s["dist_mean"],
              {k: s.get(k) for k in ("sentiment_r1", "buy_r1", "buy_r3", "seconds", "cost_usd", "theme_hit_runs", "json_fail_total")})


if __name__ == "__main__":
    main()
