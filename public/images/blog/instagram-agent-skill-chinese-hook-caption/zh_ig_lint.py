#!/usr/bin/env python3
"""zh_ig_lint.py v2 - 繁中短影音開場、文案、套話檢查（只用標準函式庫，不連網）。

  python zh_ig_lint.py hook    hooks.txt               一行一個開場
  python zh_ig_lint.py caption caption.txt [--keywords 重構,Claude]
  python zh_ig_lint.py human   draft.txt [--write cleaned.txt]

hook 模式不給總分。結論只有三種：擋下、提醒、通過。
"""
import argparse
import re
import sys
import unicodedata

CHARS_PER_SEC = 4.5
HOOK_WINDOW = 3.0
FEED_WINDOW = 125
HASHTAG_CAP = 5
CAPTION_LIMIT = 2200
OPENING = 14                 # 打招呼、自報家門只看開頭幾個字

HAN_RE = re.compile(r"[\u3400-\u9fff\uf900-\ufaff]")
LATIN_RE = re.compile(r"[A-Za-z][A-Za-z'’-]*")
DIGIT_RE = re.compile(r"[0-9０-９]")
CN_NUM = "一二兩三四五六七八九十百千萬億半幾"
NUM_RE = re.compile(
    r"[0-9０-９][0-9０-９,]*(?:\.[0-9０-９]+)?"
    rf"|百分之[{CN_NUM}]+"
    rf"|[二兩三四五六七八九十百千萬億]+(?:個|次|年|天|分鐘|小時|秒|行|倍|元|塊|歲|支|套|集|種|招|步|月|號|成|件|句|名|人|張|本|家|公斤|公分)")
NAME_RE = re.compile(r"(?<![A-Za-z])[A-Z][A-Za-z]+")
HASHTAG_RE = re.compile(r"[#＃][^\s#＃]+")
URL_RE = re.compile(r"https?://\S+")
EMOJI_RE = re.compile("[\U0001F300-\U0001FAFF\u2600-\u27BF]")
INVISIBLE_RE = re.compile("[\u200b-\u200f\u2060-\u2064\ufeff\u00ad\u180e\U000E0000-\U000E007F]")

BLOCKS = [
    ("打招呼", OPENING, re.compile(
        r"^\W*(?:ok|好|嗯|欸)?\W*(?:哈囉|哈啰|嗨|(?:hello|hi|hey)(?![a-z])|大家好|各位|早安|晚安|午安|新年快樂|你們好|歡迎(?:來到|回到|收看))"
        r"|大家好|歡迎(?:來到|回到|收看)", re.I)),
    ("自報家門", OPENING, re.compile(r"(?:^|[\s,，。!！])我是[^,，。!！?？]{1,12}|^[^,，。]{1,5}(?:姐|哥|老師|醫師|教練)說")),
    ("前言", 40, re.compile(
        r"今天[^,，。!！?？]{0,6}(?:要|想|來)[^,，。!！?？]{0,4}(?:跟|教|和|為|分享|講|聊|說|介紹|談)"
        r"|(?:這支|這部|本|這)(?:影片|集)|在今天的影片|(?:上一|上)(?:集|段|支|期)|延續")),
    ("要求注意力", 40, re.compile(r"停止滑動|(?:先|不要|別)(?:別|再)?滑(?:走|掉|開)?|等等先別走|看到最後")),
    ("開場放 hashtag", 400, HASHTAG_RE),
    ("開場放 emoji", 400, EMOJI_RE),
]

CTA = [
    ("留言", re.compile(r"(?<!不用)(?<!置頂)(?<!要)留言(?!才|區(?!分享|告訴)|處|喇|數|破)")),
    ("私訊", re.compile(r"(?<!多人)(?<!不用)私訊(?!給你|數)")),
    ("點連結", re.compile(r"(?:點|按|選擇)[^，。\n]{0,8}(?:連結|鏈接)|連結在(?:首頁|簡介|留言)|(?:首頁|簡介)(?:的)?連結")),
    ("收藏", re.compile(r"(?:先|記得|趕快|快|建議|點讚|按讚)[^，。\n]{0,3}收藏|值得收藏|收藏(?:起來|這)")),
    ("分享", re.compile(r"分享給(?!大家)|分享出去|轉(?:發|傳)給")),
    ("追蹤", re.compile(r"(?:^|[^\u3400-\u9fffA-Za-z0-9#＃]|記得|可以|歡迎|快|先|請)追蹤(?!氣味|獵物)", re.M)),
    ("按讚", re.compile(r"(?<![#＃])(?:按|點)(?:個)?讚(?!數|破)")),
]

SLOP = [
    ("停止滑動！", ""), ("停止滑動", ""), ("在今天的影片中，", ""), ("在今天的影片中", ""),
    ("讓我們深入探討", "來看"), ("深入探討", "看"), ("改變遊戲規則的", "很大的"),
    ("改變遊戲規則", "大改變"), ("全面賦能", "幫"), ("賦能", "幫"), ("解鎖", "打開"),
    ("無縫接軌", "順"), ("尖端", "新"), ("顛覆性", "很大"), ("一站式", ""),
    ("提升你的", "改善"), ("在這個快節奏的時代", ""), ("值得一提的是，", ""),
    ("總而言之，", ""), ("追蹤我看更多", ""), ("標記一個需要的朋友", ""),
    ("錯過就可惜了", ""), ("乾貨滿滿", ""), ("建議收藏", ""),
]
STRUCTURAL = [
    (re.compile(r"不僅僅?是.{1,20}?[，,]\s*更是"), "「不只是 X，更是 Y」：直接講你真正要講的那一個"),
    (re.compile("[✅✔👉🔥][^\n]{1,30}\n\\s*[✅✔👉🔥]"), "emoji 條列：改成換行或「-」"),
    (re.compile("[🚀🔥💡✨🎯]"), "火箭／火／燈泡／閃亮／飛鏢 emoji：最多一個"),
    (re.compile(r"([^\s、，。]{1,4})、([^\s、，。]{1,4})、([^\s、，。]{1,4})"), "三連排比：留一個最具體的"),
]
TYPO = [("——", "，"), ("—", "，"), ("–", "-"), ("…", "..."), ("“", "「"), ("”", "」")]


def spoken_units(text):
    """口播單位：中文字、阿拉伯數字各算 1，英文單字算 1.5。"""
    return len(HAN_RE.findall(text)) + len(DIGIT_RE.findall(text)) + 1.5 * len(LATIN_RE.findall(text))


def say_seconds(text, cps=CHARS_PER_SEC):
    return spoken_units(text) / cps


def blocks(hook):
    return [name for name, span, rx in BLOCKS if rx.search(hook[:span])]


def concrete(text):
    return NUM_RE.findall(text) + NAME_RE.findall(text)


def check_hook(hook, cps=CHARS_PER_SEC):
    first = re.split(r"[。！？!?，]|,(?!\d)", hook.strip(), maxsplit=1)[0]
    secs, first_secs = say_seconds(hook, cps), say_seconds(first, cps)
    notes = []
    if first_secs > HOOK_WINDOW:
        notes.append(f"第一個停頓在 {first_secs:.1f} 秒，超過 {HOOK_WINDOW:.0f} 秒")
    if not concrete(hook):
        notes.append("沒有數字或英文專有名詞")
    hit = blocks(hook)
    return {"hook": hook, "verdict": "擋下" if hit else "提醒" if notes else "通過",
            "blocks": hit, "notes": notes, "secs": round(secs, 1)}


def hashtags(text):
    return HASHTAG_RE.findall(URL_RE.sub("", text))


def find_ctas(body):
    hits = [name for name, rx in CTA if rx.search(body)]
    return [h for h in hits if h != "私訊"] if "留言" in hits else hits


def check_caption(text, keywords=()):
    body = text.strip()
    tags = hashtags(body)
    visible = body[:FEED_WINDOW]
    first = body.splitlines()[0] if body else ""
    asks = find_ctas(body)
    folded = len(body) > FEED_WINDOW
    tag_early = folded and any(t in visible for t in tags)
    found = concrete(HASHTAG_RE.sub("", visible))
    checks = [
        ("PASS" if len(body) <= CAPTION_LIMIT else "FAIL", "長度", f"{len(body)} / {CAPTION_LIMIT} 字元"),
        ("PASS" if len(first) <= FEED_WINDOW else "WARN", "首行", f"{len(first)} 字元"),
        ("PASS" if found else "WARN", "可見區具體度", f"{len(found)} 個數字或英文專有名詞"),
        ("PASS" if len(tags) <= HASHTAG_CAP else "FAIL", "Hashtag 數", f"{len(tags)} 個，上限 {HASHTAG_CAP}"),
        ("WARN" if tag_early else "PASS", "Hashtag 位置", "在摺疊前" if tag_early else "在摺疊後或全文可見"),
        ("PASS" if len(asks) == 1 else "WARN", "行動呼籲", "、".join(asks) if asks else "沒有"),
    ]
    missing = [k for k in keywords if k not in body]
    if keywords:
        checks.append(("WARN" if missing else "PASS", "搜尋關鍵字", "缺：" + "、".join(missing) if missing else "都有"))
    return {"visible": visible, "folded": folded, "checks": checks}


def clean_text(text):
    changes = []
    inv = INVISIBLE_RE.findall(text)
    out = INVISIBLE_RE.sub("", text)
    for c in sorted(set(inv)):
        changes.append(f"不可見字元 U+{ord(c):04X} {unicodedata.name(c, '?')} ×{inv.count(c)}")
    for a, b in TYPO + SLOP:
        n = out.count(a)
        if n:
            out = out.replace(a, b)
            changes.append(f"「{a}」×{n} → {('「' + b + '」') if b else '刪除'}")
    out = re.sub(r"^[，、。！\s]+", "", out, flags=re.M)
    flags = [msg for rx, msg in STRUCTURAL if rx.search(out)]
    return out, changes, flags


def cmd_hook(text, args):
    rows = [check_hook(h.strip(), args.cps) for h in text.splitlines() if h.strip()]
    for r in rows:
        print(f"{r['verdict']}  {r['secs']:>4}s  {r['hook']}")
        for m in r["blocks"]:
            print(f"        ✗ {m}")
        for m in r["notes"]:
            print(f"        ! {m}")
    return 1 if any(r["verdict"] == "擋下" for r in rows) else 0


def cmd_caption(text, args):
    kws = [k.strip() for k in (args.keywords or "").split(",") if k.strip()]
    r = check_caption(text, kws)
    print("可見區：")
    for line in r["visible"].splitlines():
        print("  │ " + line)
    print("  └─ " + ("... 更多" if r["folded"] else "（全文可見）"))
    for status, name, msg in r["checks"]:
        print(f"  {status:<4}  {name}  {msg}")
    return 1 if any(c[0] != "PASS" for c in r["checks"]) else 0


def cmd_human(text, args):
    out, changes, flags = clean_text(text)
    for c in changes:
        print("  ✓ " + c)
    for f in flags:
        print("  ! " + f)
    print("-" * 40 + "\n" + out)
    if args.write:
        with open(args.write, "w", encoding="utf-8") as fh:
            fh.write(out)
    return 1 if flags else 0


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("mode", choices=["hook", "caption", "human"])
    ap.add_argument("file")
    ap.add_argument("--keywords")
    ap.add_argument("--write")
    ap.add_argument("--cps", type=float, default=CHARS_PER_SEC, help="每秒幾個口播單位；中文字、英文單字、數字各算一個")
    args = ap.parse_args()
    sys.stdout.reconfigure(encoding="utf-8")
    with open(args.file, encoding="utf-8") as fh:
        text = fh.read()
    sys.exit({"hook": cmd_hook, "caption": cmd_caption, "human": cmd_human}[args.mode](text, args))


if __name__ == "__main__":
    main()
