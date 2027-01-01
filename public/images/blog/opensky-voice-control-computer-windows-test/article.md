> **懶人包**
> - Opensky 是 MIT 授權的開源桌面 agent，看主螢幕截圖再替你點按、打字、捲動，支援 macOS、Windows、Linux；我在 Windows 裝的是 0.9.1，官方 Setup.exe 的 SHA256 與 SHA256SUMS 一致，簽章是 Monstar Lab。
> - 內建指令不經過 AI：「打開計算機」2.1 秒、「打開瀏覽器」0.7 秒、「向下捲動」0.7 秒；其他句子交給 AI 看截圖，ChatGPT 路線 Google 搜尋 25.8 秒、計算機算 123×45 花 54.8 秒得到 5,535。
> - 離線路線接 Ollama 的 qwen3-vl 8B，顯存約 5.9 GB，但冷載入要 4 分 19 秒，超過 Opensky 約 60 秒的連線測試，要先手動預載；GPU 被別的程式占用時一步要等 80～90 秒，直接逾時。
> - 三個坑：只有固定的中文句型會走內建指令、它只看主螢幕（視窗在第二螢幕就點不到）、離線模型怕冷載入和搶 GPU。
> - 這次語音沒測成：設定精靈試音一直收不到聲音，所有測試都是打字下指令。

Opensky 是一套開源工具，主打「用講的操控電腦」。我想知道的是：在一台普通的 Windows 桌機上，它能不能真的幫我開程式、搜尋、算數，兩條 AI 路線差多少。

下面是我在家用電腦（Windows 11、RTX 4070 12GB、兩台螢幕）上裝 0.9.1、跑 5 項任務的紀錄。先講清楚一件事：**這次全部用打字下指令**。設定精靈試音時一直顯示「還沒有聽到聲音」，我沒有排除麥克風問題，所以文章裡的實測數字都不包含語音辨識。

## Opensky 是什麼？

[Opensky](https://github.com/saadkamal/opensky) 是 Saad Kamal 在 2026-12-14 建立的 GitHub 專案，MIT 授權。README 的定位是「OpenAI Skydive 的開源替代品」：你講一句話或打一句話，它截主螢幕的圖、交給你選的 AI 判斷，再用自己的藍色游標去點、打字、捲動。

它的資料流是這樣：

```kroki:mermaid
flowchart LR
  A[你講或打一句話] --> B{符合內建指令?}
  B -- 是 --> C[本機直接執行<br/>不截圖、不問 AI]
  B -- 否 --> D[截主螢幕]
  D --> E[ChatGPT 或<br/>本機 Ollama]
  E --> F[點按、打字、捲動]
```

這個分流是 Opensky 最值得理解的設計。「向下捲動」這種固定動作在本機就做完，不花錢也不用等；「在 Google 搜尋某個字」這種要看畫面才知道往哪點的任務，才送給 AI。README 列的 AI 來源包含 ChatGPT（用你的方案）、Gemini、OpenRouter 等 API 金鑰，以及任何相容 OpenAI API 的伺服器（Ollama、LM Studio、vLLM）。

![Opensky 設定精靈第一頁，標題寫著用聲音操作電腦](/images/blog/opensky-voice-control-computer-windows-test/setup-welcome.png)

## 適合誰用？

照這次實測的結果，我會這樣分：

| 情境 | 適不適合 | 原因 |
|---|---|---|
| 想用口語叫出計算機、瀏覽器、捲動頁面 | 適合 | 內建指令 0.7～2 秒，不用 AI |
| 已經有 ChatGPT 方案，想讓 AI 幫忙點一兩步 | 可以試 | 實測兩個任務都成功，但一個任務要 25～55 秒 |
| 在意隱私、想全離線 | 要有心理準備 | 能跑，但要先預載模型，GPU 不能被別的程式占用 |
| 雙螢幕、常把工作視窗放副螢幕 | 不適合 | 它只看主螢幕 |
| 想要它代你處理付款、送出表單 | 不建議 | 這類動作它會先問你，而且速度比自己點慢很多 |

## Windows 怎麼安裝？要驗雜湊嗎？

官方 release 頁有 Windows 安裝檔與可攜版 ZIP，並附一份 `SHA256SUMS`。我裝的是 0.9.1，下載後先比對雜湊、再看簽章：

```powershell
# 計算安裝檔雜湊，和 release 頁的 SHA256SUMS 比對
Get-FileHash .\Opensky-0.9.1-win-x64-Setup.exe -Algorithm SHA256

# 檢查程式碼簽章
Get-AuthenticodeSignature "$env:LOCALAPPDATA\Programs\opensky\Opensky.exe" |
  Select-Object Status, @{n='Signer';e={$_.SignerCertificate.Subject}}
```

我這台的結果：

| 項目 | 結果 |
|---|---|
| 安裝檔 SHA256 | `08effd233b605e41964dcc3607eefe059487227ce4e99a3cc470ad7325a40d0a`，與 SHA256SUMS 一致 |
| 簽章狀態 | Valid |
| 簽署者 | CN=Monstar Lab Pte Ltd（新加坡） |
| 安裝位置 | `%LOCALAPPDATA%\Programs\opensky` |

安裝完開啟後是設定精靈：選介面、試麥克風、選 AI。叫出輸入列的預設快捷鍵是 **Ctrl + Space**，要停下來按 **Esc** 或說「Stop」。

**版本提醒**：我測完當天（2026-12-18），官方又發了 0.9.2，release notes 說修正了 Windows 上常被誤判成「你接手了」而暫停的問題。已裝 0.9.1 的人不用做事，它會在一天內自己更新、關閉時安裝。2026-12-27 再查，最新版是 0.9.18。下面的數字都是 0.9.1 的。

![設定精靈的麥克風試音頁，畫面寫著還沒有聽到聲音](/images/blog/opensky-voice-control-computer-windows-test/setup-mic-no-sound.png)

上圖就是我卡住的地方。我的電腦有兩個麥克風裝置，試音一直沒收到聲音，我選了「略過」，後面全部改用打字。

## ChatGPT 路線和離線路線差在哪？

設定精靈的「選擇你的 AI」有四個選項：使用 ChatGPT、保留在這台電腦上（內建 1.9 GB 模型）、使用 API 金鑰、連接你自己的伺服器。我測了兩條：ChatGPT（透過 Codex 登入），以及「連接你自己的伺服器」接本機 Ollama。

![設定精靈選擇 AI 頁，左邊是使用 ChatGPT，右邊是保留在這台電腦上、API 金鑰與自己的伺服器](/images/blog/opensky-voice-control-computer-windows-test/setup-choose-ai.png)

| | ChatGPT（透過 Codex） | 離線（Ollama） |
|---|---|---|
| 模型 | ChatGPT，用已登入的 Codex 帳號 | `qwen3-vl:8b-instruct`（Q4_K_M） |
| 費用 | 算進 ChatGPT 方案用量 | 免費 |
| 截圖去哪 | 送到 ChatGPT | 只在本機 |
| 顯存 | 不用 | 約 5.9 GB（RTX 4070 12GB） |
| 連線 | 約 1 秒連上 | 冷載入 4 分 19 秒，Opensky 只等約 60 秒 |
| 速度 | 一個任務 25～55 秒 | GPU 空閒時一步約 2 秒；GPU 被占用時 80～90 秒逾時 |
| 這次成功率 | 2 個任務都成功 | 1 個開始執行後停下發問、1 個逾時 |

接 Ollama 時，Opensky 的設定頁會寫「你的螢幕和請求只會傳送到此位址，語音保留在這台電腦上」。我用的是 Ollama 0.40.24，舊版 0.23.2 拉不到 qwen3-vl，先升級才裝得上。

![連接你自己的伺服器頁，網址填 http://localhost:11434/v1，正在測試連線](/images/blog/opensky-voice-control-computer-windows-test/setup-own-server-ollama.png)

要注意，設定精靈裡的「保留在這台電腦上」用的是 README 寫的 Qwen3-VL 2B（下載 1.9 GB），跟我接 Ollama 跑 8B 是兩件事。我這次沒測內建的 2B 選項。

## 5 項實測結果

全部用打字下指令，耗時取自當次的實測紀錄。

| # | 指令 | 路線 | 結果 | 耗時 |
|---|---|---|---|---|
| 1 | 打開計算機 | 內建指令 | 計算機開啟 | 2.1 秒 |
| 2a | 打開記事本，打一句：你好，我是 Opensky | 離線 Ollama 8B | 開了記事本、開始打字，接著停下來發問；沒人回應，24 秒後自動取消 | 9.6 秒開始等確認 |
| 2b | 在計算機上算 123 乘以 45 | 離線 Ollama 8B | GPU 被另一個程式占用，約 90 秒逾時 | — |
| 2c | 在計算機上算 123 乘以 45 | ChatGPT | 計算機顯示 5,535，AI 回報已確認 | 54.8 秒 |
| 3 | 打開瀏覽器 | 內建指令 | 預設瀏覽器開了 Google 分頁 | 0.7 秒 |
| 4 | 在 Google 視窗搜尋 Opensky 語音控制電腦 | ChatGPT | 出現搜尋結果（第一次失敗，原因見下一段） | 25.8 秒 |
| 5 | 向下捲動 | 內建指令 | 搜尋結果頁往下捲 | 0.7 秒 |

ChatGPT 路線算 123×45 的結果：

![Windows 小算盤顯示 123 × 45 = 5,535，是 Opensky 透過 ChatGPT 路線自己按出來的](/images/blog/opensky-voice-control-computer-windows-test/test-calculator-chatgpt-5535.png)

ChatGPT 路線在 Google 輸入關鍵字並搜尋的結果：

![Google 搜尋框裡是 Opensky 語音控制電腦，下方出現搜尋結果](/images/blog/opensky-voice-control-computer-windows-test/test-google-search-chatgpt.png)

離線路線的記事本任務停在這裡。Opensky 打到一半跳出確認問題，我沒有回應，它等 24 秒後自己取消：

![Opensky 輸入列顯示沒有回應，Opensky 已停止，會等待 24 秒然後為安全起見取消](/images/blog/opensky-voice-control-computer-windows-test/test-notepad-paused-24s.png)

24 秒自動取消是它的安全設計：要確認的動作沒人回應就當作拒絕。付款、送出、刪除、安裝前它都會先問。

## 實測踩到的三個坑

### 坑一：中文只有固定句型會走內建指令

0.7 秒和 25 秒的差別，取決於你那句話有沒有對上內建指令。官方 [commands 文件](https://github.com/saadkamal/opensky/blob/main/docs/commands.md) 寫明，**Settings → Voice → Language** 設成 Automatic 或 Chinese 時，簡體和繁體的指令都認。我實測會走本機的句子：

| 想做 | 可以說 |
|---|---|
| 往下捲 | 向下捲動、向下滾動、往下捲動 |
| 往上捲 | 向上捲動、向上滾動、往上捲動 |
| 再捲一點 | 再捲動一點 |
| 開計算機 | 打開計算機、打開計算器、開啟計算機 |
| 開瀏覽器 | 打開瀏覽器、開啟瀏覽器 |
| 按方向鍵 | 按向左鍵 |

換個說法，例如「幫我把頁面往下拉」，就可能被送去 AI，等 25 秒以上。要交給 AI 的句子，我的經驗是**一句講一件事，講清楚在哪個視窗**：「在 Google 視窗搜尋 X」「在計算機上算 123 乘以 45」這兩句都一次成功。

### 坑二：它只看主螢幕

第 4 項第一次失敗，畫面顯示「Windows could not move the pointer」。原因是 Chrome 開在我左邊的第二台螢幕，Opensky 截圖只截主螢幕（我的是 2560×1440 那台），AI 根本看不到那個視窗。把 Chrome 拖回主螢幕後，同一句話 25.8 秒成功。

官方文件提到截圖與編號功能時用的也是「primary screen」「primary display」。雙螢幕的人，要操作的視窗先放到主螢幕。

### 坑三：離線模型怕冷載入，也怕跟別人搶 GPU

qwen3-vl 8B 從硬碟冷載入花了 4 分 19 秒。Opensky 的連線測試只等約 60 秒，所以它會顯示連不上。解法是先在 PowerShell 把模型載進顯存，並延長常駐時間：

```powershell
curl.exe -s http://127.0.0.1:11434/api/generate -d '{\"model\":\"qwen3-vl:8b-instruct\",\"keep_alive\":\"2h\"}'
```

載好之後，GPU 空閒時每一步大約 2 秒：開記事本 6.2 秒、開始打字 7.0 秒。但只要 GPU 被另一個程式占用，一步就要等 80～90 秒，Opensky 顯示「你的伺服器沒有回應」，任務逾時。

**想用離線版，GPU 最好專門留給它。**

## 限制、隱私與授權

- **語音這次沒驗證**：README 寫 Mac 與 Windows 版內建語音辨識，預設在本機轉文字。我這台試音收不到聲音，所以不能替語音辨識的速度和準確度背書。
- **ChatGPT 路線會送截圖出去**：指令和主螢幕截圖會送到 ChatGPT。動手前先關掉 LINE、信箱、網銀這類視窗。我實測時 Opensky 的回覆用了我在 Codex 個人設定檔裡的稱呼，代表那份設定也進了對話。
- **離線路線**：文字和截圖只送到本機 Ollama，不會離開電腦。
- **開記事本要小心**：Windows 記事本會還原上次的分頁，AI 可能在別的分頁上動作。我這次沒有改到任何檔案，但建議先關掉不相干的分頁。
- **授權**：程式本身 MIT，免費；內建指令和本機模型沒有 API 費用，ChatGPT 路線算進你的方案用量。
- **成熟度**：專案 2026-12-14 建立，到 12-18 已出到 0.9.2，一天一版。功能進展快，行為也會跟著變。

## 我的結論

Opensky 最實用的是內建指令：0.7～2 秒、不用 AI、不送截圖。需要 AI 看畫面的任務，ChatGPT 路線在我這台兩個都成功，但一個任務 25～55 秒，比自己動手慢得多，適合手不方便或想示範的場景。離線路線能跑，前提是先預載模型、GPU 不被別人占用。

想自己試，順序建議：先裝最新版並驗雜湊 → 用打字測「打開計算機」「向下捲動」確認內建指令 → 再接 ChatGPT 試一句「在計算機上算 123 乘以 45」→ 最後才考慮離線。

如果你更在意的是語音轉文字本身，可以看我之前寫的 [whisper.cpp 本機語音轉文字](/blog/whisper-cpp-local-speech-to-text/)；想讓 AI 操作的是瀏覽器而不是整台電腦，可以看 [agent-browser 實測](/blog/agent-browser-ai-chrome-automation/)。

## 延伸資源

- [Opensky GitHub repo](https://github.com/saadkamal/opensky)
- [Opensky releases（含 SHA256SUMS）](https://github.com/saadkamal/opensky/releases)
- [內建指令文件 docs/commands.md](https://github.com/saadkamal/opensky/blob/main/docs/commands.md)
- [本機模型文件 docs/local.md](https://github.com/saadkamal/opensky/blob/main/docs/local.md)
- [Ollama](https://ollama.com/download)
- 研究起點：raraco.lab 在 IG 的介紹
