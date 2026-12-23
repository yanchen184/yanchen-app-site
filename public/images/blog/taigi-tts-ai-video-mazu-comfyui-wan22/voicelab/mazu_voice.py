"""把校正過的台羅直接送進 Guā-hâng TTS（跳過它的漢字前端），再接成一條配音。
用法：python mazu_voice.py <mazu.json> <單句輸出資料夾> <gua-hang-taigi-tts 資料夾> <配音.wav>"""
import json
import re
import sys
from pathlib import Path

import numpy as np
import soundfile

from score import syllables

SAMPLE_RATE = 24000
GAP_SECONDS = 0.5
SEED = 1


def to_numeric(line: str) -> str:
    """Má-tsóo → ma2-tsoo2；保留空格、連字號與標點。"""
    tones = iter(syllables(line))
    marked = re.sub(r"[^\W\d_](?:[\u0300-\u036f]|[^\W\d_])*", lambda _: "{}{}".format(*next(tones)), line)
    return re.sub(r"--([a-z]+)0", r"--\g<1>1", marked)


def main() -> None:
    script, clip_dir, engine_dir, output = map(Path, sys.argv[1:5])
    sys.path.insert(0, str(engine_dir))
    from gua_hang_tts import GuaHangTTS

    engine = GuaHangTTS()
    clip_dir.mkdir(parents=True, exist_ok=True)
    gap = np.zeros(int(GAP_SECONDS * SAMPLE_RATE), dtype=np.float32)
    parts = []
    for item in json.loads(script.read_text(encoding="utf-8"))["items"]:
        audio = engine.say_tailo(to_numeric(item["tailo"]), item["han"], SEED)
        soundfile.write(clip_dir / f"{item['id']:02d}.wav", audio, SAMPLE_RATE)
        parts += [audio, gap]
        print(item["id"], to_numeric(item["tailo"]), round(len(audio) / SAMPLE_RATE, 2))
    soundfile.write(output, np.concatenate(parts[:-1]), SAMPLE_RATE)


if __name__ == "__main__":
    main()
