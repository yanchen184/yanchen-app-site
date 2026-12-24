"""Blind style test: a vision model sees anonymous three-frame strips and has to name the style.

Usage: python blind.py <out.json> <styles.json> <work_dir> <clip.mp4>=<true style> [...]
styles.json maps style key -> description. Strips are shuffled and renamed (q01.jpg ...), so neither the file name nor
the order gives the answer away. The judge runs through `claude -p` and may give the same answer more than once.
"""
from __future__ import annotations

import json
import random
import re
import subprocess
import sys
from pathlib import Path

import cv2
import numpy as np

ASK = """Read the {n} images q01.jpg to q{n:02d}.jpg in this folder. Each one shows the first, middle and last frame of a short AI video.
For every image choose exactly one style from this list (the same style may appear more than once, some may be absent):
{styles}
Scene that every clip was asked to show: {scene}
Judge only what is visible. For each image also give:
 material: 0-3, how convincingly the whole picture (person, props and background) is made in the chosen style (0 = plain live action or a different style, 1 = only hints or props, 2 = mostly, 3 = all of it)
 scene: 0-3, how much of the requested scene and action is there
 defects: short list of obvious generation errors (extra or missing limbs, melted face, broken object, garbled text), empty if none
 usable: true only if you would put this clip in an ad without regenerating it
Answer with one JSON array and nothing else: [{{"q":"q01","style":"key","material":0,"scene":0,"defects":[],"usable":false}}]"""


def strip(path: str) -> np.ndarray:
    cap, frames = cv2.VideoCapture(path), []
    while True:
        ok, frame = cap.read()
        if not ok:
            break
        frames.append(frame)
    return np.hstack([cv2.resize(frames[i], (300, 520), interpolation=cv2.INTER_AREA) for i in (0, len(frames) // 2, -1)])


def main() -> None:
    out, styles, work = Path(sys.argv[1]), json.loads(Path(sys.argv[2]).read_text("utf-8")), Path(sys.argv[3])
    items = [a.rsplit("=", 1) for a in sys.argv[4:]]
    random.Random(len(items) * 7919 + len(str(work))).shuffle(items)
    work.mkdir(parents=True, exist_ok=True)
    for i, (path, _) in enumerate(items, 1):
        cv2.imwrite(str(work / f"q{i:02d}.jpg"), strip(path), [cv2.IMWRITE_JPEG_QUALITY, 88])
    prompt = ASK.format(n=len(items), scene=styles["scene"], styles="\n".join(f"- {k}: {v}" for k, v in styles["styles"].items()))
    run = subprocess.run(["claude", "-p", "--allowedTools", "Read", "--output-format", "json"], input=prompt, cwd=work,
                         capture_output=True, text=True, encoding="utf-8", shell=sys.platform == "win32", timeout=900)
    reply = json.loads(run.stdout)
    answers = {a["q"]: a for a in json.loads(re.search(r"\[.*\]", reply["result"], re.S).group(0))}
    rows = [{"clip": Path(p).stem, "true": t, **answers[f"q{i:02d}"], "hit": answers[f"q{i:02d}"]["style"] == t}
            for i, (p, t) in enumerate(items, 1)]
    out.write_text(json.dumps({"judge": list(reply.get("modelUsage", {})), "rows": rows}, ensure_ascii=False, indent=1), "utf-8")
    print(out.name, "hits", sum(r["hit"] for r in rows), "/", len(rows), "usable", sum(bool(r["usable"]) for r in rows))


if __name__ == "__main__":
    main()
