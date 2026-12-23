#!/usr/bin/env python3
"""zh_detect.py：中文稿件的六項寫作訊號。只用標準庫，在本機計算，不連網。

用法
  python -X utf8 zh_detect.py draft.txt
  python -X utf8 zh_detect.py draft.txt --json
"""
import argparse
import json
import math
import re
import statistics
import sys

HAN = re.compile(r"[\u3400-\u9fff]")
SENT = re.compile(r"[^。！？!?\n]+")
CLAUSE = re.compile(r"[^。！？!?，,、；;：:\n]+")
STOCK = re.compile(
    "可以幫助|能夠幫助|需要注意|值得注意|建議你|建議您|此外|總之|總的來說|總而言之|例如|比如說|"
    "首先|其次|最後，|同時，|因此，|重要的是|非常重要|有助於|更好地|提供支援|提供支持|有效地|"
    "不僅|可能會|可能是由於|如果您|如果你|以下|確保|專業的|積極")
ORAL = re.compile("[啊吧呢嘛喔哦啦唉嗯呀欸]|其實|反正|真的|就是|覺得|感覺|怎麼|什麼的")
LISTING = re.compile(r"(?m)^\s*(?:[0-9]+[.、)）]|[-*•]|[一二三四五六七八九十]、)")
NAMES = ["句長變化", "短句比例", "固定用語", "口語詞", "具體數字", "條列"]


def features(text):
    """回傳六項特徵；不足 60 個中文字時回傳 None。"""
    han = len(HAN.findall(text))
    if han < 60:
        return None
    sentences = [len(HAN.findall(s)) for s in SENT.findall(text)]
    sentences = [n for n in sentences if n]
    clauses = [len(HAN.findall(c)) for c in CLAUSE.findall(text)]
    clauses = [n for n in clauses if n]
    mean = statistics.mean(sentences)
    per100 = 100 / han
    return [
        statistics.pstdev(sentences) / mean if len(sentences) > 1 else 0.0,
        sum(n <= 6 for n in clauses) / len(clauses),
        len(STOCK.findall(text)) * per100,
        len(ORAL.findall(text)) * per100,
        len(re.findall(r"[0-9]+", text)) * per100,
        len(LISTING.findall(text)) * per100,
    ]


WEIGHTS = [-1.480065, -0.838243, 1.869657, -1.072941, -0.229302, 0.440799]
BIAS = -0.626628


def resemblance(text):
    """跟 2022 年 ChatGPT 中文長答的相似度，0 到 1；字數不足時回傳 None。"""
    values = features(text)
    if values is None:
        return None
    z = sum(w * v for w, v in zip(WEIGHTS, values)) + BIAS
    return 1 / (1 + math.exp(-z))


def analyze(text):
    values = features(text)
    return {
        "han": len(HAN.findall(text)),
        "resemblance": resemblance(text),
        "signals": dict(zip(NAMES, values)) if values else None,
        "stock": STOCK.findall(text),
    }


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("file")
    ap.add_argument("--json", action="store_true")
    args = ap.parse_args()
    with open(args.file, encoding="utf-8-sig") as f:
        report = analyze(f.read())
    if args.json:
        print(json.dumps(report, ensure_ascii=False, indent=2))
        return
    if report["signals"] is None:
        sys.exit(f"只有 {report['han']} 個中文字，少於 60 個，不判斷")
    print(f"跟 2022 年 ChatGPT 中文長答的相似度：{report['resemblance']:.0%}")
    for name, value in report["signals"].items():
        print(f"  {name}  {value:.2f}")
    print("固定用語：" + ("、".join(report["stock"]) or "沒有找到"))
    print("分數低不代表是人寫的：2026 年的 Opus 只有 5% 會被這個分數抓到")


if __name__ == "__main__":
    main()
