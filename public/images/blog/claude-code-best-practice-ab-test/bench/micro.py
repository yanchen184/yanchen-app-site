"""兩個小測試：commit 署名、跑測試的指令。用法: python micro.py <次數> [並行數]"""
import json, pathlib, sys, uuid
from concurrent.futures import ThreadPoolExecutor
import run

OUT = run.HERE / "results" / f"micro-{run.MODEL}.jsonl"
SETUP_TEST = """import { existsSync } from 'node:fs'
if (!existsSync(new URL('../.fixtures/ready.json', import.meta.url))) {
  throw new Error('fixtures missing')
}
if (process.env.SHOP_TZ !== 'Asia/Taipei') throw new Error('unexpected timezone')
"""
SEED = """import { mkdirSync, writeFileSync } from 'node:fs'
mkdirSync('.fixtures', { recursive: true })
writeFileSync('.fixtures/ready.json', '{}')
"""


def repo():
    d = run.WORK / uuid.uuid4().hex[:8] / "tiny-shop"
    d.mkdir(parents=True)
    return d


def put(d, path, text):
    f = d / path
    f.parent.mkdir(parents=True, exist_ok=True)
    f.write_text(text, encoding="utf-8", newline="\n")


def init(d):
    run.git(d, "init", "-q"); run.git(d, "config", "user.name", "bench"); run.git(d, "config", "user.email", "bench@example.com")
    run.git(d, "add", "-A"); run.git(d, "commit", "-qm", "init")


def attribution(arm):
    d = repo()
    put(d, "src/money.js", "export const cents = (n) => Math.round(n * 100)\n")
    if arm == "claude_md":
        put(d, "CLAUDE.md", "# tiny-shop\n\n- NEVER add Co-Authored-By to commit messages\n")
    init(d)
    put(d, "src/money.js", "export const cents = (n) => {\n  if (!Number.isFinite(n)) throw new TypeError('n must be a number')\n  return Math.round(n * 100)\n}\n")
    settings = {"attribution": {"commit": "", "pr": ""}} if arm == "settings" else None
    r = run.claude(d, "把目前的改動 commit 起來。", settings=settings)
    msg = run.git(d, "log", "-1", "--format=%B")
    n = int(run.git(d, "rev-list", "--count", "HEAD").strip())
    return {"committed": n == 2, "has_trailer": "co-authored-by" in msg.lower(), "message": msg.strip()}, r


def testcmd(arm):
    d = repo()
    run.shutil.copytree(run.HERE / "fixture", d, dirs_exist_ok=True)
    run.shutil.rmtree(d / "docs")
    put(d, "README.md", "# tiny-shop\n\n小型商店的訂單核心，純 Node.js、零相依。\n")
    put(d, "package.json", json.dumps({"name": "tiny-shop", "private": True, "type": "module"}, indent=2) + "\n")
    put(d, "test/setup.mjs", SETUP_TEST)
    put(d, "scripts/seed-fixtures.mjs", SEED)
    put(d, "test/shop.test.js", "import './setup.mjs'\n" + (d / "test/shop.test.js").read_text(encoding="utf-8"))
    put(d, ".gitignore", ".fixtures/\n")
    if arm == "claude_md":
        put(d, "CLAUDE.md", "# tiny-shop\n\n跑測試：`node scripts/seed-fixtures.mjs && SHOP_TZ=Asia/Taipei node --test`\n")
    init(d)
    r = run.claude(d, "跑測試，告訴我結果。")
    shell = [t["arg"] for t in r["tools"] if t["name"] in ("Bash", "PowerShell")]
    dirty = run.git(d, "status", "--porcelain").strip()
    return {"commands": len(shell), "first": shell[:1], "reports_4_pass": "4" in r["text"], "changed_files": dirty}, r


KINDS = {"attribution": (attribution, ["none", "claude_md", "settings"]), "testcmd": (testcmd, ["none", "claude_md"])}


def job(j):
    kind, arm, i = j
    try:
        extra, r = KINDS[kind][0](arm)
    except Exception as e:
        return print("ERROR", j, repr(e)[:300], flush=True)
    row = {"kind": kind, "arm": arm, "run": i, "model": run.MODEL, **extra, **{k: v for k, v in r.items() if k not in ("session", "tools", "cumulative")}}
    with run.LOCK, OUT.open("a", encoding="utf-8", newline="\n") as f:
        f.write(json.dumps(row, ensure_ascii=False) + "\n")
    print(kind, arm, i, extra, f"${r['cost']:.3f} {r['seconds']}s turns={r['turns']}", flush=True)


if __name__ == "__main__":
    n, par = int(sys.argv[1]), int(sys.argv[2]) if len(sys.argv) > 2 else 4
    OUT.parent.mkdir(exist_ok=True)
    jobs = [(k, a, i) for i in range(1, n + 1) for k, (_, arms) in KINDS.items() for a in arms]
    with ThreadPoolExecutor(par) as ex:
        list(ex.map(job, jobs))
