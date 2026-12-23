"""抽 10 篇 LLM 出現前的真人摘要。規則固定：每個分類取 2016-2018 提交、依提交日排序，
第一篇符合「120-230 字、至少 3 個數字、無 LaTeX」的摘要。輸出 data/human.json"""
import json, re, time, urllib.parse, urllib.request, xml.etree.ElementTree as ET, pathlib
CATS = ["cs.CV","cs.CL","cs.DC","cs.CR","cs.HC","q-bio.QM","physics.med-ph","stat.AP","cs.SE","eess.SP"]
NS = {"a":"http://www.w3.org/2005/Atom"}
out, seen = [], set()
for i, cat in enumerate(CATS):
    y = 2016 + i % 3
    q = f"cat:{cat} AND submittedDate:[{y}03010000 TO {y}06300000]"
    url = "https://export.arxiv.org/api/query?" + urllib.parse.urlencode(
        {"search_query": q, "start": 0, "max_results": 60, "sortBy": "submittedDate", "sortOrder": "ascending"})
    for t in range(4):
        try:
            root = ET.fromstring(urllib.request.urlopen(url, timeout=40).read()); break
        except Exception as e: print(cat, e); time.sleep(5)
    for e in root.findall("a:entry", NS):
        aid = e.find("a:id", NS).text.split("/abs/")[1]
        s = " ".join(e.find("a:summary", NS).text.split())
        n = len(s.split())
        if aid in seen or not 120 <= n <= 230 or "$" in s or "\\" in s: continue
        if len(re.findall(r"\d+(?:\.\d+)?", s)) < 3: continue
        seen.add(aid)
        out.append({"id": f"p{i:02d}", "arxiv": aid, "cat": cat, "date": e.find("a:published", NS).text[:10],
                    "title": " ".join(e.find("a:title", NS).text.split()), "words": n, "human": s}); break
    time.sleep(3)
pathlib.Path("data").mkdir(exist_ok=True)
json.dump(out, open("data/human.json","w",encoding="utf-8"), ensure_ascii=False, indent=1)
for o in out: print(o["id"], o["arxiv"], o["date"], o["cat"], o["words"], o["title"][:70])
