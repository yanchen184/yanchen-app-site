"""中英混講錯誤率（MER）：中文每個字、英文每個詞各算一個單位。兩邊先統一繁簡、大小寫、標點與數字寫法。"""
import re
from opencc import OpenCC
cc = OpenCC("t2s")
D = dict(zip("零一二三四五六七八九两", list(range(10)) + [2])); U = {"十": 10, "百": 100, "千": 1000}
EN = {w: i for i, w in enumerate("zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split())}
EN.update({w: (i + 2) * 10 for i, w in enumerate("twenty thirty forty fifty sixty seventy eighty ninety".split())})
OR = {"first": 1, "second": 2, "third": 3, "fifth": 5, "eighth": 8, "fifteenth": 15}


def zh_num(m):
    s = m.group(); total = sec = n = 0
    if not any(c in "十百千万" for c in s): return "".join(str(D[c]) for c in s)
    for c in s:
        if c in D: n = D[c]
        elif c == "万": total += (sec + n) * 10000; sec = n = 0
        else: sec += (n or 1) * U[c]; n = 0
    return str(total + sec + n)


def en_num(words):
    out, cur, on = [], 0, False
    for i, w in enumerate(words):
        v = EN.get(w, OR.get(w))
        if v is not None: cur += v; on = True
        elif w == "hundred" and on: cur *= 100
        elif w == "thousand" and on: cur *= 1000
        elif w == "and" and on and i + 1 < len(words) and (words[i + 1] in EN): pass
        else:
            if on: out.append(str(cur)); cur, on = 0, False
            out.append(w)
    return out + ([str(cur)] if on else [])


def tokens(text):
    t = cc.convert(text).lower().replace("%", " percent ").replace("’", "'")
    t = re.sub(r"(?<=\d)[,，](?=\d{3})", "", t)
    t = re.sub(r"(\d+)万(?:(\d+)千)?", lambda m: str(int(m[1]) * 10000 + int(m[2] or 0) * 1000), t)
    t = re.sub(r"[零一二三四五六七八九两十百千万]+", zh_num, t)
    t = re.sub(r"(\d+)(st|nd|rd|th)\b", r"\1", t)
    t = re.sub(r"[^\w\s']|_", " ", t)
    return en_num(re.findall(r"[a-z']+|\d+|[^\W\da-z_]", t))


def mer(ref, hyp):
    r, h = tokens(ref), tokens(hyp); prev = list(range(len(h) + 1))
    for i, a in enumerate(r, 1):
        cur = [i]
        for j, b in enumerate(h, 1): cur.append(min(prev[j] + 1, cur[-1] + 1, prev[j - 1] + (a != b)))
        prev = cur
    return prev[-1], len(r)


def term_hits(ref, hyp):
    """參考稿裡的英文詞，逐字稿保留了幾個（同詞重複出現要各自命中）。"""
    from collections import Counter
    r = Counter(x for x in tokens(ref) if re.fullmatch(r"[a-z']+", x)); h = Counter(tokens(hyp))
    return sum(min(n, h[w]) for w, n in r.items()), sum(r.values())


if __name__ == "__main__":
    assert tokens("一月二十二號") == tokens("1月22号"), tokens("一月二十二號")
    assert tokens("一萬兩千元") == tokens("12000元") == tokens("1萬2千元") == tokens("12,000元"), (tokens("一萬兩千元"), tokens("1萬2千元"))
    assert tokens("四百二十毫秒") == tokens("420毫秒")
    assert tokens("three hundred requests") == tokens("300 requests")
    assert tokens("four hundred and twenty") == tokens("420")
    assert tokens("January eighth") == tokens("January 8th")
    assert tokens("ninety percent done") == tokens("90% done")
    assert mer("今天開會 release", "今天开会，Release。") == (0, 5)
    assert mer("今天開會", "今天會") == (1, 4)
    assert term_hits("backend 的 API", "後端的 API") == (1, 2)
    print("ok")
