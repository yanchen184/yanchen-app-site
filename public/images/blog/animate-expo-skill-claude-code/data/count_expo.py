"""統計每份 App.tsx 用到的寫法。用法：python count_expo.py <放 12 個資料夾的目錄>"""
import csv, re, sys
from pathlib import Path

PATTERNS = {
    "reduced_motion": r"useReducedMotion|ReduceMotion|reduceMotion|reducedMotion",
    "projection": r"\bproject\w*\(|projected\w*",
    "damping_ratio": r"dampingRatio",
    "cancel_animation": r"cancelAnimation\(",
    "dot_value": r"\.value\b",
    "reduce_motion_never": r"ReduceMotion\.Never",
    "haptics": r"Haptics\.",
    "with_spring": r"withSpring\(",
    "with_timing": r"withTiming\(",
}

out = csv.writer(sys.stdout, lineterminator="\n")
out.writerow(["run", "lines", *PATTERNS])
for folder in sorted(Path(sys.argv[1]).iterdir()):
    source = (folder / "App.tsx").read_text(encoding="utf-8")
    counts = [len(re.findall(p, source)) for p in PATTERNS.values()]
    out.writerow([folder.name, len(source.splitlines()), *counts])
