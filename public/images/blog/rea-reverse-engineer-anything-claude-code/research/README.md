# REA 7.2.0 拆 Electron／WASM 實測包

2026-12-23 在 Windows 11、Node 24.22.3 跑過。對應文章：https://yanchen.app/blog/rea-reverse-engineer-anything-claude-code/

## 重跑

1. `npm i`
2. `bash run-electron.sh`：產生 6 種變體，每種跑一次 REA，用 `score_electron.py` 對 7 項已知答案評分
3. `WABT=<wabt-1.0.42/bin 目錄> bash run-wasm.sh`：編譯 `dino.wat` → 去符號 → 跑 `rea inspect-wasm-artifact`
4. `bash ask.sh plain`、`bash ask.sh obf`：用 Claude Code + REA MCP 問一句話（需要已登入的 Claude Code）

## 檔案

| 檔案 | 內容 |
|---|---|
| `fixtures/electron-plain/` | 已知答案的 Electron App：4 條 IPC、1 條動態頻道 |
| `fixtures/wasm/` | 小恐龍速度規則的 WAT 原始碼與 JS glue |
| `score_electron.py` | G1–G7 評分 |
| `claude-mcp-answer-*.md` | Claude Code 透過 MCP 的原始回答 |
| `claude-wasm-answer.md` | Claude 讀 REA 的 WAT 證據後的回答 |

## 評分項目

| 代號 | 檢查 |
|---|---|
| G1 | contextBridge 暴露 1 組 API |
| G2 | 暴露 4 個成員 |
| G3 | `notes:search` invoke ↔ handle 配對 |
| G4 | `notes:save` send ↔ on 配對 |
| G5 | 常數 `CH_DELETE` 解析成 `notes:delete` |
| G6 | 動態頻道標成 dynamic，且只配對 3 組（沒有誤配） |
| G7 | renderer 的 `window.notes.*` 呼叫至少連上 3 個 |
