"""在真實 K 線上統計機器人每筆交易的價格報酬（未槓桿、未扣手續費）：勝率、平均贏幅、平均輸幅、出場原因。"""
import json, sys
import numpy as np
from analyze import SYMBOLS, BARS_22H, load

def trades(k, start, tp, sl, max_hold, rng):
    o, h, l, c = k["o"], k["h"], k["l"], k["c"]
    i, end, out = start, start + BARS_22H, []
    while i < end - 1:
        side = 1 if c[i - 1] >= o[i - 12] else -1
        entry, j, res, why = o[i], i, None, "timeout"
        while j < min(i + max_hold, end):
            up, dn = h[j] / entry - 1, 1 - l[j] / entry
            fav, adv = (up, dn) if side == 1 else (dn, up)
            if adv >= sl: res, why = -sl, "stop"; break
            if fav >= tp: res, why = tp, "take"; break
            j += 1
        if res is None:
            j = min(j, end - 1); res = side * (c[j] / entry - 1)
        out.append((res, why))
        i = j + 1 + int(rng.integers(0, 6))
    return out

ks = {s: load(".", s) for s in SYMBOLS}
rng = np.random.default_rng(20261223)
allt = []
for r in range(10000):
    s = SYMBOLS[r % 6]; k = ks[s]
    st = int(rng.integers(12, len(k["o"]) - BARS_22H))
    allt += trades(k, st, 0.03, 0.015, 48, rng)
x = np.array([t[0] for t in allt]); why = [t[1] for t in allt]
w, lo = x[x > 0], x[x <= 0]
res = {"trades": len(x), "per_run": len(x) / 10000, "win_rate": float((x > 0).mean()),
       "avg_win_pct": float(w.mean() * 100), "avg_loss_pct": float(-lo.mean() * 100),
       "exit_share": {k2: why.count(k2) / len(why) for k2 in ("take", "stop", "timeout")},
       "breakeven_win_rate_1x_nofee": float(-lo.mean() / (w.mean() - lo.mean()))}
print(json.dumps(res, indent=1))
json.dump(res, open("trade_stats.json", "w"), indent=1)
