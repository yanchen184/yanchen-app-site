"""charts.py <outdir>：產出 layout 相似度點圖與三站並排對照圖。"""
import json, sys, pathlib
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib import font_manager
from PIL import Image, ImageDraw, ImageFont
root = pathlib.Path(__file__).parent
out = pathlib.Path(sys.argv[1])
FONT = "C:/Windows/Fonts/msjh.ttc"
font_manager.fontManager.addfont(FONT)
plt.rcParams["font.family"] = font_manager.FontProperties(fname=FONT).get_name()
rows = json.loads((root / "results.json").read_text())
rows.sort(key=lambda r: r["preview"]["layout"])
C1, C2, GRAY, INK, INK2 = "#257de0", "#f47230", "#b5b5b5", "#191919", "#666666"
fig, ax = plt.subplots(figsize=(10, 6.2), dpi=150)
for i, r in enumerate(rows):
    w, s, p = r["layout_white"], r["single"]["layout"], r["preview"]["layout"]
    ax.plot([min(w, s, p), max(w, s, p)], [i, i], color="#e3e3e3", lw=2, zorder=1)
    ax.scatter(w, i, s=70, color=GRAY, zorder=2, edgecolor="white", linewidth=2)
    ax.scatter(s, i, s=90, color=C1, zorder=3, edgecolor="white", linewidth=2)
    ax.scatter(p, i, s=90, color=C2, zorder=4, edgecolor="white", linewidth=2)
    ax.text(1.02, i, f"{p:.2f}", va="center", fontsize=10, color=INK)
ax.set_yticks(range(len(rows)), [r["id"] for r in rows], fontsize=11, color=INK)
ax.set_xlim(0, 1.0)
ax.set_xlabel("版面相似度（160×100 SSIM，1 = 完全一致）", fontsize=11, color=INK2)
for s in ("top", "right", "left"):
    ax.spines[s].set_visible(False)
ax.spines["bottom"].set_color("#cccccc")
ax.tick_params(axis="x", colors=INK2)
ax.tick_params(axis="y", length=0)
ax.grid(axis="x", color="#eeeeee", lw=1)
ax.set_axisbelow(True)
handles = [plt.Line2D([], [], marker="o", ls="", color=c, markersize=9, label=l)
           for c, l in ((GRAY, "全白頁（基準）"), (C1, "單次生成"), (C2, "可截圖自查"))]
ax.legend(handles=handles, loc="lower center", bbox_to_anchor=(0.45, 1.0), ncol=3, frameon=False, fontsize=11)
fig.suptitle("screenshot-to-code 提示詞＋Claude Opus 5.5：10 個網站首屏的版面相似度", fontsize=14, color=INK, y=0.995)
fig.text(0.01, 0.005, "2026-12-23 實測｜1280×800 首屏｜右側數字為自查版分數", fontsize=9, color=INK2)
fig.tight_layout(rect=(0, 0.02, 0.97, 0.96))
fig.savefig(out / "s2c-layout-similarity.png")
# 並排對照圖
pick = ["wikipedia", "python", "yanchen"]
W, H, PAD, HEAD = 640, 400, 16, 44
f = ImageFont.truetype(FONT, 22)
canvas = Image.new("RGB", (PAD + 3 * (W + PAD), HEAD + len(pick) * (H + PAD + 30) + PAD), "white")
d = ImageDraw.Draw(canvas)
for j, t in enumerate(("原站截圖", "單次生成", "可截圖自查")):
    d.text((PAD + j * (W + PAD), 10), t, fill=INK, font=f)
byid = {r["id"]: r for r in rows}
for i, sid in enumerate(pick):
    y = HEAD + i * (H + PAD + 30)
    r = byid[sid]
    for j, (img, lab) in enumerate(((f"{sid}.png", sid), (f"{sid}-out.png", f"版面 {r['single']['layout']:.2f}"),
                                    (f"{sid}-out-preview.png", f"版面 {r['preview']['layout']:.2f}"))):
        x = PAD + j * (W + PAD)
        canvas.paste(Image.open(root / "shots" / img).convert("RGB").resize((W, H), Image.LANCZOS), (x, y + 30))
        d.rectangle((x, y + 30, x + W - 1, y + 30 + H - 1), outline="#cccccc")
        d.text((x, y + 2), lab, fill=INK2, font=ImageFont.truetype(FONT, 18))
canvas.save(out / "s2c-side-by-side.png", optimize=True)
print("ok")
