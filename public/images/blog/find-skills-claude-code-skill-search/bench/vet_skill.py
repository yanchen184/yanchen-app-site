"""裝第三方 skill 前的快速體檢：讀 skills.sh 頁面與 GitHub API，列出紅旗。

用法：python vet_skill.py <owner>/<repo>/<skill> [...]
例：  python vet_skill.py github/awesome-copilot/git-commit anthropics/skills/pptx
需要網路；GitHub API 未帶 token 時每小時限 60 次。
"""
import json
import re
import sys
import urllib.error
import urllib.request

UA = {"User-Agent": "Mozilla/5.0 (vet-skill)"}


def get(url):
    req = urllib.request.Request(url, headers=UA)
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return r.status, r.read().decode("utf-8", "replace")
    except urllib.error.HTTPError as e:
        return e.code, ""


def page_text(html):
    t = re.sub(r"<script.*?</script>|<style.*?</style>", " ", html, flags=re.S)
    t = re.sub(r"<[^>]+>", " ", t)
    return re.sub(r"\s+", " ", t)


def parse_installs(s):
    m = re.match(r"([\d.]+)\s*([KM]?)", s)
    if not m:
        return None
    return float(m.group(1)) * {"": 1, "K": 1e3, "M": 1e6}[m.group(2)]


def first_seen_days(s):
    m = re.match(r"(\d+|a|an)\s+(day|week|month|year)", s)
    if not m:
        return 0 if "today" in s or "hour" in s else None
    n = 1 if m.group(1) in ("a", "an") else int(m.group(1))
    return n * {"day": 1, "week": 7, "month": 30, "year": 365}[m.group(2)]


def vet(slug):
    owner, repo, skill = slug.split("/", 2)
    code, html = get(f"https://skills.sh/{owner}/{repo}/{skill}")
    rep = {"skill": slug, "skills_sh_status": code, "flags": []}
    if code != 200:
        rep["flags"].append("skills.sh 找不到這個 skill")
        return rep
    t = page_text(html)
    m = re.search(r"Installs\s+([\d.]+\s*[KM]?)", t)
    rep["installs"] = parse_installs(m.group(1)) if m else None
    m = re.search(r"First Seen\s+(.+?)\s+(?:Security Audits|Browse)", t)
    rep["first_seen"] = m.group(1) if m else None
    days = first_seen_days(rep["first_seen"] or "")
    m = re.search(r"Security Audits\s+(.+?)\s+Browse", t)
    audits = re.findall(r"([A-Z][\w ]+?)\s+(Pass|Warn|Fail)", m.group(1)) if m else []
    rep["audits"] = [f"{a.strip()}={v}" for a, v in audits]
    if days is not None and days <= 7 and (rep["installs"] or 0) >= 1000:
        rep["flags"].append(f"上架 {days} 天就有 {rep['installs']:.0f} 次安裝")
    if len(audits) < 3:
        rep["flags"].append(f"只有 {len(audits)} 家安全稽核")
    if any(v != "Pass" for _, v in audits):
        rep["flags"].append("稽核有 Warn/Fail")
    code, body = get(f"https://api.github.com/repos/{owner}/{repo}")
    rep["github_status"] = code
    if code == 404:
        rep["flags"].append("GitHub repo 已不存在")
    elif code == 200:
        g = json.loads(body)
        rep["stars"] = g.get("stargazers_count")
        rep["repo_created"] = g.get("created_at")
        if (rep["stars"] or 0) < 100:
            rep["flags"].append(f"repo 只有 {rep['stars']} stars")
    return rep


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    for s in sys.argv[1:]:
        print(json.dumps(vet(s), ensure_ascii=False))
