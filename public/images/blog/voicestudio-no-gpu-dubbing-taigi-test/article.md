> **懶人包**
> - 官方就有免費下載：v0.6.2 支援 Windows、Mac、Linux、Android、iPhone／iPad，我整理了一份安裝指引，不用追蹤或留言。
> - 沒有顯卡能用：只用 CPU，從下載到裝好模型約 19 分鐘、占 6.5 GB；算 1 秒中文語音，預設引擎要 2.3 秒，GGUF 版最快 1.4 秒。
> - 單句中文和複製聲音可以用，機器回聽錯字率 2.3%；470 字長文升到 14%。
> - 影片配音跑得完，但 17.5 秒的片子就有數字被聽成別的，發布前要逐句聽。
> - 台語要餵台羅：三句測試，漢字版的意思全部跑掉，台羅版大意都在。
> - 「設計聲音」是關鍵字比對，用繁體字會漏掉條件；沒有台灣口音可選，語氣只有耳語。
> - 預設模型限非商業使用，接案前要換模型。

VoiceStudio 是一套開源配音軟體，能在自己的電腦上做文字轉語音、複製聲音、影片配音和有聲書。我在社群看到一則介紹它的貼文，留言區排著隊要安裝檔，於是把貼文裡的說法逐條查證，再刻意關掉顯卡，只用 CPU 測一輪。

[一週前的那篇](/blog/voicestudio-local-tts-voice-cloning-test/)測的是 v0.6.1，重點在有顯卡時的速度。這篇用 v0.6.2，補上沒顯卡的裝法、影片配音、長文和台語。

## 目錄

- VoiceStudio 去哪下載？
- 貼文講的，哪些成立？
- 沒有顯卡，要裝多久、跑多快？
- 複製聲音和念長文，準不準？
- 影片配音能直接發布嗎？
- 台語能用嗎？
- 設計聲音為什麼漏掉我打的條件？
- 可以拿來接案嗎？
- 踩到的坑與沒測的部分

## VoiceStudio 去哪下載？

官方專案是 [debpalash/VoiceStudio](https://github.com/debpalash/VoiceStudio)。電腦版和 Android 的 APK 都在 [release 頁](https://github.com/debpalash/VoiceStudio/releases/latest)，iPhone 和 iPad 走 App Store。

| 你的裝置 | 拿哪個 | 狀態 |
|---|---|---|
| Windows 10／11 | `win-x64.exe`，或 Microsoft Store | 穩定版 |
| Mac（M 系列） | `mac-arm64.dmg` | 穩定版 |
| Mac（Intel） | `mac-x64.dmg` | 只有介面，語音要連另一台電腦算 |
| Linux x64 | `.AppImage` 或 `.deb` | 穩定版 |
| Android 10 以上 | `android.apk` | 預覽版 |
| iPhone、iPad（iOS 17 以上） | [App Store](https://apps.apple.com/app/id6825961700) | 預覽版 |

Windows 的 0.6.2 安裝檔沒有數位簽章，執行前先核對雜湊值。把安裝檔和同一頁的 `SHA256SUMS.txt` 放在同一個資料夾，用 PowerShell 執行：

```powershell
$f = "VoiceStudio-0.6.2-win-x64.exe"
$want = ((Select-String -Path SHA256SUMS.txt -SimpleMatch $f | Where-Object { $_.Line.EndsWith($f) }).Line -split "\s+")[0]
(Get-FileHash $f -Algorithm SHA256).Hash -eq $want
```

印出 `True` 才安裝。

想交給 AI 裝也行，官方 README 本來就附了一段給 Claude Code、Codex、Cursor 用的提示詞。我加了五個條件，例如下載模型前先報大小和授權。

**下載：[VoiceStudio 安裝指引（Markdown）](/images/blog/voicestudio-no-gpu-dubbing-taigi-test/voicestudio-install.md)**，裡面有下載表、核對指令和可以直接貼上的提示詞。

## 貼文講的，哪些成立？

以下是 2026-12-24 查到的狀態。

| 說法 | 查到或測到的事實 | 判定 |
|---|---|---|
| GitHub 熱門榜第一 | 第三方統計站 Trendshift 的紀錄：9 月 28、29 日是單日第一 | 成立，是單日名次 |
| 星星破 12 萬 | 134,864 顆 | 成立 |
| 能複製聲音 | 用英文樣本複製後念中文，可以 | 成立 |
| 能幫影片配音 | 流程跑得完，中文成品回聽有錯 | 部分成立 |
| 能念整本書 | 有長文功能；我只測到 470 字、三章 | 功能存在，整本沒測 |
| 支援 646 種語言 | 底層模型的語言表列了 646 種，訓練時數差很多 | 部分成立 |
| 打一句年齡、口音、語氣就生出新聲音 | 年齡可以，口音選項有限，語氣只有耳語 | 部分成立 |
| 電腦手機五個平台都能裝 | 都有安裝檔；手機是預覽版 | 成立，有條件 |
| 不用獨立顯卡 | 只用 CPU 能跑完全部測試 | 成立，但比較慢 |

熱門榜那一條要更正：我在上一篇寫「查無來源」，這次在第三方統計站找到了紀錄。

646 種語言要看底下的時數。模型的[語言表](https://github.com/k2-fsa/OmniVoice/blob/master/docs/languages.md)寫中文有 111,343 小時訓練資料，閩南語只有 17.55 小時。VoiceStudio 自己的比較文件也寫明，冷門語言的品質沒有第三方驗證過。

## 沒有顯卡，要裝多久、跑多快？

測試機是 Windows 11、i9-13900KF。我強制它只用 CPU，程式回報的裝置也是 `cpu`。

| 步驟 | 花費時間 | 占用空間 |
|---|---:|---:|
| 下載安裝檔 | 36 秒 | 169 MB |
| 安裝程式 | 45 秒 | 583 MB |
| 建立 CPU 執行環境 | 6 分 51 秒 | 約 1.9 GB |
| 下載「快速」模型套件 | 10 分 44 秒 | 約 4 GB |
| **合計** | **約 19 分鐘** | **約 6.5 GB** |

上一篇的顯卡版占 13 GB，CPU 版大約一半。下載時間跟網速有關，當時電腦也在跑別的下載。

![VoiceStudio 模型套件畫面，選「快速」時列出三個模型，標示需下載 3.2 GB](/images/blog/voicestudio-no-gpu-dubbing-taigi-test/model-pack-fast.png)

畫面標示 3.2 GB，我實際下載了 3.87 GB。

速度用同一句 48 個字的中文測，成品約 9 秒，每組跑三次取中位數：

| 引擎 | 步數 | 計算時間 | 算 1 秒語音要 |
|---|---:|---:|---:|
| 預設引擎（裝完就是這組） | 8 | 21.4 秒 | 2.3 秒 |
| 預設引擎 | 16 | 40.8 秒 | 4.3 秒 |
| GGUF Q4 | 8 | 13.1 秒 | 1.4 秒 |
| GGUF Q4 | 16 | 22.2 秒 | 2.4 秒 |

GGUF 是壓縮過的模型格式，權重約 660 MB。我直接呼叫 App 內附的 GGUF 執行檔來測，時間包含每次重新載入模型。四組的機器回聽錯字率都是 2.3%，所以**沒有顯卡就先試 GGUF 版**，在設定的模型頁可以切換。測試時電腦同時有其他工作，數字可能偏慢。

記憶體也要留意。跑完包含長文的一輪測試後，預設引擎的背景程式占了 9.1 GB。

試聽：[預設 8 步](/images/blog/voicestudio-no-gpu-dubbing-taigi-test/samples/01-default-8steps.mp3)、[預設 16 步](/images/blog/voicestudio-no-gpu-dubbing-taigi-test/samples/02-default-16steps.mp3)、[GGUF 16 步](/images/blog/voicestudio-no-gpu-dubbing-taigi-test/samples/03-gguf-q4-16steps.mp3)

## 複製聲音和念長文，準不準？

我沒有用任何真人錄音。複製用的樣本，是先讓 VoiceStudio 自己生出一段 5.4 秒的英國腔女聲，再拿那段聲音念中文。

準確度的量法是把成品交給 Whisper 轉回文字，和原稿比對，算錯字率。它量得出咬字，量不出像不像、好不好聽。

| 測試 | 語音長度 | 計算時間 | 錯字率 |
|---|---:|---:|---:|
| 複製聲音念中文 | 8.5 秒 | 33.5 秒 | 2.3% |
| 三章短篇故事，470 字 | 92.4 秒 | 6 分 37 秒 | 14.0% |

長文的錯字率明顯比單句高。照這個速度，在這台電腦上算一小時的有聲書大約要 4.3 小時，算完還得校對。

試聽：[英文樣本](/images/blog/voicestudio-no-gpu-dubbing-taigi-test/samples/04-clone-reference-en.mp3)、[複製後念中文](/images/blog/voicestudio-no-gpu-dubbing-taigi-test/samples/05-clone-result-zh.mp3)、[三章故事](/images/blog/voicestudio-no-gpu-dubbing-taigi-test/samples/08-long-story.mp3)

## 影片配音能直接發布嗎？

這次的結果不行，要先逐句聽過。

我做了一支 17.5 秒的英文咖啡教學短片，畫面是投影片，旁白也是合成的。流程分四步：

| 步驟 | 時間 | 結果 |
|---|---:|---|
| 英文轉文字 | 11.5 秒 | 全對 |
| 內建離線翻譯（Argos） | 5.8 秒 | 「悶蒸」翻成「开花时间」，只有簡體 |
| 換成我寫的中文，產生語音 | 94.9 秒 | 三段都塞得進原本的時間 |
| 合成影片 | 0.7 秒 | 正常輸出 |

問題在成品的咬字。「接著磨二十克豆子」被聽成「二十顆」，「悶蒸三十秒」聽成「四十秒」，整支錯字率 32.8%。我把步數從 8 調到 16 再跑一次，產生語音拉長到 162 秒，錯字率是 37.9%，沒有改善。

回聽程式本身也會聽錯，所以這個數字不等於念錯的比例。但教學影片的數字只要錯一個，步驟就錯了。翻譯這一關，建議自己貼上校對過的繁體中文。

看影片：[英文原片](/images/blog/voicestudio-no-gpu-dubbing-taigi-test/samples/09-source-en.mp4)、[中文配音版](/images/blog/voicestudio-no-gpu-dubbing-taigi-test/samples/09-dubbed-zh.mp4)

## 台語能用嗎？

可以試，前提是輸入台羅拼音。我拿三句台語，各用漢字和台羅生成一次（GGUF、16 步），再用聽得懂台語的 Breeze-ASR-26 轉成華語，看意思對不對。

| 原句 | 輸入漢字，聽出來是 | 輸入台羅，聽出來是 |
|---|---|---|
| 阿母佇灶跤煮飯，阿爸佇客廳看電視 | 我去找高菊粉 把話客聽上電視 | 阿母在廚房煮飯 阿爸在客廳看針 |
| 明仔載會落雨，你出門愛會記得紮雨傘 | 明知這些為老鷹 卻不學其他多餘的 | 你若知道會下雨 你就記得帶雨傘 |
| 逐家好，今仔日天氣真好，咱做伙來去公園行行咧，才閣去食一碗蚵仔麵線 | 就家和感慨的天氣真好 咱們就扶來回公園和巷內…… | 大家好 今天天氣很好 我們一起去公園走走…… |

漢字版三句都不成句。台羅版三句的大意都在，細節仍有錯。

台羅是用[意傳科技](https://suisiann.ithuan.tw/)的工具轉的。同樣三句改用意傳自己的台語合成，辨識出來的意思三句全對。要做台語內容，我會先選專門的台語引擎，之前寫過[台語 TTS 做影片的紀錄](/blog/taigi-tts-ai-video-mazu-comfyui-wan22/)。

試聽第二句「明仔載會落雨」：[漢字版](/images/blog/voicestudio-no-gpu-dubbing-taigi-test/samples/10-taigi-t3-hanzi.mp3)、[台羅版](/images/blog/voicestudio-no-gpu-dubbing-taigi-test/samples/10-taigi-t3-tailo.mp3)

## 設計聲音為什麼漏掉我打的條件？

因為「描述你想要的聲音」那一格是拿固定詞表比對，背後沒有模型在理解句子。原始碼 `describe_voice.py` 開頭就這樣寫。

| 輸入 | 認得 | 漏掉 |
|---|---|---|
| 30 歲台灣女生，台灣口音，語氣溫柔 | 女 | 30 歲、台灣口音、語氣溫柔 |
| 中年男性，低音調，四川話（繁體） | 男、中年 | 低音調、四川話 |
| 中年男性，低音调，四川话（簡體） | 全部 | 無 |
| an elderly British man, deep voice, angry tone | 男、老年、低音、英國腔 | angry tone |

![同一句描述用繁體輸入時出現「無法辨識」低音調和四川話，改用簡體後全部套用](/images/blog/voicestudio-no-gpu-dubbing-taigi-test/design-trad-vs-simp.png)

左圖「詳情」裡的低音調是 App 原本的預設值，不是從那句話讀到的。

口音只有 10 種英語口音和 12 種中國方言，沒有台灣口音；語氣只有耳語。繁體使用者有兩個做法：描述改打簡體，或直接展開「詳情」用選的。

試聽：[繁體描述](/images/blog/voicestudio-no-gpu-dubbing-taigi-test/samples/06-design-traditional.mp3)、[簡體描述，套用四川話](/images/blog/voicestudio-no-gpu-dubbing-taigi-test/samples/07-design-simplified.mp3)

## 可以拿來接案嗎？

用預設模型不行。程式是 AGPL-3.0，但預設語音模型 OmniVoice 的權重是 CC-BY-NC，只限非商業用途。第一次產生語音前，App 會跳出這個畫面：

![VoiceStudio 授權視窗，OmniVoice 標示僅限個人與研究使用](/images/blog/voicestudio-no-gpu-dubbing-taigi-test/license-dialog.png)

要用在收費的工作，先換成授權允許商用的模型，並讀過那個模型的條款。複製聲音只用自己的，或已經取得本人同意的。

## 踩到的坑與沒測的部分

踩到的坑：

- 內建的 Argos 翻譯沒有繁體中文，要繁體得另外下載 2.4 GB 的 NLLB，或自己貼譯文。
- 介面有繁體中文，但翻譯有錯，性別的「Auto」變成「汽車」。
- 裝完「快速」套件後預設是 8 步。看到別人的速度數字，先問步數再比較。

沒測的部分：手機版、Mac、Linux、整本書，以及可商用的替代模型。口音自不自然，機器回聽答不出來，請直接聽樣本。

留言區我未登入只看得到 21 位留言者，其中 17 位只留下要安裝檔的關鍵字。另外有兩個實際的問題，答案都是可以：iPad 能裝，台灣 App Store 就有；中文介面也有，這次安裝自動顯示繁體中文。

## 常見問題

**VoiceStudio 要錢嗎？** 桌面版和手機版都能免費下載，這次測試沒有付費。

**電腦要留多少空間？** Windows 官方文件寫約 10 GB。我的 CPU 版加「快速」套件用了約 6.5 GB。

**沒有顯卡該選哪個引擎？** 先試 GGUF。這次測到的速度比預設引擎快，回聽錯字率相同。

**台語要怎麼輸入？** 先把漢字轉成台羅再貼進去，產生後找會講台語的人聽過。

## 延伸資源

- [VoiceStudio 官方專案](https://github.com/debpalash/VoiceStudio)
- [給 AI 代理人的官方安裝文件](https://github.com/debpalash/VoiceStudio/blob/main/docs/install/agent.md)
- [OmniVoice 底層模型](https://github.com/k2-fsa/OmniVoice)
- [VoiceStudio v0.6.1 顯卡實測](/blog/voicestudio-local-tts-voice-cloning-test/)

本文音檔與影片都由 AI 產生，沒有真人聲音，使用 CC-BY-NC 授權的 OmniVoice 模型，僅供試聽比較，請勿商用。

想把配音、字幕或影片流程接進自己的工作，可以看[合作服務](https://yanchen.app/services/)。
