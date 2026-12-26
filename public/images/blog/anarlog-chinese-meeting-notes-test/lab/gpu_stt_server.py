"""讓 anarlog 用 NVIDIA 顯卡轉錄：相容 Deepgram 批次介面的本機服務（faster-whisper）。

安裝：pip install faster-whisper opencc-python-reimplemented
啟動：python gpu_stt_server.py
anarlog：Settings → Voice → Custom，Base URL 填 http://127.0.0.1:9010/v1，模型名稱填 large-v3-turbo
"""
import argparse, json, tempfile, threading, time, os
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

from faster_whisper import WhisperModel, decode_audio
from faster_whisper.vad import VadOptions, get_speech_timestamps
from opencc import OpenCC

PROMPT = "以下是繁體中文的會議逐字稿，夾雜英文術語。"
lock = threading.Lock()
to_tw = OpenCC("s2twp").convert


def phrases(pieces, t0, fix):
    """anarlog 會在每個 word 之間補空格；中文模式的英文會被拆成 re+lease，所以併成以標點為界的短句再回傳。"""
    out, buf = [], []
    for i, w in enumerate(pieces):
        buf.append(w)
        if w.word.strip()[-1:] in ",.?!，。？！" or i == len(pieces) - 1:
            t = fix("".join(x.word for x in buf).strip())
            if t:
                out.append({"word": t, "punctuated_word": t, "start": t0 + buf[0].start, "end": t0 + buf[-1].end,
                            "confidence": sum(x.probability for x in buf) / len(buf)})
            buf = []
    return out


def transcribe(model, path, languages, terms=()):
    """照停頓切句，每句各自判定語言再轉。整段只用一種語言時，加了詞彙表會漏掉整句英文。"""
    audio, words, text = decode_audio(path), [], []
    cuts = get_speech_timestamps(audio, VadOptions(min_silence_duration_ms=400, speech_pad_ms=200, max_speech_duration_s=25))
    for c in cuts:
        clip, t0 = audio[c["start"]:c["end"]], c["start"] / 16000
        lang = languages[0]
        if len(languages) > 1:
            prob = dict(model.detect_language(clip)[2])
            lang = max(languages, key=lambda x: prob.get(x, 0))
        zh = lang == "zh"
        fix = to_tw if zh else (lambda x: x)
        segs, _ = model.transcribe(clip, language=lang, beam_size=5, word_timestamps=True, condition_on_previous_text=False,
                                   initial_prompt=PROMPT if zh else None, hotwords="、".join(terms) or None if zh else None)
        for s in segs:
            text.append(fix(s.text.strip()))
            words += phrases(s.words or [], t0, fix)
    return " ".join(text), words, len(audio) / 16000


class Handler(BaseHTTPRequestHandler):
    model = None

    def log_message(self, *a): pass

    def reply(self, code, obj):
        b = json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(b)))
        self.end_headers()
        self.wfile.write(b)

    def do_GET(self): self.reply(200, {"status": "ok"})

    def do_POST(self):
        u = urlparse(self.path)
        if not u.path.endswith("/listen"):
            return self.reply(404, {"error": "not found"})
        q = parse_qs(u.query)
        langs = [x.split("-")[0].lower() for x in q.get("language", []) + q.get("detect_language", []) if x != "multi"]
        terms = q.get("keyterm", []) + q.get("keywords", [])  # anarlog 的 Vocabulary 會從這裡進來
        body = self.rfile.read(int(self.headers["Content-Length"]))
        fd, path = tempfile.mkstemp()
        try:
            with os.fdopen(fd, "wb") as f: f.write(body)
            t = time.time()
            with lock: text, words, seconds = transcribe(self.model, path, langs or ["zh"], terms)
            print(f"語言 {langs} | 詞彙 {len(terms)} 個 | 音檔 {seconds:.1f}s | 轉錄 {time.time() - t:.2f}s", flush=True)
            conf = sum(w["confidence"] for w in words) / len(words) if words else 0.0
            self.reply(200, {"metadata": {"duration": seconds, "channels": 1},
                             "results": {"channels": [{"alternatives": [{"transcript": text, "confidence": conf, "words": words}]}]}})
        except Exception as e:
            self.reply(500, {"error": str(e)})
        finally:
            os.unlink(path)


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("--model", default="large-v3-turbo")
    a.add_argument("--port", type=int, default=9010)
    a.add_argument("--compute-type", default="float16")
    o = a.parse_args()
    Handler.model = WhisperModel(o.model, device="cuda", compute_type=o.compute_type)
    server = ThreadingHTTPServer(("127.0.0.1", o.port), Handler)
    print(f"ready http://127.0.0.1:{o.port}/v1", flush=True)
    server.serve_forever()
