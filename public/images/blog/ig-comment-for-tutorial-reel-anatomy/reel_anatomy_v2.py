"""reel_anatomy v2: Whisper JSON -> anatomy summary, compared against manual per-second labels.

usage: python -I reel_anatomy.py <tr_dir> <info_dir> <labels.json> <out.json>
"""
import json
import re
import sys
from pathlib import Path

RULES = {
    "cta": r"留言|私訊|傳給你|發給你|\bcomm?ent\b|\bcommon\b|call my|\bdm\b|\bsend (it|this) (over|to you)\b|\bsend you\b(?!r)|link in (my )?bio",
    "money": r"賺|收入|美金|變現|\$\s?\d|\d+\s?k\b|per month|a month|\bpaid\b|\bearn|\bincome|\bmoney|million views|\bprofit",
}
GAP_S = 5.0


def speech_segments(tr):
    return [(s["start"], s["end"], s["text"].strip()) for s in tr["segments"] if s["text"].strip()]


def first_gap_bait(segs):
    """v1 rule: silence > GAP_S between 1st and 2nd utterance (or before the 1st)."""
    if not segs:
        return []
    if segs[0][0] > GAP_S:
        return [(0.0, segs[0][0])]
    if len(segs) > 1 and segs[1][0] - segs[0][1] > GAP_S:
        return [(segs[0][1], segs[1][0])]
    return []


def all_gaps(segs, dur):
    """v2 rule: every silence > GAP_S anywhere in the clip."""
    edges = [0.0] + [x for s in segs for x in (s[0], s[1])] + [dur]
    pairs = zip(edges[0::2], edges[1::2])
    return [(a, b) for a, b in pairs if b - a > GAP_S]


def seconds(spans, dur):
    out = set()
    for a, b in spans:
        out.update(range(int(a), min(int(b) + 1, int(dur) + 1)))
    return out


def first_hit(segs, key):
    for a, _, t in segs:
        if re.search(RULES[key], t, re.I):
            return round(a, 2)
    return None


def analyse(vid, tr, info, lab):
    dur = float(info["duration"])
    segs = speech_segments(tr)
    manual_b = seconds(lab.get("B", []), dur)
    pred_v1 = seconds(first_gap_bait(segs), dur)
    pred_v2 = seconds(all_gaps(segs, dur), dur)
    words = sum(len(t.split()) for *_, t in segs)
    talk = sum(b - a for a, b, _ in segs)
    return {
        "id": vid,
        "title": info.get("title"),
        "duration_s": dur,
        "views": info.get("view_count"),
        "speech_ratio": round(talk / dur, 2),
        "words_per_min_speech": round(words / talk * 60) if talk else 0,
        "manual_borrowed_s": len(manual_b),
        "manual_borrowed_ratio": round(len(manual_b) / (int(dur) + 1), 2),
        "v1_pred_s": len(pred_v1),
        "v2_pred_s": len(pred_v2),
        "v1_hit_s": len(pred_v1 & manual_b),
        "v2_hit_s": len(pred_v2 & manual_b),
        "manual_cta_s": lab.get("cta"),
        "manual_cta_pct": round(lab["cta"] / dur, 2) if lab.get("cta") is not None else None,
        "speech_cta_s": first_hit(segs, "cta"),
        "manual_money_s": lab.get("money"),
        "speech_money_s": first_hit(segs, "money"),
        "has_face": bool(lab.get("F")),
    }


def main(tr_dir, info_dir, labels_path, out_path):
    labels = json.loads(Path(labels_path).read_text(encoding="utf-8"))
    rows = []
    for vid, lab in labels.items():
        if vid.startswith("_"):
            continue
        trp, infop = Path(tr_dir, f"{vid}.json"), Path(info_dir, f"{vid}.info.json")
        if not trp.exists():
            print(f"skip {vid}: no transcript", file=sys.stderr)
            continue
        rows.append(analyse(vid, json.loads(trp.read_text(encoding="utf-8")),
                            json.loads(infop.read_text(encoding="utf-8")), lab))
    Path(out_path).write_text(json.dumps(rows, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{len(rows)} clips -> {out_path}")


if __name__ == "__main__":
    main(*sys.argv[1:5])
