> **懶人包**
> - anarlog 是開源的本機 AI 會議筆記，MIT 授權，自己裝、自己選模型，不派機器人進會議。macOS 是正式版，Windows 和 Linux 還是 beta。
> - 我們在 Windows 上用 93 秒的合成會議實測。內建轉錄只用 CPU，最小的 tiny 模型轉了 292 秒，錯誤率 29%。
> - 一段語音 30 秒沒轉完就會失敗。small 和 large-v3-turbo 每段要 37 秒和 190 秒，在這台電腦上不能用。
> - 用一支小程式把轉錄交給 RTX 4070，同一場會議 10.4 秒轉完，錯誤率 8.8%。程式放在文末可以下載。
> - 摘要也有一個看不見的上限：約 25 分鐘的會議丟給 Ollama 預設設定，開頭講的 9 條結論全部消失，畫面不會報錯。把上下文調大後，找回 6 到 8 條。

開會錄音很敏感。預算、人事、客戶名稱都在裡面，不一定能傳到別人的伺服器。anarlog 的做法是把錄音、逐字稿、摘要都留在自己的電腦。

我們想知道的是：台灣常見的中英夾雜會議，它在一般 Windows 電腦上轉得準嗎？摘要能信嗎？所以把它裝起來，從錄音一路測到摘要。

## anarlog 是什麼？

[anarlog](https://github.com/fastrepl/anarlog) 是 Fastrepl 公司做的桌面筆記軟體，定位是 Granola 的開源替代品。它以前叫 Hyprnote，後來改名 char，現在叫 anarlog。

| 項目 | 2026-12-26 查到的狀況 |
|---|---|
| 授權 | MIT，`enterprise/` 資料夾另用商業授權 |
| 熱度 | 14,566 顆星、1,070 個 fork |
| 版本 | 2.0.22，12 月幾乎每幾天就出一版 |
| 平台 | macOS 15 以上是正式版，Windows 10／11 和 Linux 是 beta |
| 技術 | Rust 原生程式，資料存在本機 SQLite |
| 轉錄 | 內建 Whisper、雲端服務，或自己接相容的轉錄服務 |
| 摘要 | Ollama、LM Studio 等本機模型，或雲端模型 |

它直接錄電腦的聲音，所以會議裡不會多一個機器人。邊開會邊出字幕的本機模型只支援 Apple Silicon 的 Mac。Windows 的內建 Whisper 要等錄完才開始轉。

## 我們怎麼測？

先寫一份 18 句的虛構會議，內容是訂位系統改版，三個人開會。再用語音合成做成錄音，沒有用到任何真人聲音。

四種版本的講稿內容相同，只換語言：

- 全中文
- 句子裡夾英文，例如「先加 Redis cache」
- 其中一人整句講英文，另外兩人中文夾英文
- 全英文

講稿裡埋了 9 條結論，例如「上線日從 1 月 15 日改成 1 月 22 日」「快取由志明負責，1 月 8 日前完成」。最後數摘要寫對幾條。

電腦是 i9-13900KF 加 RTX 4070 12GB，anarlog 用 2.0.22。測試時電腦還有其他工作在跑，CPU 約有一半被占用。

## 內建轉錄有多慢？

我們把一段 2.7 秒的語音，用四種內建模型各轉幾次：

| 內建模型 | 只設中文 | 中文加英文 | 能不能用 |
|---|---:|---:|---|
| tiny | 5.0 秒 | 22.5 秒 | 可以 |
| base | 10.4 秒 | 48.6 秒 | 只設中文才可以 |
| small | 37.3 秒 | 174.6 秒 | 會失敗 |
| large-v3-turbo | 190.0 秒 | 沒有量 | 會失敗 |

anarlog 的程式裡寫死一條規則：30 秒內沒有新結果，就當作失敗。我們在介面上用 large-v3-turbo 轉整場會議，31 秒後就跳出失敗。表格裡超過 30 秒的組合，都是用這條規則判定的。

我們在原始碼裡看到三個拖慢速度的地方：

1. **沒有用到顯卡。** 專案只替 macOS 開啟顯卡加速。Windows 的執行檔裡找不到 CUDA 或 Vulkan。
2. **切得很碎。** 停頓 150 毫秒就切一段，93 秒的會議被切成 49 段。Whisper 每段都要跑完一個 30 秒長的視窗，段越短越浪費。
3. **多設一種語言，每段就多猜一次。** 這個猜語言的步驟只用一個執行緒，tiny 每段因此多花約 17 秒。

不過這三點解釋不了全部。我們拿官方的 whisper.cpp 1.8.4，用同一個模型檔、同一段語音、同樣只用 CPU，tiny 只要 0.5 秒，large-v3-turbo 是 16 秒。同樣的模型，在 anarlog 裡慢了約 10 倍，真正的原因我們沒有找到。

整場會議用 tiny 轉完花了 292 秒，是錄音長度的 3 倍。照這個比例，一小時的會議要等 3 小時。

## 逐字稿準嗎？

tiny 聽得懂大意，但關鍵詞錯很多：

| 講稿 | 內建 tiny 聽成 |
|---|---|
| 訂位系統的 release 時間 | 定為系統的《瑞士間》 |
| 420 毫秒 | 420mm |
| 降到 180 毫秒 | 降到 18% 好秒 |
| cache 這件事志明負責 | 卡射件事致名負責 |
| auto shutdown | 阿投 殺檔 |

錯誤率 29%，44 個英文詞只留下 22 個。換成全中文的會議，錯誤率是 14.5%。anarlog 有詞彙表可以填人名和術語，但內建 Whisper 這條路沒有把詞彙表交給模型。

## 怎麼讓 anarlog 用顯卡轉錄？

anarlog 可以接「Custom」轉錄服務，格式跟 Deepgram 相同。我們寫了一支約百行的 Python 程式，在本機開一個這種格式的服務，後面用 faster-whisper 跑顯卡。

![anarlog 用顯卡轉出的中英夾雜逐字稿，三個人的發言都標成 You](/images/blog/anarlog-chinese-meeting-notes-test/transcript.png)

安裝步驟：

1. 安裝套件。

   ```bash
   pip install faster-whisper opencc-python-reimplemented
   ```

2. 下載 [gpu_stt_server.py](/images/blog/anarlog-chinese-meeting-notes-test/lab/gpu_stt_server.py)，執行它。第一次會下載模型。

   ```bash
   python gpu_stt_server.py
   ```

3. 看到 `ready http://127.0.0.1:9010/v1` 之後，打開 anarlog 的 Settings → Voice，選 Custom。Base URL 填 `http://127.0.0.1:9010/v1`，模型填 `large-v3-turbo`。

4. 把人名和專有名詞加進 Settings → Voice → Vocabulary。這支程式會把它們交給 Whisper。

同一場 93 秒的會議，從介面匯入到轉完是 10.4 秒，顯存多用約 2.5GB。這支服務只聽本機、沒有密碼，不要開放到網路上。

### 詞彙表會讓整句英文消失

一開始我們把整場錄音直接丟給模型，再附上詞彙表。中文夾英文的會議變準了，但有人整句講英文的那場，錯誤率反而從 4.9% 跳到 21.0%，好幾句英文整句不見。

後來改成先照停頓切句，每句先判斷是中文還是英文，只有中文句才帶詞彙表：

| 轉法 | 全中文 | 句內夾英文 | 有人整句英文 | 全英文 |
|---|---:|---:|---:|---:|
| 整段直接轉 | 2.5% | 9.5% | 4.9% | 1.8% |
| 整段轉＋詞彙表 | 1.6% | 7.3% | **21.0%** | 1.8% |
| 逐句轉＋詞彙表 | 2.7% | 8.8% | 3.9% | 2.1% |

我們選第三種。它不是每一格都最好，但沒有哪一場會掉整句話。會議紀錄錯一個字還看得出來，少一句話沒有人會發現。

它也不完美。「我們答應客戶 200 毫秒以內」這句在夾英文的版本還是漏了，cache 有一次聽成 Cash。

## 摘要能信嗎？

摘要用 Ollama 的本機模型寫。我們錄下 anarlog 實際送出的提示詞，原封不動重播，每個組合跑 3 次：

| 逐字稿來源 | 摘要模型 | 三次寫對幾條（滿分 9） | 平均秒數 |
|---|---|---|---:|
| 顯卡 large-v3-turbo | gemma3:4b | 9、8、8 | 3.1 |
| 顯卡 large-v3-turbo | gemma3:12b | 6、7、7 | 8.3 |
| 顯卡 large-v3-turbo | qwen3:4b | 6、6、8 | 32.1 |
| 內建 tiny | gemma3:4b | 5、4、7 | 3.7 |
| 內建 tiny | gemma3:12b | 7、8、6 | 9.6 |

![anarlog 用本機模型寫出的會議摘要，志明和 Emma 的期限都寫對了](/images/blog/anarlog-chinese-meeting-notes-test/summary.png)

逐字稿夠準時，小模型就夠用。12b 沒有寫得比較完整，3 次裡有 2 次漏掉下次開會時間。

逐字稿很糟時，錯字會變成看起來很正常的句子。gemma3:4b 看到「阿投 殺檔」，寫成「由阿投協助殺檔」。gemma3:12b 猜回了多數內容，有一次卻把 Emma 的設計稿寫成雅婷負責，還把「整晚沒關機」寫成「整夜關閉」。

這種錯比亂碼危險，因為讀起來很通順。**摘要裡的人名、日期、金額，要回頭對錄音。**

還有一個和模型無關的限制。anarlog 內建的語者分離在這場三人會議只分出兩個人，而且匯入的錄音每一句都標成「You」。模型看不到是誰說的，只能靠內容猜。逐字稿裡可以手動改名字。

## 會議一長，摘要為什麼會漏掉開頭？

93 秒的會議太短，看不出這個問題。我們把同一份逐字稿放在最前面，後面補上其他議題，湊成約 25 分鐘，再請 gemma3:4b 寫摘要：

| 9 條結論的位置 | Ollama 預設（4096） | 調成 16384 |
|---|---|---|
| 會議開頭 | 0、0、0 | 6、8、7 |
| 會議結尾 | 4、4、8 | 6、7、7 |

Ollama 一次能讀的長度叫上下文，在這張 12GB 顯卡上預設是 4,096 token。anarlog 沒有告訴它要開多大，超過的部分就被丟掉。這場會議有 8,939 token，模型只讀到 2,051。

Ollama 照樣回傳成功，anarlog 也照樣顯示摘要。有一個線索可以看：被丟掉的還包括「請用中文寫」的指示，所以 6 次被截斷的摘要全部變成英文。**看到摘要突然變英文，先懷疑會議太長被截斷了。**

照測試會議的說話速度換算，預設值大約只放得下 6 分鐘的會議。修法是建一個上下文比較大的版本。先存一個叫 `Modelfile` 的文字檔：

```text
FROM gemma3:4b
PARAMETER num_ctx 16384
```

再執行這行，然後到 anarlog 把摘要模型改成 `gemma3-16k`：

```bash
ollama create gemma3-16k -f Modelfile
```

16,384 約可放 45 分鐘。gemma3:4b 調大之後，顯存只從 2.7GB 增加到 2.9GB。

## 用你的會議長度試算

我們把數據做成[互動頁](/images/blog/anarlog-chinese-meeting-notes-test/lab/index.html)，可以做四件事：

- 拉會議長度，看每種內建模型要等多久、會不會失敗。
- 一邊聽合成錄音，一邊看逐字稿錯在哪裡。
- 看每次摘要漏了哪幾條結論。
- 算你的會議會不會被 Ollama 截斷。

## 安裝前要知道的事

- **先關資料回傳。** 使用統計和錯誤回報預設是開的，在 Settings → Privacy and data 可以關掉。
- **介面只有簡體中文。** 摘要語言設成中文後，這次拿到的摘要是繁體。
- **官方文件對 Windows 的說法不一致。** README 說 Windows 有內建 Whisper，說明頁說沒有。2.0.22 實際上有。
- **命令列匯入錄音目前不能用。** 我們執行 `anarlog-cli meetings import`，它一直要求先開啟新版桌面程式，但程式已經開著。
- **沒有資安認證。** 專案自己寫明沒有 SOC 2、ISO 27001、HIPAA。公司要用，先請資安看過。
- **錄音前先告知與會者。** 會議裡沒有機器人，別人不一定知道你在錄。

## 該不該裝？

| 你的情況 | 建議 |
|---|---|
| Apple Silicon 的 Mac | 值得試。它是正式版，也有顯卡加速，但這次沒有在 Mac 上實測 |
| Windows，有 NVIDIA 顯卡 | 可以用，要接上面那支顯卡程式，並調大 Ollama 上下文 |
| Windows，沒有顯卡 | 先不要用內建轉錄開長會，一小時要等 3 小時以上 |
| 會議內容可以上雲 | 接雲端轉錄服務最省事，但錄音會離開你的電腦 |

只想把錄音轉成文字、不需要筆記軟體，可以直接用 [whisper.cpp](https://yanchen.app/blog/whisper-cpp-local-speech-to-text/)。需要分辨誰在說話，看 [WhisperX 的語者分離](https://yanchen.app/blog/whisperx-word-timestamps-diarization/)。

## 常見問題

### anarlog 免費嗎？

本機功能免費，程式碼是 MIT 授權。雲端轉錄、排程自動錄音、自訂範本要付費，Pro 方案每月 14 美元。不訂也能錄音、本機轉錄、寫摘要。

### anarlog 支援中文嗎？

支援。介面有簡體中文，轉錄和摘要都能設中文。內建小模型的中英夾雜準確度不夠，這次錯誤率是 29%。

### 沒有網路可以用嗎？

模型下載好之後可以。這次的轉錄和摘要都在本機跑，沒有用到雲端帳號。

### 摘要為什麼變成英文？

先檢查會議長度。超過 Ollama 的上下文，中文指示會被一起截掉。把上下文調大，再重新產生一次。

## 把會議紀錄留在公司裡

工具裝起來只要幾分鐘。花時間的是確認它聽得懂你們的術語、長會議不會漏、摘要錯了有人發現。

我們可以用你們的會議型態做同樣的測試，再把轉錄、摘要和檢查流程接進公司內部環境。合作方式看[服務頁](https://yanchen.app/services/)。

## 資料來源與限制

- 題目來自 [cloudriverisland 在 Threads 整理的 GitHub 每週熱門專案](https://www.threads.com/@cloudriverisland/post/DhWvSFcFZLY)。文中說法都另外查證過。
- 專案資訊：[anarlog 原始碼與 README](https://github.com/fastrepl/anarlog)、[授權說明](https://github.com/fastrepl/anarlog/blob/main/LICENSING.md)、[說明頁](https://docs.anarlog.so/help)、[離線使用](https://docs.anarlog.so/offline)、[資料與隱私](https://docs.anarlog.so/data-and-privacy)。
- 對照工具：[whisper.cpp](https://github.com/ggml-org/whisper.cpp)、[faster-whisper](https://github.com/SYSTRAN/faster-whisper)。
- 可下載：[原始結果](/images/blog/anarlog-chinese-meeting-notes-test/lab/results.json)、[重現步驟與腳本](/images/blog/anarlog-chinese-meeting-notes-test/lab/README.md)。
- 語音是合成的，比真實會議乾淨，沒有搶話、回音和遠處收音。其中一位男聲用中國口音，因為測試當時台灣男聲無法合成。真實會議的錯誤率可能更高。
- 內建轉錄只有 tiny 跑完整場，各跑 1 次；base 只量了單段速度。
- 只在一台 Windows 電腦上測。長會議是補上其他議題湊成的，不是真實的長會議。
