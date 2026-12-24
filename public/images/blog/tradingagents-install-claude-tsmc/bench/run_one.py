"""usage: python run_one.py <run_id> <trade_date> <out_dir>"""
import json
import os
import pathlib
import sys
import time

from tradingagents.default_config import DEFAULT_CONFIG
from tradingagents.graph.trading_graph import TradingAgentsGraph

ANALYSTS = os.environ.get("ANALYSTS", "market,news,fundamentals").split(",")
run, date, out = sys.argv[1], sys.argv[2], pathlib.Path(sys.argv[3]).resolve() / sys.argv[1]
out.mkdir(parents=True, exist_ok=True)
cfg = DEFAULT_CONFIG.copy()
cfg.update({
    "llm_provider": "openai_compatible",
    "backend_url": f"http://127.0.0.1:{os.environ.get('RELAY','18765')}/{run}/v1",
    "quick_think_llm": "sonnet", "deep_think_llm": "sonnet",
    "max_debate_rounds": 1, "max_risk_discuss_rounds": 1,
    "output_language": "Traditional Chinese",
    "results_dir": str(out),
    # A shared decision log would let a later run read an earlier run's verdict.
    "memory_log_path": str(out / "memory.md"),
})
t = time.time()
ta = TradingAgentsGraph(selected_analysts=ANALYSTS, config=cfg)
state, decision = ta.propagate("2330.TW", date)
ta.save_reports(state, "2330.TW")
rec = {"run": run, "date": date, "decision": decision, "sec": round(time.time() - t, 1),
       "final": state["final_trade_decision"], "fundamentals": state.get("fundamentals_report"),
       "market": state["market_report"], "news": state["news_report"],
       "plan": state.get("investment_plan"), "trader": state.get("trader_investment_plan")}
(out / "result.json").write_text(json.dumps(rec, ensure_ascii=False, indent=1), encoding="utf-8")
print(run, date, decision, rec["sec"], flush=True)
