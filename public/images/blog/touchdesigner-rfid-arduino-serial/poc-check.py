"""Playwright check of poc/index.html (Chromium --disable-gpu, network blocked except file://).
Usage: python poc-check.py <dir containing poc/index.html>"""
import json, sys, pathlib
from playwright.sync_api import sync_playwright

root = pathlib.Path(sys.argv[1]).resolve()
url = (root / "poc" / "index.html").as_uri()
out = {"url": "poc/index.html", "checks": []}

def check(name, ok, detail=""):
    out["checks"].append({"name": name, "pass": bool(ok), "detail": detail})

with sync_playwright() as pw:
    b = pw.chromium.launch(args=["--disable-gpu"])
    pg = b.new_page(viewport={"width": 1280, "height": 960})
    errors, blocked = [], []
    pg.on("pageerror", lambda e: errors.append(str(e)))
    pg.route("**/*", lambda r: r.continue_() if r.request.url.startswith("file:") else (blocked.append(r.request.url), r.abort()))
    pg.goto(url)
    pg.fill("#p", "0"); pg.dispatch_event("#p", "input")
    pg.select_option("#limit", "3")
    pg.click("#simplace"); pg.wait_for_timeout(1500)
    check("tag shows after place (p=0)", pg.text_content("#title") == "SPECIMEN-01 / CUBE", pg.text_content("#title"))
    pg.screenshot(path=str(root / "poc-sim-placed.png"))
    pg.click("#simlift"); pg.wait_for_timeout(1500)
    stats = pg.text_content("#simstats")
    check("NONE after lift", pg.text_content("#title") == "PLACE SPECIMEN", stats)
    out["lift_latency_text"] = stats
    pg.fill("#p", "20"); pg.dispatch_event("#p", "input")
    for k in ["1", "2", "3", "5"]:
        pg.select_option("#limit", k)
        r = pg.evaluate(f"simHour(0.2,{k})")
        out.setdefault("in_page_one_hour_p20", {})[k] = r
    pg.select_option("#limit", "3")
    pg.click("#simhour")
    out["hour_text"] = pg.text_content("#simstats")
    pg.screenshot(path=str(root / "poc-sim-hour.png"))
    check("no page errors", not errors, errors)
    check("no network requests", not blocked, blocked)
    out["renderer"] = pg.evaluate("(()=>{const g=document.createElement('canvas').getContext('webgl');if(!g)return 'none';const e=g.getExtension('WEBGL_debug_renderer_info');return e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):'n/a'})()")
    b.close()
json.dump(out, open(root / "poc-check-results.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
print(json.dumps(out, ensure_ascii=False, indent=1))
