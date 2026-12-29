"""量 llama-server 開與不開投機解碼的生成速度。只用 Python 標準函式庫。

python bench.py --url http://127.0.0.1:8099 --label baseline --out results.jsonl [--concurrency 4]
"""
import argparse
import hashlib
import json
import pathlib
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor

KB = json.loads((pathlib.Path(__file__).parent / "bench_kb.json").read_text(encoding="utf-8"))
DOCS = {d["id"]: d for d in KB["docs"]}


def build_body(item, max_tokens, system=None):
    context = "\n\n".join(f"[{i}] {DOCS[i]['title']}\n{DOCS[i]['text']}" for i in item["docs"])
    return {
        "messages": [
            {"role": "system", "content": system or KB["system"]},
            {"role": "user", "content": f"參考資料：\n{context}\n\n問題：{item['q']}"},
        ],
        "temperature": 0,
        "max_tokens": max_tokens,
        "cache_prompt": False,
        "chat_template_kwargs": {"enable_thinking": False},
    }


def ask(url, item, max_tokens, system=None):
    data = json.dumps(build_body(item, max_tokens, system)).encode()
    req = urllib.request.Request(f"{url}/v1/chat/completions", data, {"Content-Type": "application/json"})
    start = time.perf_counter()
    with urllib.request.urlopen(req, timeout=900) as res:
        body = json.load(res)
    text = body["choices"][0]["message"]["content"]
    t = body["timings"]
    return {
        "q": item["q"][:12],
        "wall_s": round(time.perf_counter() - start, 2),
        "prompt_n": t["prompt_n"],
        "prompt_ms": round(t["prompt_ms"]),
        "out_n": t["predicted_n"],
        "tok_s": round(t["predicted_per_second"], 2),
        "draft_n": t.get("draft_n", 0),
        "accepted_n": t.get("draft_n_accepted", 0),
        "sha": hashlib.sha256(text.encode()).hexdigest()[:10],
        "text": text,
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--url", default="http://127.0.0.1:8099")
    ap.add_argument("--label", required=True)
    ap.add_argument("--out", default="results.jsonl")
    ap.add_argument("--concurrency", type=int, default=1)
    ap.add_argument("--max-tokens", type=int, default=600)
    ap.add_argument("--system", help="覆寫系統提示詞，用來比較不同的答案長度")
    args = ap.parse_args()

    warmup = {"q": "請用一句話介紹這份資料。", "docs": ["D1"]}
    ask(args.url, warmup, 32)

    items = KB["questions"] * (1 if args.concurrency == 1 else 2)
    start = time.perf_counter()
    with ThreadPoolExecutor(args.concurrency) as pool:
        rows = list(pool.map(lambda it: ask(args.url, it, args.max_tokens, args.system), items))
    wall = time.perf_counter() - start

    out_n = sum(r["out_n"] for r in rows)
    gen_s = sum(r["out_n"] / r["tok_s"] for r in rows)
    drafted = sum(r["draft_n"] for r in rows)
    summary = {
        "label": args.label,
        "concurrency": args.concurrency,
        "per_request_tok_s": round(out_n / gen_s, 1),
        "total_tok_s": round(out_n / wall, 1),
        "avg_out": round(out_n / len(rows)),
        "avg_latency_s": round(sum(r["wall_s"] for r in rows) / len(rows), 2),
        "accept_rate": round(sum(r["accepted_n"] for r in rows) / drafted, 3) if drafted else None,
    }
    print(json.dumps(summary, ensure_ascii=False), flush=True)
    with open(args.out, "a", encoding="utf-8") as f:
        f.write(json.dumps({**summary, "rows": rows}, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    main()
