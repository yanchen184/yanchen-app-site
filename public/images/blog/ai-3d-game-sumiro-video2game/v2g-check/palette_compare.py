"""Compare study_video.py palettes (reference video vs game) and a few pixel stats.
Usage: python palette_compare.py study-ref study-game ref-frames game-frames out.json"""
import json, sys, glob
from PIL import Image

def lab(hexs):
    r, g, b = (int(hexs[i:i + 2], 16) / 255 for i in (1, 3, 5))
    lin = lambda c: c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = lin(r), lin(g), lin(b)
    x, y, z = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047, 0.2126 * r + 0.7152 * g + 0.0722 * b, (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883
    f = lambda t: t ** (1 / 3) if t > 0.008856 else 7.787 * t + 16 / 116
    return 116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))

def de(a, b):
    return sum((p - q) ** 2 for p, q in zip(lab(a), lab(b))) ** 0.5

def weighted_nearest(src, dst):
    tot = sum(c["share"] for c in src)
    return sum(c["share"] * min(de(c["hex"], d["hex"]) for d in dst) for c in src) / tot

def stats(pattern):
    n = red = dark = 0; bsum = rsum = 0
    for f in sorted(glob.glob(pattern)):
        for r, g, b in Image.open(f).convert("RGB").resize((160, 90)).getdata():
            n += 1; red += r > 150 and g < 90 and b < 90; dark += (r + g + b) / 3 < 80; bsum += b; rsum += r
    return {"frames": len(glob.glob(pattern)), "red_scarf_px_share": round(red / n, 4), "dark_ink_px_share": round(dark / n, 4), "mean_b_minus_r": round((bsum - rsum) / n, 1)}

ref, game = (json.load(open(p + "/study.json"))["palette"] for p in sys.argv[1:3])
out = {"ref_palette": ref, "game_palette": game,
       "deltaE76_ref_to_game_weighted": round(weighted_nearest(ref, game), 1),
       "deltaE76_game_to_ref_weighted": round(weighted_nearest(game, ref), 1),
       "ref_pixels": stats(sys.argv[3] + "/*.png"), "game_pixels": stats(sys.argv[4] + "/*.png")}
json.dump(out, open(sys.argv[5], "w"), indent=1); print(json.dumps({k: v for k, v in out.items() if "palette" not in k}, indent=1))
