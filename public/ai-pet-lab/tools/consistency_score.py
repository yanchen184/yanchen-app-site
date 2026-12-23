"""Score how consistently a character appears across clips, against one reference image.

Usage: python consistency_score.py out.json reference.png clip1.mp4 [clip2.mp4 ...] [--frames 5]

For each clip, `--frames` frames are sampled evenly (first and last included). Each frame and the
reference image are embedded with CLIP ViT-B/32 (openai/clip-vit-base-patch32) and DINOv2-small
(facebook/dinov2-small, CLS token). Output per clip: mean / min cosine similarity to the reference,
plus the mean pairwise similarity between the sampled frames (within-clip stability).
CLIP tracks semantic identity ("an orange tabby cat"); DINOv2 tracks visual detail (ear shape, fur pattern).
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path

import cv2
import numpy as np
import torch
from PIL import Image
from transformers import AutoImageProcessor, AutoModel, CLIPModel, CLIPProcessor

CLIP_ID = "openai/clip-vit-base-patch32"
DINO_ID = "facebook/dinov2-small"


def sample_frames(path: Path, n: int) -> list[Image.Image]:
    if path.suffix.lower() in {".png", ".jpg", ".jpeg", ".webp"}:
        return [Image.open(path).convert("RGB")]
    cap = cv2.VideoCapture(str(path))
    total = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    if total <= 0:
        raise RuntimeError(f"cannot read frames from {path}")
    idx = np.linspace(0, total - 1, n).round().astype(int)
    frames = []
    for i in idx:
        cap.set(cv2.CAP_PROP_POS_FRAMES, int(i))
        ok, frame = cap.read()
        if ok:
            frames.append(Image.fromarray(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)))
    cap.release()
    return frames


class Embedder:
    def __init__(self) -> None:
        self.clip = CLIPModel.from_pretrained(CLIP_ID).eval()
        self.clip_proc = CLIPProcessor.from_pretrained(CLIP_ID)
        self.dino = AutoModel.from_pretrained(DINO_ID).eval()
        self.dino_proc = AutoImageProcessor.from_pretrained(DINO_ID)

    @torch.no_grad()
    def __call__(self, images: list[Image.Image]) -> dict[str, np.ndarray]:
        c = self.clip.get_image_features(**self.clip_proc(images=images, return_tensors="pt"))
        d = self.dino(**self.dino_proc(images=images, return_tensors="pt")).last_hidden_state[:, 0]
        return {
            "clip": torch.nn.functional.normalize(c, dim=-1).numpy(),
            "dino": torch.nn.functional.normalize(d, dim=-1).numpy(),
        }


def pairwise_mean(e: np.ndarray) -> float:
    if len(e) < 2:
        return float("nan")
    sim = e @ e.T
    return float(sim[np.triu_indices(len(e), k=1)].mean())


def score(embed: Embedder, ref: Path, clips: list[Path], n: int) -> list[dict]:
    ref_e = embed([Image.open(ref).convert("RGB")])
    rows = []
    for clip in clips:
        frames = sample_frames(clip, n)
        e = embed(frames)
        row: dict = {"clip": clip.name, "frames": len(frames)}
        for k in ("clip", "dino"):
            sims = (e[k] @ ref_e[k].T).ravel()
            row[f"{k}_ref_mean"] = round(float(sims.mean()), 4)
            row[f"{k}_ref_min"] = round(float(sims.min()), 4)
            row[f"{k}_within"] = round(pairwise_mean(e[k]), 4)
        rows.append(row)
    return rows


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("out")
    ap.add_argument("reference")
    ap.add_argument("clips", nargs="+")
    ap.add_argument("--frames", type=int, default=5)
    args = ap.parse_args()
    rows = score(Embedder(), Path(args.reference), [Path(c) for c in args.clips], args.frames)
    Path(args.out).write_text(json.dumps(rows, ensure_ascii=False, indent=1), encoding="utf-8")
    keys = list(rows[0])
    print("\t".join(keys))
    for r in rows:
        print("\t".join(str(r[k]) for k in keys))


if __name__ == "__main__":
    main()
