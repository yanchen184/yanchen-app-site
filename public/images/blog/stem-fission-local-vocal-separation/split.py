"""把一首歌或整個資料夾的歌拆成人聲和伴奏，全程在本機執行。

用法：python split.py <歌或資料夾> [-o 輸出資料夾] [--device cuda|cpu] [--all-stems]
"""
import argparse
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

import torch
from stem_fission import StemSeparator, load_audio, save_wav

AUDIO_TYPES = {".wav", ".mp3", ".flac", ".m4a", ".aac", ".ogg", ".opus", ".wma"}
MODEL = "v1-Small"
SILENCE_DB = -40


def parse_args():
    p = argparse.ArgumentParser(description="stem-fission 本機拆人聲與伴奏")
    p.add_argument("input", type=Path, help="一首歌，或一個資料夾")
    p.add_argument("-o", "--output", type=Path, default=Path("stems"), help="輸出資料夾，預設 stems")
    p.add_argument("--weights", type=Path, default=Path("weights"), help="模型資料夾，沒有模型會自動下載到這裡")
    p.add_argument("--device", choices=["cuda", "cpu"], default="cuda" if torch.cuda.is_available() else "cpu")
    p.add_argument("--all-stems", action="store_true", help="另外存鼓、貝斯、其他樂器")
    return p.parse_args()


def read_song(path):
    """WAV 直接讀，其他格式先用 ffmpeg 轉成暫存 WAV。"""
    if path.suffix.lower() == ".wav":
        return load_audio(path)
    if not shutil.which("ffmpeg"):
        raise RuntimeError("需要 ffmpeg 才能讀這種格式，請先執行 winget install Gyan.FFmpeg 再重開 PowerShell")
    with tempfile.TemporaryDirectory() as folder:
        wav = Path(folder) / "input.wav"
        command = ["ffmpeg", "-v", "error", "-y", "-i", str(path), "-vn", "-ac", "2", "-c:a", "pcm_f32le", str(wav)]
        result = subprocess.run(command, capture_output=True, text=True, encoding="utf-8", errors="replace")
        if result.returncode:
            raise RuntimeError(f"ffmpeg 讀不了這個檔案：{result.stderr.strip()[-200:]}")
        return load_audio(wav)


def level_gap_db(stem, song):
    power = lambda x: x.square().mean().clamp_min(1e-12)
    return float(10 * torch.log10(power(stem) / power(song)))


def output_folder(path, songs, root):
    same_stem = sum(s.stem.lower() == path.stem.lower() for s in songs) > 1
    return root / (f"{path.stem}-{path.suffix[1:].lower()}" if same_stem else path.stem)


def split_song(model, path, folder, all_stems):
    song, rate = read_song(path)
    start = time.perf_counter()
    stems = model.separate(song, rate)
    seconds = time.perf_counter() - start
    stereo = song.float().expand(2, -1)
    result = {"vocals": stems["vocals"], "instrumental": stereo - stems["vocals"]}
    if all_stems:
        result |= {name: audio for name, audio in stems.items() if name != "vocals"}
    folder.mkdir(parents=True, exist_ok=True)
    for name, audio in result.items():
        save_wav(folder / f"{name}.wav", audio, rate)
    gap = level_gap_db(stems["vocals"], stereo)
    note = "  ← 請檢查：人聲軌幾乎沒有聲音" if gap < SILENCE_DB else ""
    return f"{song.shape[1] / rate:.0f} 秒的歌，拆了 {seconds:.1f} 秒{note}"


def main():
    sys.stdout.reconfigure(errors="replace")
    sys.stderr.reconfigure(errors="replace")
    args = parse_args()
    if not args.input.exists():
        sys.exit(f"找不到輸入：{args.input.resolve()}")
    found = sorted(args.input.iterdir()) if args.input.is_dir() else [args.input]
    songs = [f for f in found if f.is_file() and f.suffix.lower() in AUDIO_TYPES]
    if not songs:
        sys.exit("沒有可以處理的歌")

    print(f"載入模型（{args.device}）…", flush=True)
    model = StemSeparator.from_pretrained(MODEL, device=args.device, weights_dir=args.weights)
    failed = 0
    for path in songs:
        folder = output_folder(path, songs, args.output)
        try:
            print(f"{path.name} → {folder}  {split_song(model, path, folder, args.all_stems)}", flush=True)
        except (OSError, ValueError, RuntimeError) as error:
            failed += 1
            print(f"{path.name} 失敗：{error}", file=sys.stderr)
    print(f"完成 {len(songs) - failed} 首，失敗 {failed} 首")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
