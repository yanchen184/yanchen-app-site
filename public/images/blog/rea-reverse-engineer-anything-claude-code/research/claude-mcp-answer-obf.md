# Claude Code + REA MCP 回答（fixtures/electron-obf）

- 2026-12-23，claude-opus-5-5，headless `claude -p`，只開 REA MCP、關掉 hooks
- 回合數 10、耗時 48.4 秒、費用 US$0.564

---

REA 沒有找出任何 preload API 成員，也沒有找出任何 IPC 頻道。所以兩張清單我都沒辦法列：照尊上的要求，REA 沒找到的就不補。

**REA 找到的部分**

| 項目 | 結果 |
|---|---|
| 套件名稱 | `notes-ipc-demo`（來自 package.json） |
| 主程序入口 | `main.js`（從 package.json 推得，可信度 high） |
| 網頁端入口 | `index.html`，網頁腳本是 `renderer.js` |
| 解析的 JS 檔 | `main.js`、`preload.js`、`renderer.js`，三支都完整解析，沒有語法錯誤 |

**REA 沒找到的部分**（Electron 相關計數全是 0）

| 項目 | 數量 |
|---|---|
| preload 入口 | 0 |
| contextBridge 暴露的 API | 0 |
| 暴露的 API 成員 | 0 |
| IPC 操作（invoke/send/handle/on 都算） | 0 |
| 有名稱的 IPC 頻道 | 0 |
| 名稱要執行時才知道的 IPC 呼叫 | 0 |

三支 JS 的「是否用到 Electron」那一欄，REA 標的是 unknown。這表示它判斷不出來，不表示這些檔案沒有 Electron 程式碼。

**為什麼找不到**

這三支檔案都經過混淆，模組名稱在原始碼裡看不到。例如：

- `preload.js` 第 1 行第 2276 欄：`require(a0_0x5b167d(0xcc))`
- `main.js` 第 1 行第 1247 欄：`require(a0_0x51fc80(0x1eb))`
- `main.js` 第 1 行第 1280 欄：`require(a0_0x51fc80(0x1e5))`

REA 只讀原始碼、不執行程式，所以沒有還原出 `a0_0x…(0x…)` 這類呼叫背後的字串。它也就認不出 `electron` 模組、`contextBridge` 和 `ipcRenderer`／`ipcMain`，頻道名稱一起不見了。REA 自己的說明也寫了：混淆或動態算出來的路徑可能無法解析。專案名叫 `notes-ipc-demo`，裡面很可能有 IPC，只是靜態分析看不出來。

**要拿到清單，下一步是實際跑起來觀察**

REA 有工具可以在 Electron 執行時，記下真正發生的 `exposeInMainWorld` 和 IPC 呼叫，混淆在執行時就沒作用了。代價是會真的執行這個 App。它是測試用的範例，風險低，但這已經超出「只看靜態結果」的範圍，所以我先停在這裡。尊上同意的話我就去跑。
