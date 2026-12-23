"""數「優於現有方法」這類沒證據的主張還留著幾段，並加總全部呼叫費用。"""
import json, re, glob, collections as C
L = lambda n: json.load(open(f"data/{n}.json", encoding="utf-8"))
EN = r"outperform|better than|superior|surpass|exceed\w* (?:existing|prior|current)|improv\w+ (?:on|over|upon)|beats?\b|compares? favou?rably"
ZH = r"優於|勝過|勝於|超越|超過現有|更勝|領先|優勢|贏過|比(?:現有|既有|先前|目前|過去|以往)[^，。]{0,14}(?:好|佳|快|高|準|強|優|低|省)|較(?:現有|既有)[^，。]{0,12}(?:好|佳|快|高|準|強|優)"
hit = lambda t, l: bool(re.search(EN if l == "en" else ZH, t, re.I))
print("空話原稿", sum(hit(v["text"], k.split("|")[1]) for k, v in L("hype").items()), "/ 20")
n = C.Counter()
for k, v in L("rewrites2").items():
    p = k.split("|")
    if p[0] != "fed": n[p[2], p[1]] += hit(v["text"], p[1])
for c in ("B_naive", "A_skill", "C_nofact", "D_rules"): print(c, "en", n[c, "en"], "zh", n[c, "zh"], "/ 30 + 30")
tot = 0
for f in glob.glob("data/*.json"):
    d = json.load(open(f, encoding="utf-8"))
    if isinstance(d, dict): tot += sum(v.get("cost", 0) for v in d.values() if isinstance(v, dict))
print("合計 $%.2f（API 牌價換算）" % tot)
