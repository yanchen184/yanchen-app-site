"""Strata 速度量測：每題固定 512 tokens、temperature 0，串流取第一個字的時間，速度以 usage/timings 計。"""
import json, sys, time, urllib.request, pathlib, uuid
URL = "http://127.0.0.1:8080"
OUT = pathlib.Path(sys.argv[1]); DOCS = pathlib.Path(sys.argv[2]); only = sys.argv[3:]
doc = "\n\n".join(p.read_text(encoding="utf-8", errors="ignore") for p in sorted(DOCS.glob("*.md")))
CASES = {
    "zh-short": "用繁體中文向完全沒接觸過的人解釋：混合專家（MoE）模型為什麼能在顯存不足的電腦上跑？請舉一個生活例子。",
    "en-short": "Explain to a beginner why a mixture-of-experts model can run on a computer without enough VRAM. Give one everyday example.",
    "code": "Write a Python LRU cache class with get, put and TTL expiry, with type hints and pytest tests.",
    "read-4k": doc[:14000] + "\n\n用繁體中文整理上面文件的五個重點。",
    "read-24k": doc[20000:105000] + "\n\n用繁體中文整理上面文件的五個重點。",
}
def ask(name, prompt, rep, max_tokens=512):
    # 開頭放亂數，避免吃到 prompt cache
    body = {"model": "strata", "stream": True, "stream_options": {"include_usage": True}, "max_tokens": max_tokens,
            "temperature": 0, "messages": [{"role": "user", "content": f"[{uuid.uuid4()}]\n{prompt}"}]}
    req = urllib.request.Request(URL + "/v1/chat/completions", json.dumps(body).encode(), {"Content-Type": "application/json"})
    t0 = time.perf_counter(); first = last = None; usage = timings = None; text = think = ""
    with urllib.request.urlopen(req, timeout=900) as r:
        for line in r:
            if not line.startswith(b"data: ") or b"[DONE]" in line: continue
            d = json.loads(line[6:]); usage = d.get("usage") or usage; timings = d.get("timings") or timings
            for c in d.get("choices", []):
                x = c["delta"].get("content") or ""; k = c["delta"].get("reasoning_content") or ""
                if x or k:
                    last = time.perf_counter(); first = first or last
                    text += x; think += k
    out = usage["completion_tokens"]; inp = usage["prompt_tokens"]
    row = {"case": name, "rep": rep, "prompt_tokens": inp, "output_tokens": out, "ttft_s": round(first - t0, 2),
           "decode_tok_s": round((out - 1) / (last - first), 1), "wall_s": round(last - t0, 1), "timings": timings,
           "usage": usage, "thinking": think, "text": text}
    with OUT.open("a", encoding="utf-8") as f: f.write(json.dumps(row, ensure_ascii=False) + "\n")
    print({k: row[k] for k in ("case", "rep", "prompt_tokens", "output_tokens", "ttft_s", "decode_tok_s", "wall_s")}, timings, flush=True)
if __name__ == "__main__":
    ask("warmup", "Say hi.", 0, 64)
    for rep in (1, 2, 3):
        for n, p in CASES.items():
            if not only or n in only: ask(n, p, rep)
