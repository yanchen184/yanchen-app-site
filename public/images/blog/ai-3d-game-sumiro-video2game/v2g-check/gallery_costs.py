"""Parse video-to-game gallery/*/README.md into per-game cost rows. Usage: python gallery_costs.py <repo> <out.json>"""
import json, re, sys, pathlib, statistics as st
repo = pathlib.Path(sys.argv[1]); rows = []
for md in sorted(repo.glob("gallery/*/README.md")):
    t = md.read_text(encoding="utf8")
    m = re.search(r"\*\*Assets generated on fal:\*\*\s*(.*?)\n(.*?)calls?,\s*([\d.]+)\s*USD", t, re.S)
    if not m:
        rows.append({"game": md.parent.name, "parse_error": True}); continue
    head = (m.group(1) + " " + m.group(2)).replace("\n", " ")
    num = lambda k: int((re.search(r"(\d+)\s+" + k, head) or [0, 0])[1])
    calls = int(re.search(r"(\d+)\s*$", m.group(2).strip()).group(1)) if re.search(r"(\d+)\s*$", m.group(2).strip()) else None
    eps = {e: int(c) for e, c in re.findall(r"\|\s*`([^`]+)`\s*\|\s*(\d+)\s*\|", t)}
    vid = re.search(r"\*\*Video prompt\*\*\s*\(([^,]+)", t)
    rows.append({"game": md.parent.name, "usd": float(m.group(3)), "calls": calls, "images": num("images?"),
                 "models_3d": num("3D models?"), "sounds": num("sounds?"), "video_model": vid.group(1).strip() if vid else None, "endpoints": eps})
ok = [r for r in rows if "usd" in r]
usd = [r["usd"] for r in ok]
ep_total = {}
for r in ok:
    for e, c in r["endpoints"].items(): ep_total[e] = ep_total.get(e, 0) + c
summary = {"games": len(rows), "parsed": len(ok), "total_usd": round(sum(usd), 2), "mean": round(st.mean(usd), 2),
           "median": round(st.median(usd), 2), "min": min(ok, key=lambda r: r["usd"])["game"], "min_usd": min(usd),
           "max": max(ok, key=lambda r: r["usd"])["game"], "max_usd": max(usd),
           "calls_total": sum(r["calls"] or 0 for r in ok), "images": sum(r["images"] for r in ok),
           "models_3d": sum(r["models_3d"] for r in ok), "sounds": sum(r["sounds"] for r in ok),
           "games_under_3usd": sum(u < 3 for u in usd), "games_over_10usd": sum(u > 10 for u in usd),
           "endpoint_calls_total": dict(sorted(ep_total.items(), key=lambda x: -x[1]))}
json.dump({"source": "lovisdotio/video-to-game d1a24fd gallery/*/README.md", "summary": summary, "rows": rows}, open(sys.argv[2], "w"), indent=1)
print(json.dumps(summary, indent=1))
