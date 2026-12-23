---
name: claude-code-mods
description: 安裝、自製、保存與管理 Claude Code 的 Mods（直接改造 Claude Code App 本身畫面與運作方式的擴充）。當使用者想改 Claude Code 的介面（例如加儀表板、進度條、按鈕）、攔截 Claude 的動作（例如刪除前先確認）、自訂不耗 Token 的快捷指令（例如 /cost）、安裝社群 Mod（例如 Next Steps）、查看或移除已裝的 Mod，或想知道 Mod 和 Hook／Skill 差在哪時觸發。
---

# Claude Code Mods：安裝、自製與管理

## 什麼時候用
想改造 Claude Code「App 這一層」（畫面長相、動作執行前的處理、新的互動或快捷指令），而不只是用 Prompt／CLAUDE.md／Skill 跟模型溝通時使用。只是要在某個時間點跑個外部腳本的話，用 Hook 就夠了。

## 步驟

1. **[01:01] 先搞清楚要改的是哪一層**
   - Claude Code = 大腦（AI 模型，如 Opus 5.5、Fable）+ App（Harness，負責「窗口」和「手腳」）。
   - Prompt、CLAUDE.md、Skill 都是在跟大腦溝通；Mod 改的是 App 這一層 [01:49]。

2. **[02:16] 決定 Mod 要從哪裡升級**
   - **窗口** [02:19]：在畫面上多放東西或改掉不喜歡的設計，例如自己做一個常駐顯示的 Token 用量儀表板。
   - **手腳** [02:36]：在 App 真的動手前插一步，例如 Claude 要刪資料夾（畫面示範 `rm -rf old-assets/`）前，先列出將被刪除的檔案讓你確認。

3. **[03:09] 判斷該用 Mod 還是 Hook**
   - Hook ＝「外包廠商」：只是電腦裡的外部腳本（如 `test.sh`），碰不到 App 程式介面、不能存資料在 App 記憶體，跑完就沒了 [03:19]。
   - Mod ＝「正式員工」：跑在 App 核心裡，能做到 Hook 做不到的三件事 [03:46]：
     1. 改掉畫面：加按鈕，甚至把官方內建畫面拔掉換成自己的 [03:48]。
     2. 記得住：與 App 共用記憶體，可在背景累計整段對話的 Token 用量、糾正次數 [04:00]。
     3. 更多互動 [04:12]：攔截危險動作時跳出按鈕問你「直接刪除還是移到垃圾桶」[04:16]；自創快捷指令，例如 `/cost` 直接由 Mod 算出花費，不叫 AI、不耗 Token [04:30]。
   - 結論 [05:02]：在某時間點跑腳本 → Hook；要長出新畫面、記住複雜數據、多元互動 → Mod。

4. **[05:20] 把 Claude Code 更新到最新版**
   - 終端機或 Desktop App 都一樣；更新後 Mod 功能自動開啟，不需另外設定。

5. **[05:38] 安裝別人寫好的 Mod（兩種方法擇一）**
   - 方法一：在終端機輸入安裝指令（畫面示範）：
     ```
     claude plugin marketplace add anthropics/claude-plugins-community
     claude plugin install next-steps@claude-community
     ```
   - 方法二 [05:43]：把 Mod 的 Marketplace 連結貼給 Claude Code，說「請幫我安裝這個 Mod」（畫面示範：`github.com/…/claude-plugins-community 請幫我安裝這個 Mod`）。

6. **[06:01] 範例：安裝 Next Steps**
   - 作者是 Claude Code 團隊工程師 Thariq，原本自用後公開。
   - 到 Claude Plugins Community 這個 Repo 找到 Next Steps 的連結，貼給 Claude Code 請它安裝 [06:10]。
   - 目前只支援 Claude Code CLI，Claude App 尚未支援；可請 Claude 幫你改成 App 也能用的版本 [06:21]。
   - 效果 [06:29]：每次任務完成後，輸入框上方跳出編號的下一步建議（如 1 執行完整測試、2 用 `/review` 檢查改動、3 開 draft PR、0 關閉），還會提醒適合用哪個 Skill／指令。

7. **[06:48] 到社群找靈感**
   - 開源社群已整理出五十幾個現成 Mod（畫面上的 GitHub 列表可見 Tool Timing、Error Inbox 等），可逛逛後拼成自己的 Mod。
   - 安裝前先確認來源與行為（見「常見錯誤」）[06:57]。

8. **[07:11] 自己做一個 Mod**
   - 直接跟 Claude 說「請幫我做一個 Mod：＿＿」並把功能講清楚（畫面示範：「請幫我做一個 Mod：任務跑完時，在輸入框上方跳通知」）。
   - 寫好會立刻載入；想改就再說一聲（例：「通知改成綠色」），不用重開 [07:19]。

9. **[07:24] 改到滿意後，請 Claude 把 Mod 保存起來**
   - 剛做好的 Mod 只是暫存，換個對話就不見。

10. **[07:33] 管理已安裝的 Mod**
    - 位置：`~/.claude/plugins/`（畫面範例子資料夾：`next-steps/`、`token-weather/`、`blast-radius/`）。
    - 查看：`claude plugin list` [07:43]。
    - 移除：`claude plugin uninstall`，或直接刪掉上述資料夾裡對應的檔案 [07:46]。

11. **[07:54] 參考作者自製的兩個 Mod 構想**
    - **任務進度條** [08:05]：同時開多個 session 時，輸入框上方列出所有進行中任務，每個一條進度條，顯示百分比與剩餘時間（如 72% ~30m），完成變綠色打勾，點任務名稱跳回該對話。作者向 Claude 提的規格畫面可見：按 × 收起該列；只顯示正在跑的和 30 分鐘內剛跑完的任務。
    - **復盤** [08:37]：自動偵測你正在糾正 Claude，主動詢問要不要復盤；同意後在右側 Panel 打開復盤畫面，列出要改哪些 Skill 或跨檔案的 MD（如 CLAUDE.md），可逐項審查、預覽 diff，按「套用」才會改檔案（另有「略過」「收起」）[09:28]。比單靠復盤 Skill 觸發更準、更主動 [09:14]。

12. **[09:41] 社群玩法參考**：有人把 LINE 接進 Claude 自動撰寫回覆；有人把 Minecraft 寫進 Mod，等程式跑時邊玩。

## 關鍵參數與快捷鍵

| 項目 | 值／指令 | 時間點 |
|---|---|---|
| 啟用條件 | 更新 Claude Code 到最新版，自動開啟，免設定 | [05:20] |
| 加入社群 marketplace | `claude plugin marketplace add anthropics/claude-plugins-community` | [05:38] |
| 安裝 Next Steps | `claude plugin install next-steps@claude-community` | [05:38] |
| 用對話安裝 | 貼 Marketplace 連結＋「請幫我安裝這個 Mod」 | [05:43] |
| 自製 Mod 的提示 | 「請幫我做一個 Mod：<功能描述>」 | [07:14] |
| Mod 存放位置 | `~/.claude/plugins/` | [07:36] |
| 列出已裝 Mod | `claude plugin list` | [07:43] |
| 移除 Mod | `claude plugin uninstall`（或刪資料夾） | [07:47] |
| 自創快捷指令範例 | `/cost`：由 Mod 直接算花費，不耗 Token | [04:48] |
| Next Steps 選項 | 編號 1–3 為建議、0 為關閉／dismiss | [06:29] |
| Next Steps 支援度 | CLI 支援；Claude App 尚未支援 | [06:21] |
| 社群現成 Mod 數量 | 五十幾個 | [06:49] |
| 進度條顯示範圍 | 正在跑的＋30 分鐘內剛跑完的任務 | [08:25] |
| 復盤套用 | 按「套用」才會改檔案；另有「略過」「收起」 | [09:28] |

## 常見錯誤
- **以為 Hook 就能做到 Mod 的事** [03:09]：Hook 是外部腳本，進不了 App、碰不到畫面與記憶體、跑完就沒了；要改畫面、記數據、互動按鈕得用 Mod。
- **用打字問 AI 查花費** [04:35]：「幫我算一下目前花了多少 Token？」本身又會消耗 Token；改用 Mod 快捷指令（如 `/cost`）。
- **沒更新到最新版**：Mod 功能要最新版才會自動開啟 [05:20]。
- **在 Claude App 直接用 Next Steps** [06:21]：它目前只支援 CLI，需先請 Claude 改成 App 版本。
- **亂裝來路不明的 Mod** [06:57]：Mod 在你自己的電腦上執行，可讀檔、執行程式、連網；請當成陌生軟體，從可靠來源下載，並確認它會做什麼再安裝。
- **自製 Mod 忘了保存** [07:24]：剛做好的 Mod 是暫存，換對話就消失；改到滿意後要交代 Claude 保存。
- **用 Skill 做復盤觸發不準** [09:17]：Skill 靠模型自己想起來，命中率低；改成 Mod 偵測到糾正就問，更可靠。

## 來源
- 影片：〈Claude 近期最重要的更新：Mods 教學〉 https://www.youtube.com/watch?v=2i3FT1vfcrA
- 頻道：Gary Chen
- 片長：約 10:51
- 字幕語言：zh-TW（繁體中文），人工字幕（manual），非自動字幕；指令與路徑以影格畫面為準。
- 註：字幕說 Mods 放在「電腦根目錄」的 dot claude plugins，影格顯示實際為使用者家目錄 `~/.claude/plugins/`。[10:01] 旁白說「把 Minecraft 寫進 Mod 裡」，但當時影格顯示的是一則把 Minecraft 做成 Elden Ring Mod 的貼文，兩者並不一致。

## 補充（非影片內容）
- 影片沒有示範 `claude plugin uninstall` 的完整參數；按慣例應該是接 Mod 名稱，例如 `claude plugin uninstall next-steps`，實際格式請以 `claude plugin --help` 為準。
- 影片指令中的 marketplace 名稱（`@claude-community`）和 repo 名稱（`claude-plugins-community`）不同；如果安裝失敗，可以先用 `claude plugin marketplace list` 確認實際註冊的 marketplace 名稱。
