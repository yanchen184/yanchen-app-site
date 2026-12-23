---
name: claude-code-mods
description: 安裝、自製、保存與管理 Claude Code 的 Mods（直接改造 Claude Code App 本身的畫面與運作方式的外掛）。當使用者想改 Claude Code 的介面（例如新增儀表板、按鈕、進度條、/cost 之類的快捷指令）、想在 Claude 動手前攔截動作（例如刪檔前確認）、想安裝社群 Mod（如 Next Steps）、想把 Mod 保存下來或列出／移除已裝 Mod，或想判斷某需求該用 Mod 還是 Hook 時觸發。
---

# Claude Code Mods：安裝、自製與管理

## 什麼時候用
當你想改的不是「大腦」（Prompt、CLAUDE.md、Skill），而是 Claude Code 這個 App 本身——它的畫面（窗口）或它執行動作的方式（手腳）——就用 Mod。若只是在某個時間點跑一支外部腳本，用 Hook 就夠了。

## 步驟

1. **[00:55] 先分清楚要改哪一層**
   - 大腦 = AI 模型（如 Opus 5.5、Fable），用 Prompt / CLAUDE.md / Skill 溝通。
   - App = Claude Code（Harness），負責「窗口」（顯示對話、按鈕）與「手腳」（真的在電腦上執行動作）。
   - [01:49] Mod 改的是 App 這一層，裝上去後直接成為 App 的一部分。

2. **[02:06] 確認需求屬於「窗口」或「手腳」**
   - [02:19] 窗口：在畫面上多放東西或改掉不喜歡的設計，例如在旁邊新增一直顯示的 Token 用量儀表板。
   - [02:36] 手腳：在 App 真正動手前插一步，例如 Claude 要刪資料夾（畫面範例 `rm -rf old-assets/`）時，先列出要刪的檔案給你確認再刪。

3. **[02:56] 判斷該用 Mod 還是 Hook**
   - [03:19] Hook = 外包廠商：只是外部腳本（畫面範例 `test.sh`），跑完就結案，碰不到 App 內部介面與記憶體。
   - [03:38] Mod = 正式員工：跑在 App 核心裡，能做到 Hook 做不到的三件事：
     - [03:48] ① 改掉畫面：可加按鈕，甚至拔掉官方內建畫面換成自己的。
     - [04:00] ② 記得住：與 App 共用記憶體，可在背景累計整段對話的 Token、糾正次數等。
     - [04:12] ③ 更多互動：攔截危險動作時跳出按鈕讓你選（直接刪除／移到垃圾桶）；或發明快捷指令，例如 `/cost` 直接由 Mod 算花費，不叫醒 AI、不耗 Token。
   - [05:02] 結論：只是「某時間點 → 跑腳本」用 Hook；要長出新畫面、記複雜數據、做多元互動才用 Mod。

4. **[05:17] 把 Claude Code 更新到最新版**
   - 終端機版或 Desktop App 皆可；更新完 Mod 功能自動開啟，不需另外設定。

5. **[05:35] 安裝別人寫好的 Mod（二擇一）**
   - [05:40] 方法①：在終端機輸入指令（以 Next Steps 為例，指令以影格為準）：
     ```
     claude plugin marketplace add anthropics/claude-plugins-community
     claude plugin install next-steps@claude-community
     ```
   - [05:43] 方法②：把 Mod 的 Marketplace 連結（如 `github.com/…/claude-plugins-community`）貼給 Claude Code，說「請幫我安裝這個 Mod」。
   - [06:01] 範例 Next Steps（Claude Code 團隊工程師 Thariq 原本自用的工具）：每次任務完成後在輸入框上方列出幾個下一步建議（含適合用的 Skill／指令，如 `/review`），可按編號選擇，`0` 為關閉／dismiss。
   - [06:21] Next Steps 目前只支援 Claude Code CLI；用 Claude App 的人可請 Claude 把它改成 App 也能用的版本。
   - [06:48] 開源社群已整理五十幾個現成 Mod（畫面中如 Tool Timing、Error Inbox），可逛逛收集靈感再拼成自己的。

6. **[06:57] 安裝前做安全檢查**
   - Mod 在你自己的電腦上執行，能讀取檔案、執行程式、連上網路。當成陌生軟體看待：從可靠來源下載，確認它會做哪些事再安裝。

7. **[07:11] 自己做一個 Mod**
   - 直接跟 Claude 說「請幫我做一個 Mod：＿＿」，把功能講清楚（畫面範例：「任務跑完時，在輸入框上方跳通知」）。
   - 寫好後立刻載入；想改什麼再講一聲即可（範例：「通知改成綠色」），不用重開。

8. **[07:24] 改到滿意後，交代 Claude 把 Mod 保存起來**
   - 剛做好的 Mod 只是暫存，換個對話就不見。

9. **[07:33] 管理已安裝的 Mod**
   - 位置：`~/.claude/plugins/` 底下（畫面範例子資料夾：`next-steps/`、`token-weather/`、`blast-radius/`）。
   - 列出：`claude plugin list`
   - 移除：`claude plugin uninstall`，或直接刪掉 `~/.claude/plugins/` 下對應資料夾。

10. **[07:54] 參考作者的自製 Mod 範例來設計自己的**
    - [08:05] 任務進度條：同時開多個 Claude Code session 時，輸入框上方列出所有正在跑的任務，每個一條進度條，顯示百分比與預估剩餘時間（如 `72% ~30m`），完成變綠色打勾，點任務名稱跳回該對話，可按 `×` 收起。
    - [08:37] 復盤：偵測到你在糾正 Claude 時主動問要不要復盤；同意後在右側 Panel 打開復盤畫面，列出要改哪些 Skill 或 CLAUDE.md 等 MD 檔，逐項預覽 diff，按「套用」才會改檔（另有「略過」「收起」）。作者認為比單純的復盤 Skill 觸發更精準、更主動。

11. **[09:41] 發想更多玩法**
    - 社群範例：把 LINE 接進 Claude，收到訊息自動擬回覆；把 Minecraft 寫進 Mod，在等程式跑的空檔玩遊戲。

## 關鍵參數與快捷鍵

| 項目 | 值／指令 | 說明 | 時間點 |
|---|---|---|---|
| 啟用條件 | 更新 Claude Code 到最新版 | 終端機或 Desktop App，更新後自動開啟，免設定 | [05:20] |
| 加入 Marketplace | `claude plugin marketplace add anthropics/claude-plugins-community` | 安裝社群 Mod 前先加來源 | [05:40] |
| 安裝 Mod | `claude plugin install next-steps@claude-community` | 以 Next Steps 為例 | [05:40] |
| 交給 Claude 安裝 | 貼 Marketplace 連結＋「請幫我安裝這個 Mod」 | 免打指令 | [05:43] |
| 自製 | 「請幫我做一個 Mod：＿＿」 | 寫好即載入，修改不用重開 | [07:14] |
| 保存 | 告訴 Claude 把 Mod 保存起來 | 否則換對話就消失 | [07:28] |
| 存放位置 | `~/.claude/plugins/` | 每個 Mod 一個資料夾 | [07:36] |
| 列出已裝 | `claude plugin list` | | [07:43] |
| 移除 | `claude plugin uninstall`（或刪資料夾） | | [07:47] |
| 自製快捷指令範例 | `/cost` | 由 Mod 直接算花費，不耗 Token | [04:48] |
| Next Steps 選項 | `1`/`2`/`3` 選建議，`0` dismiss/關閉 | 只支援 CLI | [06:09] |
| 社群現成 Mod 數量 | 五十幾個 | | [06:49] |

## 常見錯誤
- **自製 Mod 沒保存**：剛做好的 Mod 是暫存的，換個對話就不見；改到滿意一定要叫 Claude 保存。[07:24]
- **隨便裝來路不明的 Mod**：Mod 能讀檔、執行程式、連網，要當陌生軟體對待，先確認來源與行為再裝。[06:57]
- **用 Claude App 卻直接裝只支援 CLI 的 Mod**：Next Steps 目前只支援 CLI，App 使用者需請 Claude 改成 App 版。[06:21]
- **把 Mod 和 Hook 搞混**：需要畫面、記憶狀態或互動按鈕時，Hook 做不到（外部腳本、跑完就沒、碰不到 App 內部）。[03:09]
- **用問 AI 的方式查花費**：打字問「目前花了多少 Token」既要打一長串，又會再扣一次 Token；改用 Mod 快捷指令。[04:35]
- **用 Skill 做復盤觸發不準**：作者體感復盤 Skill 靠模型自己想起來、命中率低；改成 Mod 偵測到糾正就問，更到位。[09:17]

## 來源
- 影片：Claude 近期最重要的更新：Mods 教學 — https://www.youtube.com/watch?v=2i3FT1vfcrA
- 頻道：Gary Chen
- 長度：約 10 分 51 秒
- 字幕語言：zh-TW（繁體中文），人工字幕（manual，非自動字幕）
- 指令、路徑、介面文字以影片影格為準。

## 補充（非影片內容）
- 影片口述的「claude plugin uninstall」未示範完整參數；實際使用時通常需在後面接 Mod 名稱（例如 `claude plugin uninstall next-steps@claude-community`），建議以 `claude plugin --help` 確認目前版本的語法。
- 影片中 `/cost` 是「自製 Mod 快捷指令」的示意；你的 Claude Code 版本可能已有同名內建指令，自製時可換個名稱避免衝突。
