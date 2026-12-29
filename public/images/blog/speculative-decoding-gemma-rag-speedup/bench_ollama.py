"""量 Ollama 的 draft_num_predict 開與不開。只用 Python 標準函式庫。

python bench_ollama.py --model gemma4:12b --draft 0
python bench_ollama.py --model gemma4:12b --draft 3
"""
import argparse
import json
import urllib.request

from bench import KB, build_body


def chat(url, model, item, draft, num_predict):
    body = {
        "model": model,
        "messages": build_body(item, num_predict)["messages"],
        "stream": False,
        "think": False,
        "options": {"temperature": 0, "num_ctx": 8192, "num_predict": num_predict, "draft_num_predict": draft},
    }
    req = urllib.request.Request(f"{url}/api/chat", json.dumps(body).encode(), {"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=900) as res:
        return json.load(res)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--url", default="http://127.0.0.1:11434")
    ap.add_argument("--model", default="gemma4:12b")
    ap.add_argument("--draft", type=int, required=True)
    args = ap.parse_args()

    chat(args.url, args.model, {"q": "請用一句話介紹這份資料。", "docs": ["D1"]}, args.draft, 32)
    rows = [chat(args.url, args.model, q, args.draft, 600) for q in KB["questions"]]
    tokens = sum(r["eval_count"] for r in rows)
    seconds = sum(r["eval_duration"] for r in rows) / 1e9
    print(json.dumps({
        "model": args.model,
        "draft_num_predict": args.draft,
        "tok_s": round(tokens / seconds, 1),
        "avg_out": round(tokens / len(rows)),
        "avg_total_s": round(sum(r["total_duration"] for r in rows) / len(rows) / 1e9, 2),
    }))


if __name__ == "__main__":
    main()
