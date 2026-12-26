"""把 results/summary.json 灌進 page.template.html，輸出 ../ab-results.html。"""
import json, pathlib, re

HERE = pathlib.Path(__file__).parent
LABELS = {"base": "直接做（基準）", "docs": "規則寫進 repo", "spec": "把規則寫進需求", "ask": "先叫它提問，全照預設", "plan": "先進 plan mode", "verify": "要求證明能用",
          "subagent": "叫它用 subagents", "review": "第二個 Claude 複查", "dirty": "接在別的任務後面做"}


def main():
    S = json.loads((HERE / "results/summary.json").read_text(encoding="utf-8"))
    checks = re.findall(r"^test\('\d\d (.+?)'", (HERE / "hidden/coupon.hidden.test.js").read_text(encoding="utf-8"), re.M)
    models = {}
    for m, label in (("sonnet", "Sonnet 5.6"), ("haiku", "Haiku 5.5")):
        arms = {**S[f"coupon-{m}-nodocs"], "docs": S[f"coupon-{m}-docs"]["base"]}
        models[m] = {"label": label, "arms": [
            {"id": k, "label": v, "n": arms[k]["n"], "mean": arms[k]["mean_passed"], "all": arms[k]["all_pass"], "cost": arms[k]["cost"],
             "seconds": arms[k]["seconds"], "failed": {int(c): n for c, n in arms[k]["failed"].items()}} for k, v in LABELS.items() if k in arms]}
    html = (HERE / "page.template.html").read_text(encoding="utf-8").replace("/*DATA*/", json.dumps({"checks": checks, "models": models}, ensure_ascii=False))
    (HERE.parent / "ab-results.html").write_text(html, encoding="utf-8", newline="\n")
    print(len(checks), "checks,", len(html), "bytes")


if __name__ == "__main__":
    main()
