---
name: claude-code-mods
description: 安裝、自製、保存與管理 Claude Code Mods（直接改造 Claude Code App 本身的畫面與行為）。當使用者想改 Claude Code 的介面、加儀表板或自訂斜線指令（例如 /cost）、在動作執行前攔截確認、安裝別人的 Mod（例如 Next Steps）、查看或移除已安裝的 Mod，或問 Mod 和 Hook 差在哪時觸發。
---

# Claude Code Mods：安裝、自製與管理

## 什麼時候用
當你想改的是 Claude Code「App 這一層」（畫面、按鈕、狀態記憶、互動方式、攔截動作），而不只是用 Prompt、CLAUDE.md 或 Skill 跟模型溝通時，就用 Mod。如果只是要在某個時間點跑一支外部腳本，用 Hook 就夠了。

## 步驟

1. **[00:57] 先搞清楚 Mod 改的是哪一層**：Claude Code = AI 模型（大腦，例如 Opus 5.5）＋ App／Harness（窗口和手腳）。Prompt、CLAUDE.md、Skill 都只是在跟大腦溝通；Mod 是加進 App 裡的新功能，裝上去就成為 App 的一部分。
2. **[02:09] 決定要從哪個方向改造**：
   - 窗口：在畫面上加東西，或改掉不喜歡的設計（例如在畫面旁邊加一個常駐的 Token 用量儀表板）。
   - 手腳：在 App 真正執行動作前先插一步（例如 Claude 要刪資料夾時，先列出會被刪掉的檔案，等你同意才刪）。
3. **[03:09] 判斷該用 Mod 還是 Hook**：Hook 只是外部腳本，跑完就結束，碰不到 App 的程式介面，也不能把資料存在 App 的記憶體裡。Mod 直接跑在 App 核心裡，能做到三件 Hook 做不到的事：
   - 改畫面，包括拔掉官方內建的畫面再換成自己的；
   - 記住發生過的事，例如整段對話花了多少 Token、糾正過幾次；
   - 提供更多互動方式：跳出按鈕跟你商量（例如「直接刪除」或「移到垃圾桶」），或自訂快捷指令（例如 `/cost` 直接由 Mod 算出花費，不叫醒 AI，也不花 Token）。
4. **[05:20] 把 Claude Code 更新到最新版**：終端機版或 Desktop App 都適用。更新後 Mod 功能會自動開啟，不用另外設定。
5. **[05:38] 安裝別人寫好的 Mod**，有兩種方法任選：
   - 在終端機輸入安裝指令；
   - 直接把 Mod 的 Marketplace 連結貼給 Claude Code，說「請幫我安裝這個 Mod」。
6. **[06:01] 範例：安裝 Next Steps**：到 Claude Plugins Community 的 Repo 找到 Next Steps 的連結，貼給 Claude Code 請它安裝。這個 Mod 目前只支援 Claude Code CLI；用 Claude App 的人可以請 Claude 把它改成 App 也能用的版本。裝好後，每次任務完成，輸入框上方都會跳出幾個下一步建議，也會提示這時候適合用哪個 Skill 或指令。
7. **[06:57] 裝之前先審查來源**：Mod 在你自己的電腦上執行，能讀檔案、執行程式、連網。要像下載來路不明的軟體一樣看待：盡量從可靠來源取得，確認過它會做哪些事再裝。
8. **[07:11] 自己做 Mod**：直接跟 Claude 說「請幫我做一個 Mod」，並把功能講清楚。寫好後會立刻載入；想改哪裡再講一聲就好，不用重開。
9. **[07:24] 改到滿意後，要求 Claude 把 Mod 保存起來**：剛做好的 Mod 只是暫存，換個對話就不見了。
10. **[07:33] 管理已安裝的 Mod**：
    - 存放位置：使用者家目錄下的 `.claude/plugins`（影片口述為「根目錄的 dot claude plugins」）；
    - 查看已安裝：在終端機輸入 `claude plugin list`；
    - 移除：`claude plugin uninstall`，或直接進上述資料夾刪掉該 Mod 的檔案。
11. **[07:54] 參考作者的自製 Mod 構想**（都是請 Claude 寫的）：
    - 任務進度條：輸入框上方列出所有正在跑的 session 任務，每個任務一條進度條，旁邊標百分比和預估剩餘分鐘數；跑完會變成綠色打勾；點任務名稱可以跳回那個對話。
    - 復盤：自動判斷你是不是在糾正 Claude，主動問要不要復盤；點「要」會在右側 Panel 打開復盤畫面，列出哪些 Skill 或跨檔案的 MD 需要修改，可以逐項審查並預覽改動。作者認為它的觸發比單靠復盤 Skill 更精準、更主動。
12. **[09:41] 社群玩法參考**：把 LINE 接進 Claude、自動幫忙撰寫回覆；把 Minecraft 寫進 Mod，等程式跑的空檔可以玩。作者提到開源社群已經整理出五十幾個現成的 Mod，可以拿來找靈感、拼成自己的 Mod。

## 關鍵參數與快捷鍵

| 項目 | 內容 | 時間 |
|---|---|---|
| 啟用條件 | 更新 Claude Code 到最新版（終端機版或 Desktop App），Mod 會自動開啟 | 05:20 |
| 安裝方式一 | 在終端機輸入安裝指令 | 05:40 |
| 安裝方式二 | 把 Marketplace 連結貼給 Claude Code：「請幫我安裝這個 Mod」 | 05:43 |
| 自製 Prompt | 「請幫我做一個 Mod」＋清楚描述功能 | 07:14 |
| 自訂指令範例 | `/cost`：由 Mod 直接計算花費，不送給 AI、不花 Token | 04:48 |
| 存放位置 | `~/.claude/plugins` | 07:36 |
| 列出已安裝 | `claude plugin list` | 07:43 |
| 移除 | `claude plugin uninstall`（或直接刪資料夾裡的檔案） | 07:47 |
| Next Steps 來源 | Claude Plugins Community Repo；作者為 Claude Code 團隊工程師 Thariq；目前只支援 CLI | 06:01 |
| 現成 Mod 數量 | 開源社群整理了五十幾個 | 06:49 |

## 常見錯誤

- **[07:24] 自製的 Mod 沒有保存**：剛做好的 Mod 只是暫存，換個對話就不見了。改到滿意後一定要請 Claude 保存起來。
- **[06:57] 沒審查就安裝別人的 Mod**：Mod 能讀檔案、執行程式、連網，要從可靠來源安裝，並先確認它會做哪些事。
- **[06:21] 以為 Next Steps 在 Desktop App 也能直接用**：它目前只支援 CLI，要在 App 上用得先請 Claude 改寫。
- **[05:02] 把 Mod 和 Hook 搞混**：如果需要畫面、持續記住的狀態或互動按鈕，Hook 做不到，要用 Mod；只是跑一次腳本就用 Hook。
- **[04:35] 用打字問 AI 來查 Token 花費**：要打一長串字，這個問題本身也要花 Token。改用 Mod 做 `/cost` 這類快捷指令。

## 來源

- 影片：Claude 近期最重要的更新：Mods 教學 — https://www.youtube.com/watch?v=2i3FT1vfcrA
- 頻道：Gary Chen
- 長度：10:51
- 字幕語言：zh-TW（人工字幕，非自動字幕）
- 備註：frames/ 資料夾無法列出檔名，只能用猜的方式讀到 `00-01.jpg`（Claude Code 對話畫面，輸入框提示「Type / for commands」，模型顯示 Opus 5.5 / High）和 `07-55.jpg`（第 05 章標題頁）。其餘指令（`claude plugin list`、`claude plugin uninstall`、`/cost`、`.claude/plugins`）都以字幕為準，沒有經過影格核對。

## 補充（非影片內容）

- 「根目錄的 dot claude plugins」依慣例理解為使用者家目錄下的 `~/.claude/plugins`（Windows 為 `%USERPROFILE%\.claude\plugins`），不是磁碟根目錄。
- `claude plugin uninstall` 通常要接 Mod／plugin 名稱作為參數，影片沒有示範完整語法。
