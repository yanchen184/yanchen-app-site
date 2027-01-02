> **懶人包**
> - 我們用 100 段真人中文錄音（共 19 分 20 秒、3,484 字）測本機的 whisper.cpp，比較 base、small、large-v3-turbo 三個模型。
> - 字錯率：base 15.5%、small 7.3%、large-v3-turbo 3.5%。每升一級，錯字大約少一半。
> - 中文夾英文術語是另一回事：34 個詞，large-v3-turbo 只對 23 個。加一行 `--prompt` 先列出術語，small 從 19 個升到 25 個，large-v3-turbo 卻沒有變化。
> - 輸出的繁簡不受控制：100 段裡，base 有 58 段出現繁體、small 有 41 段，large-v3-turbo 全是簡體。要固定繁體，就接一次 OpenCC。
> - 影片結尾的靜音會長出沒人說過的句子，整理前要刪。
> - Windows 下載 zip 解壓就能用，不必裝 Python，錄音不離開你的電腦。

我們研究用自己的電腦把中文錄音轉成文字，準不準、該選哪個模型。做法是拿 FLEURS 資料集的 100 段真人朗讀，讓三個模型各轉一次，程式逐字跟標準答案比對；再用 10 句夾英文術語的句子，測提示詞有沒有用。結果是一般句子選大模型最有效，字錯率從 15.5% 降到 3.5%；術語則連最大的模型都錯三成，要另外處理。

![三個模型在 100 段中文錄音的字錯率與 95% 信賴區間](/images/blog/whisper-cpp-local-speech-to-text/cer-by-model.png)

## 📊 三個模型差多少？

| 模型 | 檔案大小 | 字錯率 | 95% 信賴區間 | 整段全對 | 輸出含繁體 |
|---|---:|---:|---:|---:|---:|
| base | 148 MB | 15.5% | 13.3–17.6% | 10／100 | 58／100 |
| small | 488 MB | 7.3% | 6.1–8.5% | 21／100 | 41／100 |
| large-v3-turbo | 1.6 GB | 3.5% | 2.8–4.2% | 39／100 | 0／100 |

字錯率是錯字、漏字、多字加起來除以總字數，比對前先統一成簡體、去掉標點。數字寫成國字或阿拉伯數字沒有統一，所以真實表現會比表上略好。

同一段錄音，差別大概是這樣：

| | 文字 |
|---|---|
| 標準答案 | 植物能制造人类吸入的氧气，吸收人类呼出的二氧化碳 |
| base | 植物能製造人類**系路**的氧氣吸收人類**戶處**的**二人化彈** |
| small | 植物能制造人类吸入的氧气，吸收人类呼出的二氧化碳 |

base 讀起來大意還在，拿去搜尋關鍵字會找不到。large-v3-turbo 這句也全對，它剩下的錯多半是同音詞與專名，例如「申根區」寫成「深耕區」、「平靜」寫成「瓶頸」。

## 🧩 專有名詞一直聽錯怎麼辦？

工作錄音常常一句話夾兩個英文詞。我們寫了 10 句像「Kubernetes 的 Pod 一直重啟，先看 Prometheus 的告警」的句子，用語音合成做成 15 段錄音，共 34 個術語。

| 模型 | 沒有提示 | 加 `--prompt` |
|---|---:|---:|
| base | 11／34 | 14／34 |
| small | 19／34 | 25／34 |
| large-v3-turbo | 23／34 | 23／34 |

提示詞就是一句正常的話，把會出現的詞列進去：

```bash
whisper-cli -m ggml-small.bin -l zh -f meeting.wav -otxt \
  --prompt "以下是繁體中文的軟體團隊會議，會提到 Docker Compose、GitLab、Redis、Kubernetes、Pod。"
```

提示詞只對 base 和 small 有幫助。small 在同一句的前後差別：

```text
沒有提示：Cubernetes的Party指重器,先看permitius的告警。
加了提示：Kubernetes的Pod一直重棄,先看permetheus的告警。
```

large-v3-turbo 不加提示就寫對 Kubernetes 和 Pod，但 Prometheus 寫成 Permethys、Claude Code 寫成 Cloud Code，加了提示還是錯。所以一般句子準，不代表術語也準。

實際可行的流程是「提示詞加事後取代」：把常錯的寫法列成一張對照表，轉完再批次換掉。

34 個詞的樣本不大，25 對 23 的差距不能說 small 比較強，只能說提示詞能讓小模型追上來。這組測試也對提示詞有利：錄音是合成語音，發音清楚，而且測到的詞全部有寫進提示。你漏列的詞不會跟著變好。

## 🈶 為什麼有時候吐繁體、有時候吐簡體？

`-l zh` 只指定中文，沒有指定字體。base 和 small 在同一批錄音裡繁簡混著來，large-v3-turbo 這 100 段則全部是簡體。

最可靠的做法是統一轉一次。`s2twp` 會轉成台灣用字與常用詞：

```bash
pip install opencc-python-reimplemented
python -X utf8 -c "import sys,opencc;print(opencc.OpenCC('s2twp').convert(open(sys.argv[1],encoding='utf-8').read()))" meeting.wav.txt
```

## 👻 沒人說話的地方，為什麼會多出一句話？

我們拿自家影片轉逐字稿時，兩支影片的最後一句都是「明镜需要您的支持 欢迎收看订阅明镜」。影片結尾只有音樂和靜音，沒有人講這句。

這叫幻聽：模型在沒有人聲的地方，補上訓練資料裡常見的片尾詞。處理方式有兩個：

- 轉錄前用 ffmpeg 剪掉頭尾的靜音與片尾音樂。
- 轉完檢查最後兩行，出現「訂閱」「支持」「字幕」這類詞就對照原音。

## 🛠️ 在自己的電腦怎麼裝？

**Windows**：到 [Releases](https://github.com/ggml-org/whisper.cpp/releases) 下載 `whisper-bin-x64.zip`，解壓後執行檔在 `Release/whisper-cli.exe`。我們測的是 v1.9.6。

**macOS、Linux**：自己編譯，需要 git 和 cmake：

```bash
git clone https://github.com/ggml-org/whisper.cpp.git
cd whisper.cpp
cmake -B build -DCMAKE_BUILD_TYPE=Release
cmake --build build -j --config Release
```

模型是單一檔案，從 [Hugging Face](https://huggingface.co/ggerganov/whisper.cpp/tree/main) 下載。檔名不能有 `.en`，那是英文專用版，餵中文只會回 `(speaking in foreign language)`，也不報錯。

```bash
curl -LO https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-small.bin
```

先把錄音轉成 16 kHz 單聲道，再轉文字：

```bash
ffmpeg -i meeting.m4a -ar 16000 -ac 1 -c:a pcm_s16le meeting.wav
whisper-cli -m ggml-small.bin -l zh -f meeting.wav -otxt -osrt
```

`-otxt` 輸出純文字 `meeting.wav.txt`，`-osrt` 輸出字幕檔 `meeting.wav.srt`，可以同時給。

## ⏱️ 要等多久？

這次的電腦同時有別的程式佔用 CPU，三個模型的時間不能互相比較，所以不列成表。唯一能說的是下限：在這種狀況下，large-v3-turbo 只用 CPU 轉完 19 分 20 秒的錄音花了 18 分 42 秒，跟錄音差不多長。

我們 2026-08 在 M2 MacBook（8 GB 記憶體）量過同一套程式，音檔是 17.6 秒的中文：

| 模型 | 耗時 | 跟錄音長度相比 | 運算方式 |
|---|---:|---:|---|
| base | 2.54 秒 | 快 6.9 倍 | CPU |
| large-v3-turbo | 11.94 秒 | 快 1.5 倍 | Metal GPU |

照這個速度，一小時錄音用 large-v3-turbo 約 40 分鐘。8 GB 記憶體跑 1.6 GB 的模型沒有問題。

## 🎯 我們的選擇

| 你的需求 | 用哪個 |
|---|---|
| 會議、訪談、字幕，要給人看 | large-v3-turbo |
| 術語很多，記憶體或硬碟有限 | small 加 `--prompt` |
| 只想知道大概在講什麼 | base |

另外兩件事也建議養成習慣：每個專案準備一份術語對照表，轉完批次取代；人名、金額、日期一定回頭聽原音。

需要知道「誰在第幾秒說的」，whisper.cpp 做不到，我們另外測了 [WhisperX 加上分人](/blog/whisperx-word-timestamps-diarization/)。想把公司的會議或客服錄音留在內部處理，可以看[我們的課程與顧問服務](https://yanchen.app/services/)。

## 🧪 想重做這個實驗

- [batch.py](/images/blog/whisper-cpp-local-speech-to-text/bench/batch.py)：分批跑轉錄，中斷可以接著跑。
- [cer.py](/images/blog/whisper-cpp-local-speech-to-text/bench/cer.py)：算字錯率與信賴區間。
- [set.json](/images/blog/whisper-cpp-local-speech-to-text/bench/set.json)：100 段的編號與標準答案。
- [terms.json](/images/blog/whisper-cpp-local-speech-to-text/bench/terms.json)：10 句術語題。
- 三個模型的完整輸出：[base](/images/blog/whisper-cpp-local-speech-to-text/bench/out_base.json)、[small](/images/blog/whisper-cpp-local-speech-to-text/bench/out_small.json)、[large-v3-turbo](/images/blog/whisper-cpp-local-speech-to-text/bench/out_large-v3-turbo.json)。

FLEURS 是普通話朗讀，環境安靜，我們還排除了標準答案含英文或數字的句子。台灣口音、台語夾雜、多人搶話、電話錄音我們都沒有測，錯誤率會比表上高。

## 📚 來源

- [ggml-org/whisper.cpp](https://github.com/ggml-org/whisper.cpp)：MIT，56,413 stars，測試用 v1.9.6 的 Windows 執行檔。2026-12-24 查詢。
- [google/fleurs](https://huggingface.co/datasets/google/fleurs)：`cmn_hans_cn` 測試組，抽 100 段，CC BY 4.0。
- 測試環境：Windows 11、i9-13900KF，全部只用 CPU（`-ng`）。

想用講的直接操控整台電腦，可以看 [Opensky 實測](/blog/opensky-voice-control-computer-windows-test/)：語音在本機轉文字，再交給 ChatGPT 或本機 Ollama 去點按。
