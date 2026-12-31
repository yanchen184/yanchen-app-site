"""用 Kokoro（Apache-2.0）合成口播，停頓長度由這支程式決定，起訖時間寫進 json 當標準答案。
用法：python make_speech.py <模型資料夾> <輸出資料夾>"""
import json, sys
from pathlib import Path
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
from misaki import zh

SR = 24000
VOICE = "zf_001"
# (句子, 這句後面停幾秒, 種類)
LINES = [
    ("今天教大家，怎麼把簡報錄成教學影片。", 0.3, "ok"),
    ("整個過程，大概需要十分鐘。", 1.2, "ok"),
    ("第一步，先把簡報打開，確認字夠大。", 0.5, "ok"),
    ("第二步，打開錄影軟體，選擇要錄的視窗。", 2.0, "ok"),
    ("記得先錄十秒，聽聽看聲音清不清楚。", 0.8, "ok"),
    ("第三步，按下錄影，照著簡報一頁一頁講。", 3.0, "ok"),
    ("錄完以後，把檔案存成，存成那個。", 0.4, "mistake"),
    ("呃，不對，我重講一次。", 0.6, "mistake"),
    ("錄完以後，把檔案存到桌面，檔名寫上日期。", 1.5, "ok"),
    ("四個步驟都做完，影片就可以拿去剪了。", 2.5, "ok"),
    ("下一支影片，我們來講怎麼加字幕。", 1.0, "ok"),
]

def trim(a, db=-50):
    n = SR // 100
    rms = [np.sqrt(np.mean(a[i:i + n] ** 2)) for i in range(0, len(a) - n, n)]
    on = [i for i, r in enumerate(rms) if r > 10 ** (db / 20)]
    return a[on[0] * n:(on[-1] + 1) * n]

def main(model_dir, out_dir):
    m, out = Path(model_dir), Path(out_dir)
    out.mkdir(parents=True, exist_ok=True)
    g2p = zh.ZHG2P(version="1.1")
    k = Kokoro(str(m / "kokoro-v1.1-zh.onnx"), str(m / "voices-v1.1-zh.bin"), vocab_config=str(m / "config.json"))
    parts, truth, t = [np.zeros(int(SR * .5))], [], .5
    for text, gap, kind in LINES:
        a, sr = k.create(g2p(text)[0], voice=VOICE, speed=1.0, is_phonemes=True)
        assert sr == SR
        a = trim(a / np.abs(a).max() * .7)
        truth.append(dict(text=text, kind=kind, start=round(t, 3), end=round(t + len(a) / SR, 3), gap_after=gap))
        parts += [a, np.zeros(int(SR * gap))]
        t += len(a) / SR + gap
    x = np.concatenate(parts).astype(np.float32)
    sf.write(out / "talk.wav", x, SR)
    (out / "talk.json").write_text(json.dumps(dict(duration=len(x) / SR, lines=truth), ensure_ascii=False, indent=1), encoding="utf8")
    rng = np.random.default_rng(1)
    white = np.fft.rfft(rng.standard_normal(len(x)))
    f = np.fft.rfftfreq(len(x), 1 / SR)
    hum = np.fft.irfft(white / np.maximum(f, 60) ** .8, len(x))
    hum = (hum / np.abs(hum).max()).astype(np.float32)
    # noisy：持續的風扇聲，最大音量 6%。soft：第 4、5 句音量降到 5%（-26 dB），像轉頭離開麥克風。
    sf.write(out / "noisy.wav", np.clip(x + hum * .06, -1, 1), SR)
    soft = x.copy()
    for i in (3, 4):
        s, e = (int(truth[i][key] * SR) for key in ("start", "end"))
        soft[s:e] *= .05
    sf.write(out / "soft.wav", soft, SR)
    print("duration", len(x) / SR)
    for r in truth: print(r["start"], r["end"], r["gap_after"], r["kind"], r["text"])

main(*sys.argv[1:])
