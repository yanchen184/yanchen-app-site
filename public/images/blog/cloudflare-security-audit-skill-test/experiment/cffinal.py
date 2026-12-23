"""把 Cloudflare 稽核的最終報告（findings＋primitives）轉成 runs/cf-N/findings.json，
並把 cfcore 已評過、內容相同的條目沿用，只評新增或改寫的條目。用法：python cffinal.py <N>"""
import json,sys,pathlib,concurrent.futures as cf
import score
B=pathlib.Path(__file__).resolve().parent
def main(i):
    a=json.loads((B/f"work/cf-{i}/audit/final.json").read_text(encoding="utf8"))
    F=[{**x,"description":" | ".join(str(x.get(k) or "") for k in("path","missing_control","impact"))} for x in a["findings"]+a["primitives"]]
    (B/f"runs/cf-{i}/findings.json").write_text(json.dumps(F,ensure_ascii=False),encoding="utf8")
    core=json.loads((B/f"scores/cfcore-{i}.json").read_text(encoding="utf8"))["rows"]
    k=lambda r:(r["file"],r["text"][:200]); old={k(r):r for r in core}
    N=score.norm(f"cf-{i}"); done={n["n"]:{**old[k(n)],**{x:n[x] for x in("n","severity","line")}} for n in N if k(n) in old}
    new=[n for n in N if n["n"] not in done]; ch=[new[j:j+15] for j in range(0,len(new),15)]
    with cf.ThreadPoolExecutor(4) as ex: R=list(ex.map(score.ask,ch))
    got={r["n"]:r for x,_ in R for r in x}
    rows=[done.get(n["n"]) or {**n,**got.get(n["n"],{})} for n in N]; miss=[r["n"] for r in rows if "verdict" not in r]
    (B/f"scores/cf-{i}.json").write_text(json.dumps({"run":f"cf-{i}","cost":sum(c for _,c in R),"missing":miss,"reused":len(done),"status":a["status"],"rows":rows},ensure_ascii=False,indent=1),encoding="utf8")
    ids={x for r in rows for x in r.get("ids",[])}
    print(i,a["status"],len(N),"reused",len(done),"V",sum(x[0]=="V" for x in ids),"X",sum(x[0]=="X" for x in ids),"FP",sum(r.get("verdict")=="false_positive" for r in rows),"miss",miss)
if __name__=="__main__": main(sys.argv[1])
