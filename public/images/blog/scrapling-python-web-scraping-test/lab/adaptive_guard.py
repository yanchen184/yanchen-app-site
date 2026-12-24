"""Guard Scrapling's adaptive mode: normal CSS first, adaptive only as a candidate, then validate, else raise.
Run: python adaptive_guard.py   (fetches quotes.toscrape.com once, builds 12 redesign cases, prints a table)"""
import json, re, sys, tempfile
from pathlib import Path
from scrapling import Selector
from scrapling.fetchers import Fetcher

class SelectorDrift(Exception):
    """The page changed and no candidate passed validation."""

def guarded(sel, css, check, percentage=40):
    """returns (element, how). check(element) -> bool states what a correct element must look like."""
    hit = sel.css(css)
    if hit and check(hit[0]): return hit[0], "css"
    cand = sel.css(css, adaptive=True, percentage=percentage)
    if cand and check(cand[0]): return cand[0], "adaptive"
    raise SelectorDrift(f"{css}: " + (f"candidate rejected: {str(cand[0].get_all_text())[:40]!r}" if cand else "nothing found"))

URL = "https://quotes.toscrape.com/"
FIELDS = {
    "quote":  (".quote > .text", lambda e: str(e.text).strip().startswith("“") and len(str(e.text)) > 20),
    "author": ("small.author",   lambda e: bool(re.fullmatch(r"[A-Z][\w.\- ]{3,40}", str(e.text).strip())) and "By" not in str(e.text)),
    "next":   ("li.next > a",    lambda e: bool(re.fullmatch(r"/page/\d+/", e.attrib.get("href", "")))),
}
def rename(h): 
    for a, b in {'class="quote"':'class="card-item"','class="text"':'class="q-body"','class="author"':'class="writer-name"','class="next"':'class="pager-forward"'}.items(): h = h.replace(a, b)
    return h
def retag(h): return re.sub(r'<small class="writer-name"([^>]*)>(.*?)</small>', r'<b class="writer-name"\1>\2</b>', re.sub(r'<span class="q-body"([^>]*)>(.*?)</span>', r'<p class="q-body"\1>\2</p>', rename(h)))
def noitem(h): return re.sub(r' item(prop|scope|type)(="[^"]*")?', "", retag(h))
def wrap(h): return noitem(h).replace("<body>", "<body><main><section>").replace("</body>", "</section></main></body>")
def drop(h, what):
    h = wrap(h)
    return {"next": lambda: re.sub(r'<li class="pager-forward">.*?</li>', "", h, flags=re.S),
            "quote": lambda: re.sub(r'<p class="q-body">.*?</p>', "", h, flags=re.S),
            "author": lambda: re.sub(r'<b class="writer-name">.*?</b>', "", h, flags=re.S)}[what]()
def main():
    v1 = Fetcher.get(URL).body.decode("utf8")
    db = str(Path(tempfile.mkdtemp()) / "a.db"); opt = dict(url=URL, adaptive=True, storage_args={"storage_file": db, "url": URL})
    s1 = Selector(v1, **opt)
    truth = {}
    for f, (css, _) in FIELDS.items(): truth[f] = str(s1.css(css, auto_save=True)[0].get_all_text()).strip()
    pages = {"改 class": rename(v1), "＋換標籤": retag(v1), "＋拿掉 itemprop": noitem(v1), "＋外層多兩層": wrap(v1)}
    cases = [(n, f, h, True) for n, h in pages.items() for f in FIELDS] + [("元素被刪掉", f, drop(v1, f), False) for f in FIELDS]
    cases += [("只刪第一則", "quote", re.sub(r'<p class="q-body">.*?</p>', "", retag(v1), count=1, flags=re.S), False)]
    rows = []
    for name, f, html, present in cases:
        css, check = FIELDS[f]; s = Selector(html, **opt); r = dict(case=name, field=f, present=present)
        for p in (40, 50, 60, 70, 80):
            c = s.css(css, adaptive=True, percentage=p); got = str(c[0].get_all_text()).strip() if c else None
            r[f"p{p}"] = "ok" if (got == truth[f] if present else got is None) else ("miss" if got is None else "WRONG:" + got[:28])
        try: e, how = guarded(s, css, check); got = str(e.get_all_text()).strip(); r["guard"] = "ok" if present and got == truth[f] else "WRONG:" + got[:28]
        except SelectorDrift as x: r["guard"] = "alert" if not present else "false alert"; r["why"] = str(x)
        rows.append(r)
    for r in rows: print(r["case"], r["field"], *(f"{k}={v}" for k, v in r.items() if k[0] in "pg" and k != "present"), r.get("why", ""), sep=" | ")
    n = sum(r["present"] for r in rows)
    print("\nmode   recovered/%d  silent-wrong/%d" % (n, len(rows)))
    for k in ("p40","p50","p60","p70","p80","guard"): print(f"{k:6} {sum(r['present'] and r[k]=='ok' for r in rows):>6} {sum(r[k].startswith('WRONG') for r in rows):>12}")
    json.dump(rows, open(sys.argv[1] if len(sys.argv) > 1 else "guard.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
if __name__ == "__main__": main()
