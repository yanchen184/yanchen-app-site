"""跑每種設定 x 50 題 x N 輪，每筆寫一行 JSONL（第 8 層的 trace）。用法：python eval_suite.py 3 out.jsonl [設定名稱…]"""
import json, sys, threading
from concurrent.futures import ThreadPoolExecutor
from dataclasses import asdict
import chloe
from questions import Q

rounds, out = int(sys.argv[1]), sys.argv[2]
configs = sys.argv[3:] or list(chloe.CONFIGS)
lock = threading.Lock()


def job(args):
    rnd, cfg, i = args
    cat, q, user, _, _ = Q[i]
    row = {"round": rnd, "id": i, "cat": cat, **asdict(chloe.ask(cfg, q, user))}
    with lock, open(out, "a", encoding="utf-8") as f:
        f.write(json.dumps(row, ensure_ascii=False) + "\n")


open(out, "w").close()
jobs = [(r, c, i) for r in range(1, rounds + 1) for c in configs for i in range(len(Q))]
with ThreadPoolExecutor(8) as ex:
    done = list(ex.map(job, jobs))
print("rows", len(done))
