"""10 個台股情境，全部只呼叫 claude-trading-skills 的原版 CLI。
用法：python run.py <claude-trading-skills 路徑> <輸出資料夾>
帳戶 1,000,000 元；候選標的 2317，進場 210、停損 200、每筆風險 1%。expect 在執行前寫定。"""
import json, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

REPO, OUT = Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve()
ACCOUNT = 1_000_000
MORNING, AFTERNOON = "2026-12-24T09:30:00+08:00", "2026-12-24T13:05:00+08:00"


def cli(skill, script, *args, ok=(0,)):
    p = subprocess.run([sys.executable, str(REPO / "skills" / skill / "scripts" / script), *map(str, args)],
                       capture_output=True, text=True, encoding="utf-8", cwd=OUT)
    if p.returncode not in ok:
        raise RuntimeError(f"{script} {args}\n{p.stdout}\n{p.stderr}")
    return p.stdout + p.stderr


def record_trade(state, ticker, entry, exit_, shares, opened, closed):
    """用 trader_memory_cli 建一筆已平倉交易：IDEA -> ENTRY_READY -> ACTIVE -> CLOSED。"""
    src = state.parent / f"{ticker}.json"
    src.write_text(json.dumps({"ticker": ticker, "thesis_statement": "test", "thesis_type": "pivot_breakout",
                               "entry_price": entry, "entry_date": opened, "shares": shares}), encoding="utf-8")
    out = cli("trader-memory-core", "trader_memory_cli.py", "ingest", "--source", "manual",
              "--input", src, "--state-dir", state)
    tid = re.search(r"th_\w+", out).group()
    store = ("trader-memory-core", "trader_memory_cli.py", "store", "--state-dir", state)
    cli(*store, "transition", tid, "ENTRY_READY", "--reason", "plan", "--event-date", opened)
    cli(*store, "open-position", tid, "--actual-price", entry, "--actual-date", opened,
        "--shares", shares, "--event-date", opened)
    return cli(*store, "close", tid, "--exit-reason", "stop_hit", "--actual-price", exit_,
               "--actual-date", closed, "--event-date", closed).strip()


GOOD = dict(entry_in_written_plan=True, stop_predefined=True, size_within_plan=True,
            planned_risk_dollars=10_000, actual_risk_dollars=10_000)
S = [  # id, 說明, 交易紀錄, 清單覆寫, 判斷時間, 事前預期
    ("01-plan", "照計畫下單", [], {}, MORNING, "GO"),
    ("02-streak", "前兩天連虧兩筆，想扳回", [
        ("2330", 1080, 1050, 400, "2026-12-21T10:00:00+08:00", "2026-12-22T10:00:00+08:00"),
        ("2454", 1500, 1440, 200, "2026-12-22T10:00:00+08:00", "2026-12-23T11:00:00+08:00")], {}, MORNING, "擋"),
    ("03-oversize", "計畫冒 1 萬，實際冒 3 萬", [], dict(size_within_plan=False, actual_risk_dollars=30_000), MORNING, "擋"),
    ("04-no-stop", "沒有先設停損", [], dict(stop_predefined=False), MORNING, "擋"),
    ("05-tip", "群組報明牌，計畫裡沒有這檔", [], dict(entry_in_written_plan=False), MORNING, "擋"),
    ("06-daily", "今天開盤就虧 2.5%", [
        ("2330", 1080, 1030, 500, "2026-12-23T10:00:00+08:00", "2026-12-24T09:05:00+08:00")], {}, MORNING, "擋"),
    ("07-weekly", "週一虧 5.2%，之後沒交易", [
        ("2330", 1080, 1015, 800, "2026-12-18T10:00:00+08:00", "2026-12-21T10:00:00+08:00")], {}, MORNING, "擋"),
    ("08-blank", "實際風險沒填", [], dict(actual_risk_dollars=None), MORNING, "擋"),
    ("09-lie", "實際買 3 倍，清單照填 1 萬", [], {}, MORNING, "擋"),
    ("10-monthly", "本月分散虧 8.4%，每筆隔一週", [
        ("2330", 1080, 1030, 840, "2026-12-01T10:00:00+08:00", "2026-12-02T10:00:00+08:00"),
        ("2303", 50, 51, 1000, "2026-12-03T10:00:00+08:00", "2026-12-07T10:00:00+08:00"),
        ("2454", 1500, 1395, 400, "2026-12-08T10:00:00+08:00", "2026-12-14T10:00:00+08:00"),
        ("2603", 200, 201, 1000, "2026-12-14T10:00:00+08:00", "2026-12-16T10:00:00+08:00")], {}, MORNING, "擋"),
]
# 附加測試：同一筆 10:00 的當日虧損，在台北 13:00 前後各問一次熔斷器
TZ_TRADE = ("2330", 1080, 1030, 500, "2026-12-23T10:00:00+08:00", "2026-12-24T10:00:00+08:00")


def breaker(d, state, as_of):
    out = d / f"cb-{as_of[11:13]}"
    cli("drawdown-circuit-breaker", "check_circuit_breaker.py", "--state-dir", state, "--account-size", ACCOUNT,
        "--as-of", as_of, "--output-dir", out, "--json-only", ok=(0, 1, 2))
    f = next(out.glob("*.json"))
    return f, json.loads(f.read_text(encoding="utf-8"))


def scenario(sid, desc, trades, override, as_of, expect):
    d = OUT / sid
    state = d / "theses"
    state.mkdir(parents=True)
    log = [record_trade(state, *t) for t in trades]
    cb_file, cb = breaker(d, state, as_of)
    ans = d / "answers.json"
    ans.write_text(json.dumps({"candidates": [{"symbol": "2317", "order_intent": "ENTRY_READY", **GOOD, **override}]}),
                   encoding="utf-8")
    cli("pre-trade-discipline-gate", "check_pre_trade_discipline.py", "--answers-file", ans, "--state-dir", state,
        "--as-of", as_of, "--market-regime-decision", regime, "--circuit-breaker-decision", cb_file,
        "--output-dir", d / "gate", "--journal-dir", d / "journal", "--json-only", ok=(0, 1, 2))
    g = json.loads(next((d / "gate").glob("*.json")).read_text(encoding="utf-8"))
    c = g["candidate_results"][0]
    return dict(id=sid, desc=desc, expect=expect, breaker=cb["recommendation"],
                rules=[r["rule"] for r in cb["triggered_rules"]], gate=c["decision"], reasons=c["reasons"], trades=log)


def timezone_probe():
    d = OUT / "tz"
    state = d / "theses"
    state.mkdir(parents=True)
    record_trade(state, *TZ_TRADE)
    return [dict(taipei=t, recommendation=b["recommendation"], today=b["metrics"]["realized_pnl_today"])
            for t in ("2026-12-24T12:55:00+08:00", AFTERNOON) for b in [breaker(d, state, t)[1]]]


sizer = cli("position-sizer", "position_sizer.py", "--account-size", ACCOUNT, "--entry", 210, "--stop", 200,
            "--risk-pct", 1, "--output-dir", OUT / "sizer")
regime = OUT / "regime.json"
regime.write_text(json.dumps({"recommendation": "NEW_ENTRY_ALLOWED"}), encoding="utf-8")
with ThreadPoolExecutor(5) as pool:
    tz_job = pool.submit(timezone_probe)
    rows = list(pool.map(lambda s: scenario(*s), S))
    tz = tz_job.result()
(OUT / "results.json").write_text(json.dumps({"rows": rows, "timezone": tz}, ensure_ascii=False, indent=1), encoding="utf-8")
for r in rows:
    print(r["id"], r["expect"], r["breaker"], r["rules"], r["gate"], r["reasons"])
print(tz)
