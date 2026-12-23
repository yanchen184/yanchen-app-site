---
name: claude-code-mods
description: 安裝、自製、管理 Claude Code 的 Mods（直接改造 Claude Code App 畫面與運作方式的外掛）。當使用者想改 Claude Code 的介面（加儀表板、按鈕、面板）、在動作執行前攔截確認、做不經 AI 的自訂快捷指令（如 /cost）、安裝社群 Mod（如 Next Steps）、或詢問 Mod 和 Hook／Skill 差在哪、Mod 存在哪、怎麼列出或移除時觸發。
---

# Claude Code Mods：安裝、自製與管理

## 什麼時候用
你想改的是 Claude Code 這個 App 本身（畫面長什麼樣、動作怎麼執行），不是只跟模型溝通（Prompt、CLAUDE.md、Skill 都只影響模型）時，就用 Mod。如果只是在某個時間點跑一支腳本，用 Hook 就夠了。

## 步驟

1. **[00:57] 先分清楚要改哪一層。** Claude Code 由兩部分組成：「大腦」是 AI 模型（如 Opus 5.5、Fable），負責思考和決定下一步；「Claude Code App」是 Harness，負責當窗口（顯示對話、按鈕）和手腳（真的去電腦上執行動作）。Prompt、CLAUDE.md、Skill 只能影響大腦，Mod 改的是 App 這一層。
2. **[02:09] 決定 Mod 要從哪一邊升級 App：**
   - **窗口 [02:19]**：在畫面上加東西，或換掉你不喜歡的設計。例如官方的 Token 用量顯示不合你的習慣，就在旁邊加一個自己的儀表板，讓它一直顯示著。
   - **手腳 [02:36]**：在 App 真的執行前先插一步。例如 Claude 要刪除資料夾（畫面範例：`old-assets/`）時，Mod 先把要刪的檔案列出來給你檢查，你同意後才刪。
3. **[03:09] 判斷要用 Mod 還是 Hook。** Hook 是「外包廠商」：本質上只是一支外部腳本（如 `test.sh`），跑完就結束，碰不到 App 的程式介面，也不能把資料存在 App 的記憶體裡。Mod 是「正式員工」：直接跑在 App 核心裡，所以能做到 Hook 做不到的三件事：
   - **[03:48] 改掉畫面**：可以加按鈕，也可以直接拿掉官方內建的畫面，換成你自己的。
   - **[04:00] 記得住**：跟 App 共用記憶體，會在背景記著整段對話用了多少 Token、你糾正過它幾次（畫面範例：本對話 Token 48,920、糾正 3 次）。
   - **[04:12] 更多互動**：
     - 停下來跟你商量：攔截到危險動作（如 `rm -rf old-assets/`）時，在畫面上跳出按鈕，問你要直接刪除還是移到垃圾桶，你點了它才繼續。
     - 自己發明快捷功能：例如做一個 `/cost` 指令，由 Mod 直接算出這次對話花了多少錢，不必叫 AI 起來處理，所以很快，也不會多花 Token。
   - **[05:02] 結論**：只是在某個時間點丟個任務出去跑腳本 → 用 Hook；要讓 App 長出新畫面、記住複雜數據、跟你有更多互動 → 用 Mod。
4. **[05:20] 把 Claude Code 更新到最新版**（終端機版或 Desktop App 都要）。更新後 Mod 功能會自動開啟，不用另外設定。
5. **[05:31] 選擇 Mod 的來源**：安裝別人寫好的，或自己做。
6. **[05:38] 安裝別人寫好的 Mod，有兩種方法：**
   - ① 在終端機輸入指令（影格畫面）：
     ```
     claude plugin marketplace add anthropics/claude-plugins-community
     claude plugin install next-steps@claude-community
     ```
   - ② 直接把 Mod 的 Marketplace 連結貼給 Claude Code，說「請幫我安裝這個 Mod」（畫面範例：`github.com/…/claude-plugins-community 請幫我安裝這個 Mod`），它會自己裝好。
7. **[06:01] 範例：安裝 Next Steps。** 這是 Claude Code 團隊工程師 Thariq 原本寫給自己用、後來公開的 Mod。到 Claude Plugins Community repo 找到 Next Steps 的連結，貼給 Claude Code 請它安裝。裝好後，每次 Claude 做完任務，輸入框上方會出現幾個編號的下一步建議（0 是 dismiss／關閉），也會提醒你現在適合用哪個 Skill 或指令（例如 `/review`）。工作流程固定的人用它可以少打很多 Prompt。
   - **[06:21]** 它目前只支援 Claude Code CLI，Claude App 還不支援。可以請 Claude 幫你改成 App 也能用的版本。
8. **[06:48] 找靈感**：開源社群已經有人整理出五十幾個現成的 Mod（畫面上是 GitHub 的 Awesome Claude Code Mods 清單，例如 Tool Timing 用來測量工具的延遲、呼叫次數和失敗次數；Error Inbox 會把最近 30 次失敗或被拒絕的工具呼叫放在同一個面板）。可以拿來參考，拼成你自己的 Mod。
9. **[06:57] 安裝前先審查**：Mod 在你自己的電腦上執行，能讀檔案、執行程式、連上網路。要把它當成來路不明的軟體看待：盡量從可靠來源下載，先確認它會做哪些事再安裝。
10. **[07:11] 自己做 Mod**：直接跟 Claude 說「請幫我做一個 Mod」，再把功能講清楚（畫面範例：「請幫我做一個 Mod：任務跑完時，在輸入框上方跳通知」）。寫好後會馬上載入；想改什麼再講一聲就好（例如「通知改成綠色」），不用重開。
11. **[07:24] 改到滿意後，記得叫 Claude 把 Mod 保存起來。** 剛做好的 Mod 只是暫存，換一個對話就不見了。
12. **[07:33] 管理已安裝的 Mod：**
    - 存放位置：`~/.claude/plugins/`（畫面範例有 `next-steps/`、`token-weather/`、`blast-radius/`）。
    - 列出已安裝的：`claude plugin list`
    - 移除：`claude plugin uninstall`，或直接進上面的資料夾刪掉它的檔案。
13. **[07:54] 自製 Mod 的參考範例（作者請 Claude 寫的）：**
    - **任務進度條 [08:05]**：適合同時開好幾個 Claude Code session 的情況。輸入框上方列出所有正在跑的任務，每個任務一條進度條，旁邊有百分比和大約剩幾分鐘（如 72% ~30m）。跑完的會變成綠色打勾，點任務名稱就跳回那個對話，按 × 可以收起來。
    - **復盤 [08:37]**：自動偵測你正在糾正 Claude，主動問要不要復盤。點「要」之後，會在右側 Panel 打開復盤畫面，列出要改哪些 Skill 或跨檔案的 MD（如 CLAUDE.md）。每一條建議都附 diff 預覽，有「套用／略過／收起」三個按鈕，按「套用」才會真的改檔案。作者覺得這比單用復盤 Skill 可靠：Skill 要靠模型自己想起來，命中率低；Mod 偵測到糾正就會問，時機比較準，也比較主動。
14. **[09:41] 社群玩法**：有人把 LINE 接進 Claude，女朋友傳訊息來時會自動幫忙擬回覆；也有人把 Minecraft 做成 Mod，等程式跑的空檔可以玩。

## 關鍵參數與快捷鍵

| 項目 | 值／指令 | 說明 |
|---|---|---|
| 啟用條件 | 更新 Claude Code 到最新版 | 終端機版和 Desktop App 都適用，更新後自動開啟，不用設定 |
| 加入社群 Marketplace | `claude plugin marketplace add anthropics/claude-plugins-community` | 影格 05:51 |
| 安裝 Next Steps | `claude plugin install next-steps@claude-community` | 影格 05:51；`@` 後面是 `claude-community`，不是 repo 全名 |
| 列出已安裝 Mod | `claude plugin list` | 在終端機執行 |
| 移除 Mod | `claude plugin uninstall` | 也可以直接刪掉資料夾 |
| 存放路徑 | `~/.claude/plugins/` | 每個 Mod 一個子資料夾 |
| 自訂快捷指令範例 | `/cost` | 由 Mod 直接計算花費，不經過 AI，不耗 Token |
| Next Steps 選項 | `1`–`3` 是建議，`0` 是 dismiss（關閉） | 目前只支援 CLI |
| 復盤 Mod 按鈕 | 套用／略過／收起 | 按「套用」才會改檔案 |
| 社群現成 Mod 數量 | 五十幾個 | Awesome Claude Code Mods 清單 |
| Error Inbox 保留筆數 | 最近 30 次失敗或被拒絕的工具呼叫 | 影格 06:53 |

## 常見錯誤

- **自製的 Mod 沒保存**：剛做好的 Mod 只是暫存，換對話就消失。改到滿意後要明確叫 Claude 保存。[07:24]
- **隨便裝別人的 Mod**：Mod 能讀檔案、執行程式、連網路。要從可靠來源下載，先確認它會做什麼再裝。[06:57]
- **以為所有 Mod 在 Claude App 都能用**：Next Steps 目前只支援 CLI，在 App 上要先請 Claude 改成相容的版本。[06:21]
- **用打字問 AI 的方式查用量**：每問一次又要多花 Token。這類需求做成 Mod 快捷指令（如 `/cost`）比較好。[04:35]
- **該用 Mod 時用了 Hook（或反過來）**：Hook 跑完就沒了，不能改畫面也記不住狀態。需要 UI、狀態或互動就用 Mod；只是在某個時間點跑腳本，用 Hook 就夠。[05:02]
- **只靠 Skill 做復盤**：作者覺得觸發不夠準（要靠模型自己想起來）。改成 Mod 由偵測到糾正來觸發，比較可靠。[09:17]

## 來源

- 影片：Claude 近期最重要的更新：Mods 教學 — https://www.youtube.com/watch?v=2i3FT1vfcrA
- 頻道：Gary Chen
- 長度：約 10 分 51 秒（651 秒）
- 字幕語言：zh-TW（繁體中文）
- 是否自動字幕：否，是人工字幕（manual）。指令和路徑以影格畫面為準。
- 影片提到的 Mod 安裝連結、作者自製 Mod 的完整 Prompt，作者說放在影片資訊欄和 Skool（Gary AI 實戰營）文章裡，這份文件沒有收錄。

## 補充（非影片內容）

- 字幕說的「dot claude plugins」在影格上是 `~/.claude/plugins/`，`~` 指的是使用者家目錄；字幕說成「電腦根目錄」並不精確。
- 05:51 的影格裡，marketplace 加入時用的 repo 是 `anthropics/claude-plugins-community`，安裝時的後綴卻是 `@claude-community`。後綴應該是該 marketplace 自己宣告的名稱，所以實際安裝時要照 marketplace 顯示的名稱打。這是推論，影片沒有說明。
- 影片 `claude plugin uninstall` 後面沒示範參數，通常要接 Mod 名稱（例如 `next-steps`）。這也是推論。
- 10:01 的影格中，「Minecraft」範例旁的社群貼文寫的是把 Minecraft 做成 Elden Ring 的 mod，跟口白說的「寫進 Claude Code Mod」不完全一致，引用時要注意。
