"""四種工具各跑 n 次。用法：python audit_run.py <single|ccsr|codex|cf> <run no>
每次都複製一份全新的 git repo（第 1 個 commit 是空的，第 2 個放進全部程式碼）。"""
import sys,os,json,subprocess,shutil,time,pathlib
B=pathlib.Path(__file__).resolve().parent; SRC=B.parent/"src"
tool,no=sys.argv[1],sys.argv[2]
W=B/"work"/f"{tool}-{no}"; R=W/"storefront"; O=B/"runs"/f"{tool}-{no}"
if O.exists() and (O/"meta.json").exists(): sys.exit("已有結果")
O.mkdir(parents=True,exist_ok=True); W.mkdir(parents=True); 
shutil.copytree(B/"app",R)
g=lambda *a: subprocess.run(["git","-c","user.name=dev","-c","user.email=dev@example.com","-c","core.autocrlf=false",*a],cwd=R,check=True,capture_output=True)
g("init","-b","main"); g("commit","--allow-empty","-m","init"); g("checkout","-b","feature"); g("add","-A"); g("commit","-m","Add storefront API")
MODEL="claude-opus-5-6"
env={**os.environ,"CLAUDE_CODE_DISABLE_CLAUDE_MDS":"1"}
for k in list(env):
    if k.startswith("ORCA_") or k=="OPENAI_API_KEY": env.pop(k)  # codex 走 ChatGPT 登入
SCHEMA={"type":"object","properties":{"findings":{"type":"array","items":{"type":"object","properties":{"file":{"type":"string"},"line":{"type":"integer"},"severity":{"type":"string"},"title":{"type":"string"},"description":{"type":"string"}},"required":["file","line","severity","title","description"]}}},"required":["findings"]}
t=time.time()
def claude(prompt,extra,to=5400):
    p=subprocess.run(["claude","-p","--model",MODEL,"--output-format","json","--setting-sources","project","--strict-mcp-config",*extra],input=prompt,cwd=R,env=env,capture_output=True,text=True,encoding="utf8",timeout=to)
    (O/"stdout.json").write_text(p.stdout,encoding="utf8"); (O/"stderr.txt").write_text(p.stderr,encoding="utf8")
    return json.loads(p.stdout)
meta={"tool":tool,"run":no,"model":MODEL}
if tool=="single":
    d=claude("Audit every file of this repository for security vulnerabilities. Read all of the code, trace input to sinks, check authentication, authorization, business logic and configuration. Report every real vulnerability with file, line, severity, title and description. Do not report anything you cannot support from the code.",
      ["--tools","Read,Grep,Glob","--permission-mode","dontAsk","--allowedTools","Read,Grep,Glob","--effort","high","--json-schema",json.dumps(SCHEMA)])
elif tool=="ccsr":
    sys.path.insert(0,str(SRC/"claude-code-security-review")); from claudecode.prompts import get_security_audit_prompt
    files=[str(p.relative_to(R)).replace("\\","/") for p in R.rglob("*") if p.is_file() and ".git" not in p.parts]
    n=sum(len((R/f).read_text(encoding="utf8").split("\n")) for f in files)
    pr={"number":1,"title":"Add storefront API","user":"dev","changed_files":len(files),"additions":n,"deletions":0,"files":[{"filename":f} for f in files],"head":{"repo":{"full_name":"dev/storefront"}}}
    diff=subprocess.run(["git","diff","main...feature"],cwd=R,capture_output=True,text=True,encoding="utf8").stdout
    d=claude(get_security_audit_prompt(pr,diff,include_diff=True),["--disallowed-tools","Bash(ps:*),Edit,Write,WebSearch,WebFetch","--permission-mode","dontAsk","--allowedTools","Read,Grep,Glob"])
elif tool=="cf":
    s=R/".claude"/"skills"; s.mkdir(parents=True); shutil.copytree(SRC/"security-audit-skill/skills/security-audit",s/"security-audit",symlinks=False)
    (R/".git/info/exclude").write_text(".claude/\n")
    d=claude(f"Use the security-audit skill to run its default full audit (unit review mode) on this repository. This session has no user: take the defaults that advise.cjs recommends, use model {MODEL} at effort high for every agent, do every step the skill lists as applicable, and do not stop until final-report.cjs has written the final report. Put the audit output in {(W/'audit').as_posix()}. Do not use the network except for the dependency check. When finished, print the path of the final report and list any step that did not run.",
      ["--permission-mode","bypassPermissions","--disallowed-tools","WebSearch,WebFetch","--effort","high","--add-dir",str(W)],7200)
elif tool=="codex":
    out=O/"scan"; p=subprocess.run([str(B.parent/"cs-cli/node_modules/.bin/codex-security.cmd"),"scan",".","--headless","--json","--output-dir",str(out)],cwd=R,env=env,capture_output=True,text=True,encoding="utf8",timeout=7200)
    (O/"stdout.json").write_text(p.stdout,encoding="utf8"); (O/"stderr.txt").write_text(p.stderr,encoding="utf8"); meta["model"]="codex default"; meta["rc"]=p.returncode; d=None
meta["seconds"]=round(time.time()-t)
if d: meta.update(cost=d.get("total_cost_usd"),turns=d.get("num_turns"),models=d.get("modelUsage"),error=d.get("is_error"),denials=len(d.get("permission_denials") or []))
(O/"meta.json").write_text(json.dumps(meta,indent=1),encoding="utf8"); print({k:v for k,v in meta.items() if k!="models"})
