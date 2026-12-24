"""Frozen executor: a small local model (CPU only) writes one Python program; the framework runs it. The harness is SYSTEM.md plus helpers/*.py."""
import json, re, shutil, subprocess, sys, tempfile, time, urllib.request
from pathlib import Path
BASE_SYSTEM = "You are a bookkeeping assistant. Reply with one complete Python program in a ```python block. It runs in the folder that contains the input files and must do the whole task."
def chat(model, system, user, seed=0, temperature=0.7, num_ctx=8192, num_predict=1800):
    body = {"model": model, "stream": False, "messages": [{"role":"system","content":system},{"role":"user","content":user}],
            "options": {"num_gpu": 0, "num_thread": 12, "seed": seed, "temperature": temperature, "num_ctx": num_ctx, "num_predict": num_predict}, "keep_alive": "10m"}
    q = urllib.request.Request("http://127.0.0.1:11434/api/chat", json.dumps(body).encode(), {"Content-Type":"application/json"})
    r = json.load(urllib.request.urlopen(q, timeout=900)); return r["message"]["content"], r.get("prompt_eval_count"), r.get("eval_count")
def ask_claude(model, system, user):
    from claude_run import claude
    r = claude(user, tempfile.mkdtemp(prefix="ask_", dir="C:/b5lab"), Path(__file__).parent/"cfg", model, ["--tools","","--system-prompt",system], timeout=200)
    return r.get("result") or "", r.get("in"), r.get("out")
def execute(model, harness, policy, ledger, truth, seed=0):
    t = time.time(); d = Path(tempfile.mkdtemp(prefix="lx_", dir="C:/b5lab")); (d/"ledger.csv").write_text(ledger, encoding="utf8")
    system = (harness/"SYSTEM.md").read_text(encoding="utf8") if harness else BASE_SYSTEM
    if harness:
        for p in harness.glob("helpers/*.py"): shutil.copy(p, d)
    user = policy + "\n\nFirst lines of ledger.csv:\n" + "\n".join(ledger.splitlines()[:9])
    text, pin, pout = ask_claude(model, system, user) if model.startswith("claude") else chat(model, system, user, seed); m = re.search(r"```(?:python)?\n(.*?)```", text, re.S); code = m.group(1) if m else ""
    (d/"main.py").write_text(code, encoding="utf8"); out = ""
    try: p = subprocess.run([sys.executable, "main.py"], cwd=d, capture_output=True, text=True, timeout=30, encoding="utf8", errors="replace"); out = (p.stdout+p.stderr)[-600:]
    except subprocess.TimeoutExpired: out = "timeout"
    a = d/"answer.txt"; got = a.read_text(encoding="utf8", errors="replace").strip().replace(",","") if a.exists() else None
    return dict(ok=got==truth, got=got, truth=truth, code=code, output=out, tok_in=pin, tok_out=pout, wall=round(time.time()-t,1))
if __name__ == "__main__":
    from ledger import make, POLICY
    for s in (1,2): 
        r = execute(sys.argv[1], None, POLICY, *make(s,30), seed=s); print(sys.argv[1], s, r["ok"], r["got"], r["truth"], r["wall"], r["tok_out"], r["output"][-120:].replace("\n"," "), flush=True)
