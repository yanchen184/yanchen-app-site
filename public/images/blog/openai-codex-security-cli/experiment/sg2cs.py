"""Convert Semgrep JSON to the findings CSV accepted by `codex-security scan import`."""
import csv, json, sys, hashlib
src, dst = sys.argv[1:3]; SEV = {"ERROR":"high","WARNING":"medium","INFO":"low"}
with open(dst,"w",newline="",encoding="utf8") as f:
    w = csv.writer(f); w.writerow("occurrence_id,finding_id,title,summary,severity,confidence,status,close_reason,note,remediation,path,start_line,end_line".split(","))
    seen = set()
    for r in json.load(open(src,encoding="utf8"))["results"]:
        rule = r["check_id"].split(".")[-1]; p = r["path"].replace("\\","/").split("clinic/",1)[1]; k = f"{rule}:{p}:{r['start']['line']}:{r['start']['col']}"
        if k in seen: continue
        seen.add(k)
        h = lambda t, n=24: hashlib.sha256(t.encode()).hexdigest()[:n]
        w.writerow(["occ_"+h(k), "csf_"+h(f"{rule}:{p}"), rule, r["extra"]["message"][:300], SEV[r["extra"]["severity"]], "medium", "open", "", "", r["extra"].get("fix") or "See rule " + r["check_id"], p, r["start"]["line"], r["end"]["line"]])
