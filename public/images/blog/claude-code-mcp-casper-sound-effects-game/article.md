> **懶人包**
> - 小遊戲缺音效，可以叫 Claude Code 自己去免費音效站搜尋、挑選、下載。跳躍、得分、失敗這 3 個，平均 34 秒配好。
> - **適合只缺幾個現成音效的人。** 想要整套原創、風格一致的音效，改用 AI 自己生成比較合適。
> - 描述寫得越具體，它挑得越穩。「明亮」「往下掉」5 次都選同一支，「短而輕」就會在兩支之間搖擺。
> - 找不到合適的音效時，它會直接說沒找到，或標明放的是替代品，你再決定要不要放寬條件。
> - **下載完不要直接放進遊戲。** AI 聽不到聲音，挑到的檔案忽大忽小，有一支還慢半拍才出聲。文中附一行指令，可以切掉空白、拉齊音量。
> - 這個音效站可以商用、不一定要標出處，但不能拿去訓練 AI，也不能重新包裝成音效包。

做小遊戲時，找音效很磨人：搜尋、試聽、下載、改檔名，一個動作配一次。我想把整段交給 AI，所以讓 Claude Code 接上免費的[卡斯伯音效站](https://www.casper.tw/sound-effects)，叫它替兩種遊戲配音，重複跑了 8 次。

結果是挑選又快又穩，但挑到的檔案不能直接用：音量忽大忽小，有一支開頭還有一段空白。多跑一行檢查就能修好。

Claude Code 本來不會自己搜這個音效站，中間靠的是一個 MCP server，也就是讓 AI 使用外部服務的小程式。它只有搜尋和下載兩個工具，怎麼接在後面說明。想自己用模型大量生成音效，看[上一篇](/blog/ai-sound-effects-stable-audio-3-auto-qc/)。

## 描述越具體，挑得越穩：3 個音效跑 5 次

測試用的遊戲是一支單檔 HTML：方塊跳過障礙，`jump`、`score`、`fail` 三個事件都還沒有聲音。指示是：

```text
用 casper-sfx MCP 替這三個事件各挑一支音效：跳躍要短而輕、得分要明亮、失敗要往下掉的感覺，每支 1.5 秒以內。
挑好後用 download_sound 存到 sfx/，檔名分別是 jump、score、fail，再把 game.html 的 SFX 改成對應的檔名。
```

2026-12-24 用 Claude Opus 5.6 重跑 5 次，每次都是全新對話：

| 次數 | 時間 | API 計價 | 跳躍 | 得分 | 失敗 |
|---|---|---|---|---|---|
| 1 | 23 秒 | 0.30 美元 | Chirp Hop | Sparkle Burst | Sweep Fall |
| 2 | 36 秒 | 0.41 美元 | Pop Bounce | Sparkle Burst | Sweep Fall |
| 3 | 43 秒 | 0.43 美元 | Pop Bounce | Sparkle Burst | Sweep Fall |
| 4 | 38 秒 | 0.39 美元 | Chirp Hop | Sparkle Burst | Sweep Fall |
| 5 | 31 秒 | 0.36 美元 | Pop Bounce | Sparkle Burst | Sweep Fall |

描述越具體，選擇越穩定。「明亮」「往下掉」都能直接對到名稱，5 次結果相同；「短而輕」有兩支都符合（0.35 秒和 0.125 秒），所以會搖擺。

**所以你該怎麼做：** 交代音效時寫聽起來的感覺加上秒數，例如「往下掉的感覺，1.5 秒以內」。想要每次都一樣，就把條件寫到只剩一個答案，例如「0.2 秒以內」。

## 找不到合適的，它會直接說沒有：8 個音效跑 3 次

第二組是攻擊、受傷、撿金幣、開門、開寶箱、喝藥水、升級、遊戲結束，限制一樣是每支 1.5 秒以內。

| 次數 | 時間 | 搜尋次數 | 存下的音效 | 開寶箱怎麼處理 |
|---|---|---|---|---|
| 1 | 63 秒 | 44 | 7 支 | 說明從缺，建議放寬到 3.3 秒 |
| 2 | 41 秒 | 30 | 8 支 | 放號角聲暫代，標明「不合適」 |
| 3 | 42 秒 | 35 | 7 支 | 說明從缺，建議下載後裁短 |

其餘 7 個事件裡，6 個三次都選同一支，只有受傷在輕重兩種拳擊聲之間變動。

開寶箱是刻意留的難題：站上最貼切的木箱開啟聲有 3.243 秒，超過限制。三次都有講清楚沒找到，沒有把不合的檔案說成合適。

**所以你該怎麼做：** 看它的回報裡有沒有「從缺」或「不合適」。有的話，把秒數放寬重找，或下載後自己裁短。

## 不要直接放進遊戲，先跑一行修音量和空白

AI 是看名稱、分類和秒數在挑，聽不到聲音。第一次的回覆裡它自己寫了「我沒辦法試聽，音量和開頭空白也沒檢查到」。所以我們用 ffmpeg 解碼後直接量波形：

| 檢查 | 標準 | 結果 |
|---|---|---|
| 開頭空白 | 20 毫秒以內 | 8 支有 7 支在 2 毫秒內，喝藥水 157 毫秒 |
| 同一組的音量落差 | 3 dB 以內 | 兩組都是 6.4 dB |
| 峰值 | 不超過 0 dB | 8 支有 7 支超過，約 +2 dB，解碼時可能爆音 |

157 毫秒大約是 60 fps 遊戲的 9 格，按下按鍵到出聲會明顯脫節。6.4 dB 的落差則是跳躍聲比得分聲大一截，而跳躍偏偏是最常觸發的。

[sfx_check.py](/images/blog/claude-code-mcp-casper-sound-effects-game/lab/sfx_check.py) 把檢查和修整做成一行，原檔不動，另存一份：

```bash
pip install numpy
python sfx_check.py sfx/ --fix sfx-fixed/
```

修整後，喝藥水的開頭從 157 毫秒降到 15 毫秒，音量落差從 6.4 dB 降到 1.5 dB，峰值全部低於 0 dB。

**所以你該怎麼做：** 把上面那行加進給 Claude 的指示，讓它下載完自己檢查、修好再交。

## 放進遊戲後真的有聲音嗎？自動玩一次確認

檔案沒問題之後，還要確認遊戲真的會播。這裡用第一次做出來的版本（跳躍是 Chirp Hop）：用本機 HTTP server 開遊戲，攔截 `HTMLMediaElement.play()` 記錄每次播放，讓腳本自動跳過三個障礙後故意撞上。

| 檢查 | 結果 |
|---|---|
| 三支 MP3 用 `AudioContext.decodeAudioData` 解碼 | 全部成功，0.35／0.15／0.5 秒、雙聲道 |
| 遊戲事件順序 | jump、score、jump、score、jump、score、fail |
| `play()` 的 Promise | 7 次全部 resolve，沒有被瀏覽器擋 |

![跳躍小遊戲得分瞬間，左上角顯示正在播放 score.mp3](/images/blog/claude-code-mcp-casper-sound-effects-game/game-score-sfx.webp)

![方塊撞上障礙變灰，畫面顯示失敗與分數 3，左上角顯示播放 fail.mp3](/images/blog/claude-code-mcp-casper-sound-effects-game/game-fail-sfx.webp)

Playwright 錄影沒有聲音軌，所以 [這支 3 秒錄影](/images/blog/claude-code-mcp-casper-sound-effects-game/gameplay-with-sfx.mp4) 的聲音，是我用 ffmpeg 依照上面 7 次 `play()` 的時間點，把三支 MP3 疊回畫面上的。時間點是遊戲實際觸發的紀錄，不是手動對的。

## 怎麼接到 Claude Code？放一支設定檔

在遊戲專案根目錄放一支 `.mcp.json`：

```json
{
  "mcpServers": {
    "casper-sfx": {
      "command": "node",
      "args": ["C:/Users/you/casper-sfx-mcp/src/server.js"]
    }
  }
}
```

我這次用非互動模式，用 `--mcp-config` 指定這支檔案，再加上 `--strict-mcp-config` 只載入這一個 server，確保 Claude 找音效只能走這條路：

```bash
claude -p "$(cat prompt.txt)" --model claude-opus-5-6 \
  --mcp-config .mcp.json --strict-mcp-config \
  --allowedTools "mcp__casper-sfx__search_sounds,mcp__casper-sfx__download_sound,Read,Edit" \
  --output-format stream-json --verbose > run.jsonl
```

## 音效可以商用嗎？可以，但不能重新包裝成音效包

動手前先讀 [授權頁](https://www.casper.tw/sound-effects/zh-tw/license/)（2026-12-20 讀取，頁面標示當天更新）。跟這次有關的條款整理如下：

| 問題 | 授權頁的回答 |
|---|---|
| 可以商用嗎 | 可以，廣告、營利影片、付費 App 和遊戲、接案作品都行 |
| 要標示出處嗎 | 不一定要，歡迎寫「音效：www.casper.tw/sound-effects」 |
| 可以放進遊戲或 App 嗎 | 可以，但不要重新包裝成自己的音效包或音效庫 |
| 可以拿去訓練 AI 嗎 | 不行，單獨使用或放進資料集都不行 |
| 可以登記 Content ID 嗎 | 不行，其他創作者也在用同一個檔案 |

![卡斯伯音效站授權頁的常見問題：可以商用、不一定要標示出處、不能拿去訓練 AI 模型](/images/blog/claude-code-mcp-casper-sound-effects-game/casper-license-faq.webp)

授權頁沒有提到「程式化下載」，`robots.txt` 是 `Allow: /`。我的判斷是：替自己的遊戲抓一支音效，跟在網頁上按下載鍵是同一件事；但如果 MCP 把整個音效庫抓下來存成本機資料夾，那就是條款說的「重新包裝成音效庫」。所以設計上劃了三條線：

- 索引只放在記憶體，一小時過期，不寫進磁碟。
- `download_sound` 一次只存一支，沒有批次下載。
- 每次回傳都附上授權摘要和建議的出處寫法，讓 Claude 交付時順手寫進說明。

## 什麼時候不該用？

- **搜尋是關鍵字比對**：英文名稱命中率最高，中文只有已翻譯的名稱和概念。搜「coin pickup」在 game 分類只回 2 筆，「game over descending」還混進 3 筆不相關的標記音。需要語意搜尋要另外做 embedding，但那就要把索引存起來處理，會碰到授權的「重新包裝」問題，我沒做。
- **索引格式不是公開 API**：`search-en.json` 是網站自己用的檔案，改版就可能換網址或欄位。server 讀檔頭的 `fields` 決定欄位位置，欄位順序變了不會壞，但網址變了就要改。
- **離線不能用**：第一次搜尋要下載約 3.4 MB 的兩支索引。
- **要大量、要特定風格就自己生**：需要整套風格一致的音效，或要拿去做自己的音效包，照 [上一篇](/blog/ai-sound-effects-stable-audio-3-auto-qc/) 用 Stable Audio 3 在本機生成比較合適。要替影片對位配音效，可以看 [Openverse 加 earshot 那篇](/blog/claude-code-auto-sound-effects-openverse-earshot/)。

## 想自己做的人：音效站的搜尋怎麼運作

打開搜尋頁的 JavaScript，搜尋邏輯是 `fetch(indexUrl)` 抓一支 JSON，在瀏覽器裡比對關鍵字。`indexUrl` 寫在頁面設定裡：

| 索引 | 網址 | 大小 | 筆數 |
|---|---|---|---|
| 英文 | `/sound-effects/data/search-en.json` | 1,745,224 bytes | 12,361 |
| 繁中 | `/sound-effects/data/search-zh-tw.json` | 1,737,056 bytes | 12,110 |

每一筆是陣列，欄位寫在檔頭：

```json
{
  "fields": ["id", "name", "category", "concept", "seconds", "style", "peaks", "hash"],
  "rows": [["alert-alarm-classicring", "Classic Ring", "alerts", "alarm", 1.717, "natural", "_9tfZ...", "aa96b359"]]
}
```

音檔網址的組法在另一支 JS 裡：`audio/${id}.${hash}.mp3`，前綴是 `https://sound-effects.casper.tw/`。我用 `curl -I` 試了一支，回 200、`Content-Type: audio/mpeg`、`Cache-Control: public, max-age=31536000, immutable`。檔名帶 hash 又標 immutable，代表同一個網址的內容不會變，拿來當試聽連結很穩。

另外兩個數字：首頁標示 115,867 個音效，搜尋索引是 12,361 筆。繁中索引少 251 筆，是還沒翻中文名稱的音效，所以 server 以英文索引為主，再用 id 併入中文名稱。

## 想自己做的人：只給 AI 搜尋和下載兩個工具

```kroki:mermaid
flowchart LR
  A[Claude Code] -- stdio --> B[casper-sfx MCP server]
  B -- 搜尋 --> C[search-en.json 與 search-zh-tw.json<br/>記憶體快取 1 小時]
  B -- 一次一支 --> D[sound-effects.casper.tw<br/>audio/id.hash.mp3]
  D --> E[遊戲專案 sfx/jump.mp3]
```

只有兩個工具：

| 工具 | 參數 | 回傳 |
|---|---|---|
| `search_sounds` | `query`、`category`、`maxSeconds`、`limit` | id、英中名稱、秒數、`previewUrl`、`pageUrl`、授權摘要 |
| `download_sound` | `id`、`destDir`（絕對路徑）、`fileName`、`overwrite` | 存檔路徑、bytes、來源網址、出處寫法 |

搜尋評分刻意做得很簡單：關鍵字完全等於 concept（例如 `game over` 對到 `game-over`）加 10 分，命中英文名稱的單字加 3 分，命中中文名稱加 3 分，同分時短的排前面。小遊戲要的是短音效，短的排前面剛好合用。

`download_sound` 的檢查都放在寫檔前：

```js
if (!NAME_RE.test(base)) throw new Error('fileName 只能用英數、底線、連字號，最多 64 字，不含副檔名');
if (!path.isAbsolute(destDir)) throw new Error('destDir 必須是絕對路徑');
if (!overwrite && (await exists(target))) throw new Error(`檔案已存在：${target}（要覆蓋請傳 overwrite: true）`);
// 下載後再檢查 Content-Type 是 audio/*、大小在 0 到 5 MB 之間
```

檔名限制英數字，是為了擋 `../` 這類路徑；不准覆蓋既有檔案，是因為 Claude 可能拿同一個檔名存第二次，把你手動挑好的音效蓋掉。

環境：Node.js 24.11.1、`@modelcontextprotocol/sdk` 1.32.3、zod 4.6.7。`npm test` 跑 10 支測試，用真實索引切出 40 筆當 fixture，驗搜尋排序、篩選、下載的檔名、路徑和型別檢查，全部通過。透過 stdio 呼叫線上索引，第一次搜尋 787 ms（含下載兩支索引），之後每次 4 到 6 ms：

```text
[jump] 787 ms, catalog 12361
  jump-square-wave-bloop | Square Wave Jump / 方波跳躍聲 | 0.51s | score 17
  arcade-jump-pop | Pop Bounce / 啵彈聲 | 0.125s | score 15
  arcade-jump-land | Land Thud / 落地悶響 | 0.2s | score 15

[game over] 5 ms, catalog 12361
  arcade-gameover-sweep | Sweep Fall / 失敗下墜音 | 0.5s | score 20
  arcade-gameover-deflate | Deflate Whoosh / 洩氣嗖聲 | 0.6s | score 20
```

## 想自己做的人：三個要先知道的問題

- **Playwright 找不到瀏覽器**：Playwright 1.66.1 預設要 `chromium_headless_shell-1260`，本機只有之前裝的 `chromium-1259`。我沒有重新下載，改在 `launch()` 傳 `executablePath` 指向既有的 `chrome.exe`，錄影和音訊解碼都正常。
- **`node --test test/` 回 Cannot find module**：在 Node 24.11.1 把目錄當參數會被當成模組路徑。`package.json` 的 test script 改成 `node --test test/*.test.js` 才跑得到 10 支測試。
- **錄影沒有聲音**：Playwright 的 `recordVideo` 只錄畫面，所以聲音是用 ffmpeg 依 `play()` 紀錄的時間點疊上去的。

## 延伸資源

- MCP server 原始碼：[server.js](/images/blog/claude-code-mcp-casper-sound-effects-game/lab/casper-sfx-mcp/src/server.js)、[catalog.js](/images/blog/claude-code-mcp-casper-sound-effects-game/lab/casper-sfx-mcp/src/catalog.js)、[download.js](/images/blog/claude-code-mcp-casper-sound-effects-game/lab/casper-sfx-mcp/src/download.js)、[package.json](/images/blog/claude-code-mcp-casper-sound-effects-game/lab/casper-sfx-mcp/package.json)
- [卡斯伯音效站](https://www.casper.tw/sound-effects/)：可以直接在網頁上搜尋和試聽。
- [音效站授權頁](https://www.casper.tw/sound-effects/zh-tw/license/)：可以做什麼、不能做什麼，以這頁為準。
- [MCP TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk)：這個 server 用的 `McpServer` 與 stdio transport。
- [Claude Code 的 MCP 文件](https://code.claude.com/docs/en/mcp)：`--mcp-config` 與 `.mcp.json` 的寫法。
- [用 Stable Audio 3 在本機生成音效並自動品檢](/blog/ai-sound-effects-stable-audio-3-auto-qc/)：需要整套風格一致的音效時改走這條。

想把公司內部的素材庫、文件庫或系統接成 AI 能直接操作的 MCP 工具，可以看[顧問服務與企業內訓](https://yanchen.app/services/)。

## 研究起點

這個題目來自音效站作者在 Threads 介紹網站時，留言區一句「有支持 MCP 的話就強了」。server、兩組重複測試、波形檢查和修整腳本都是自己做的；音效版權屬原站，請以[授權頁](https://www.casper.tw/sound-effects/zh-tw/license/)為準。
