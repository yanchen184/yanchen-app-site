"""score.py：原站截圖對兩種生成頁（single＝單次生成、preview＝可截圖自查）的首屏比對，三個指標：
  ssim    1280x800 灰階 SSIM（像素級）
  layout  縮到 160x100 再算 SSIM（版面級，字形差異被平均掉）
  text    RapidOCR 抽兩邊的字，原站字詞在生成頁出現的比例（召回率）
附「全白頁」基準；成本、回合、秒數取自 runs/<id>-<mode>.json。輸出 Markdown 表與 results.json。"""
import json, pathlib, re
from collections import Counter
import numpy as np
from PIL import Image
from skimage.metrics import structural_similarity as ssim
root = pathlib.Path(__file__).parent
MODES = {"single": "out", "preview": "out-preview"}
def gray(p, size=(1280, 800)):
    return np.asarray(Image.open(p).convert("L").resize(size, Image.LANCZOS), dtype=np.float64)
_ocr = None
def words(png):
    cache = root / "ocr" / (png.stem + ".json")
    if not cache.exists():
        global _ocr
        if _ocr is None:
            from rapidocr_onnxruntime import RapidOCR
            _ocr = RapidOCR()
        res, _ = _ocr(str(png))
        cache.parent.mkdir(exist_ok=True)
        cache.write_text(json.dumps([x[1] for x in (res or [])], ensure_ascii=False), encoding="utf-8")
    text = " ".join(json.loads(cache.read_text(encoding="utf-8"))).lower()
    return Counter(re.findall(r"[a-z0-9]{2,}|[\u4e00-\u9fff]", text))
def recall(orig, gen):
    total = sum(orig.values())
    return round(sum((orig & gen).values()) / total, 3) if total else None
LOW = (160, 100)
rows = []
for line in (root / "sites.txt").read_text().splitlines():
    if not line.strip():
        continue
    sid, url = line.split()
    shot = root / "shots" / f"{sid}.png"
    o, ol, ow = gray(shot), gray(shot, LOW), words(shot)
    row = {"id": sid, "url": url, "words": sum(ow.values()),
           "ssim_white": round(ssim(o, np.full_like(o, 255.0), data_range=255), 3),
           "layout_white": round(ssim(ol, np.full_like(ol, 255.0), data_range=255), 3)}
    for mode, od in MODES.items():
        gen, run = root / "shots" / f"{sid}-{od}.png", root / "runs" / f"{sid}-{mode}.json"
        if not (gen.exists() and run.exists()):
            continue
        r = json.loads(run.read_text(encoding="utf-8"))
        row[mode] = {"ssim": round(ssim(o, gray(gen), data_range=255), 3),
                     "layout": round(ssim(ol, gray(gen, LOW), data_range=255), 3),
                     "text": recall(ow, words(gen)), "turns": r.get("num_turns"),
                     "seconds": round(r.get("duration_ms", 0) / 1000, 1), "usd": round(r.get("total_cost_usd", 0), 3)}
    rows.append(row)
(root / "results.json").write_text(json.dumps(rows, indent=2), encoding="utf-8")
print("| 站 | 原站字詞 | SSIM 白頁/單次/自查 | 版面 白頁/單次/自查 | 文字召回 單次/自查 | US$ 單次/自查 | 秒 單次/自查 | 自查回合 |")
print("|---|---|---|---|---|---|---|---|")
for r in rows:
    s, p = r.get("single", {}), r.get("preview", {})
    print(f"| {r['id']} | {r['words']} | {r['ssim_white']}/{s.get('ssim')}/{p.get('ssim')} | {r['layout_white']}/{s.get('layout')}/{p.get('layout')} | "
          f"{s.get('text')}/{p.get('text')} | {s.get('usd')}/{p.get('usd')} | {s.get('seconds')}/{p.get('seconds')} | {p.get('turns')} |")
for mode in MODES:
    ok = [r[mode] for r in rows if mode in r]
    if ok:
        m = lambda k: np.mean([x[k] for x in ok if x[k] is not None])
        print(f"{mode}: n={len(ok)} ssim={m('ssim'):.3f} layout={m('layout'):.3f} text={m('text'):.3f} "
              f"totalUS$={sum(x['usd'] for x in ok):.3f} meanUS$={m('usd'):.3f} meanSec={m('seconds'):.1f} meanTurns={m('turns'):.1f}")
print(f"white baseline: ssim={np.mean([r['ssim_white'] for r in rows]):.3f} layout={np.mean([r['layout_white'] for r in rows]):.3f}")
