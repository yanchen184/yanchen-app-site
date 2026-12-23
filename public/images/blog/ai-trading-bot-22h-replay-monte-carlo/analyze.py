"""用 Binance 5 分鐘 K 線（2026-06-23 ～ 2026-12-22，台灣時間）檢驗「22 小時翻 3.5 倍」。

用法：python analyze.py <csv 資料夾> <輸出 json>
輸出三組結果：
  windows   每個 22 小時視窗的現貨報酬分佈，以及各槓桿「先碰到 3.5 倍、沒先爆倉」的比例
  bot       在真實 K 線上跑槓桿趨勢機器人 10,000 次的最終資金分佈
  monthly   每個月份（行情不同）的機器人結果
"""
import json
import sys
from pathlib import Path

import numpy as np

SYMBOLS = ["BTCUSDT", "ETHUSDT", "SOLUSDT", "DOGEUSDT", "PEPEUSDT", "WIFUSDT"]
BARS_22H = 22 * 12
TARGET = 3.5
FEE_SIDE = 0.0005      # 合約吃單手續費，每邊 0.05%（以名目價值計）
MAINT = 0.005          # 維持保證金 0.5%
TZ_OFFSET_MS = 8 * 3600 * 1000


def load(folder, sym):
    a = np.loadtxt(Path(folder) / f"{sym}_5m.csv", delimiter=",", skiprows=1)
    return {"t": a[:, 0], "o": a[:, 1], "h": a[:, 2], "l": a[:, 3], "c": a[:, 4]}


def month_of(ms):
    return np.datetime_as_string((ms + TZ_OFFSET_MS).astype("datetime64[ms]"), unit="M")


def window_stats(k, leverages):
    """每小時開一個 22 小時視窗：現貨報酬，以及各槓桿做多／做空先達 3.5 倍的比例。"""
    o, h, l, c = k["o"], k["h"], k["l"], k["c"]
    starts = np.arange(0, len(o) - BARS_22H, 12)
    spot = np.array([c[s + BARS_22H - 1] / o[s] for s in starts])
    best_up = np.array([h[s:s + BARS_22H].max() / o[s] for s in starts])
    out = {
        "windows": int(len(starts)),
        "spot_median": float(np.median(spot)),
        "spot_max": float(spot.max()),
        "spot_min": float(spot.min()),
        "max_intrawindow_high": float(best_up.max()),
        "spot_ge_3_5x": int((spot >= TARGET).sum()),
        "leverage": {},
    }
    for L in leverages:
        need = (TARGET - 1 + 2 * FEE_SIDE * L) / L     # 價格要走多少才到 3.5 倍（扣來回手續費）
        liq = 1 / L - MAINT                            # 反向走多少會爆倉
        res = {}
        for side in ("long", "short"):
            hit = liqd = 0
            for s in starts:
                hh, ll = h[s:s + BARS_22H] / o[s], l[s:s + BARS_22H] / o[s]
                fav = hh - 1 if side == "long" else 1 - ll
                adv = 1 - ll if side == "long" else hh - 1
                i_hit = np.argmax(fav >= need) if (fav >= need).any() else None
                i_liq = np.argmax(adv >= liq) if (adv >= liq).any() else None
                # 同一根 K 線內兩者都碰到時，保守算爆倉在先
                if i_liq is not None and (i_hit is None or i_liq <= i_hit):
                    liqd += 1
                elif i_hit is not None:
                    hit += 1
            res[side] = {"hit_3_5x": hit, "liquidated": liqd,
                         "hit_rate": hit / len(starts), "liq_rate": liqd / len(starts),
                         "price_move_needed": need, "liq_move": liq}
        out["leverage"][str(L)] = res
    return out


def bot_run(k, start, L, tp, sl, max_hold, rng):
    """真實 K 線上的槓桿趨勢機器人：看前 1 小時漲跌決定方向，停利 tp、停損 sl（價格百分比），
    每筆用全部資金，22 小時到或資金歸零就停。"""
    o, h, l, c = k["o"], k["h"], k["l"], k["c"]
    eq, i, end = 1.0, start, start + BARS_22H
    trades = wins = 0
    liq = 1 / L - MAINT
    while i < end - 1 and eq > 0.01:
        side = 1 if c[i - 1] >= o[i - 12] else -1
        entry = o[i]
        stop = min(sl, liq)
        result = None
        j = i
        while j < min(i + max_hold, end):
            up, dn = h[j] / entry - 1, 1 - l[j] / entry
            fav, adv = (up, dn) if side == 1 else (dn, up)
            if adv >= stop:                          # 同根 K 線保守先算停損
                result = -stop if stop < liq else -1 / L
                break
            if fav >= tp:
                result = tp
                break
            j += 1
        if result is None:
            j = min(j, end - 1)
            result = side * (c[j] / entry - 1)
        pnl = L * result - 2 * FEE_SIDE * L
        eq = max(eq * (1 + pnl), 0.0)
        trades += 1
        wins += pnl > 0
        i = j + 1 + int(rng.integers(0, 6))          # 出場後 0～25 分鐘內再進場
    return eq, trades, wins


def bot_mc(ks, runs, L, tp, sl, max_hold, seed, month=None):
    rng = np.random.default_rng(seed)
    finals, trades, wins = [], 0, 0
    pool = []
    for sym, k in ks.items():
        m = month_of(k["t"])
        idx = np.arange(12, len(k["o"]) - BARS_22H)
        if month is not None:
            idx = idx[m[idx] == month]
        pool.append((sym, idx))
    for r in range(runs):
        sym, idx = pool[r % len(pool)]
        s = int(rng.choice(idx))
        eq, t, w = bot_run(ks[sym], s, L, tp, sl, max_hold, rng)
        finals.append(eq)
        trades += t
        wins += w
    f = np.array(finals)
    return {
        "runs": runs, "leverage": L, "tp": tp, "sl": sl,
        "median_x": float(np.median(f)), "mean_x": float(f.mean()),
        "p10_x": float(np.percentile(f, 10)), "p90_x": float(np.percentile(f, 90)),
        "profitable": float((f > 1).mean()), "ge_3_5x": int((f >= TARGET).sum()),
        "ge_3_5x_rate": float((f >= TARGET).mean()), "wiped_lt_10pct": float((f < 0.1).mean()),
        "best_x": float(f.max()), "avg_trades": trades / runs, "win_rate": wins / max(trades, 1),
        "hist_x": np.histogram(np.clip(f, 0, 6), bins=24, range=(0, 6))[0].tolist(),
    }


def main(folder, out):
    ks = {s: load(folder, s) for s in SYMBOLS}
    result = {"source": "Binance data-api.binance.vision /api/v3/klines 5m",
              "period_tw": "2026-06-23 00:00 ～ 2026-12-22 23:55 (UTC+8)",
              "fee_side": FEE_SIDE, "maint": MAINT, "windows": {}, "regime": {}}
    for s, k in ks.items():
        m = month_of(k["t"])
        months = sorted(set(m))
        result["regime"][s] = {mo: float(k["c"][m == mo][-1] / k["o"][m == mo][0] - 1) for mo in months}
        result["windows"][s] = window_stats(k, [1, 3, 5, 10, 20, 50])
        print(s, "done", flush=True)
    configs = [(3, 0.03, 0.015), (10, 0.03, 0.015), (20, 0.03, 0.015), (50, 0.03, 0.015)]
    result["bot"] = [bot_mc(ks, 10000, L, tp, sl, 48, 20261223) for L, tp, sl in configs]
    months = sorted(set(month_of(ks["BTCUSDT"]["t"])))
    result["monthly"] = {mo: bot_mc(ks, 3000, 20, 0.03, 0.015, 48, 7, month=mo) for mo in months}
    Path(out).write_text(json.dumps(result, ensure_ascii=False, indent=1), encoding="utf-8")
    for b in result["bot"]:
        print({k: b[k] for k in b if k != "hist_x"})


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
