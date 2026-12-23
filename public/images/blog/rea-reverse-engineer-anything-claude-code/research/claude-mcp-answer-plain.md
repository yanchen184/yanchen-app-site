# Claude Code + REA MCP 回答（fixtures/electron-plain）

- 2026-12-23，claude-opus-5-5，headless `claude -p`，只開 REA MCP、關掉 hooks
- 回合數 14、耗時 66.1 秒、費用 US$0.681

---

以下是 REA 靜態分析的結果，沒有實際執行程式。REA 有註明其中 1 支載入 Electron 的檔案語意沒分析完整，所以這份清單可能不齊，「沒找到」不代表一定不存在。

## preload 暴露給網頁的 API

- 透過 `contextBridge` 暴露 1 組 API，名稱是 `notes`
- 成員共 4 個：`remove`、`run`、`save`、`search`
- REA 沒有把每個成員對應到它用的 IPC 頻道。

## IPC 頻道

| 頻道 | renderer 端 | main 端 | REA 有沒有配成對 |
|---|---|---|---|
| `notes:search` | `invoke` | `handle` | 有 |
| `notes:delete` | `invoke` | `handle` | 有 |
| `notes:save` | `send` | `on` | 有 |
| `notes:export` | 沒找到 | `handle` | 沒有。REA 沒找到用字串寫死這個頻道名稱的 renderer 呼叫 |
| （頻道名稱是動態的） | `invoke` | — | 沒有。REA 不解析動態頻道名稱，也不靠名稱相似度去配對 |

REA 統計的數字：IPC 操作 8 個，renderer 端送出 4 個、監聽 0 個，main 端處理 4 個，配成對 3 組。sender 驗證、utility process、自訂 protocol 都沒找到。

## REA 沒有回答的部分

- 那個動態 `invoke` 實際用哪個頻道，以及它是不是送往 `notes:export`，REA 沒有確認。
- 哪個成員對應哪個頻道，REA 也沒有給。像 `remove` 很可能對應 `notes:delete`、`run` 對應那個動態頻道，但這只是我從名稱推的，不在 REA 的結果裡。
- REA 建議只挑 `main.js` 和 `preload.js` 這兩支重跑分析，可能補齊上面缺的部分。要的話我可以接著跑。

Evidence ID：`ev_81c4bce296a68cbd1bf0d1a1dd7e26c8e6a33a349f81335b7c0536e765b3ccbf`
