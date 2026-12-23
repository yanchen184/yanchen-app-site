"""Blind pairwise judge: each baseline/adhd pair (same case, same run index) shown in random order."""
import json, random, re, subprocess, pathlib
from concurrent.futures import ThreadPoolExecutor
HERE = pathlib.Path(__file__).parent
runs = [json.loads(l) for l in (HERE/"results"/"runs-sonnet.jsonl").read_text(encoding="utf-8").splitlines()]
cases = {c["id"]: c for c in json.loads((HERE/"cases.json").read_text(encoding="utf-8"))}
JUDGES = ["haiku", "sonnet", "opus"]
OUT = HERE/"results"/"judge.jsonl"
rng = random.Random(20261223)
pairs = []
for cid in cases:
    for i in range(5):
        b = next(r for r in runs if r["id"] == cid and r["cond"] == "baseline" and r["run"] == i)
        a = next(r for r in runs if r["id"] == cid and r["cond"] == "adhd" and r["run"] == i)
        flip = rng.random() < 0.5
        pairs.append({"id": cid, "run": i, "A": "adhd" if flip else "baseline",
                      "textA": (a if flip else b)["text"], "textB": (b if flip else a)["text"]})
TPL = """你是資深軟體工程師，正在處理下面這個問題。兩個回答 A、B 來自不同設定，順序隨機。
請判斷：哪一個能讓你更快、而且正確地把問題處理完？兩者都要看技術正確性，不要因為長或短本身加分。

【問題】
{q}

【回答 A】
{a}

【回答 B】
{b}

只輸出一行 JSON：{{"winner":"A"|"B"|"tie","correct_A":1-5,"correct_B":1-5,"reason":"一句話"}}"""
def judge(job):
    p, j = job
    prompt = TPL.format(q=cases[p["id"]]["prompt"], a=p["textA"], b=p["textB"])
    for _ in range(3):
        r = subprocess.run(["claude", "-p", "--model", j, "--tools", "", "--setting-sources", "",
                            "--system-prompt", "You are a strict, fair code reviewer."],
                           input=prompt, capture_output=True, text=True, encoding="utf-8")
        m = re.search(r"\{.*\}", r.stdout, re.S)
        if m:
            break
    v = json.loads(m.group(0))
    w = v["winner"]
    return {"id": p["id"], "run": p["run"], "judge": j, "A_is": p["A"],
            "winner_cond": "tie" if w == "tie" else (p["A"] if w == "A" else ("baseline" if p["A"] == "adhd" else "adhd")),
            "correct_adhd": v["correct_A"] if p["A"] == "adhd" else v["correct_B"],
            "correct_baseline": v["correct_B"] if p["A"] == "adhd" else v["correct_A"], "reason": v["reason"]}
done = set()
if OUT.exists():
    done = {(x["id"], x["run"], x["judge"]) for x in map(json.loads, OUT.read_text(encoding="utf-8").splitlines())}
jobs = [(p, j) for j in JUDGES for p in pairs if (p["id"], p["run"], j) not in done]
with ThreadPoolExecutor(4) as ex, OUT.open("a", encoding="utf-8") as f:
    for r in ex.map(judge, jobs):
        f.write(json.dumps(r, ensure_ascii=False) + "\n"); f.flush()
