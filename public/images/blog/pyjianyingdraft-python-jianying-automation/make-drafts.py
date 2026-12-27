"""批次產生剪映草稿：1 支影片 + N 句字幕 -> N 份草稿。
用法: python make_drafts.py <影片.mp4> <輸出資料夾> <份數>"""
import json, sys, time
from pathlib import Path
import pyJianYingDraft as draft
from pyJianYingDraft import trange, TrackType

def build(folder, name, video, subtitle, seconds):
    script = folder.create_draft(name, 1080, 1920, allow_replace=True)
    script.append_tracks([
        draft.TrackSpec(TrackType.video, "main"),
        draft.TrackSpec(TrackType.text, "caption"),
    ])
    script.add_segment(draft.VideoSegment(str(video), trange("0s", f"{seconds}s")), "main")
    script.add_segment(draft.TextSegment(
        subtitle, trange("0s", f"{seconds}s"),
        style=draft.TextStyle(size=12.0, color=(1.0, 1.0, 1.0)),
        clip_settings=draft.ClipSettings(transform_y=-0.7)), "caption")
    script.save()

video, out, count = Path(sys.argv[1]).resolve(), Path(sys.argv[2]), int(sys.argv[3])
out.mkdir(parents=True, exist_ok=True)
folder = draft.DraftFolder(str(out))
start = time.perf_counter()
for i in range(1, count + 1):
    build(folder, f"demo_{i:03d}", video, f"第 {i} 支短片", 5)
elapsed = time.perf_counter() - start

ok = 0
for i in range(1, count + 1):
    data = json.loads((out / f"demo_{i:03d}" / "draft_content.json").read_text("utf-8"))
    kinds = sorted(t["type"] for t in data["tracks"] if t["segments"])
    ok += data["duration"] == 5_000_000 and kinds == ["text", "video"]
print(f"產生 {count} 份，耗時 {elapsed:.2f} 秒，結構檢查通過 {ok}/{count}")
