"""markdown 筆記庫的 BM25 檢索，可當 Claude Code 的 UserPromptSubmit hook，也能自己量命中率。只用標準函式庫。

  查詢：  python recall.py <筆記資料夾> --ask "排程為什麼沒跑"
  當 hook：python recall.py <筆記資料夾>            （從 stdin 讀 Claude Code 傳入的 JSON）
  評測：  python recall.py <筆記資料夾> --eval questions.jsonl
          每行 {"q":"問題","card":"正確筆記的檔名"}；card 填 null 代表不該撈出任何筆記
  調參：  python recall.py <筆記資料夾> --tune questions.jsonl   （一半題目挑參數，另一半驗證）
"""
import argparse, json, math, re, sys
from pathlib import Path

CJK = r"\u3400-\u9fff\u3040-\u30ff\uac00-\ud7af"
META_WEIGHT, MIN_SCORE, TOP = 1.0, 18.0, 5


def tokens(text):
    text = text.lower()
    out = re.findall(r"[a-z0-9][a-z0-9_\-.]*[a-z0-9]", text)
    for run in re.findall(f"[{CJK}]+", text):
        out.extend(run[i:i + 2] for i in range(len(run) - 1))
    return out


class Index:
    def __init__(self, folder):
        self.cards, self.df = [], {}
        for p in sorted(Path(folder).rglob("*.md")):
            if any(x.startswith(".") for x in p.relative_to(folder).parts):
                continue
            raw = p.read_text(encoding="utf-8", errors="replace")
            m = re.match(r"---\s*\n(.*?)\n---\s*\n", raw, re.S)
            front, body = (m.group(1), raw[m.end():]) if m else ("", raw)
            pick = lambda k: (re.search(rf"^{k}:\s*(.+)$", front, re.M) or ["", ""])[1].strip("\"' ")
            head = re.search(r"^# (.+)$", body, re.M)
            tf = {}
            for t in tokens(body):
                tf[t] = tf.get(t, 0) + 1
            meta = set(tokens(" ".join([p.stem, pick("name"), pick("description"), pick("tags"), head[1] if head else ""])))
            self.cards.append(dict(path=p, desc=pick("description"), tf=tf, meta=meta, n=sum(tf.values())))
            for t in meta | set(tf):
                self.df[t] = self.df.get(t, 0) + 1
        self.avg = sum(c["n"] for c in self.cards) / max(len(self.cards), 1) or 1

    def search(self, q, w=META_WEIGHT, min_score=MIN_SCORE):
        N, hits = len(self.cards), []
        terms = [t for t in set(tokens(q)) if 0 < self.df.get(t, 0) <= max(N * .3, 1)]
        for c in self.cards:
            norm, s, n = 1.2 * (.25 + .75 * c["n"] / self.avg), 0, 0
            for t in terms:
                f = c["tf"].get(t, 0)
                if f or t in c["meta"]:
                    n += 1
                    idf = math.log(1 + (N - self.df[t] + .5) / (self.df[t] + .5))
                    s += idf * (f * 2.2 / (f + norm) + (w if t in c["meta"] else 0))
            if n >= 2 and s >= min_score:
                hits.append((s, c))
        hits.sort(key=lambda x: -x[0])
        return [(s, c) for s, c in hits[:TOP] if s >= hits[0][0] * .5]


def measure(ix, qs, w, m):
    pos, neg = [x for x in qs if x["card"]], [x for x in qs if not x["card"]]
    got = [[c["path"].name for _, c in ix.search(x["q"], w, m)] for x in pos]
    return dict(hit1=sum(g[:1] == [x["card"]] for g, x in zip(got, pos)) / max(len(pos), 1),
                hit5=sum(x["card"] in g for g, x in zip(got, pos)) / max(len(pos), 1),
                noise=sum(bool(ix.search(x["q"], w, m)) for x in neg) / max(len(neg), 1), n=len(pos), neg=len(neg))


def show(tag, r):
    print(f"{tag}：第 1 張就中 {r['hit1']:.1%}｜前 5 張有中 {r['hit5']:.1%}（{r['n']} 題）｜無關問題仍注入 {r['noise']:.1%}（{r['neg']} 題）")


def main():
    for s in (sys.stdin, sys.stdout):
        s.reconfigure(encoding="utf-8")
    a = argparse.ArgumentParser()
    a.add_argument("folder"); a.add_argument("--ask"); a.add_argument("--eval"); a.add_argument("--tune")
    o = a.parse_args(); ix = Index(o.folder)
    if o.eval or o.tune:
        qs = [json.loads(l) for l in Path(o.eval or o.tune).read_text(encoding="utf-8").splitlines() if l.strip()]
        if o.eval:
            return show(f"標題加權 {META_WEIGHT}、門檻 {MIN_SCORE}", measure(ix, qs, META_WEIGHT, MIN_SCORE))
        pos, neg = [x for x in qs if x["card"]], [x for x in qs if not x["card"]]
        dev, test = pos[::2] + neg[::2], pos[1::2] + neg[1::2]
        score = lambda p: (lambda r: r["hit5"] - r["noise"])(measure(ix, dev, *p))
        best = max(((w, m) for w in (.5, 1, 1.5, 2, 3) for m in (8, 12, 15, 18, 22)), key=score)
        show(f"挑到 標題加權 {best[0]}、門檻 {best[1]}，在沒看過的一半題目上", measure(ix, test, *best))
        return
    q = o.ask if o.ask is not None else json.load(sys.stdin).get("prompt", "")
    hits = ix.search(q)
    if hits:
        print("【筆記庫相關筆記】相關的先讀全文再回答，不相關就忽略：")
        for s, c in hits:
            print(f"- {c['path']} — {c['desc'][:120]}")


if __name__ == "__main__":
    main()
