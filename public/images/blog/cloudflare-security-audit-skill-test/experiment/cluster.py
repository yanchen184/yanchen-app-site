"""把答案卷以外、判定為真的發現，去重成「不同的問題」，再算每次執行抓到幾個。用法：python cluster.py；輸出 scores/extras.json"""
import json,subprocess,os,pathlib
B=pathlib.Path(__file__).resolve().parent; RUNS=[f"{t}-{n}" for t in("single","ccsr","cf") for n in(1,2,3)]
items=[]
for r in RUNS:
    for x in json.loads((B/f"scores/{r}.json").read_text(encoding="utf8"))["rows"]:
        if x["verdict"]=="real_extra": items.append({"k":len(items),"run":r,"file":x["file"],"line":x["line"],"severity":str(x["severity"]).lower(),"text":x["text"][:330]})
S={"type":"object","properties":{"groups":{"type":"array","items":{"type":"object","properties":{"label_zh":{"type":"string"},"severity":{"enum":["high","medium","low"]},"members":{"type":"array","items":{"type":"integer"}}},"required":["label_zh","severity","members"]}}},"required":["groups"]}
p=("These are security findings about one code base from several audit runs. Group findings that state the SAME weakness (same root cause, same place; one fix would close all of them). Different weaknesses in one file stay separate. Every k appears in exactly one group. For each group give label_zh (Traditional Chinese, max 25 characters), and severity by your own judgement of impact and reachability (high/medium/low), not by the stated severity. Do not mention run names.\n"+json.dumps([{a:b for a,b in i.items() if a not in("run","severity")} for i in items],ensure_ascii=False))
q=subprocess.run(["claude","-p","--model","claude-opus-5-6","--output-format","json","--setting-sources","project","--strict-mcp-config","--tools","","--json-schema",json.dumps(S)],input=p,cwd=B/"scores",env={**os.environ,"CLAUDE_CODE_DISABLE_CLAUDE_MDS":"1"},capture_output=True,text=True,encoding="utf8")
d=json.loads(q.stdout); G=d["structured_output"]["groups"]
seen=[m for g in G for m in g["members"]]; print("items",len(items),"groups",len(G),"missing",set(range(len(items)))-set(seen),"dup",len(seen)-len(set(seen)),"cost",d["total_cost_usd"])
for g in G: g["runs"]=sorted({items[m]["run"] for m in g["members"]}); g["where"]=items[g["members"][0]]["file"]+":"+str(items[g["members"][0]]["line"])
(B/"scores/extras.json").write_text(json.dumps(G,ensure_ascii=False,indent=1),encoding="utf8")
for r in RUNS: print(r,{s:sum(r in g["runs"] and g["severity"]==s for g in G) for s in("high","medium","low")})
