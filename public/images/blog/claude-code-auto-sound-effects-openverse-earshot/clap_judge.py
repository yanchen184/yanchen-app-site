"""語意聽檢:CLAP 把聲音和文字放進同一個向量空間,看正確的描述排第幾。
  python ear.py esc | gen | src      要在裝好 earshot[listen] 的環境執行"""
import sys, json, csv, time
from pathlib import Path
import numpy as np
from earshot.models import clap
m = clap.get(); mode = sys.argv[1]
def rank(paths, own, labels, tpl="the sound of {}"):
    A = np.asarray(m.embed_files([str(p) for p in paths])); T = np.asarray(m.embed_text([tpl.format(l) for l in labels]))
    A = A / np.linalg.norm(A, axis=1, keepdims=True); T = T / np.linalg.norm(T, axis=1, keepdims=True); S = A @ T.T
    return S, [int((S[i] > S[i, own[i]]).sum()) + 1 for i in range(len(paths))]
t = time.time()
if mode == "esc":
    names = [l for l in open("esc/pick.lst").read().split() if (Path("esc") / l).exists() and (Path("esc") / l).stat().st_size > 400000]; meta = {r["filename"]: r["category"] for r in csv.DictReader(open("esc/esc50.csv"))}
    labels = sorted(set(meta.values())); S, r = rank([Path("esc") / n for n in names], [labels.index(meta[n]) for n in names], [l.replace("_", " ") for l in labels])
    print("ESC-50", len(r), "段,第一名命中", np.mean(np.array(r) == 1).round(3), "前五名", np.mean(np.array(r) <= 5).round(3)); json.dump({"n": len(r), "ranks": r, "names": names}, open("esc.json", "w"))
elif mode == "gen":
    cat = json.load(open("catalog.json", encoding="utf8")); ids = [c["id"] for c in cat]; fs = sorted(Path(sys.argv[2] if len(sys.argv) > 2 else "raw").glob("*__s*.wav"))
    S, r = rank(fs, [ids.index(f.stem.split("__")[0]) for f in fs], [c["label"] for c in cat])
    out = [{"id": f.stem.split("__")[0], "seed": int(f.stem.split("__s")[1]), "rank": k, "sim": round(float(S[i, ids.index(f.stem.split('__')[0])]), 3), "heard": ids[int(S[i].argmax())]} for i, (f, k) in enumerate(zip(fs, r))]
    json.dump(out, open("ear_gen.json", "w"), indent=0); r = np.array(r); print("生成", len(r), "第一名", (r == 1).mean().round(3), "前五名", (r <= 5).mean().round(3), "第20名後", (r > 20).mean().round(3))
else:
    base = Path("../sfx/lib"); L = {"door": "a wooden door slamming shut", "ball": "a ball bouncing on the floor", "hammer": "a hammer hitting a nail", "glass": "glass shattering", "metal": "a metal clang", "step": "a footstep on a hard floor"}
    cat = json.load(open("catalog.json", encoding="utf8")); skip = {"door-slam", "hammer-nail", "metal-clang", "glass-shatter", "ball-bounce", "footstep"}
    labels = list(L.values()) + [c["label"] for c in cat if c["id"] not in skip]; P = [p for p in sorted(base.glob("*/*.wav")) if p.stem.split('.')[0] in L]
    S, r = rank(P, [list(L).index(p.stem.split('.')[0]) for p in P], labels); out = [{"lib": p.parent.name, "kind": p.stem, "rank": k, "heard": labels[int(S[i].argmax())]} for i, (p, k) in enumerate(zip(P, r))]
    json.dump(out, open("ear_src.json", "w"), indent=0); print(len(labels), "選 1"); [print(o["lib"], o["kind"], o["rank"], "|", o["heard"]) for o in out]
print(round(time.time() - t, 1), "秒")
