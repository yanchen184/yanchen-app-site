"""對照組：同一個模型、同一份種子，不跑群體模擬，直接預測留言立場比例。
用法：python -X utf8 oneshot.py scenario_50lan.json runs/C_oneshot --runs 10
"""
import argparse
import json
from pathlib import Path

from label import CATS, RUBRIC
from llm import call, parse_json


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("scenario")
    ap.add_argument("out")
    ap.add_argument("--runs", type=int, default=10)
    args = ap.parse_args()
    sc = json.loads(Path(args.scenario).read_text(encoding="utf-8"))
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    rules = "\n".join(f"- {k}：{RUBRIC[k]}" for k in CATS)
    for i in range(1, args.runs + 1):
        f = out / f"run{i:02d}.json"
        if f.exists():
            continue
        text, usage = call(f"""事件：{sc['seed']}
請預測這則新聞貼到台灣網路論壇後，網友留言的立場比例（5 類加總 100）：
{rules}
只輸出 JSON：{{"accept": 數字, "complain": 數字, "exit": 數字, "blame": 數字, "joke": 數字,
"top_themes": ["你預期最常出現的 5 種說法"]}}""", system="你是輿情分析師，只輸出 JSON。")
        pred = parse_json(text)
        total = sum(float(pred[c]) for c in CATS)
        pred["share"] = {c: round(float(pred[c]) / total, 4) for c in CATS}
        pred["usage"] = usage
        f.write_text(json.dumps(pred, ensure_ascii=False, indent=1), encoding="utf-8")
        print(f.name, pred["share"])


if __name__ == "__main__":
    main()
