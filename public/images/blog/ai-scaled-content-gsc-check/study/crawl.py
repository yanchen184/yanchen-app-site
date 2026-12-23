"""檢查 cohort.json 裡每篇文章的線上頁面能不能被索引，並數站內有幾頁連到它。
用法：python crawl.py <cohort.json> > crawl.json"""
import json
import re
import sys
import urllib.error
import urllib.request
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

SITE = "https://yanchen.app"
AGENT = "site-self-check/1.0"


class KeepRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args: object) -> None:
        return None


OPENER = urllib.request.build_opener(KeepRedirect)


def fetch(url: str) -> tuple[int, str, str]:
    request = urllib.request.Request(url, headers={"User-Agent": AGENT})
    try:
        with OPENER.open(request, timeout=30) as response:
            return response.status, response.headers.get("X-Robots-Tag", ""), response.read().decode("utf-8")
    except urllib.error.HTTPError as error:
        return error.code, "", ""


def slugs_in(html: str) -> set[str]:
    return set(re.findall(r'href="(?:https://yanchen\.app)?/blog/([^/"?#]+)/?["?#]', html))


def main() -> None:
    posts = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))["posts"]
    listed = re.findall(r"<loc>([^<]+)</loc>", fetch(f"{SITE}/sitemap-0.xml")[2])
    urls = sorted(set(listed) | {f"{SITE}/blog/{post['slug']}/" for post in posts})
    with ThreadPoolExecutor(6) as pool:
        pages = dict(zip(urls, pool.map(fetch, urls)))
    whole, body = Counter(), Counter()
    for url, (_, _, html) in pages.items():
        own = url.rstrip("/").split("/")[-1]
        article = re.search(r"<article.*?</article>", html, re.S)
        whole.update(slugs_in(html) - {own})
        body.update((slugs_in(article[0]) if article else set()) - {own})
    rows = []
    for post in posts:
        url = f"{SITE}/blog/{post['slug']}/"
        status, header, html = pages[url]
        canonical = re.search(r'<link rel="canonical" href="([^"]+)"', html)
        robots = re.search(r'<meta name="robots" content="([^"]+)"', html)
        rows.append({"slug": post["slug"], "status": status, "in_sitemap": url in listed,
                     "canonical": canonical[1] if canonical else None,
                     "robots": (robots[1] if robots else "") + header,
                     "links_any": whole[post["slug"]], "links_article": body[post["slug"]]})
    json.dump({"pages": len(urls), "sitemap": len(listed), "rows": rows}, sys.stdout, ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
