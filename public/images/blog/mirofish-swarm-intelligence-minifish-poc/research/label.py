"""把留言分成 5 類立場。用法：
python -X utf8 label.py real          # 標真實推文，和手標比 Cohen's kappa
python -X utf8 label.py runs/A_fixed  # 標某組模擬的所有發言
"""
import json
import sys
from collections import Counter
from pathlib import Path

from llm import call, parse_json

CATS = ["accept", "complain", "exit", "blame", "joke"]
RUBRIC = json.loads(Path("real/manual-labels.json").read_text(encoding="utf-8"))["rubric"]
BATCH = 25


def classify(texts):
    out = []
    rules = "\n".join(f"- {k}：{RUBRIC[k]}" for k in CATS)
    for i in range(0, len(texts), BATCH):
        chunk = texts[i:i + BATCH]
        listing = "\n".join(f"{j}. {t}" for j, t in enumerate(chunk))
        text, _ = call(f"""以下是網友對「50嵐北區漲價 5 元」新聞的留言。每則只選一個最符合的類別：
{rules}
留言：
{listing}
只輸出 JSON 陣列，長度 {len(chunk)}，元素是類別英文代號。""", system="你是嚴謹的內容標註員，只輸出 JSON。")
        labels = parse_json(text)
        if len(labels) != len(chunk):
            raise ValueError(f"batch {i}: got {len(labels)} labels for {len(chunk)} texts")
        out += [x if x in CATS else "joke" for x in labels]
    return out


def real_units():
    raw = json.loads(Path("real/ptt-raw.json").read_text(encoding="utf-8"))
    manual = json.loads(Path("real/manual-labels.json").read_text(encoding="utf-8"))["labels"]
    texts, gold = [], []
    for thread, labels in zip(raw, manual):
        for p, lab in zip(thread["pushes"], labels):
            if lab == "cont":
                texts[-1] += p["text"]
            else:
                texts.append(p["text"])
                gold.append(lab)
    return texts, gold


def kappa(a, b):
    n = len(a)
    po = sum(x == y for x, y in zip(a, b)) / n
    ca, cb = Counter(a), Counter(b)
    pe = sum(ca[c] * cb[c] for c in CATS) / n / n
    return po, (po - pe) / (1 - pe)


def main():
    target = sys.argv[1]
    if target == "real":
        texts, gold = real_units()
        pred = classify(texts)
        po, k = kappa(gold, pred)
        res = {"n": len(gold), "agreement": round(po, 3), "kappa": round(k, 3),
               "items": [{"text": t, "manual": g, "auto": p} for t, g, p in zip(texts, gold, pred)]}
        Path("real/auto-vs-manual.json").write_text(json.dumps(res, ensure_ascii=False, indent=1), encoding="utf-8")
        print(f"n={len(gold)} 一致率 {po:.1%} kappa {k:.3f}")
        return
    for f in sorted(Path(target).glob("run*.json")):
        run = json.loads(f.read_text(encoding="utf-8"))
        posts = [t for t in run["timeline"] if t["action"] != "silent" and t.get("content")]
        if posts and all("stance" in t for t in posts):
            continue
        labels = classify([t["content"] for t in posts])
        for t, lab in zip(posts, labels):
            t["stance"] = lab
        f.write_text(json.dumps(run, ensure_ascii=False, indent=1), encoding="utf-8")
        print(f.name, dict(Counter(labels)))


if __name__ == "__main__":
    main()
