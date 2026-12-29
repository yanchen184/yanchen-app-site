"""用串流量一題的時間軸：送出問題 → 第一個字（TTFT）→ 最後一個字。只用 Python 標準函式庫。

輸入帶 bench_kb.json 全部 12 段參考資料，模擬檢索結果較多的 RAG 提示詞。
python bench_timeline.py --label base --out timeline.jsonl
"""
import argparse
import json
import time
import urllib.request

from bench import DOCS, KB, build_body


def stream(url, item, max_tokens):
    body = {**build_body({**item, "docs": list(DOCS)}, max_tokens), "stream": True}
    req = urllib.request.Request(f"{url}/v1/chat/completions", json.dumps(body).encode(),
                                 {"Content-Type": "application/json"})
    start, first, timings = time.perf_counter(), None, None
    with urllib.request.urlopen(req, timeout=900) as res:
        for raw in res:
            line = raw.decode().strip()
            if not line.startswith("data: ") or line == "data: [DONE]":
                continue
            chunk = json.loads(line[6:])
            timings = chunk.get("timings") or timings
            choices = chunk.get("choices") or [{}]
            if first is None and choices[0].get("delta", {}).get("content"):
                first = time.perf_counter() - start
    total = time.perf_counter() - start
    return {"prompt_n": timings["prompt_n"], "out_n": timings["predicted_n"], "ttft_s": round(first, 2),
            "decode_s": round(total - first, 2), "total_s": round(total, 2),
            "tok_s": round(timings["predicted_per_second"], 1)}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--url", default="http://127.0.0.1:8099")
    ap.add_argument("--label", required=True)
    ap.add_argument("--out", default="timeline.jsonl")
    ap.add_argument("--questions", type=int, default=3)
    args = ap.parse_args()
    stream(args.url, KB["questions"][5], 16)
    rows = [stream(args.url, q, 600) for q in KB["questions"][:args.questions]]
    mean = {k: round(sum(r[k] for r in rows) / len(rows), 2) for k in rows[0]}
    line = json.dumps({"label": args.label, "mean": mean, "rows": rows}, ensure_ascii=False)
    print(line, flush=True)
    with open(args.out, "a", encoding="utf-8") as f:
        f.write(line + "\n")


if __name__ == "__main__":
    main()
