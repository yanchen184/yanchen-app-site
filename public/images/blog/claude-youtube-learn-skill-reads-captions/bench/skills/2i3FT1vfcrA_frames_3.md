---
name: claude-code-mods
description: 安裝、自製、保存與管理 Claude Code 的 Mods（直接改造 Claude Code App 層的畫面與行為）。當使用者想改 Claude Code 的介面（例如加 Token 儀表板、進度條、側邊 Panel）、想在 Claude 執行動作前攔截並跳出按鈕讓人確認、想做不經過 AI 的自訂快捷指令（例如 /cost）、想安裝別人分享的 Mod（例如 Next Steps）或列出／移除已裝的 Mod，或在猶豫該用 Hook 還是 Mod 時觸發。
---

# Claude Code Mods：安裝、自製與管理

## 什麼時候用
你想改的是 Claude Code 這個 App 本身（畫面長相、執行動作前的處理、互動方式），而不只是透過 Prompt、CLAUDE.md、Skill 跟模型溝通時，就用 Mod。如果只是想在某個時間點跑個外部腳本，用 Hook 就夠了。

## 步驟
1. **[00:57] 分清楚要改哪一層。** Claude Code 有兩層：模型是「大腦」（例如 Opus 5.5、Fable），Prompt、CLAUDE.md、Skill 管的是這層；Claude Code App（Harness）是「窗口和手腳」，負責顯示畫面、真正去執行動作。Mod 改的是 App 這一層，裝上去就變成 App 的一部分。
2. **[02:16] 確認需求屬於哪一類。**
   - 窗口：在畫面上加東西，或換掉你不喜歡的設計（例如另外做一個一直顯示的 Token 用量儀表板）。
   - 手腳：App 真正動手前先插一步，例如 Claude 要刪資料夾時，先把要刪的檔案列出來，你同意後才刪。
3. **[03:14] 選 Hook 還是 Mod。** Hook 是外部腳本（像外包廠商），跑完就結束，碰不到 App 的程式介面和記憶體。Mod 跑在 App 核心裡（像正式員工），所以能做到 Hook 做不到的三件事：
   - [03:48] 改畫面，包括把官方內建的畫面拔掉換成你的。
   - [04:00] 記住發生過的事，例如整段對話花了多少 Token、糾正過幾次。
   - [04:12] 更多元的互動：攔截到危險動作時跳出按鈕問你（例如「直接刪除」或「移到垃圾桶」）；或做自訂快捷指令（例如 `/cost`），直接由 Mod 算出結果，不叫醒 AI，也不花 Token。
   - [05:02] 只是要在某個時間點跑腳本，用 Hook；要新畫面、記住複雜數據、做多元互動，用 Mod。
4. **[05:20] 把 Claude Code 更新到最新版。** 終端機版和 Desktop App 都要更新。更新後 Mod 功能會自動開啟，不用另外設定。
5. **[05:38] 安裝別人寫好的 Mod（二選一）：**
   - 在終端機輸入安裝指令。
   - 或把 Mod 的 Marketplace 連結貼給 Claude Code，跟它說「請幫我安裝這個 Mod」。
6. **[06:01] 範例：安裝 Next Steps。** 這是 Claude Code 團隊工程師 Thariq 原本寫給自己用的工具。到 Claude Plugins Community 的 Repo 找到 Next Steps 的連結，貼給 Claude Code 請它安裝。裝好後，每次任務完成，輸入框上方會跳出幾個下一步建議，也會提示當下適合用哪個 Skill 或指令。
   - [06:21] 它目前只支援 Claude Code CLI。用 Claude App 的人可以請 Claude 把它改成 App 也能用的版本。
7. **[06:48] 安裝前先審查來源。** 開源社群已經整理出五十幾個現成的 Mod，可以拿來找靈感、拼湊成自己的版本。但 Mod 在你的電腦上執行，能讀檔、執行程式、連網路，請把它當成來路不明的軟體：盡量從可靠來源下載，確認過它會做什麼再裝。
8. **[07:11] 自己做 Mod。** 直接跟 Claude 說「請幫我做一個 Mod」，把功能講清楚。寫好後會立刻載入；想改就再說一聲，不用重開。
9. **[07:24] 改到滿意後，叫 Claude 把 Mod 保存起來。** 剛做好的 Mod 只是暫存，換個對話就不見了。
10. **[07:33] 管理已裝的 Mod：**
    - 位置：家目錄下的 `~/.claude/plugins`（影片說「電腦根目錄的 dot claude plugins」）。
    - 列出：在終端機輸入 `claude plugin list`。
    - 移除：`claude plugin uninstall`，或直接進上面的資料夾把檔案刪掉。
11. **[07:54] 自製 Mod 範例（作者請 Claude 寫的）：**
    - **任務進度條**：同時開好幾個 session 時，輸入框上方列出所有正在跑的任務，每個一條進度條，旁邊有百分比和預估剩餘分鐘數。跑完的變成綠色打勾，點任務名稱就跳回那個對話。
    - **[08:37] 復盤**：偵測到你在糾正 Claude 時，主動問要不要復盤。點「要」之後，右側 Panel 打開復盤畫面，列出哪些 Skill 或跨檔案的 MD 需要改，可以逐項審查並預覽改動。作者的體感是觸發比單純用復盤 Skill 更準、更主動。
12. **[09:41] 社群玩法（找靈感用）：** 把 LINE 接進 Claude，收到訊息後自動幫忙擬回覆；把 Minecraft 寫進 Mod，等程式跑的空檔可以玩。

## 關鍵參數與快捷鍵
| 項目 | 內容 | 時間點 |
|---|---|---|
| 啟用條件 | 把 Claude Code 更新到最新版（終端機版／Desktop App），Mod 自動開啟，不用設定 | [05:20] |
| 安裝方式 1 | 在終端機輸入安裝指令 | [05:40] |
| 安裝方式 2 | 把 Marketplace 連結貼給 Claude Code，請它安裝 | [05:43] |
| Next Steps 來源 | Claude Plugins Community 的 Repo | [06:10] |
| Next Steps 支援範圍 | 只支援 Claude Code CLI | [06:21] |
| 現成 Mod 數量 | 社群整理了五十幾個 | [06:49] |
| 存放位置 | `~/.claude/plugins` | [07:36] |
| 列出已裝 Mod | `claude plugin list` | [07:43] |
| 移除 Mod | `claude plugin uninstall`，或刪掉資料夾裡的檔案 | [07:47] |
| 自訂快捷指令範例 | `/cost`：由 Mod 直接算花費，不叫 AI、不花 Token | [04:48] |

## 常見錯誤
- **[07:24] 做完沒保存：** 剛做好的 Mod 只是暫存，換對話就消失。改到滿意後要明確叫 Claude 保存。
- **[06:57] 沒審查就裝別人的 Mod：** Mod 能讀檔、執行程式、連網路，要從可靠來源取得，並先確認它的行為。
- **[06:21] 在 Desktop App 直接用 Next Steps：** 它目前只支援 CLI，要先請 Claude 改成 App 版。
- **[04:35] 用打字問 AI 查花費：** 要打一長串字，還會再花一次 Token。改用 Mod 做 `/cost` 這類快捷指令。
- **[05:02] 該用 Hook 卻用 Mod，或反過來：** Hook 跑完就沒了，不能改畫面、不能記狀態、不能跳按鈕互動。這些需求要用 Mod；只是跑腳本就用 Hook。

## 來源
- 影片：Claude 近期最重要的更新：Mods 教學
- 網址：https://www.youtube.com/watch?v=2i3FT1vfcrA
- 頻道：Gary Chen
- 長度：651 秒（約 10:51）
- 字幕語言：zh-TW（繁體中文）
- 是否自動字幕：否，人工字幕（manual）。字幕裡的「dot claude plugins」寫成路徑 `~/.claude/plugins`。
- 影格：`frames/` 資料夾無法列出內容，用常見檔名試讀也都找不到檔案，所以本文的指令和畫面描述**沒有和影格比對過**，全部依字幕整理。

## 補充（非影片內容）
- 影片只說「在終端機輸入安裝指令」，沒在字幕裡講出完整的安裝指令語法；Next Steps 的實際連結作者放在影片資訊欄。使用時請以官方文件和 `claude plugin --help` 為準。
- `claude plugin uninstall` 後面通常要接 Mod／plugin 名稱，名稱可以先用 `claude plugin list` 查。
