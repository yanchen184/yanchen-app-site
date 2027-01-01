> **懶人包**
> - NVIDIA 開源的 Parakeet TDT 0.6B v3 只支援 25 種歐洲語言，**沒有中文**。我照樣拿中文音檔去測，字錯誤率 99.4%，輸出是一串像拼音的英文字母。
> - 同一段 37 秒中文，Whisper large-v3-turbo 和 large-v3 的字錯誤率都是 3.9%；中英混雜的段落分別是 10.2% 和 8.0%。
> - 純英文是 Parakeet 的主場：34 秒音檔 0.27 秒跑完，比 turbo 快 2.6 倍。不過詞錯誤率 5.7%，比 Whisper 的 2.3% 高。
> - 5.6 分鐘長音檔，Parakeet 不切段要 141 秒、顯存多吃 9 GB；先用 Silero VAD 切段只要 6.2 秒。turbo 6.7 秒，錯誤率 3.4% 最低。
> - NVIDIA Broadcast 2.3 內建 MCP gateway，可以用程式開關麥克風去雜音。20 秒噪音音檔處理後，語音空檔的雜訊從 -23.4 dB 降到 -39.3 dB。
> - 結論：中文逐字稿在 RTX 4070 上用 Whisper turbo；Parakeet 留給大量英文；Broadcast 處理錄音時的雜音，讓聽的人舒服。

![NVIDIA Parakeet 與 Whisper 中文逐字稿實測封面](/images/blog/nvidia-parakeet-vs-whisper-chinese-broadcast/cover.png)

我在 IG 看到有人推 NVIDIA 的語音工具，留言只有一個關鍵字「NVIDIA」。我想知道兩件事：Parakeet 能不能取代 Whisper 幫我產中文逐字稿？還有，NVIDIA Broadcast 去雜音值不值得裝來錄 Shorts 和課程？

前兩課用 [whisper.cpp](/blog/whisper-cpp-local-speech-to-text/) 和 [WhisperX](/blog/whisperx-word-timestamps-diarization/) 做中文逐字稿，兩套背後都是 Whisper。這篇換一個不同的模型來比。

這篇全部在我的 RTX 4070（12 GB）Windows 11 桌機上實測，2026 年 12 月跑的。測試音檔是把我寫的 [SkillSpector 實測文](/blog/nvidia-skillspector-claude-code-skill-scan) 段落丟給 TTS 念出來，不用私人錄音，所以標準答案就是原文。

## Parakeet 支援中文嗎？

不支援。Hugging Face 上 NVIDIA 最新的多語版 `nvidia/parakeet-tdt-0.6b-v3`（CC-BY-4.0 授權），模型卡列的 25 種語言全是歐洲語言，沒有中文。同一系列的其他開放權重有英文版（tdt-0.6b-v2）、日文版（tdt_ctc-0.6b-ja）、越南文版，也沒有中文。

NVIDIA 的 Riva／NIM 目錄裡有 `parakeet-ctc-0.6b-zh-cn` 這個簡體中文模型，不過它走 NVIDIA 的推論服務，不在 Hugging Face 開放下載，這次沒測。

既然官方沒說支援，我還是把中文丟進去看它會怎樣。這是 v3 聽完中文 TTS 吐出來的開頭：

```text
Wada claude ko zhonglei ba yshu ginbao, yo ziji sie de, yeo tongwanglu shanjla.
```

原文是「我的 Claude Code 裝了一百一十五個技能包，有自己寫的，也有從網路上裝來的」。它把中文聲音硬拼成拉丁字母，跟拼音有點像，但完全不能當逐字稿。

## 怎麼比：同一段音檔、同一張卡

| 項目 | 設定 |
|---|---|
| 顯卡 | RTX 4070 12 GB，桌面程式常駐約 3 GB 顯存 |
| Parakeet | `onnx-asr` 0.13.0 + `istupakov/parakeet-tdt-0.6b-v3-onnx`（fp32），onnxruntime-gpu 1.32.0，CUDA |
| Whisper | `faster-whisper` 1.2.1，large-v3-turbo 與 large-v3，float16，beam size 5 |
| 音檔 | Edge TTS：中文用 zh-TW-HsiaoChenNeural，英文用 en-US-AriaNeural |
| 計時 | 先熱身 1 次，再跑 3 次取中位數 |
| 顯存 | 另開執行緒每 0.1 秒讀 `nvidia-smi`，記錄比基準多出的峰值 |
| 計分 | 中文以字、英文以詞算錯誤率（jiwer）。Whisper 會輸出簡體，先用 OpenCC `s2twp` 轉繁體再比，標點不計 |

三段音檔：

- **純中文 37 秒**：把 SkillSpector 文章的段落改寫成不含英文的版本，數字念成中文，「skill」改成「技能包」。
- **中英混雜 29 秒**：原文照念，裡面有 SkillSpector、Apache 2.0、Privilege Escalation 這類英文詞。
- **純英文 34 秒**：同一批段落的英文翻譯。

## Parakeet 和 Whisper 中文錯誤率差多少？

![Parakeet 與 Whisper 在純中文、中英混雜、純英文三段音檔的錯誤率長條圖](/images/blog/nvidia-parakeet-vs-whisper-chinese-broadcast/parakeet-whisper-error-rate.png)

| 模型 | 純中文 | 中英混雜 | 純英文 | 載入時間 | 顯存增量 |
|---|---|---|---|---|---|
| Parakeet TDT 0.6B v3 | 99.4%／0.63 秒 | 80.7%／0.43 秒 | 5.7%／0.27 秒 | 4.1 秒 | 約 3.7 GB |
| Whisper large-v3-turbo | 3.9%／0.91 秒 | 10.2%／0.59 秒 | 2.3%／0.71 秒 | 3.4 秒 | 約 2.0 GB |
| Whisper large-v3 | 3.9%／3.37 秒 | 8.0%／2.23 秒 | 2.3%／2.16 秒 | 5.3 秒 | 約 3.8 GB |

格子裡是「錯誤率／轉錄時間」。載入時間是模型已在本機快取的情況；第一次下載 turbo 花了約 4 分鐘，large-v3 約 9 分鐘。

中英混雜那段，Parakeet 會保留英文詞、把中文念成字母，像 `Skill Spectre Xi Nvidia Zagithub Kaiu`。Whisper 錯的地方集中在專有名詞：

- 「Apache 2.0」聽成「Apple 2.0」。
- 「Claude Code」聽成「Cloud Code」。
- 「SkillSpector」拆成「Skill Spectre」。三個模型都這樣錯。
- 同音字：「測」寫成「侧」、「一支」寫成「一只」。

turbo 在中文跟 large-v3 一樣準，速度快 3.7 倍，顯存只要一半。中英混雜時 large-v3 多對了幾個詞（8.0% 對 10.2%），差距不大。

## 長音檔：Parakeet 一定要先切段

短音檔看不出差異，所以我把英文那段接成 5.6 分鐘（336 秒）再測一次：

| 做法 | 轉錄時間 | 詞錯誤率 | 顯存增量 |
|---|---|---|---|
| Parakeet 整段直接丟 | 141.1 秒 | 未計 | 約 9.0 GB |
| Parakeet + Silero VAD 切段 | 6.23 秒 | 8.0% | 約 3.7 GB |
| Whisper large-v3-turbo | 6.71 秒 | 3.4% | 約 2.0 GB |
| Whisper large-v3 | 47.7 秒 | 6.8% | 約 5.1 GB |

Parakeet 整段直接丟進去，顯存一路漲到快把 12 GB 吃滿，時間拉長到 141 秒，比切段後慢 20 倍以上。`onnx-asr` 提供 `with_vad()`，先用 Silero VAD 把語音切成小段再送進去，就降回 6.23 秒。

切段後 Parakeet 和 turbo 速度差不多，turbo 錯誤率還比較低。large-v3 在長音檔上比 turbo 慢 7 倍，錯誤率也比較高。

## 那 Parakeet 什麼時候值得用？

只看這次數字，我的選擇是這樣：

- **中文、中英混雜**：用 Whisper large-v3-turbo。開放權重的 Parakeet 沒有中文，不在選項裡。
- **大量英文、短句、要低延遲**：Parakeet 的短句延遲最低（34 秒英文 0.27 秒）。代價是錯誤率比 Whisper 高一截，長音檔一定要加 VAD。
- **追求中英混雜再準一點**：large-v3 比 turbo 少錯一些，但慢 3 到 7 倍。我的影片字幕用 turbo，專有名詞靠後製修。

## NVIDIA Broadcast 怎麼裝？

Broadcast 是 NVIDIA 給 RTX 顯卡用的免費 App，提供麥克風去雜音、去回音，以及鏡頭背景移除、背景模糊、眼神校正。安裝完會多出「Camera (NVIDIA Broadcast)」和「麥克風 (NVIDIA Broadcast)」兩個虛擬裝置（英文版 Windows 叫 Microphone），OBS、Zoom 選這兩個就吃得到效果。

我這台裝的是 2.3.0：

1. winget 找不到 Broadcast 套件，到 [NVIDIA Broadcast 官網](https://www.nvidia.com/broadcast-app/) 下載安裝檔，198 MB，數位簽章是 NVIDIA Corporation。
2. 安裝完的「程式和功能」會多三項：NVIDIA Broadcast 2.3.0、NVIDIA Broadcast Voice Driver、Camera (NVIDIA Broadcast)。
3. 第一次開啟要先同意授權條款，同意後主程式才會啟動完整功能。

## Broadcast 2.3 可以讓 AI agent 控制

2.3 版多了一個 MCP gateway：主程式啟動後，在 `127.0.0.1:18100` 開一個 Streamable HTTP 端點，埠號以 base64 寫在 `%APPDATA%\nvidia-broadcast\gateway.json`。安裝目錄的 `skills\nvidia-broadcast\` 還附了一份給 agent 讀的 skill 說明。要把別人寫的 skill 裝進 Claude Code，我會先用 [SkillSpector](/blog/nvidia-skillspector-claude-code-skill-scan) 掃過一遍。

我用 Python `mcp` 套件寫了一個小 client 連上去，`initialize` 回報的 server 名稱是 `nvidia-broadcast 2.3.0`。打開麥克風去雜音只要一個呼叫：

```json
{ "name": "set_effects", "arguments": { "effects": [ { "effectId": "noise_removal", "enabled": true, "params": { "strength": 1 } } ] } }
```

回傳的狀態裡 `"microphone":{"noise_removal":{"enabled":true,"strength":1}}`，麥克風先用 `set_active_device` 指定成 Realtek 內建麥克風。這個設定會寫進 Broadcast 自己的設定檔；安裝程式也在登入啟動項目加了 `--launch-hidden`，開機後它在背景啟動，去雜音維持開啟。

鏡頭那邊我沒辦法設：這台桌機沒有實體 webcam，`list_devices` 回傳的 cameras 是空陣列，呼叫 `background_remove` 會直接回「No camera is selected」。等接上鏡頭再開。

## Broadcast 去雜音效果實測

為了能重現，我沒有對著麥克風錄，而是做一段有噪音的音檔交給 Broadcast 的檔案處理功能（MCP 工具 `submit_file_processing`）：

- 人聲：前面的中文 TTS，取前 20 秒。
- 噪音：ffmpeg 產生的棕噪音（像風扇低頻）加白噪音，再疊每 0.37 秒一下的高頻喀聲（像敲鍵盤）。

處理完的檔案會輸出到「影片」資料夾，20 秒音檔送出後一分鐘內就完成。我把前 10 秒放原始、後 10 秒放處理後，接成一張頻譜圖：

![NVIDIA Broadcast 去雜音前後頻譜對照，左半滿版噪音，右半只剩人聲](/images/blog/nvidia-parakeet-vs-whisper-chinese-broadcast/broadcast-noise-removal-spectrum.png)

左半邊整片紅色是噪音蓋滿所有頻段；右半邊只剩人聲的條紋，語音之間的空檔幾乎全黑。聲音版本在這裡：[20 秒前後對照影片（mp4）](/images/blog/nvidia-parakeet-vs-whisper-chinese-broadcast/broadcast-noise-removal-before-after.mp4)。

量化結果，用乾淨人聲音檔標出「沒在講話」和「正在講話」的 50 毫秒區段，各自算音量：

| 量測位置 | 處理前 | 處理後 | 乾淨原音 |
|---|---|---|---|
| 語音空檔（只有噪音） | -23.4 dB | -39.3 dB | — |
| 說話區段 | -15.9 dB | -18.4 dB | -17.2 dB |

空檔的噪音壓低約 16 dB，說話區段的音量回到接近乾淨原音。

我也拿 Whisper turbo 轉這三個版本，以乾淨版的輸出當標準答案：加噪音版錯 1.2%，去雜音版也是 1.2%。Whisper 本來就扛得住這種噪音，所以 Broadcast 去雜音的價值在聽眾的耳朵，不在逐字稿準確度。

## AI Workbench 是什麼？

順帶一提，NVIDIA 另外有一套免費的 [AI Workbench](https://docs.nvidia.com/ai-workbench/user-guide/latest/)。它把每個 AI 專案包成一個容器，連同 Git repo 一起管理，在 Windows、macOS、Ubuntu 的桌面版裡就能把專案丟到本機 GPU 或遠端主機執行，換機器時環境不用重裝。

如果要長期跑 NeMo 的 Parakeet 或訓練自己的語音模型，它可以省下設定 CUDA 環境的時間。這次用 Python 虛擬環境加 ONNX 版模型就夠，所以沒有裝。

## 延伸資源

- [nvidia/parakeet-tdt-0.6b-v3 模型卡](https://huggingface.co/nvidia/parakeet-tdt-0.6b-v3)：支援語言清單與授權。
- [onnx-asr](https://github.com/istupakov/onnx-asr)：這次跑 Parakeet ONNX 版與 Silero VAD 的套件。
- [faster-whisper](https://github.com/SYSTRAN/faster-whisper)：這次跑 Whisper 的 CTranslate2 實作。
- [NVIDIA Broadcast](https://www.nvidia.com/broadcast-app/)：下載頁與支援顯卡。
- [SkillSpector 實測](/blog/nvidia-skillspector-claude-code-skill-scan)：這篇測試音檔的原文，也是裝第三方 skill 前的掃描工具。

## 常見問題

**Parakeet 有中文版嗎？**
Hugging Face 上開放下載的 Parakeet 沒有中文版，最新多語版 v3 只支援 25 種歐洲語言。NVIDIA Riva／NIM 目錄有簡體中文的 `parakeet-ctc-0.6b-zh-cn`，要走 NVIDIA 的推論服務，這篇沒測。

**中文逐字稿用 Whisper turbo 還是 large-v3？**
我的實測兩者在純中文都是 3.9% 字錯誤率，turbo 快 3.7 倍、顯存少一半，選 turbo。中英混雜 large-v3 準一點（8.0% 對 10.2%），在意專有名詞可以用 large-v3。

**Parakeet 長音檔為什麼這麼慢？**
整段 5.6 分鐘直接丟，顯存漲到約 9 GB、要 141 秒。先用 Silero VAD 切成短段再轉，只要 6.23 秒。

**沒有 webcam 能用 Broadcast 嗎？**
可以。麥克風去雜音、去回音和喇叭去雜音不需要鏡頭；鏡頭特效要接上實體 webcam 才能開。

**Broadcast 去雜音會讓 Whisper 更準嗎？**
這次測的噪音下不會，加噪音版和去雜音版 Whisper turbo 錯誤率都是 1.2%。去雜音主要改善聽感。

想把會議、課程或客服錄音接成固定的逐字稿流程，可以看[合作方式](https://yanchen.app/services/)。
