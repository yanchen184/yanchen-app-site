> **懶人包**
> - Opensky 是免費開源的電腦助理：你講一句或打一句話，它替你開程式、捲頁面、點按和打字。Mac、Windows、Linux 都能裝。
> - 想少碰滑鼠，可以裝來用固定口令：「打開瀏覽器」「向下捲動」這類，大約 1 到 2 秒完成，不用 AI、不花錢。
> - 要看畫面才會做的事，它會交給 AI。我用 ChatGPT 帳號試了兩件都成功，但搜尋一次要 26 秒、算一題乘法要 55 秒，自己動手更快。
> - 不想把螢幕畫面傳出去，可以改接自己電腦上的 AI，但我試的兩個任務都沒做完，目前不適合靠它做事。
> - 用兩台螢幕的人，要先把視窗拖到主螢幕，另一台它看不到。
> - 這次沒測到語音：麥克風試音一直收不到聲音，所有指令都是打字。你想要的是用講的，裝完先試麥克風。

手不方便拿滑鼠，或只是懶得在視窗之間點來點去，會想要一個聽得懂人話的電腦：說一句「打開計算機」，它就開好。

Opensky 就是做這件事的工具。我把它裝在家裡的 Windows 11 桌機上，叫它開程式、捲頁面、上 Google 搜尋、按計算機，看哪些事交給它划算。下面這張是它自己按出來的 123 × 45：

![Windows 小算盤顯示 123 × 45 = 5,535，是 Opensky 透過 ChatGPT 路線自己按出來的](/images/blog/opensky-voice-control-computer-windows-test/test-calculator-chatgpt-5535.png)

**這次全部用打字下指令**。試麥克風時畫面一直顯示「還沒有聽到聲音」，我沒有找出原因，所以這篇不能告訴你它聽得準不準。

## 我該不該裝？看你想叫它做什麼

| 我想做的事 | 適不適合 | 原因 |
|---|---|---|
| 用一句話開計算機、開瀏覽器、捲頁面 | **適合** | 大約 1 到 2 秒，不用 AI |
| 有 ChatGPT 帳號，想讓 AI 幫忙點一兩步 | 可以試 | 兩個任務都成功，但一個要 25～55 秒 |
| 螢幕內容不能外傳，想全部在自己電腦上跑 | 先不要靠它 | 兩個任務都沒做完，還要先花時間準備 |
| 工作視窗常放在第二台螢幕 | 不適合 | 它只看主螢幕 |
| 代我付款、送出表單 | 不建議 | 它會先停下來問你，而且比自己點慢很多 |

## Opensky 是什麼？聽一句話，替你動滑鼠和鍵盤

[Opensky](https://github.com/saadkamal/opensky) 是 2026-12-14 才出現在 GitHub 的開源專案，採 MIT 授權，可以免費使用。它拿到你的一句話之後，會走兩條路的其中一條：

```kroki:mermaid
flowchart LR
  A[你講或打一句話] --> B{是固定口令?}
  B -- 是 --> C[本機直接執行<br/>不截圖、不問 AI]
  B -- 否 --> D[截主螢幕]
  D --> E[ChatGPT 或<br/>本機 Ollama]
  E --> F[點按、打字、捲動]
```

**差別在要不要問 AI。** 「向下捲動」這種固定動作，它在你的電腦上直接做完。「在 Google 搜尋某個字」要看畫面才知道往哪裡點，它就把主螢幕截圖，交給你選的 AI 判斷，再用自己的藍色游標去點、打字。

**所以你該怎麼做：** 常做的動作用固定口令，只有說不成固定口令的事，才讓 AI 出手。

## 開程式、捲頁面：用固定口令，大約 1 到 2 秒

| 我打的指令 | 結果 | 花多久 |
|---|---|---|
| 打開計算機 | 計算機開了 | 2.1 秒 |
| 打開瀏覽器 | 預設瀏覽器開了 Google 分頁 | 0.7 秒 |
| 向下捲動 | 搜尋結果頁往下捲 | 0.7 秒 |

這三句都不會截圖，也不會問 AI。但它只認得固定的說法，換成「幫我把頁面往下拉」，就可能被送去 AI，等 25 秒以上。

**所以你該怎麼做：** 先把 **Settings → Voice → Language** 設成 Automatic 或 Chinese，再照這張表說，簡體和繁體都認：

| 想做 | 可以說 |
|---|---|
| 往下捲 | 向下捲動、向下滾動、往下捲動 |
| 往上捲 | 向上捲動、向上滾動、往上捲動 |
| 再捲一點 | 再捲動一點 |
| 開計算機 | 打開計算機、打開計算器、開啟計算機 |
| 開瀏覽器 | 打開瀏覽器、開啟瀏覽器 |
| 按方向鍵 | 按向左鍵 |

完整清單在官方的 [commands 文件](https://github.com/saadkamal/opensky/blob/main/docs/commands.md)。

## 搜尋、按計算機：AI 做得到，但比自己動手慢

這兩件事我用 ChatGPT 帳號測：

| 我打的指令 | 結果 | 花多久 |
|---|---|---|
| 在計算機上算 123 乘以 45 | 按出 5,535，並回報已確認 | 54.8 秒 |
| 在 Google 視窗搜尋 Opensky 語音控制電腦 | 出現搜尋結果 | 25.8 秒 |

![Google 搜尋框裡是 Opensky 語音控制電腦，下方出現搜尋結果](/images/blog/opensky-voice-control-computer-windows-test/test-google-search-chatgpt.png)

**所以你該怎麼做：**

- 手空著的時候自己點比較快。手不方便，或要示範給別人看，再交給 AI。
- **一句只講一件事，並講清楚在哪個視窗**，像上面兩句那樣。
- 走 ChatGPT 時，指令和主螢幕截圖都會送出去。動手前先關掉 LINE、信箱、網銀。我測的時候，它的回覆還用了我寫在 Codex 個人設定檔裡的稱呼，代表那份設定也進了對話。

## 用兩台螢幕：先把視窗拖到主螢幕

上面的 Google 搜尋，第一次其實失敗了，畫面顯示「Windows could not move the pointer」。當時 Chrome 開在第二台螢幕，而 Opensky 只截主螢幕，AI 看不到那個視窗。

**所以你該怎麼做：** 把要操作的視窗拖回主螢幕，再說一次同一句話。我這樣做之後就成功了。

## 不想把畫面傳出去：可以全在自己電腦上跑，但這次兩件事都沒做完

Opensky 也能接 Ollama（在自己電腦上跑 AI 模型的免費工具），文字和截圖都不會離開電腦。我用 RTX 4070 12GB 顯卡跑 `qwen3-vl:8b-instruct` 這個看得懂圖片的模型，結果是：

| 我打的指令 | 結果 |
|---|---|
| 打開記事本，打一句：你好，我是 Opensky | 開了記事本、開始打字，接著停下來發問；沒人回應，24 秒後自動取消 |
| 在計算機上算 123 乘以 45 | 顯卡正被另一個程式占用，等了約 90 秒逾時 |

![Opensky 輸入列顯示沒有回應，Opensky 已停止，會等待 24 秒然後為安全起見取消](/images/blog/opensky-voice-control-computer-windows-test/test-notepad-paused-24s.png)

上圖的自動取消是安全設計：要你確認的動作沒人回應，就當作你拒絕。付款、送出、刪除、安裝之前，它也都會先問。

**所以你該怎麼做：** 螢幕內容可以外傳的話，先用 ChatGPT。一定要留在自己電腦上，就先做這三件事：

1. **下指令前先把模型載好。** 我的電腦第一次載入花了 4 分 19 秒，Opensky 只等約 60 秒就會說連不上。用下面這行先載入，並讓它待命 2 小時。
2. **關掉其他會用到顯卡的程式。** 顯卡空著時，每一步大約 2 秒；被占用時要等 80～90 秒，然後逾時。這個模型約占 5.9 GB 顯存（顯卡自己的記憶體）。
3. **人留在電腦前**，它停下來問的時候才有人回答。

```powershell
curl.exe -s http://127.0.0.1:11434/api/generate -d '{\"model\":\"qwen3-vl:8b-instruct\",\"keep_alive\":\"2h\"}'
```

我用的是 Ollama 0.40.24。舊版 0.23.2 抓不到這個模型，要先升級。接的時候，在 Opensky 選「連接你自己的伺服器」，填下圖的網址：

![連接你自己的伺服器頁，網址填 http://localhost:11434/v1，正在測試連線](/images/blog/opensky-voice-control-computer-windows-test/setup-own-server-ollama.png)

設定精靈裡還有一個「保留在這台電腦上」，用的是另一個比較小的模型 Qwen3-VL 2B，要下載 1.9 GB。這個選項我沒測。

## 怎麼安裝？下載官方安裝檔，先確認沒被改過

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

**所以你該怎麼做：** 你算出來的雜湊（檔案的指紋）要和官方清單上同一版的那一行完全相同，不同就刪掉重新下載。

**版本提醒**：我測完當天（2026-12-18），官方又發了 0.9.2，release notes 說修正了 Windows 上常被誤判成「你接手了」而暫停的問題。已裝 0.9.1 的人不用做事，它會在一天內自己更新、關閉時安裝。2026-12-27 再查，最新版是 0.9.18。下面的數字都是 0.9.1 的。

安裝完打開，會帶你選介面、試麥克風、選 AI：

![Opensky 設定精靈第一頁，標題寫著用聲音操作電腦](/images/blog/opensky-voice-control-computer-windows-test/setup-welcome.png)

試麥克風這頁就是我卡住的地方。電腦上有兩個麥克風，試音一直沒收到聲音，我按了「略過」：

![設定精靈的麥克風試音頁，畫面寫著還沒有聽到聲音](/images/blog/opensky-voice-control-computer-windows-test/setup-mic-no-sound.png)

**所以你該怎麼做：** 想用講的，就在這一頁先試到有反應再往下。試不出來也能略過，改用打字。

接著選 AI。有 ChatGPT 帳號選左邊那個，它會透過 Codex（OpenAI 的程式助理）登入，用量算進你的 ChatGPT 方案：

![設定精靈選擇 AI 頁，左邊是使用 ChatGPT，右邊是保留在這台電腦上、API 金鑰與自己的伺服器](/images/blog/opensky-voice-control-computer-windows-test/setup-choose-ai.png)

裝好之後，按 **Ctrl + Space** 叫出輸入列，要它停下來按 **Esc** 或說「Stop」。

## 開始用之前，還要知道兩件事

- **先關掉記事本不相干的分頁。** Windows 記事本會還原上次的分頁，AI 可能在別的分頁上打字。我這次沒有被改到檔案。
- **版本換得很快。** 專案 2026-12-14 建立，到 12-18 已經出到 0.9.2，你裝到的版本，行為可能和這篇不同。

## 想試的話，照這個順序

1. 裝最新版，核對雜湊。
2. 打「打開計算機」「向下捲動」，確認固定口令會動。只需要這些的話，到這裡就夠了。
3. 接上 ChatGPT，試一句「在計算機上算 123 乘以 45」，看你能不能接受等待的時間。
4. 螢幕內容不能外傳，最後再試 Ollama。

只是想把講的話變成文字，看 [whisper.cpp 本機語音轉文字](/blog/whisper-cpp-local-speech-to-text/)。想讓 AI 操作的是瀏覽器而不是整台電腦，看 [agent-browser 實測](/blog/agent-browser-ai-chrome-automation/)。

## 延伸資源

- [Opensky GitHub repo](https://github.com/saadkamal/opensky)
- [Opensky releases（含 SHA256SUMS）](https://github.com/saadkamal/opensky/releases)
- [內建指令文件 docs/commands.md](https://github.com/saadkamal/opensky/blob/main/docs/commands.md)
- [本機模型文件 docs/local.md](https://github.com/saadkamal/opensky/blob/main/docs/local.md)
- [Ollama](https://ollama.com/download)
- 研究起點：raraco.lab 在 IG 的介紹
