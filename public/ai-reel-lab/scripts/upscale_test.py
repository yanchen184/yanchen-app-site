"""Upscaling with a known answer: shrink real frames to half size, enlarge them again, compare with the original.

Usage (ComfyUI's Python): python upscale_test.py <out_dir> <weights_dir> <frame.png> [...]
"""
import json, sys, time
from pathlib import Path
import cv2, numpy as np, torch
from spandrel import ModelLoader
out, weights = Path(sys.argv[1]), Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
MODELS = {"animevideov3": "realesr-animevideov3.pth", "x4plus": "RealESRGAN_x4plus.pth"}


def lanczos(img, size): return cv2.resize(img, size, interpolation=cv2.INTER_LANCZOS4)
def sharpen(img): return cv2.addWeighted(img, 1.8, cv2.GaussianBlur(img, (5, 5), 0), -0.8, 0)


def neural(net, img, size):
    x = torch.from_numpy(img[:, :, ::-1].copy()).permute(2, 0, 1)[None].half().cuda() / 255
    with torch.inference_mode(): y = net(x).clamp(0, 1)
    return cv2.resize((y[0].permute(1, 2, 0).float().cpu().numpy()[:, :, ::-1] * 255).round().astype(np.uint8), size, interpolation=cv2.INTER_AREA)


rows, nets = [], {k: ModelLoader().load_from_file(weights / f).cuda().half().eval() for k, f in MODELS.items()}
for f in sys.argv[3:]:
    truth = cv2.imread(f); h, w = truth.shape[0] // 4 * 4, truth.shape[1] // 4 * 4; truth = truth[:h, :w]
    small = cv2.resize(truth, (w // 2, h // 2), interpolation=cv2.INTER_AREA)
    ways = {"lanczos": lambda: lanczos(small, (w, h)), "lanczos+unsharp": lambda: sharpen(lanczos(small, (w, h)))}
    ways |= {k: (lambda n=n: neural(n, small, (w, h))) for k, n in nets.items()}
    for name, fn in ways.items():
        fn(); start = time.perf_counter(); img = fn(); ms = (time.perf_counter() - start) * 1000
        rows.append(dict(frame=Path(f).stem, way=name, psnr=round(cv2.PSNR(img, truth), 2), ms=round(ms, 1)))
        cv2.imwrite(str(out / f"{Path(f).stem}-{name}.png"), img); print(*rows[-1].values(), flush=True)
    cv2.imwrite(str(out / f"{Path(f).stem}-truth.png"), truth); cv2.imwrite(str(out / f"{Path(f).stem}-small.png"), small)
(out / "upscale.json").write_text(json.dumps(rows, indent=1))
