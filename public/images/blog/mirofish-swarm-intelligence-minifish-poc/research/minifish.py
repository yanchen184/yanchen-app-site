"""MiniFish：人設 → 多輪共享 feed 互動 → ReportAgent。
用法：python -X utf8 minifish.py <scenario.json> <out_dir> [--runs N] [--auto-personas N]
"""
import argparse
import json
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from llm import call, parse_json

FEED_WINDOW = 10
WORKERS = 4


def gen_personas(scenario, n):
    text, usage = call(f"""事件：{scenario['seed']}
請生成 {n} 位會在台灣網路論壇看到這則消息並可能留言的人，立場、年齡、收入、消費習慣要分散。
只輸出 JSON 陣列：[{{"name": "暱稱", "persona": "一句話人設，含年齡、職業、和這件事的關係"}}]""")
    return parse_json(text)[:n], usage


def agent_prompt(scenario, agent, round_no, feed, memory):
    feed_text = "\n".join(f"- @{p['name']}：{p['content']}" for p in feed[-FEED_WINDOW:]) or "（還沒有人發言）"
    memory_text = "\n".join(f"- 第{m['round']}輪你說：{m['content']}" for m in memory) or "（無）"
    return f"""你在一個模擬社群平台上扮演一位真實的人，請完全以這個角色思考。
角色：{agent['name']}，{agent['persona']}
事件（種子資訊）：{scenario['seed']}
現在是第 {round_no} 輪。你在社群上看到的最新貼文：
{feed_text}
你自己之前的發言：
{memory_text}
請決定這一輪你要做什麼。可以被別人說服、也可以堅持立場。
只輸出一個 JSON：
{{"action": "post 或 reply 或 silent", "reply_to": "回覆對象或空字串", "content": "發言內容，一兩句",
  "sentiment": -1 到 1, "buy_probability": 0 到 1, "reason": "一句話"}}"""


def run_agent(scenario, agent, round_no, feed, memory):
    text, usage = call(agent_prompt(scenario, agent, round_no, feed, memory))
    try:
        r = parse_json(text)
        ok = True
    except (ValueError, json.JSONDecodeError):
        r, ok = {"action": "silent", "content": "", "sentiment": 0, "buy_probability": 0.5}, False
    return {**r, "name": agent["name"], "round": round_no, "json_ok": ok, "usage": usage}


def report(scenario, timeline):
    log = "\n".join(f"第{t['round']}輪 @{t['name']}（{t['action']}，購買機率 {t.get('buy_probability')}）：{t.get('content', '')}"
                    for t in timeline)
    text, usage = call(f"""你是 ReportAgent。事件：{scenario['seed']}
決策者的問題：{scenario['question']}
以下是模擬社群的完整紀錄：
{log}
只輸出 JSON：{{"conclusion": "一句話結論", "segments": ["族群反應"], "turning_points": ["轉折點"], "advice": ["三條建議"]}}""")
    return parse_json(text), usage


def simulate(scenario, auto_personas=0):
    t0 = time.time()
    usages = []
    agents = scenario.get("agents", [])
    if auto_personas:
        agents, u = gen_personas(scenario, auto_personas)
        usages.append(u)
    feed, timeline, memories = [], [], {a["name"]: [] for a in agents}
    for round_no in range(1, scenario["rounds"] + 1):
        snapshot = list(feed)  # 同一輪所有 agent 看到同一份 feed
        with ThreadPoolExecutor(WORKERS) as pool:
            results = list(pool.map(
                lambda a: run_agent(scenario, a, round_no, snapshot, list(memories[a["name"]])), agents))
        for r in results:
            usages.append(r.pop("usage"))
            timeline.append(r)
            if r["action"] != "silent" and r.get("content"):
                feed.append(r)
                memories[r["name"]].append(r)
        rnd = [r for r in results]
        print(f"  第{round_no}輪 平均購買機率 {sum(float(r.get('buy_probability') or 0) for r in rnd) / len(rnd):.2f}")
    rep, u = report(scenario, timeline)
    usages.append(u)
    return {"agents": agents, "timeline": timeline, "report": rep, "seconds": round(time.time() - t0, 1),
            "llm_calls": len(usages), "cost_usd": round(sum(u["cost_usd"] for u in usages), 5),
            "model": usages[0]["model"]}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("scenario")
    ap.add_argument("out")
    ap.add_argument("--runs", type=int, default=1)
    ap.add_argument("--auto-personas", type=int, default=0)
    args = ap.parse_args()
    scenario = json.loads(Path(args.scenario).read_text(encoding="utf-8"))
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    for i in range(1, args.runs + 1):
        if (out / f"run{i:02d}.json").exists():
            continue
        print(f"run {i}")
        res = simulate(scenario, args.auto_personas)
        (out / f"run{i:02d}.json").write_text(json.dumps(res, ensure_ascii=False, indent=1), encoding="utf-8")
        print(f"  {res['seconds']}s  {res['llm_calls']} 次呼叫  US${res['cost_usd']}  {res['report'].get('conclusion')}")


if __name__ == "__main__":
    main()
