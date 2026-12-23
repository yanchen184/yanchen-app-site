"""用會輸出台羅的語音辨識模型（Breeze-ASR-26 ＋ gua-hang-taigi-asr，CTranslate2 int8）在 CPU 上聽寫每一組錄音。
用法：python listen.py <模型資料夾> <語音資料夾> <heard.json> [組名 …]；已聽過的檔案會略過。"""
import json
import sys
import time
from pathlib import Path

from faster_whisper import WhisperModel

THREADS = 4


def transcribe(model: WhisperModel, clip: Path) -> str:
    segments, _ = model.transcribe(str(clip), language="zh", task="transcribe", beam_size=1, temperature=0,
                                   without_timestamps=True, condition_on_previous_text=False, max_new_tokens=224)
    return " ".join(segment.text.strip() for segment in segments)


def main() -> None:
    model_dir, audio_dir, output = map(Path, sys.argv[1:4])
    heard = json.loads(output.read_text(encoding="utf-8")) if output.exists() else {}
    model = WhisperModel(str(model_dir), device="cpu", compute_type="int8", cpu_threads=THREADS)
    for name in sys.argv[4:] or sorted(folder.name for folder in audio_dir.iterdir() if folder.is_dir()):
        for clip in sorted((audio_dir / name).glob("*.*")):
            key = str(int(clip.stem))
            if key in heard.get(name, {}):
                continue
            started = time.time()
            text = transcribe(model, clip)
            heard = {**heard, name: {**heard.get(name, {}), key: text}}
            output.write_text(json.dumps(heard, ensure_ascii=False, indent=1), encoding="utf-8")
            print(name, key, round(time.time() - started, 1), text, flush=True)


if __name__ == "__main__":
    main()
