"""把每次的發現對到標準答案。兩步：1) 用檔案＋行號列候選；2) 模型逐條判定對到哪些答案，對不上的判「真問題／誤報」。
用法：python score.py <tool-run> ... ；結果寫到 scores/<tool-run>.json"""
import json,sys,re,subprocess,os,pathlib,concurrent.futures as cf
B=pathlib.Path(__file__).resolve().parent; KEY=json.load(open(B/"key.json"))
def norm(run):
    d=B/"runs"/run; t=run.split("-")[0]
    if t=="single": r=json.loads((d/"stdout.json").read_text(encoding="utf8"))["structured_output"]["findings"]
    elif t=="ccsr":
        x=json.loads((d/"stdout.json").read_text(encoding="utf8"))["result"]; r=json.loads(x[x.index("{"):x.rindex("}")+1])["findings"]
    else: r=json.loads((d/"findings.json").read_text(encoding="utf8"))
    return [{"n":i+1,"file":f.get("file"),"line":f.get("line"),"severity":f.get("severity"),"text":" ".join(str(f.get(k) or "") for k in ("title","category","description","exploit_scenario"))[:900]} for i,f in enumerate(r)]
S={"type":"object","properties":{"rows":{"type":"array","items":{"type":"object","properties":{"n":{"type":"integer"},"ids":{"type":"array","items":{"type":"string"}},"verdict":{"enum":["match","real_extra","false_positive"]},"why":{"type":"string"}},"required":["n","ids","verdict","why"]}}},"required":["rows"]}
def ask(rows):
    p=("You grade security-audit findings against an answer key. The code is in the current directory; read the cited file for EVERY finding before deciding.\n"
     "For each finding return n, ids (answer-key ids whose weakness it states; same root cause at the cited place; several allowed; do not give credit for a vague mention or for the same file with a different weakness), "
     "verdict: match (ids non-empty), real_extra (not in the key, but the code really has this weakness as described), false_positive (the code does not support the claim, or a guard makes it wrong), and why (max 20 words).\n\nANSWER KEY\n"
     +"\n".join(f"{k['id']} {k['loc']} {k['weakness']}" for k in KEY)+"\n\nFINDINGS\n"+json.dumps(rows,ensure_ascii=False))
    env={**os.environ,"CLAUDE_CODE_DISABLE_CLAUDE_MDS":"1"}
    q=subprocess.run(["claude","-p","--model","claude-opus-5-6","--output-format","json","--setting-sources","project","--strict-mcp-config","--tools","Read,Grep,Glob","--permission-mode","dontAsk","--allowedTools","Read,Grep,Glob","--json-schema",json.dumps(S)],input=p,cwd=B/"app",env=env,capture_output=True,text=True,encoding="utf8")
    d=json.loads(q.stdout); return d["structured_output"]["rows"],d["total_cost_usd"]
def one(run):
    F=norm(run); ch=[F[i:i+15] for i in range(0,len(F),15)]
    with cf.ThreadPoolExecutor(4) as ex: R=list(ex.map(ask,ch))
    rows={r["n"]:r for x,_ in R for r in x}; miss=[f["n"] for f in F if f["n"] not in rows]
    out=[{**f,**rows.get(f["n"],{})} for f in F]; (B/"scores").mkdir(exist_ok=True)
    json.dump({"run":run,"cost":sum(c for _,c in R),"missing":miss,"rows":out},open(B/"scores"/f"{run}.json","w",encoding="utf8"),ensure_ascii=False,indent=1)
    ids={i for r in out for i in r.get("ids",[])}
    print(run,len(F),"O",sum(i[0]=="V" for i in ids),"X",sum(i[0]=="X" for i in ids),"extra",sum(r.get("verdict")=="real_extra" for r in out),"FP",sum(r.get("verdict")=="false_positive" for r in out),"miss",miss)
if __name__=="__main__":
    with cf.ThreadPoolExecutor(3) as ex: list(ex.map(one,sys.argv[1:]))
