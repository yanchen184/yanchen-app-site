"""Score how strongly an image reads as a giant animal, with CLIP ViT-B/32.

usage: python clip_giant.py out.json "white rabbit" image1.png image2.png ...
"""
import json
import sys
from pathlib import Path

import torch
from PIL import Image
from transformers import CLIPModel, CLIPProcessor

MODEL = "openai/clip-vit-base-patch32"
TEXTS = ("a photo of a giant {a} as tall as a building", "a photo of a normal-sized {a}")


def main(out: str, animal: str, files: list[str]) -> None:
    model = CLIPModel.from_pretrained(MODEL).eval()
    processor = CLIPProcessor.from_pretrained(MODEL)
    texts = [t.format(a=animal) for t in TEXTS]
    rows = []
    for name in files:
        image = Image.open(name).convert("RGB")
        inputs = processor(text=texts, images=image, return_tensors="pt", padding=True)
        with torch.no_grad():
            giant = model(**inputs).logits_per_image.softmax(-1)[0, 0].item()
        rows.append({"file": Path(name).name, "giant_prob": round(giant, 3)})
        print(rows[-1])
    Path(out).write_text(json.dumps(rows, indent=1), encoding="utf-8")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2], sys.argv[3:])
