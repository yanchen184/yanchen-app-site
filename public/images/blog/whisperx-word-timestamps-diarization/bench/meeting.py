"""usage: python meeting.py <audio> <speakers> <out.json> [whisper-model]
  <speakers>: number of people, or 0 to detect it

WhisperX (text + word timestamps) + sherpa-onnx (who spoke when), CPU only, no Hugging Face token.
Put these two files next to this script:
  sherpa-onnx-pyannote-segmentation-3-0/model.onnx
  3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx
"""
import json
import pathlib
import sys

import pandas as pd
import sherpa_onnx as so
import whisperx

HERE = pathlib.Path(__file__).resolve().parent
THREADS = 8
AUTO_THRESHOLD = 0.9


def diarize(audio, speakers):
    config = so.OfflineSpeakerDiarizationConfig(
        segmentation=so.OfflineSpeakerSegmentationModelConfig(
            pyannote=so.OfflineSpeakerSegmentationPyannoteModelConfig(
                model=str(HERE / "sherpa-onnx-pyannote-segmentation-3-0" / "model.onnx")),
            num_threads=THREADS),
        embedding=so.SpeakerEmbeddingExtractorConfig(
            model=str(HERE / "3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx"),
            num_threads=THREADS),
        clustering=(so.FastClusteringConfig(num_clusters=speakers) if speakers > 0
                    else so.FastClusteringConfig(num_clusters=-1, threshold=AUTO_THRESHOLD)),
        min_duration_on=0.3, min_duration_off=0.5)
    turns = so.OfflineSpeakerDiarization(config).process(audio).sort_by_start_time()
    return pd.DataFrame([{"start": t.start, "end": t.end, "speaker": f"S{t.speaker + 1}"} for t in turns])


def main():
    path, speakers, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]
    model_name = sys.argv[4] if len(sys.argv) > 4 else "small"
    audio = whisperx.load_audio(path)
    model = whisperx.load_model(model_name, "cpu", compute_type="int8", language="zh",
                                threads=THREADS, vad_method="silero")
    result = model.transcribe(audio, batch_size=4)
    align_model, meta = whisperx.load_align_model("zh", "cpu")
    aligned = whisperx.align(result["segments"], align_model, meta, audio, "cpu")
    labelled = whisperx.assign_word_speakers(diarize(audio, speakers), aligned)
    pathlib.Path(out).write_text(json.dumps(labelled["segments"], ensure_ascii=False, indent=1), encoding="utf-8")
    line, who, start = "", None, 0.0
    for w in (w for s in labelled["segments"] for w in s["words"]):
        speaker = w.get("speaker", who)
        if speaker != who:
            if line:
                print(f"[{start:7.2f}] {who}: {line}")
            line, who, start = "", speaker, w.get("start", start)
        line += w["word"]
    if line:
        print(f"[{start:7.2f}] {who}: {line}")


if __name__ == "__main__":
    main()
