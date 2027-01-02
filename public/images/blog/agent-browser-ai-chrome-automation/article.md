> **懶人包**
> - 我們讓同一個 AI agent 用三種瀏覽器工具做同樣 10 個任務，各跑 3 輪，共 90 次。由測試伺服器核對結果，90 次全部成功。
> - 每題平均輸入 token：agent-browser 24,655、Playwright CLI 34,804、Playwright MCP 60,880。agent-browser 比 MCP 少 59.5%。
> - 花費差距小得多：每題 0.0435 美元對 0.0582 美元，只省 25%，因為 MCP 多出來的 token 大多是可以快取的工具說明。
> - 速度反過來：MCP 每題 15.6 秒最快，agent-browser 要 30.9 秒。
> - 在 6 個真實網頁上，`snapshot -i` 比 Playwright CLI 的快照小 46.8% 到 79.2%。
> - 選法：長對話、context 吃緊選 agent-browser；要快選 Playwright MCP。成功率在這 10 題分不出高下。

我們研究的問題是：給 AI 用的瀏覽器 CLI，真的比 Playwright 好用嗎？做法是自己架一個有 10 種操作難點的測試站，讓 Claude Opus 5.5 分別用 agent-browser、Playwright CLI、Playwright MCP 完成任務，再由伺服器判定有沒有做對。結果三種工具都是 30/30，差別在 token、時間和花費，而且三項的贏家不一樣。

![三種瀏覽器工具的每題平均值：agent-browser 輸入 24,655 token、30.9 秒、0.0435 美元；Playwright CLI 34,804 token、25.5 秒、0.0648 美元；Playwright MCP 60,880 token、15.6 秒、0.0582 美元](/images/blog/agent-browser-ai-chrome-automation/benchmark-10-tasks.webp)

## 三種工具差在哪裡？

三個都能讓 agent 操作真的瀏覽器，差在 agent 怎麼下指令、看到什麼。

| | agent-browser | Playwright CLI | Playwright MCP |
|---|---|---|---|
| 測試版本 | 0.45.1 | 0.1.27 | 0.0.88 |
| 出品 | Vercel Labs | Microsoft | Microsoft |
| agent 怎麼呼叫 | shell 指令 | shell 指令 | MCP 工具 |
| 每輪固定帶的工具說明 | 1 個 Bash 工具 | Bash 和 Read | 25 個工具 |
| 看頁面的方式 | `snapshot -i` 只列可操作元素 | 快照存成檔案，要看再讀 | 每次操作後附上頁面快照 |

agent-browser 是 [vercel-labs/agent-browser](https://github.com/vercel-labs/agent-browser)，Apache-2.0，2026-12-24 查是 56,748 顆星。它的做法是給每個元素一個短編號，例如登入頁的 `snapshot -i` 只有這幾行：

```text
- heading "Login" [level=1, ref=e1]
- textbox "Username" [ref=e6]
- textbox "Password" [ref=e7]
- button "Sign in" [ref=e5]
```

agent 看完就下 `fill @e6 mochi`、`click @e5`，不必讀 HTML，也不用猜 CSS selector。

## 怎麼設計這 10 個任務？

任務挑的是自動化常卡住的地方。每題都由測試伺服器記錄收到什麼，不採信 agent 自己說「完成了」。

| 任務 | 難點 | 伺服器怎麼判定成功 |
|---|---|---|
| 登入 | 表單 | 收到正確帳密，且答出會員編號 |
| 比價 | 6 頁 60 件商品，找最便宜的有貨品 | 答出正確 SKU |
| 下單 | 下拉、單選、勾選、日期 | 5 個欄位全對 |
| 產報表 | 按下後等 6 秒才出現代碼 | 答出代碼 |
| 刪草稿 | 瀏覽器原生 confirm 加 prompt | 收到確認號碼 42 |
| 折扣碼 | 表單在 iframe 裡 | iframe 收到 SAVE20 |
| 改暱稱 | 欄位在 shadow DOM 裡 | 收到新暱稱 |
| 搬卡片 | HTML5 拖放 | 只搬了指定那張 |
| 上傳 | 選檔案 | 檔案內容正確 |
| 選城市 | 輸入後延遲 0.7 秒才出現選項 | 是點選項，不是只打字 |

為了公平，三組用同一個模型、同一句任務描述，都關掉外掛、個人設定和其他 MCP。差別只有工具。每次都是新的瀏覽器工作階段和新的伺服器。

## 90 次的結果

| 任務 | agent-browser | Playwright CLI | Playwright MCP |
|---|---:|---:|---:|
| 登入 | 18k | 24k | 58k |
| 比價 | 35k | 49k | 73k |
| 下單 | 25k | 74k | 59k |
| 產報表 | 24k | 21k | 57k |
| 刪草稿 | 41k | 36k | 81k |
| 折扣碼（iframe） | 18k | 21k | 46k |
| 改暱稱（shadow DOM） | 18k | 30k | 46k |
| 搬卡片 | 25k | 21k | 50k |
| 上傳 | 18k | 28k | 70k |
| 選城市 | 26k | 43k | 70k |

表中是 3 輪平均的輸入 token，每格都是 3/3 成功。agent-browser 在 7 題最省，Playwright CLI 在 3 題最省。Playwright CLI 的 30 次裡有 13 次先去讀那份 17,726 bytes 的操作指南，下單題 3 次都讀，所以衝到 74k。agent-browser 只有 1 次去讀指南。

### 為什麼 token 差 59.5%，錢只差 25%？

這裡的輸入 token 是每一輪送給模型的總和，包含從快取讀的部分。MCP 每一輪都要帶上 25 個工具的說明，重複的部分從快取讀，單價低很多。所以**看帳單時差距是 25%，看 context 被佔多少時差距才是 59.5%**。

實際拆開看，MCP 每題 60,880 個 token 裡有 56,291 個是讀快取。Playwright CLI 的 token 比 MCP 少 42.8%，每題卻貴 11.3%：它讀指南那一步寫入了較多新內容，每題平均 6,207 個，MCP 是 4,578 個。

### 為什麼 token 最少的反而最慢？

我們把時間拆成「等模型」和「其他」兩段：

| 每題平均 | 等模型 | 其他（含執行工具） |
|---|---:|---:|
| agent-browser | 20.5 秒 | 8.9 秒 |
| Playwright CLI | 10.3 秒 | 14.0 秒 |
| Playwright MCP | 11.9 秒 | 1.1 秒 |

兩個 CLI 每次操作都要開一個新的 shell，MCP 走常駐連線，所以「其他」只有 1.1 秒。單獨量指令，agent-browser 的 `snapshot -i` 約 0.46 秒、Playwright CLI 的 `snapshot` 約 1.17 秒，都在 Windows 的 Git Bash 上量。

agent-browser 等模型的時間也比較長，原因我們沒有拆出來，不下結論。三輪同時執行，也會讓絕對秒數偏高。

## 真實網頁的快照有多大？

測試站的頁面很小，所以我們另外抓了 6 個真實網頁，用 `tiktoken` 的 `o200k_base` 計算 token：

| 頁面 | 渲染後 HTML | Playwright CLI 快照 | agent-browser `snapshot` | `snapshot -i` |
|---|---:|---:|---:|---:|
| GitHub repo 頁 | 168,470 | 19,247 | 13,297 | 8,752 |
| Hacker News 首頁 | 10,856 | 11,109 | 7,777 | 5,910 |
| 中文維基「網路爬蟲」 | 162,615 | 17,128 | 11,666 | 3,558 |
| Books to Scrape | 9,815 | 7,673 | 6,106 | 2,660 |
| PyPI 套件頁 | 80,461 | 20,041 | 16,868 | 4,908 |
| yanchen.app 首頁 | 37,798 | 15,099 | 9,730 | 3,137 |

有兩件事要注意：

- **跟 HTML 比的省幅，會被網頁本身左右**。GitHub 頁省 94.8%，Hacker News 只省 45.6%。看到「省 90% 以上」的說法，先問是跟哪一頁的 HTML 比。
- **`-i` 會丟掉純文字**。維基頁從 11,666 降到 3,558，少掉的就是內文。要讀文章用 `snapshot` 或 `get text`，要操作才用 `-i`。

`o200k_base` 不是 Claude 的 tokenizer，這張表只適合比相對大小。

## 怎麼安裝，接到 Claude Code？

```bash
npm install -g agent-browser
agent-browser install          # 下載獨立的 Chrome，不動你平常用的那個
agent-browser --version        # 我們測的是 0.45.1
```

接 Claude Code 時，不必把整份說明塞進 skill。CLI 會自己輸出和目前版本相符的指南：

```bash
agent-browser skills get core
```

0.45.1 這份是 275 行、20,439 bytes。我們的做法是在 `~/.claude/skills/agent-browser/SKILL.md` 只寫觸發描述，內文叫 agent 需要時執行上面那行。升級 CLI 之後，skill 不用跟著改。

## 會卡在哪裡？

**換頁後舊編號不能用。** 我們在登入頁拿到 `@e4`，換到下單頁再點它，0.45.1 會直接擋下：

```text
✗ Ref @e4 is from a document that is no longer loaded (the page navigated or the frame was removed). Take a new snapshot and use a fresh ref.
```

看到這行就重新 `snapshot -i`。它會報錯，不會默默點到別的東西。

**多個 agent 要分開工作階段。** 瀏覽器在指令之間會保持開啟。我們平行跑時，每個 agent 都設不同的 `AGENT_BROWSER_SESSION`，否則會共用同一個瀏覽器。

**有防爬機制的網站另當別論。** 這次沒有測登入牆和 Cloudflare。需要時可以看我們的 [Scrapling 10 站實測](/blog/scrapling-python-web-scraping-test)。

## 我們會怎麼選？

| 你的情況 | 建議 | 依據 |
|---|---|---|
| 同一個對話要操作很多頁 | agent-browser | 每題少佔 59.5% 輸入 token |
| 任務短、在意等待時間 | Playwright MCP | 每題 15.6 秒，約是 agent-browser 的一半 |
| agent 不能用 shell | Playwright MCP | 另外兩個都要 shell |
| 之後要寫成 Playwright 測試 | Playwright CLI | 附的指南包含產生測試的章節 |

這次的限制：只測了一個模型、一台 Windows 電腦、自己架的測試站。10 題全對，代表這些題目對目前的模型不夠難，分不出成功率。

## 自己重跑一次

- [測試站 server.mjs](/images/blog/agent-browser-ai-chrome-automation/lab/server.mjs)：10 個任務頁和判定邏輯
- [執行腳本 run.mjs](/images/blog/agent-browser-ai-chrome-automation/lab/run.mjs)：檔頭有安裝步驟，需要已登入的 `claude` CLI
- [90 次原始紀錄 results.jsonl](/images/blog/agent-browser-ai-chrome-automation/lab/results.jsonl)

```bash
node run.mjs ab,pwcli,pwmcp all 1 3
```

想把自己的網站加進去，在 `server.mjs` 加一頁，再到 `run.mjs` 的 `T` 加一筆任務描述和判定條件即可。

想讓團隊學會用 AI agent 做網頁自動化測試，並且用數據決定工具，可以看[合作方式](https://yanchen.app/services/)。

## 研究起點與來源

- 研究起點：我們 2026-06 在 Mac 上第一次試用 agent-browser 的紀錄，這次換成 Windows 並加入對照組重做
- [vercel-labs/agent-browser](https://github.com/vercel-labs/agent-browser)、[microsoft/playwright-mcp](https://github.com/microsoft/playwright-mcp)，2026-12-24 查詢
- 延伸：[agent-browser 截圖標註](/blog/agent-browser-screenshot-annotate-visual/)
- 如果要操作的不只是瀏覽器、而是整台電腦，[Opensky](/blog/opensky-voice-control-computer-windows-test/) 是看主螢幕截圖來點按的開源方案，我在 Windows 實測過。
