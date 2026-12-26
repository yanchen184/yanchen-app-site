"""把 meeting.json 合成 4 種語言條件的會議音檔（edge-tts，全部虛構、無真人錄音）。"""
import asyncio, json, subprocess, re
from pathlib import Path
import edge_tts
D = json.load(open("meeting.json", encoding="utf8")); S = D["speakers"]; GAP = 0.6
def pick(cond, t):
    who, zh, mix, en = t; s = S[who]
    if cond == "zh": return zh, s["voice"]
    if cond == "mix": return mix, s["voice"]
    if cond == "en": return en, s["en_voice"]
    return (en, s["en_voice"]) if who == "C" else (mix.replace(" ", " "), s["voice"])  # swap：Emma 整句英文，其他人中文夾英文
sem = asyncio.Semaphore(4)
async def one(text, voice, out):
    if out.exists() and out.stat().st_size > 2000: return
    async with sem:
        for k in range(6):
            try:
                await edge_tts.Communicate(text, voice).save(str(out)); return
            except Exception:
                if k == 5: raise
                await asyncio.sleep(1 + k)
async def main():
    Path("audio").mkdir(exist_ok=True)
    tmp = Path("tmp"); tmp.mkdir(exist_ok=True); jobs = []
    for c in ("zh", "mix", "swap", "en"):
        for i, t in enumerate(D["turns"]):
            jobs.append(one(*pick(c, t), tmp / f"{c}_{i:02d}.mp3"))
    await asyncio.gather(*jobs)
    for c in ("zh", "mix", "swap", "en"):
        wavs = []
        for i in range(len(D["turns"])):
            w = tmp / f"{c}_{i:02d}.wav"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(w.with_suffix(".mp3")), "-af", f"silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,apad=pad_dur={GAP}", "-ar", "16000", "-ac", "1", str(w)], check=True)
            wavs.append(w)
        Path(tmp / f"{c}.txt").write_text("".join(f"file '{w.name}'\n" for w in wavs))
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(tmp / f"{c}.txt"), "-c:a", "pcm_s16le", f"audio/{c}.wav"], check=True)
        ref = [{"speaker": S[t[0]]["name"], "text": pick(c, t)[0]} for t in D["turns"]]
        json.dump(ref, open(f"audio/{c}.ref.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
asyncio.run(main())
