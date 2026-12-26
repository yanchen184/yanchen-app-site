"""顯卡轉錄：模型 × 會議 × 重複次數，量耗時、錯誤率、英文詞保留數與顯存。gpu_eval.py 模型 次數 [vocab]"""
import json, subprocess, sys, time
from faster_whisper import WhisperModel
import score, gpu_stt_server as G
m, n, vocab = sys.argv[1], int(sys.argv[2]), "vocab" in sys.argv
TERMS = ["志明", "雅婷", "Emma", "Redis cache", "bottleneck", "mockup", "staging", "SLA", "訂位系統"] if vocab else []
mem = lambda: int(subprocess.check_output(["nvidia-smi", "--query-gpu=memory.used", "--format=csv,noheader,nounits"], text=True))
m0 = mem(); t = time.time(); M = WhisperModel(m, device="cuda", compute_type="float16"); load = time.time() - t
G.transcribe(M, "audio/clip6.wav", ["zh"]); rows = []; peak = 0
for c, langs in (("zh", ["zh"]), ("mix", ["zh", "en"]), ("swap", ["zh", "en"]), ("en", ["en"])):
    ref = " ".join(x["text"] for x in json.load(open(f"audio/{c}.ref.json", encoding="utf8")))
    for i in range(n):
        t = time.time(); text, words, dur = G.transcribe(M, f"audio/{c}.wav", langs, TERMS); s = time.time() - t
        e, N = score.mer(ref, text); h, H = score.term_hits(ref, text); peak = max(peak, mem())
        rows.append(dict(engine="faster-whisper GPU", model=m, vocab=vocab, meeting=c, run=i + 1, seconds=round(s, 2), audio_s=round(dur, 1), errors=e, units=N, mer=round(e / N * 100, 1), en_kept=h, en_total=H, text=text))
    r = rows[-1]; print(m, c, [x["seconds"] for x in rows if x["meeting"] == c], "MER", [x["mer"] for x in rows if x["meeting"] == c], f"en {r['en_kept']}/{r['en_total']}", flush=True)
print("load", round(load, 1), "vram +", peak - m0)
json.dump(dict(model=m, vocab=vocab, load_s=round(load, 1), vram_mb=peak - m0, rows=rows), open(f"gpu_{m}{'_vocab' if vocab else ''}.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
