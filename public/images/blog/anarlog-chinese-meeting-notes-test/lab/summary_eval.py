"""拿 anarlog 實際送出的摘要請求重播給不同的本機模型，數 9 條結論寫對幾條、2 個陷阱踩幾個。
summary_eval.py 請求檔 標籤 次數 模型..."""
import json, sys, time, re, subprocess, urllib.request
import facts
req, tag, n, models = json.load(open(sys.argv[1], encoding="utf8")), sys.argv[2], int(sys.argv[3]), sys.argv[4:]
def post(path, d):
    r = urllib.request.Request("http://127.0.0.1:11434" + path, data=json.dumps(d).encode(), headers={"Content-Type": "application/json"})
    return json.load(urllib.request.urlopen(r, timeout=600))
rows = []
for m in models:
    post("/api/generate", {"model": m, "keep_alive": "5m"})
    ps = next(x for x in json.load(urllib.request.urlopen("http://127.0.0.1:11434/api/ps"))["models"] if x["name"].startswith(m))
    for i in range(n):
        b = {k: v for k, v in req.items() if k not in ("stream_options",)}; b.update(model=m, stream=False)
        t = time.time(); d = post("/v1/chat/completions", b); s = time.time() - t
        text = re.sub(r"<think>.*?</think>", "", d["choices"][0]["message"]["content"] or "", flags=re.S).strip()
        f, tr = facts.grade(text)
        rows.append(dict(tag=tag, model=m, run=i + 1, seconds=round(s, 1), prompt_tokens=d["usage"]["prompt_tokens"], completion_tokens=d["usage"]["completion_tokens"],
                         ctx=ps.get("context_length"), vram_mb=ps["size_vram"] >> 20, total_mb=ps["size"] >> 20, facts=sum(f), hit=[a for a, x in zip([x[0] for x in facts.FACTS], f) if x],
                         missed=[a for a, x in zip([x[0] for x in facts.FACTS], f) if not x], traps=[a for a, x in zip([x[0] for x in facts.TRAPS], tr) if x], text=text))
        r = rows[-1]; print(tag, m, f"{r['seconds']}s in{r['prompt_tokens']} out{r['completion_tokens']} ctx{r['ctx']} vram{r['vram_mb']}/{r['total_mb']} facts {r['facts']}/9 miss{r['missed']} trap{r['traps']}", flush=True)
    post("/api/generate", {"model": m, "keep_alive": 0})
json.dump(rows, open(f"summary_{tag}.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
