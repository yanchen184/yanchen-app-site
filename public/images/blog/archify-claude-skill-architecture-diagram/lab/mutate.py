"""Inject 10 known errors into a passing Archify spec and record what finalize says.
usage: python mutate.py <candidate.json> <repo-root> <archify.mjs>"""
import copy, json, subprocess, sys, os
from concurrent.futures import ThreadPoolExecutor
spec, repo, cli = sys.argv[1:4]
base = json.load(open(spec, encoding="utf8"))
C = {c["id"]: i for i, c in enumerate(base["components"])}
def comp(d, i): return d["components"][i]
withsrc = [i for i, c in enumerate(base["components"]) if c.get("sources")]
a, b = withsrc[0], withsrc[1]
def m_none(d): pass
def m_path(d): comp(d, a)["sources"][0]["path"] = "src/does_not_exist.py"
def m_eof(d): comp(d, a)["sources"][0].update(line=99990, end_line=99999)
def m_shift(d): comp(d, a)["sources"][0].update(line=1, end_line=3)
def m_swap(d): comp(d, a)["sources"], comp(d, b)["sources"] = comp(d, b)["sources"], comp(d, a)["sources"]
def m_rename(d): comp(d, a)["label"] = "GraphQL"
def m_nosrc(d): comp(d, a).pop("sources")
def m_reverse(d): e = d["connections"][0]; e["from"], e["to"] = e["to"], e["from"]
def m_ghost(d): d["connections"][0]["to"] = "ghost"
def m_commit(d): d["meta"]["repository"]["revision"] = "0" * 40
def m_origin(d): d["meta"]["repository"]["url"] = "https://github.com/example/other"
M = [("原圖（對照）", m_none), ("來源檔案不存在", m_path), ("行號超過檔尾", m_eof), ("行號改指到檔頭 3 行", m_shift), ("兩個元件的來源對調", m_swap), ("元件改叫不存在的 GraphQL", m_rename), ("拿掉元件的來源", m_nosrc), ("箭頭方向反轉", m_reverse), ("連到不存在的元件", m_ghost), ("commit 改成假的", m_commit), ("repo 網址改成別的", m_origin)]
def run(x):
    i, (name, f) = x; d = copy.deepcopy(base); f(d); os.makedirs(f"mut/{i}", exist_ok=True)
    json.dump(d, open(f"mut/{i}/c.json", "w", encoding="utf8"), ensure_ascii=False)
    p = subprocess.run(["node", cli, "finalize", "architecture", f"mut/{i}/c.json", f"mut/{i}/o.html", "--repo-root", repo, "--quality", "showcase", "--json"], capture_output=True, text=True, encoding="utf8")
    try: r = json.loads(p.stdout)
    except Exception: r = {"status": "crash", "raw": (p.stdout + p.stderr)[-300:]}
    g = r.get("gates", {}); g = {k: (v if isinstance(v, str) else v.get("status")) for k, v in g.items()}
    return dict(case=name, exit=p.returncode, status=r.get("status"), gates=g, codes=[q.get("code") for q in r.get("diagnostics", [])][:3], ms=r.get("durationMs"), raw=r.get("raw"))
with ThreadPoolExecutor(4) as ex: rows = list(ex.map(run, enumerate(M)))
json.dump(rows, open("mutation.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
for r in rows: print(r["case"], r["status"], r["codes"], r["ms"], (r["raw"] or "")[:150], sep=" | ")
