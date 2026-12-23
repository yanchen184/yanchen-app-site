# Claude Code 的 MCP：讓 Claude 直接用外部服務

> 查證日期：2026-12-24，Claude Code 2.1.357
> 使用前重查：設定檔位置、核准流程的畫面文字

## 沒有它的時候

要 Claude 讀某個服務的資料，只能自己打開網頁、複製、貼進對話，資料一更新就要重貼。

## 它是什麼

MCP 是 Claude Code 連接外部服務的共同規格。可以把它想成 USB：接頭一樣，插上就能用。不同的地方是 MCP server 會執行別人的程式或把資料送到外部，插上之前要先看是誰做的。

## 官方文件寫的

- 遠端 server 用 `claude mcp add --transport http <名稱> <網址>` 加入（https://code.claude.com/docs/en/mcp）
- `--scope project` 寫進專案根目錄的 `.mcp.json`；`--scope user` 寫進 `~/.claude.json`（同上）

## 我的補充（不是官方說法）

- 先用 `--scope project` 在測試資料夾試，因為刪掉資料夾就能還原，不會影響其他專案。

## 照著做一次

```bash
claude mcp add --transport http --scope project docs-demo2 https://code.claude.com/docs/mcp
claude mcp get docs-demo2
```

看到這個就是成功：`Status: ⏸ Pending approval (run `claude` here and approve when asked)`

範例拆解：`--transport http` 指定連線方式；`--scope project` 決定寫進哪個檔案，拿掉就只有自己在這個專案能用；`docs-demo2` 是自己取的名稱；最後是 server 網址。

## 容易做錯的地方

- ❌ 把 server 寫進 `~/.claude/settings.json`
- ✅ 用 `claude mcp add` 加，差別在指令會印出 `File modified:`，直接告訴你改了哪個檔案

## 一頁總結

- 什麼時候用：要讀寫外部服務的即時資料
- 什麼時候不用：一行指令就能拿到的資料
- 只記一行指令：`claude mcp list`

## 延伸閱讀

- Claude Code MCP 文件：https://code.claude.com/docs/en/mcp
