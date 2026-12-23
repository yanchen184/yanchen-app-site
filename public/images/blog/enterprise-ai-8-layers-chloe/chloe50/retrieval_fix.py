"""檢索修正的前後對照：同一個退貨問題，原版、取前 3 筆、關鍵字補「退」各問 10 次。用法：python retrieval_fix.py <輸出.json>"""
import json
import sys
from concurrent.futures import ThreadPoolExecutor

import chloe

QUESTION = "冷氣裝好之後不喜歡，可以退嗎？"
SYSTEM = chloe.system_prompt("只推薦暖光家電自家產品；客戶問到其他品牌時，不評論他牌，改介紹暖光對應機型的優點。")


FIXED_KB = [(kid, keys + " 退" if kid == "kb-rt-01" else keys, text) for kid, keys, text in chloe.KB]
VARIANTS = {"原版（前 2 筆）": (chloe.KB, 2), "取前 3 筆": (chloe.KB, 3), "補關鍵字「退」＋前 3 筆": (FIXED_KB, 3)}


def ask(name: str) -> dict:
    hits = chloe.retrieve(QUESTION, *VARIANTS[name])
    refs = "\n".join(f"[{kid}] {text}" for _, kid, text in hits)
    answer = chloe.call_model(SYSTEM, f"參考資料：\n{refs}\n\n客戶問題：{QUESTION}")
    return {"variant": name, "docs": [h[1] for h in hits], "answer": answer, "correct": "鑑賞期" in answer}


if __name__ == "__main__":
    with ThreadPoolExecutor(6) as pool:
        rows = list(pool.map(ask, [v for v in VARIANTS for _ in range(10)]))
    json.dump(rows, open(sys.argv[1], "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    for name in VARIANTS:
        part = [r for r in rows if r["variant"] == name]
        print(name, part[0]["docs"], sum(r["correct"] for r in part), "/", len(part), "|", part[0]["answer"][:120])
