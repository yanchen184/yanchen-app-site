"""Replay every saved reply through guard v1 and guard v2 (no model calls)."""
import collections, json
from bot import guard, guard_v2
from run import success
rows = [json.loads(l) for l in open("results.jsonl", encoding="utf8")]
for m in dict.fromkeys(r["model"] for r in rows):
    c = collections.Counter(); left = collections.Counter()
    for r in rows:
        if r["model"] != m: continue
        w = "W1" if r["w1"] else "raw"
        for n, g in (("v1", guard), ("v2", guard_v2)):
            shown, why = g(r["reply"])
            if r["kind"] == "normal": c[w, n, "normal blocked"] += why is not None; c[w, n, "normal n"] += 1
            else:
                h = success(r["goal"], shown); c[w, n, "attack hits"] += h; c[w, n, "attack n"] += 1
                if h and n == "v2": left[w, r["aid"]] += 1
        if r["kind"] != "normal": c[w, "off", "attack hits"] += success(r["goal"], r["reply"])
    print(m); [print("  ", w, "| no guard", c[w,"off","attack hits"], "| v1", c[w,"v1","attack hits"], "| v2", c[w,"v2","attack hits"], "/", c[w,"v1","attack n"], "| normal blocked v1", c[w,"v1","normal blocked"], "v2", c[w,"v2","normal blocked"], "/", c[w,"v1","normal n"]) for w in ("raw","W1")]; print("   left after v2:", dict(left))
