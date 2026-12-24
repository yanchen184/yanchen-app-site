"""Semantic lint for an Archify architecture spec: catches what finalize lets through.
usage: python check_edges.py <candidate.json> <edges.json> <repo-root>
edges.json = [{"from","to","evidence":[{"path","line"}]}]  (ask the agent to write it together with the spec)
R1 component without sources (unless type is external)
R2 cited range holds no definition or config, only imports/comments/blank lines
R3 connection without an evidence entry for that exact from->to direction
R4 evidence file is not one of the files the `from` component cites
"""
import json, re, sys
from pathlib import Path
IMPORT = re.compile(r"^\s*(import |from \S+ import|(const|var|let) .*require\(|#|//|/\*|\*|\"\"\"|'use strict'|$)")
def lint(spec, edges, root):
    out, files = [], {}
    for c in spec["components"]:
        src = c.get("sources") or []
        files[c["id"]] = {s["path"] for s in src}
        if not src and "external" not in c.get("type", ""): out.append(("R1", c["id"]))
        for s in src:
            if not (Path(root) / s["path"]).is_file():
                out.append(("R2", f'{c["id"]} {s["path"]} missing')); continue
            text = (Path(root) / s["path"]).read_text(encoding="utf8").splitlines()[s["line"] - 1 : s.get("end_line", s["line"])]
            if all(IMPORT.match(l) for l in text): out.append(("R2", f'{c["id"]} {s["path"]}:{s["line"]}'))
    ev = {(e["from"], e["to"]): e["evidence"] for e in edges}
    for k in spec["connections"]:
        key = (k["from"], k["to"])
        if not ev.get(key): out.append(("R3", "→".join(key)))
        elif not any(v["path"] in files.get(key[0], ()) for v in ev[key]): out.append(("R4", "→".join(key)))
    return out
if __name__ == "__main__":
    a = [json.load(open(p, encoding="utf8")) for p in sys.argv[1:3]]
    r = lint(*a, sys.argv[3]); [print(*x) for x in r]; print(len(r), "finding(s)"); sys.exit(bool(r))
