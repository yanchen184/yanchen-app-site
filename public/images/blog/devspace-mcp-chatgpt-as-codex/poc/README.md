# DevSpace 1.1.1 本機往返 POC

用腳本扮演 ChatGPT，對本機的 `devspace serve` 依序跑完 OAuth（DCR + PKCE）、MCP `initialize`、`tools/list`、`tools/call`。

`poc.mjs` → `http://127.0.0.1:7676`（`/register` → `/authorize` → `/token` → `/mcp`）→ 紀錄 JSON

## 檔案

| 檔案 | 內容 |
|------|------|
| `poc.mjs` | 往返腳本，Owner 密碼從 `$DEVSPACE_CONFIG_DIR/auth.json` 讀，輸出時遮蔽 token 與 code |
| `scenario.json` | 工具呼叫情境（read、越界 read、bash、edit、write、show_changes） |
| `poc-evidence.json` | 2026-12-24 實測紀錄：門口測試、6 個工具與 annotations、每次呼叫的耗時與輸出 |
| `install-evidence.json` | 兩種安裝方式的實測：`@waishnav/devspace`（registry）與 `waishnav/devspace`（GitHub 簡寫） |

## 重跑

1. 安裝並設定：

   ```bash
   npm i -g @waishnav/devspace
   export DEVSPACE_CONFIG_DIR=$PWD/cfg
   devspace init --yes --public-url http://127.0.0.1:7676 --roots "$PWD/proj" --json
   devspace serve
   ```

2. 另開終端機，跑授權與工具清單：

   ```bash
   export DEVSPACE_CONFIG_DIR=$PWD/cfg
   node poc.mjs '[]' auth-log.json
   ```

3. 先呼叫 `open_workspace` 取得 workspace id，再把 `scenario.json` 裡的 `<WORKSPACE_ID>` 換掉後跑：

   ```bash
   node poc.mjs '[["open_workspace",{"path":"<proj 的絕對路徑>"}]]' open-log.json
   node poc.mjs "$(cat scenario.json)" calls-log.json
   ```

## 環境

| 項目 | 值 |
|------|------|
| DevSpace | `@waishnav/devspace` 1.1.1 |
| Node | v24.22.3 |
| OS | Windows 11 + Git Bash |
| 監聽 | 127.0.0.1:7676 |
