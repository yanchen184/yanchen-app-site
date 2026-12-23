"""Join two image-to-video shots where shot 2 was generated from a frame of shot 1.

Usage:
  python join_shots.py frame shot1.mp4 36 start2.png     # export the frame that shot 2 starts from
  python join_shots.py join shot1.mp4 shot2.mp4 36 out.mp4  # shot 1 frames 0..35 + shot 2 from frame 1

Frame 0 of shot 2 repeats the exported frame, so the join drops it. Requires ffmpeg and ffprobe.
"""
from __future__ import annotations

import subprocess
import sys


def ffmpeg(*args: str) -> None:
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", *args], check=True)


def frame_rate(clip: str) -> str:
    probe = ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=r_frame_rate", "-of", "csv=p=0", clip]
    return subprocess.run(probe, check=True, capture_output=True, text=True).stdout.strip()


def export_frame(clip: str, index: int, out: str) -> None:
    ffmpeg("-i", clip, "-vf", f"select=eq(n\\,{index})", "-frames:v", "1", out)


def join(shot1: str, shot2: str, cut: int, out: str) -> None:
    graph = (f"[0:v]trim=end_frame={cut},setpts=PTS-STARTPTS[a];"
             f"[1:v]trim=start_frame=1,setpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=1[v]")
    ffmpeg("-i", shot1, "-i", shot2, "-filter_complex", graph, "-map", "[v]", "-r", frame_rate(shot1),
           "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out)


def main() -> None:
    match sys.argv[1:]:
        case ["frame", clip, index, out]:
            export_frame(clip, int(index), out)
        case ["join", shot1, shot2, cut, out]:
            join(shot1, shot2, int(cut), out)
        case _:
            sys.exit(__doc__)


if __name__ == "__main__":
    main()
