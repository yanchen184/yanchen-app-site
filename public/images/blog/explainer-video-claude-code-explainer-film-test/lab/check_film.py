"""Check a finished explainer film: length, size, loudness, silent gaps, and a 12-frame contact sheet to read by eye.
usage: python check_film.py film.mp4   (needs ffmpeg and ffprobe on PATH)"""
import json, re, subprocess, sys
f = sys.argv[1]
run = lambda *a: subprocess.run(a, capture_output=True, text=True, encoding="utf8", errors="replace")
p = json.loads(run("ffprobe", "-v", "error", "-show_entries", "stream=codec_type,width,height:format=duration,size", "-of", "json", f).stdout)
d = float(p["format"]["duration"]); kinds = [s["codec_type"] for s in p["streams"]]
log = run("ffmpeg", "-hide_banner", "-i", f, "-af", "ebur128,silencedetect=n=-45dB:d=1.5", "-f", "null", "-").stderr
lufs = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", log)[-1]); gaps = re.findall(r"silence_start: ([\d.]+)", log)
run("ffmpeg", "-v", "error", "-y", "-i", f, "-vf", f"fps=12/{d},scale=480:-1,tile=4x3", "-frames:v", "1", f + ".sheet.png")
print(f"length {d:.1f}s  size {int(p['format']['size'])/1e6:.1f}MB  streams {kinds}  loudness {lufs} LUFS  long silences at {gaps or 'none'}")
print("PASS" if "audio" in kinds and -16 <= lufs <= -12 and not gaps else "CHECK", "- now read", f + ".sheet.png")
