# casper-sfx-mcp

MCP server：用關鍵字搜尋 [casper.tw/sound-effects](https://www.casper.tw/sound-effects/zh-tw/) 的 AI 生成音效，並把選中的一支 MP3 存進遊戲專案。

```
Claude Code ─stdio─> server.js ─HTTPS─> casper.tw 搜尋索引（search-en.json + search-zh-tw.json，記憶體快取 1 小時）
                                  └──> sound-effects.casper.tw/audio/<id>.<hash>.mp3（download_sound 一次一支）
```

## 安裝

1. 安裝依賴：
   ```bash
   cd /path/to/casper-sfx-mcp && npm install
   ```
2. 在遊戲專案根目錄放 `.mcp.json`（範例見 `demo/.mcp.json`，`args` 改成 `src/server.js` 的絕對路徑）：
   ```json
   { "mcpServers": { "casper-sfx": { "command": "node", "args": ["/path/to/casper-sfx-mcp/src/server.js"] } } }
   ```
3. 在該目錄開 Claude Code，請它「用 casper-sfx 替 jump／score／fail 配音效」。

## 工具

| 工具 | 參數 | 回傳 |
|---|---|---|
| `search_sounds` | `query`、`category`、`maxSeconds`、`limit` | id、英中名稱、秒數、`previewUrl`、`pageUrl`、授權摘要 |
| `download_sound` | `id`、`destDir`（絕對路徑）、`fileName`、`overwrite` | 存檔路徑、bytes、來源網址 |

## 授權限制（來源：https://www.casper.tw/sound-effects/zh-tw/license/ ，2026-12-20 讀取）

| 項目 | 條款 |
|---|---|
| 商用、放進遊戲／App | 可以 |
| 標示出處 | 非必要，建議寫「音效：www.casper.tw/sound-effects」 |
| 訓練或微調生成式 AI | 禁止 |
| 重新包裝成自己的音效包或音效庫 | 禁止 |
| 登記 Content ID | 禁止 |

所以這支 server 不把索引存到磁碟、不提供批次下載，`download_sound` 一次只存一支。

## 測試與 demo

| 指令 | 作用 |
|---|---|
| `npm test` | 10 支單元測試（搜尋排序、篩選、下載的檔名／路徑／型別檢查） |
| `node scripts/smoke.mjs jump coin "game over"` | 透過 stdio 呼叫線上索引 |
| `CHROMIUM_PATH=<chrome.exe> node scripts/record-demo.mjs` | 開 `demo/game.html` 自動玩一輪、錄影、輸出 `demo/out/result.json` |
