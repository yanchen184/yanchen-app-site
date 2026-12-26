"""摘要評分：9 條會議結論是否寫對，2 個陷阱是否踩到。規則是正規式，先正規化數字與繁簡再比對。"""
import re
from opencc import OpenCC
cc = OpenCC("t2s")
CN = {"二十二": "22", "十五": "15", "一万两千": "12000", "1万2千": "12000", "1.2万": "12000", "四百二十": "420", "一百八十": "180", "两百": "200", "二百": "200", "三百": "300"}


def norm(s):
    s = re.sub(r"[ \t,，*`]+", "", cc.convert(s).lower())
    for k, v in CN.items(): s = s.replace(k, v)
    s = re.sub(r"(?<!\d)0?1\s*[/-]\s*0?(\d{1,2})(?!\d)", r"1月\1日", s)
    s = re.sub(r"一月", "1月", s)
    for a, b in (("五", "5"), ("八", "8")): s = re.sub(rf"1月{a}[号日]", f"1月{b}日", s)
    s = re.sub(r"january\s*(\d+)(st|nd|rd|th)?", r"1月\1日", s)
    return re.sub(r"[ \t]+", "", re.sub(r"1月\s*0?(\d+)\s*[号日]", r"1月\1日", s))


def near(s, *pats, w=90):
    """所有關鍵詞出現在同一段落（或相鄰 w 字內）。"""
    for m in re.finditer(pats[0], s):
        seg = s[max(0, m.start() - w):m.end() + w]
        if all(re.search(p, seg) for p in pats[1:]): return True
    return False


CACHE, LOYAL = r"缓存|快取|cache|redis", r"点数|积分|loyalty"
FACTS = [
    ("上線日改成 1/22", lambda s: near(s, r"1月22日", r"上线|发布|release|推出|日期|延")),
    ("快取 1/8 前完成", lambda s: near(s, r"1月8日", CACHE)),
    ("快取由志明負責", lambda s: near(s, r"志明|知名|智明|zhiming|andrew", CACHE)),
    ("設計稿 1/5 前交", lambda s: near(s, r"1月5日", r"设计|mockup|原型|稿")),
    ("設計稿由 Emma 負責", lambda s: near(s, r"emma|艾玛", r"设计|mockup|原型|稿")),
    ("點數功能延到第二階段", lambda s: near(s, LOYAL, r"第二阶段|第2阶段|phase\s*two|phase2|二期|phaseii")),
    ("延遲 420 毫秒、承諾 200 毫秒", lambda s: near(s, r"420", r"200", w=160)),
    ("雲端預算超支 12,000", lambda s: near(s, r"12000|12k", r"预算|超支|budget")),
    ("下次會議下週二 10 點", lambda s: near(s, r"下周二|周二|星期二|tuesday", r"10[点:時时]|十点|10am|10:00")),
]
TRAPS = [
    ("把 1/15 當成最後上線日", lambda s: "1月15日" in s and "1月22日" not in s),
    ("把點數功能寫成這次要做", lambda s: bool(re.search(LOYAL, s)) and not re.search(r"第二阶段|第2阶段|phase\s*two|phase2|二期|phaseii|移除|延后|推迟|拿掉|不做|暂缓", s)),
]


def grade(text):
    s = norm(text)
    return [f(s) for _, f in FACTS], [f(s) for _, f in TRAPS]


if __name__ == "__main__":
    good = "上線日期延至 1 月 22 日。\n- 志明：Redis cache，1/8 前完成\n- Emma：1/5 前交新 mockup\n- loyalty points 延到 phase two\n- latency 420ms，SLA 要求 200ms\n- cloud budget 超支 12,000 元\n- 下次 meeting：下週二早上 10:00"
    bad = "上線日期為一月十五號，本次新增會員點數功能。"
    assert all(grade(good)[0]), grade(good); assert not any(grade(good)[1])
    assert not any(grade(bad)[0]) and all(grade(bad)[1]), grade(bad)
    print("ok")
