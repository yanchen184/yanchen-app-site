"""用意傳科技的公開 API 把漢字轉台羅，並用三種輸入合成語音：直接送漢字、送 API 轉的台羅、送教育部辭典的台羅。
用法：python ithuan.py <sample.json> <語音輸出資料夾> <ithuan.json>；每次請求間隔 2 秒，已完成的會略過；直接送漢字只試前 10 句。"""
import json
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ANALYZE = "https://hokbu.ithuan.tw/tau"
SPEAK = "https://hapsing.ithuan.tw/bangtsam?"
PAUSE_SECONDS = 2
HAN_TRIALS = 10


def fetch(url: str, form: dict[str, str] | None = None) -> bytes:
    data = urllib.parse.urlencode(form).encode() if form else None
    request = urllib.request.Request(url, data=data, headers={"User-Agent": "taigi-tts-test/1.0"})
    with urllib.request.urlopen(request, timeout=60) as response:
        body = response.read()
    time.sleep(PAUSE_SECONDS)
    return body


def try_han(text: str) -> str:
    try:
        return f"200，{len(fetch(SPEAK + urllib.parse.urlencode({'taibun': text})))} 位元組"
    except urllib.error.HTTPError as error:
        time.sleep(PAUSE_SECONDS)
        return f"HTTP {error.code}"


def main() -> None:
    sample, audio_dir, output = map(Path, sys.argv[1:4])
    done = json.loads(output.read_text(encoding="utf-8")) if output.exists() else {}
    for item in json.loads(sample.read_text(encoding="utf-8"))["items"]:
        key = str(item["id"])
        if key not in done:
            reply = json.loads(fetch(ANALYZE, {"taibun": item["han"]}))
            row = {"han": reply["漢字"], "tailo": reply["KIP"]}
            if item["id"] <= HAN_TRIALS:
                row = {**row, "han_direct": try_han(item["han"])}
            done = {**done, key: row}
            output.write_text(json.dumps(done, ensure_ascii=False, indent=1), encoding="utf-8")
        for name, text in (("auto", done[key]["tailo"]), ("moe", item["tailo"])):
            clip = audio_dir / f"ithuan-{name}" / f"{item['id']:02d}.mp3"
            if not clip.exists():
                clip.parent.mkdir(parents=True, exist_ok=True)
                clip.write_bytes(fetch(SPEAK + urllib.parse.urlencode({"taibun": text})))
        print(key, done[key]["tailo"], flush=True)


if __name__ == "__main__":
    main()
