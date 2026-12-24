"""10 public pages x 2 fetchers. Success = expected text is really in the parsed page, not just HTTP 200.
usage: python ten_sites.py <out.json>"""
import json, sys, time
from concurrent.futures import ThreadPoolExecutor
from urllib.robotparser import RobotFileParser
from urllib.parse import urlsplit
from scrapling.fetchers import Fetcher, StealthyFetcher
SITES = [
 ("quotes 靜態","https://quotes.toscrape.com/","Albert Einstein"),
 ("quotes JS 渲染","https://quotes.toscrape.com/js/","Albert Einstein"),
 ("books 目錄","https://books.toscrape.com/","A Light in the"),
 ("維基百科中文","https://zh.wikipedia.org/wiki/%E7%B6%B2%E8%B7%AF%E7%88%AC%E8%9F%B2","網路爬蟲"),
 ("Hacker News","https://news.ycombinator.com/","points"),
 ("GitHub repo","https://github.com/D4Vinci/Scrapling","Scrapling"),
 ("PyPI 套件頁","https://pypi.org/project/scrapling/","pip install scrapling"),
 ("氣象署臺北市預報","https://www.cwa.gov.tw/V8/C/W/County/County.html?CID=63","降雨機率"),
 ("scrapingcourse JS 商品","https://www.scrapingcourse.com/javascript-rendering","$"),
 ("Cloudflare 示範頁","https://nopecha.com/demo/cloudflare","CAPTCHA Demo"),
]
def robots(u):
    p = urlsplit(u)
    try:
        r = Fetcher.get(f"{p.scheme}://{p.netloc}/robots.txt", timeout=15)
        if r.status != 200: return f"無 robots.txt（{r.status}）"
        rp = RobotFileParser(); rp.parse(r.body.decode("utf8", "replace").splitlines())
        return "允許" if rp.can_fetch("*", u) else "不允許"
    except Exception as e: return type(e).__name__
def run(name, f, u, want, **k):
    s = time.time()
    try:
        r = f(u, **k); t = str(r.get_all_text())
        return dict(mode=name, status=r.status, ok=want in t, chars=len(t), title=str(r.css("title::text").get())[:50], sec=round(time.time()-s,1))
    except Exception as e:
        return dict(mode=name, status=None, ok=False, err=f"{type(e).__name__}: {e}"[:160], sec=round(time.time()-s,1))
def site(x):
    n, u, w = x
    return dict(site=n, url=u, robots=robots(u), runs=[
        run("Fetcher", Fetcher.get, u, w, timeout=30),
        run("StealthyFetcher", StealthyFetcher.fetch, u, w, headless=True, network_idle=True, solve_cloudflare=True, timeout=90000)])
if __name__ == "__main__":
    with ThreadPoolExecutor(5) as ex: rows = list(ex.map(site, [x for x in SITES if not sys.argv[2:] or any(k in x[0] for k in sys.argv[2:])]))
    json.dump(rows, open(sys.argv[1], "w", encoding="utf8"), ensure_ascii=False, indent=1)
    for r in rows: print(r["site"], "|", r["robots"], "|", " | ".join(f"{x['mode']} {x['status']} {'OK' if x['ok'] else 'NO'} {x['sec']}s {x.get('err','')}" for x in r["runs"]))
