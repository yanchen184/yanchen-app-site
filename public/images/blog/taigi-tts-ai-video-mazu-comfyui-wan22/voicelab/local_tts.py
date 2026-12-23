"""在本機 CPU 合成同一批句子：Guā-hâng TTS 吃漢字，facebook/mms-tts-nan 吃白話字（由教育部台羅轉寫）。
用法：python local_tts.py <sample.json> <語音輸出資料夾> <gua-hang-taigi-tts 資料夾> <mms-tts-nan 資料夾> <local-tts.json>"""
import json
import re
import sys
import time
import unicodedata
from pathlib import Path

import soundfile
import torch
from transformers import AutoTokenizer, VitsModel

SEED = 1
MARK = "[\u0300-\u036f]?"


def to_poj(tailo: str) -> str:
    """教育部台羅轉成 MMS 用的白話字；MMS 字表沒有鼻音符號 ⁿ，所以 nn 會被拿掉。"""
    text = unicodedata.normalize("NFD", tailo.lower())
    text = text.replace("ts", "ch")
    text = re.sub(f"o({MARK})o", "o\\1\u0358", text)
    text = re.sub(f"u({MARK})(?=[ae])", r"o\1", text)
    text = re.sub(f"i({MARK})(?=ng|k)", r"e\1", text)
    text = re.sub("nn(?=h?(?:[^a-z\u0300-\u036f]|$))", "", text)
    return unicodedata.normalize("NFC", text.replace("--", "-"))


def main() -> None:
    sample, audio_dir, gua_hang_dir, mms_dir, output = map(Path, sys.argv[1:6])
    items = json.loads(sample.read_text(encoding="utf-8"))["items"]
    torch.set_num_threads(4)
    sys.path.insert(0, str(gua_hang_dir))
    from gua_hang_tts import GuaHangTTS

    rows = {str(item["id"]): {} for item in items}
    for name in ("guahang", "mms"):
        (audio_dir / name).mkdir(parents=True, exist_ok=True)
    gua_hang = GuaHangTTS()
    for item in items:
        started = time.perf_counter()
        audio, rate = gua_hang.say(item["han"], seed=SEED)
        spent = time.perf_counter() - started
        soundfile.write(audio_dir / "guahang" / f"{item['id']:02d}.wav", audio, rate)
        rows[str(item["id"])]["guahang"] = {"input": gua_hang.tailo(item["han"]), "seconds": round(len(audio) / rate, 2), "cpu_seconds": round(spent, 2)}

    tokenizer, model = AutoTokenizer.from_pretrained(mms_dir), VitsModel.from_pretrained(mms_dir).eval()
    for item in items:
        text = to_poj(item["tailo"])
        torch.manual_seed(SEED)
        started = time.perf_counter()
        with torch.inference_mode():
            audio = model(**tokenizer(text, return_tensors="pt")).waveform[0].numpy()
        spent = time.perf_counter() - started
        soundfile.write(audio_dir / "mms" / f"{item['id']:02d}.wav", audio, model.config.sampling_rate)
        rows[str(item["id"])]["mms"] = {"input": text, "seconds": round(len(audio) / model.config.sampling_rate, 2), "cpu_seconds": round(spent, 2)}
    output.write_text(json.dumps(rows, ensure_ascii=False, indent=1), encoding="utf-8")


if __name__ == "__main__":
    main()
