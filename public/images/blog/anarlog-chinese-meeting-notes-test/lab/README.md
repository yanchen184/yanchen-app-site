# anarlog 中文會議實測：重現步驟

合成會議錄音 → anarlog 轉錄 → Ollama 摘要 → 算錯誤率與漏寫的結論。

量測日期 2026-12-26。anarlog 2.0.22（Windows x64）、Ollama 0.40.24、i9-13900KF、64GB RAM、RTX 4070 12GB。

## 用顯卡跑 anarlog 的轉錄

1. `pip install faster-whisper opencc-python-reimplemented`
2. `python gpu_stt_server.py`，看到 `ready http://127.0.0.1:9010/v1` 就好了。第一次會下載模型。
3. anarlog 的 Settings → Voice，provider 選 Custom，Base URL 填 `http://127.0.0.1:9010/v1`，模型填 `large-v3-turbo`。
4. 人名與專有名詞加進 anarlog 的詞彙表，服務會帶進 Whisper。

服務只聽本機，沒有密碼。

## 讓 Ollama 讀完整場會議

1. 建一個檔名叫 `Modelfile` 的文字檔，內容兩行：

   ```
   FROM gemma3:4b
   PARAMETER num_ctx 16384
   ```

2. `ollama create gemma3-16k -f Modelfile`
3. anarlog 的摘要模型改選 `gemma3-16k`。

## 重跑實驗

| 指令 | 做什麼 |
|---|---|
| `python synth.py` | 用 edge-tts 合成四種會議，需要 ffmpeg 與網路 |
| `python gpu_eval.py large-v3-turbo 2 vocab` | 顯卡轉錄，量耗時、錯誤率、英文詞保留數 |
| `python summary_eval.py req_gpu.json gpu 3 gemma3:4b` | 重播 anarlog 的摘要請求 3 次並評分 |
| `python make_long_request.py` | 把短會議補成約 25 分鐘的請求 |
| `python score.py`、`python facts.py` | 評分程式的自我檢查，印出 `ok` |

## 檔案

| 檔案 | 內容 |
|---|---|
| `results.json` | 全部結果，含每次的逐字稿差異與摘要全文 |
| `meeting.json` | 18 句虛構會議的三種語言版本與語者 |
| `zh.mp3`、`mix.mp3`、`swap.mp3`、`en.mp3` | 合成的會議錄音 |
| `req_gpu.json` | anarlog 實際送給 Ollama 的請求 |
| `proxy.py` | 錄下請求用的本機代理 |

## 計分方式

- 錯誤率：中文以字、英文以詞、數字以整個數為單位，算編輯距離除以正確講稿的單位數。繁簡、大小寫、標點和數字寫法不同不算錯。
- 摘要：9 條會議結論用規則比對，再抽查全文。
- 測試時同一台電腦還有其他工作在跑，CPU 約有一半被占用。
