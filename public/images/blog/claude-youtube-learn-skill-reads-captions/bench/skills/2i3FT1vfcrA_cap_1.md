---
name: claude-code-mods
description: 安裝、製作、保存、管理 Claude Code Mods（直接改造 Claude Code App 本身的畫面與行為）。使用者想「改 Claude Code 的介面／加儀表板／加自訂斜線指令（例如 /cost）／在 Claude 執行動作前攔截確認／安裝別人寫的 Mod（例如 Next Steps）／自己用 prompt 做一個 Mod／列出或移除已裝的 Mod」，或者想知道 Mod 和 Hook 該選哪個時觸發。
---

# Claude Code Mods：安裝、製作與管理

## 什麼時候用
你想改的是 Claude Code 這個 App（Harness）本身，例如畫面、內部狀態、互動方式、自訂快捷指令，而不只是透過 Prompt、CLAUDE.md、Skill 跟模型溝通。如果只是要在某個時間點跑一支外部腳本，用 Hook 就夠了。

## 步驟

1. **[00:00:57] 先判斷要改哪一層**：Claude Code 由兩部分組成，一是模型（大腦），二是 App/Harness（窗口和手腳）。Prompt、CLAUDE.md、Skill 都是在跟大腦溝通；Mod 改的是 App 這一層，裝上去就成為 App 的一部分。
2. **[00:02:09] 決定要升級「窗口」還是「手腳」**：
   - 窗口：在畫面上多放東西，或改掉不喜歡的設計（例如在旁邊加一個常駐的 Token 用量儀表板）。
   - 手腳：在 App 真正執行動作之前插一步，例如 Claude 要刪資料夾時，先列出即將被刪的檔案，等你同意才刪。
3. **[00:03:09] 選 Mod 還是 Hook**：
   - Hook 是外部腳本，像外包廠商，跑完就結束。它碰不到 App 的程式介面，也不能把資料存在 App 的記憶體裡。
   - Mod 跑在 App 核心裡，像正式員工，能做到三件 Hook 做不到的事：(1) 改畫面，包括拔掉官方內建畫面換成自己的；(2) 記住整段對話發生的事，例如花了多少 Token、糾正過幾次；(3) 更多元的互動：跳出按鈕跟你商量（直接刪除還是移到垃圾桶），或自訂快捷指令。
   - [00:04:34] 自訂快捷指令的例子：做一個 `/cost`，直接由 Mod 算出這次對話花了多少，不用叫 AI 起來，所以不耗 Token。
   - [00:05:02] 結論：只是定時丟腳本出去跑，用 Hook；要長出新畫面、記住複雜數據、做互動，用 Mod。
4. **[00:05:20] 把 Claude Code 更新到最新版**：終端機版和 Desktop App 都要更新。更新後 Mod 功能會自動開啟，不用另外設定。
5. **[00:05:38] 安裝別人寫好的 Mod**，有兩種方法：
   - 在終端機輸入安裝指令。
   - 把 Mod 的 Marketplace 連結丟給 Claude Code，跟它說「請幫我安裝這個 Mod」。
6. **[00:06:01] 範例：安裝 Next Steps**（Claude Code 團隊工程師 Thariq 原本寫給自己用的 Mod）：
   - 到 Claude Plugins Community 的 Repo 找 Next Steps 的連結，貼給 Claude Code 請它安裝。
   - [00:06:21] 這個 Mod 目前只支援 Claude Code CLI。如果用的是 Claude App，可以請 Claude 把它改成 App 也能用的版本。
   - [00:06:29] 效果：每次任務完成後，輸入框上方會跳出幾個下一步建議，還會提示現在適合用哪個 Skill 或指令。
7. **[00:06:48] 找靈感**：開源社群已經整理出五十幾個現成的 Mod，可以參考後拼成自己的版本。
8. **[00:06:57] 安裝前先審查**：Mod 在你的電腦上執行，能讀檔、執行程式、連網路。把它當成來路不明的軟體看待：從可靠的來源取得，並確認它會做哪些事之後再裝。
9. **[00:07:11] 自己做 Mod**：直接跟 Claude 說「請幫我做一個 Mod」，再把功能講清楚。寫好後會立刻載入；想改什麼再講一聲就好，不用重開。
10. **[00:07:24] 改到滿意後要求保存**：剛做好的 Mod 只是暫存的，換一個對話就不見了。滿意後一定要交代 Claude 把這個 Mod 保存起來。
11. **[00:07:33] 管理已安裝的 Mod**：
    - 存放位置：使用者家目錄下的 `.claude/plugins`（影片說的是「根目錄的 dot claude plugins」）。
    - 列出已安裝的：`claude plugin list`
    - 移除：`claude plugin uninstall`，或直接到上面的資料夾把檔案刪掉。
12. **[00:07:54] 參考作者自製的 Mod 構想**（都是請 Claude 寫的）：
    - **任務進度條**：同時開好幾個 session 時，在輸入框上方列出所有正在跑的任務，每個任務一條進度條，標出百分比和大約剩幾分鐘。跑完的變成綠色打勾，點任務名稱會跳回那個對話。
    - **[00:08:37] 復盤**：自動判斷你是不是正在糾正 Claude，主動問要不要復盤。點「要」之後，會在右邊的 Panel 打開復盤畫面，列出哪些 Skill 或跨檔案的 MD 需要改，可以逐項審查並預覽改動。作者覺得它比單用一個復盤 Skill 更可靠，觸發時機更準、也更主動。
13. **[00:09:41] 社群玩法參考**：把 LINE 接進 Claude 自動擬回覆；把 Minecraft 寫進 Mod，等程式跑的空檔可以玩。

## 關鍵參數與快捷鍵

| 項目 | 值／用法 | 時間點 |
|---|---|---|
| 啟用條件 | 更新到最新版 Claude Code（終端機版或 Desktop App），Mod 功能自動開啟，不用設定 | [00:05:20] |
| 安裝方式 1 | 在終端機輸入安裝指令 | [00:05:40] |
| 安裝方式 2 | 把 Marketplace 連結貼給 Claude Code：「請幫我安裝這個 Mod」 | [00:05:43] |
| 製作 Mod 的 prompt | 「請幫我做一個 Mod」＋清楚描述功能 | [00:07:14] |
| 存放位置 | `~/.claude/plugins` | [00:07:36] |
| 列出已安裝的 Mod | `claude plugin list` | [00:07:43] |
| 移除 Mod | `claude plugin uninstall`，或刪除 `~/.claude/plugins` 底下對應的檔案 | [00:07:47] |
| 自訂指令範例 | `/cost`：由 Mod 直接計算花費，不耗 Token | [00:04:48] |
| Next Steps 來源 | Claude Plugins Community Repo；目前只支援 CLI | [00:06:10] |
| 社群現成 Mod 數量 | 五十幾個 | [00:06:49] |

## 常見錯誤
- **做好的 Mod 沒保存**：新做的 Mod 是暫存的，換一個對話就消失。改到滿意後要明確請 Claude 保存。[00:07:24]
- **沒審查就裝別人的 Mod**：Mod 能讀檔、執行程式、連網路，等同安裝不明軟體。只從可靠的來源取得，並確認它的行為。[00:06:57]
- **用 Hook 做 Mod 才做得到的事**：Hook 是外部腳本，改不了畫面、存不了 App 的記憶體狀態、跑完就沒了。需要畫面、狀態或互動時要用 Mod。[00:03:14]
- **用打字問 AI 的方式查花費**：每問一次都要再扣一次 Token。改用 Mod 做的快捷指令（例如 `/cost`）更快，也不耗 Token。[00:04:35]
- **以為 CLI 專用的 Mod 在 App 不能用**：例如 Next Steps 目前只支援 CLI，但可以請 Claude 改成 App 也能用的版本。[00:06:21]
- **以為要重開才會生效**：自己做的 Mod 寫好就立刻載入，改了也不用重開。[00:07:19]

## 來源
- 影片：〈Claude 近期最重要的更新：Mods 教學〉 https://www.youtube.com/watch?v=2i3FT1vfcrA
- 頻道：Gary Chen
- 長度：10:51
- 字幕語言：zh-TW（繁體中文）
- 自動字幕：否，是人工字幕（manual）。不過有幾處口語化的寫法這份文件做了整理：「dot claude plugins」整理成 `~/.claude/plugins`，指令寫成 `claude plugin list` / `claude plugin uninstall`；影片說的「根目錄」依上下文理解為使用者家目錄。

## 補充（非影片內容）
- 影片沒有給出「在終端機用安裝指令安裝 Mod」的確切語法，也沒說 `claude plugin uninstall` 後面要接什麼參數（推測是 Mod 名稱）。實際使用前請先跑 `claude plugin --help` 或查官方文件確認。
- `~/.claude/plugins` 的路徑：Windows 通常是 `%USERPROFILE%\.claude\plugins`，macOS/Linux 是 `~/.claude/plugins`。這是依慣例推斷的，影片沒有明講。
- 影片提到的 Mod 安裝連結和完整 prompt 放在影片資訊欄和作者的 Skool 社群，本文件沒有收錄。
