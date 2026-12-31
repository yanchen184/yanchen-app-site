"""檢查匯出的專案檔：片段數、每段在原片的進出點、原片路徑，是否與 v1 清單一致。
用法：python check_exports.py <talk.v1> <匯出資料夾>"""
import json, re, sys
import xml.etree.ElementTree as ET
from fractions import Fraction
from pathlib import Path

want = [(a, b) for a, b, s in json.load(open(sys.argv[1]))["chunks"] if s == 1]
d = Path(sys.argv[2])
fr = lambda t: round(Fraction(t.rstrip("s")) * 30)
def fcpxml(p): return [(fr(c.get("start")), fr(c.get("start")) + fr(c.get("duration"))) for c in ET.parse(p).iter("asset-clip")]
def premiere(p):
    v = ET.parse(p).find(".//video"); return [(int(c.find("in").text), int(c.find("out").text)) for c in v.iter("clipitem")]
def edl(p):
    tc = lambda s: sum(int(x) * m for x, m in zip(re.split("[:;]", s), (108000, 1800, 30, 1)))
    return [(tc(m[1]), tc(m[2])) for m in re.finditer(r"^\d+\s+\S+\s+\S+\s+C\s+(\S+) (\S+)", p.read_text(), re.M)]
def mlt(p):
    def n(s):
        if ":" not in s: return int(s)
        h, m, x = s.replace(",", ".").split(":"); return round((int(h) * 3600 + int(m) * 60 + float(x)) * 30)
    best = max(ET.parse(p).iter("playlist"), key=lambda q: len(q.findall("entry")))
    return [(n(e.get("in")), n(e.get("out")) + 1) for e in best.findall("entry")]
for name, f in (("premiere.xml", premiere), ("resolve.fcpxml", fcpxml), ("final-cut-pro.fcpxml", fcpxml), ("edl.edl", edl), ("shotcut.mlt", mlt), ("kdenlive.kdenlive", mlt)):
    p = d / name; got = f(p); diff = max((max(abs(a - c), abs(b - e)) for (a, b), (c, e) in zip(want, got)), default=None)
    print(f"{name}: {len(got)}/{len(want)} 段，進出點最大差 {diff} 格，含原片路徑 {'talk.mp4' in p.read_text(encoding='utf8')}")
