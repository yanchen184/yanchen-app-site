---
name: claude-code-mods
description: 安裝、自製、保存與管理 Claude Code Mods（改造 Claude Code App 本身的畫面與行為）。當使用者想改 Claude Code 的介面（例如加儀表板、進度條）、攔截 Claude 的動作（例如刪檔前先確認）、發明不耗 Token 的自訂快捷指令（例如 /cost）、安裝別人的 Mod（例如 Next Steps）、列出或移除已裝的 Mod，或在猶豫該用 Hook 還是 Mod 時觸發。
---

# Claude Code Mods：安裝、自製與管理

## 什麼時候用
當你想改的是 Claude Code 這個 App 本身（畫面長相、執行動作前的處理、記住整段對話的狀態、自訂快捷指令），而不只是用 Prompt、CLAUDE.md、Skill 跟模型溝通時，就用 Mod。如果只是在某個時間點跑一個外部腳本，用 Hook 就夠了。

## 步驟

1. **先分清楚要改哪一層** `[00:57]`
   - 模型（例如 Opus 5.5、Fable）是「大腦」。Prompt、CLAUDE.md、Skill 都只是在跟大腦溝通 `[01:29]`。
   - Claude Code App（Harness）是大腦的「窗口和手腳」，負責顯示畫面、真正去執行動作。Mod 改的是這一層 `[01:49]`。

2. **決定要升級窗口還是手腳** `[02:09]`
   - 窗口：在畫面上加東西，或改掉不喜歡的設計，例如加一個一直顯示的 Token 用量儀表板 `[02:19]`。
   - 手腳：在 App 真正動手之前先插一步，例如 Claude 要刪資料夾時，先列出會被刪的檔案，等你同意才刪 `[02:36]`。

3. **判斷用 Hook 還是 Mod** `[03:09]`
   - Hook 是「外包廠商」：只是外部腳本，碰不到 App 的程式介面和記憶體，跑完就結束 `[03:19]`。
   - Mod 是「正式員工」：直接跑在 App 核心裡，所以能做到 Hook 做不到的三件事 `[03:38]`：
     1. 改畫面，甚至把官方內建的畫面拿掉換成自己的 `[03:48]`
     2. 記住發生過的事（花了多少 Token、糾正過幾次） `[04:00]`
     3. 更多元的互動：跳出按鈕問你（例如「直接刪除」或「移到垃圾桶」），或自訂快捷指令（例如 `/cost`），由 Mod 直接算，不叫醒 AI、不耗 Token `[04:12]`
   - 結論：只是在某個時間點跑腳本就用 Hook；要新畫面、記住複雜數據、多元互動就用 Mod `[05:02]`。

4. **把 Claude Code 更新到最新版** `[05:20]`
   終端機版和 Desktop App 都要更新。更新完 Mod 功能就自動開啟，不用另外設定。

5. **安裝別人寫好的 Mod（兩種方法）** `[05:38]`
   - 方法 A：在終端機輸入安裝指令。
   - 方法 B：把 Mod 的 Marketplace 連結貼給 Claude Code，跟它說「請幫我安裝這個 Mod」。
   - 範例：**Next Steps**（Claude Code 團隊工程師 Thariq 原本自己用的工具）`[06:01]`。到 Claude Plugins Community 的 Repo 找到 Next Steps 的連結，貼給 Claude Code 請它安裝。裝好後每次任務完成，輸入框上方會跳出幾個下一步建議，也會提示當下適合用哪個 Skill 或指令 `[06:29]`。
   - Next Steps 目前只支援 Claude Code CLI。用 Claude App 的話，可以請 Claude 把它改成 App 也能用的版本 `[06:21]`。
   - 開源社群已經整理出五十幾個現成的 Mod，可以拿來找靈感、拼成自己的 Mod `[06:48]`。

6. **安裝前先做安全檢查** `[06:57]`
   Mod 在你自己的電腦上執行，能讀檔案、執行程式、連網路。把它當成下載不知名的軟體看待：盡量從可靠來源下載，並先確認它會做哪些事再安裝。

7. **自己做 Mod** `[07:11]`
   直接跟 Claude 說「請幫我做一個 Mod」，把功能講清楚。寫好後會立刻載入；想改什麼再講一聲就好，不用重開。

8. **改到滿意後，記得交代 Claude 把 Mod 保存起來** `[07:24]`
   剛做好的 Mod 只是暫存的，換個對話就不見了。

9. **管理已裝的 Mod** `[07:33]`
   - 存放位置：家目錄下的 `~/.claude/plugins`
   - 列出已裝的 Mod：`claude plugin list`
   - 移除：`claude plugin uninstall`，或直接到上面的資料夾把它的檔案刪掉

10. **參考作者的自製 Mod 找靈感** `[07:54]`
    - **任務進度條** `[08:05]`：同時開好幾個 session 時，輸入框上方會列出所有正在跑的任務，每個一條進度條，標出百分比和大約剩幾分鐘；跑完的變成綠色打勾；點任務名稱就跳回那個對話。
    - **復盤** `[08:37]`：自動判斷你是不是正在糾正 Claude，主動問要不要復盤。按「要」之後會在右側 Panel 打開復盤畫面，列出哪些 Skill 或跨檔案的 MD 需要改，並讓你逐項審查、預覽改動。作者覺得它比單靠復盤 Skill 更可靠，觸發時機更準、也更主動。
    - 社群案例 `[09:41]`：把 LINE 接進 Claude 自動擬回覆；把 Minecraft 寫進 Mod，等程式跑的空檔可以玩。

## 關鍵參數與快捷鍵

| 項目 | 值／指令 | 說明 | 時間 |
|---|---|---|---|
| 啟用條件 | 更新 Claude Code 到最新版 | 終端機版與 Desktop App 都適用，更新後自動開啟，不用設定 | `[05:20]` |
| 安裝方式 A | 終端機安裝指令 | 傳統做法（影片沒給出完整指令） | `[05:40]` |
| 安裝方式 B | 把 Marketplace 連結貼給 Claude Code | 說「請幫我安裝這個 Mod」 | `[05:43]` |
| 自製 | 「請幫我做一個 Mod」＋功能描述 | 立即載入，修改不用重開 | `[07:14]` |
| 存放位置 | `~/.claude/plugins` | 所有裝好的 Mod 都放這裡 | `[07:36]` |
| 列出 Mod | `claude plugin list` | 在終端機輸入 | `[07:43]` |
| 移除 Mod | `claude plugin uninstall` | 或直接刪掉資料夾裡的檔案 | `[07:47]` |
| 自訂快捷指令範例 | `/cost` | 由 Mod 直接算 Token／花費，不耗 Token | `[04:48]` |
| Next Steps 來源 | Claude Plugins Community Repo | 目前只支援 Claude Code CLI | `[06:10]` |
| 社群現成 Mod 數量 | 五十幾個 | 開源社群整理 | `[06:49]` |

## 常見錯誤
- **自製的 Mod 忘記保存**：剛做好的 Mod 只是暫存，換個對話就不見了。改到滿意後要明確交代 Claude 保存 `[07:24]`。
- **隨便裝來路不明的 Mod**：Mod 能讀檔、執行程式、連網路。要從可靠來源下載，並先確認它會做什麼 `[06:57]`。
- **用 Hook 做 Mod 才做得到的事**：Hook 是外部腳本，改不了畫面、存不了狀態、做不了互動式按鈕 `[03:30]`。
- **用打字問 AI 的方式查花費**：每次問都要再耗 Token。改用 Mod 做 `/cost` 這類快捷指令 `[04:34]`。
- **在 Claude App 直接用只支援 CLI 的 Mod**：例如 Next Steps 目前只支援 CLI，要先請 Claude 改成 App 版 `[06:21]`。
- **以為 Mod 要另外開啟**：更新到最新版就自動開啟，不用設定 `[05:26]`。

## 來源
- 影片：「Claude 近期最重要的更新：Mods 教學」 https://www.youtube.com/watch?v=2i3FT1vfcrA
- 頻道：Gary Chen
- 長度：10:51
- 字幕語言：zh-TW（繁體中文）
- 是否自動字幕：否（manual，人工字幕）
- 註：字幕裡的「dot claude plugins」是口語唸法，這裡寫成路徑 `~/.claude/plugins`。

## 補充（非影片內容）
- 影片只說了 `claude plugin uninstall`，沒示範參數。實際使用時通常要在後面加上 Mod 名稱（可以先用 `claude plugin list` 查），具體語法請以 `claude plugin --help` 為準。
- 影片沒給出「終端機安裝指令」的完整寫法；不確定的話，用「把 Marketplace 連結貼給 Claude Code」的方法比較保險。
- 在 Windows 上，`~/.claude/plugins` 對應到 `%USERPROFILE%\.claude\plugins`。
