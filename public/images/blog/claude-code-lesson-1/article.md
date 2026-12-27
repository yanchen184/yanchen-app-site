> **懶人包**
> - Claude Code 入門最快的方法不是讀文件，是親手跑 4 個 demo：讀 CSV、整理 24 個亂檔案、用 SQLite 查 4 月營收，每個 5 分鐘內看到結果；從零部署 Astro 網站到 GitHub Pages 花了 12 分鐘。
> - Claude Pro 跟 Claude Code 是同一個訂閱：網頁版要你複製貼上，Claude Code 直接讀檔、改程式、跑測試、自己驗收。差別不在 AI 變聰明，在**它有沒有手可以動**。
> - 權限模式決定它動手前問不問你。這堂課教 4 種（default／acceptEdits／plan／bypassPermissions）：重要專案開 default，實驗資料夾開 acceptEdits，bypassPermissions 新手前兩週別碰。
> - `.claudeignore` 對 Claude Code **沒有作用**。要擋住 `.env` 這類檔案，用 settings 的 `permissions.deny`；根本防護是憑證不放進專案目錄。
> - 「Claude 邊界」：它不知道的事會極度自信地說錯，所以**不要讓 AI 做你也不懂的事情**；你負責定規格、驗收，AI 負責動手。

> **本文寫給誰看**：你已經訂閱 Claude Pro（$20/月），照[上一課](/blog/ai-lesson-01-part2/)裝好了 Claude Code，想知道它實際能做什麼。內容是我 2026-04-28「Pro 版初階班」第一堂的紀錄，權限模式與方案說明在 2026-12-27 依官方文件更新過。

這一課先跑 4 個 demo，再拆權限模式、怎麼擋住憑證外洩，最後講「Claude 邊界」這個我自創的詞：**它不知道的事，它會極度自信地說錯**。

## 目錄

- [Claude Code 是什麼？為什麼非 Pro 訂閱者不行](#claude-code-是什麼為什麼非-pro-訂閱者不行)
- [開場 10 分鐘：從「回答問題」到「動手做事」](#開場-10-分鐘從回答問題到動手做事)
- [Demo 1：用一句話讓 Claude Code 讀 CSV 撈 VIP](#demo-1用一句話讓-claude-code-讀-csv-撈-vip)
- [Demo 2：Claude Code 怎麼整理 24 個亂七八糟的檔案](#demo-2claude-code-怎麼整理-24-個亂七八糟的檔案)
- [Demo 3：從 SQLite 撈 4 月營收——不會寫 SQL 也能用](#demo-3從-sqlite-撈-4-月營收不會寫-sql-也能用)
- [Demo 4：從零部署個人網站到 GitHub Pages](#demo-4從零部署個人網站到-github-pages)
- [Claude Code permission mode 4 種怎麼選](#claude-code-permission-mode-4-種怎麼選)
- [怎麼擋住 .env 外洩，以及 Claude 邊界是什麼](#怎麼擋住-env-外洩以及-claude-邊界是什麼)
- [延伸資源](#延伸資源)

## Claude Code 是什麼？為什麼非 Pro 訂閱者不行

Claude Pro 月繳 $20 美金、年繳 $200（約 $17/月），2026-12-27 查 [pricing 頁面](https://claude.com/pricing)價格沒有變。Pro 的用量比免費版高，更重要的是 Claude Code 從 Pro 開始才能用；不訂閱的話，要改用 API key 按量付費。

開課前提是每位學員手上都已經有 Pro 訂閱，不然跑 4 個 demo 就會把當天額度燒完，後面的觀念課沒得試。

原本的課每堂 1 小時、每週一次、連跑 4 週，對應這一課和接下來三課。

## 開場 10 分鐘：從「回答問題」到「動手做事」

第一堂前 10 分鐘我沒講 AI 演進史，也沒講 Prompt Engineering，只講一件事：**只拿 AI 來聊天，等於沒用到它會動手的那一半**。開場用的是這張對照表：

| 面向 | Claude Pro（網頁聊天） | Claude Code（終端機） |
|------|:----------:|:-----------:|
| 能不能讀你的檔案 | ✗ 你要複製貼上 | ✓ 直接讀 |
| 能不能改你的程式 | ✗ 給你新的讓你貼 | ✓ 直接改 |
| 能不能開瀏覽器 | ✗ | ✓ |
| 能不能自己驗收 | ✗ | ✓ |
| 訂閱價格 | 每月 $20 | 同一個訂閱就能用 |

付了 Pro 的錢卻只開網頁聊天，等於只用到一小部分功能。用一個 NullPointerException 講差別最快：

```
以前（網頁聊天）：
我：這段 code 跑不動，報 NullPointerException
AI：可能有 5 個原因⋯⋯要看更多 context 才能判斷
我：（複製貼上更多 code，來回 10 次）

現在（Claude Code）：
我：這段 code 跑不動
Claude：（自己打開檔案、讀上下文、跑測試、看 stack trace）
       是第 47 行 user.getName() 在 user = null 時爆的，
       已加 null check，測試通過，要 commit 嗎？
我：commit
```

<img src="/images/blog/ai-lesson-01-part1/four-things.jpg" alt="四堂課結束後帶走的四件事：讓 AI 操作電腦、CLAUDE.md、資安觀念、Skill 自動化" style="border-radius: 8px; margin: 1rem 0; width: 100%;" />

最實際的例子是我自己的日報。以前手寫 30 分鐘，後來封裝成一個 Skill：它自己跑 `git log --since=yesterday` 撈 commit、參考我過去三個月的日報格式排版，1 分鐘出初稿；我再花 4 分鐘補 AI 看不到的事（例如今天跟誰開了什麼會），**總共 5 分鐘**。

最後一頁是 Spec 思維：**你是建築師，畫藍圖、定規格、決定「做什麼」「對不對」；AI 是工人，照藍圖執行**。AI 工人做錯時非常有自信，所以驗收是你的責任，這也是 Plan Mode 存在的原因：它先列計畫，你說「OK，執行」它才動手。這跟本文後面的「Claude 邊界」是同一件事。

<img src="/images/blog/ai-lesson-01-part1/spec-mode.jpg" alt="Spec 思維：你是建築師，AI 是工人，Plan Mode 先規劃再等你授權" style="border-radius: 8px; margin: 1rem 0; width: 100%;" />

## Demo 1：用一句話讓 Claude Code 讀 CSV 撈 VIP

電腦裡有一份 24 個欄位的客戶名單 CSV。傳統做法：打開 Excel、loading 30 秒、用 filter、用 vlookup、找 VIP 等級的人。

我在 Claude Code 裡只打一句：

> 幫我把 customers.csv 裡 VIP 等級為 A 的人撈出來，輸出成 vip-a.csv，只留姓名跟手機。

5 秒後它讀檔、看欄位、寫了一個 6 行的 Python script、跑完、輸出新檔案。

**重點**：你看到的不是「ChatGPT 回你一段 code 叫你自己跑」，是 Claude Code 直接動你的檔案系統、跑 Python、產生新檔。這個差距決定了它能不能取代「Excel 操作員」這個角色。

## Demo 2:Claude Code 怎麼整理 24 個亂七八糟的檔案

我打開一個 Downloads 子資料夾，裡面 24 個檔案——投影片、PDF、隨手存的圖、半路下載到一半的影片、3 個亂命名的 `新建資料夾(2)`。

一句話：

> 看一下這個資料夾，按你判斷的類型分到子資料夾。

它先列出所有檔案、自己分類（圖片、文件、影片、雜項）、`mkdir` 4 個資料夾、`mv` 全部進去。30 秒搞定。

**但這裡有個關鍵**：Claude Code 沒問我「要不要動」就直接動了，這就是下面要講的權限模式。我那時開的是 `acceptEdits`（自動接受編輯），它把 `mkdir` 跟 `mv` 都當作可自動執行的指令。如果開的是 default 模式，搬檔案前會停下來問，24 個檔案分開搬就要一直按同意。

模式選擇就是「速度 vs 安全」的取捨，後面詳述。

## Demo 3：從 SQLite 撈 4 月營收——不會寫 SQL 也能用

第三個 demo 我打開一個工作專案——一個用 SQLite 存交易紀錄的小工具。我打：

> 用 SQL 查 2026 年 4 月的營收總額，按產品分類列出 top 5。

它讀了 `schema.sql`、看欄位、寫了一個 JOIN 兩張表的 query、跑、回我表格。

這個 demo 在現場反應最大，因為 7 個學員裡有 4 個是營業員、會計、行政，平常天天在 SQL Server 跟 Excel 之間搬資料。「我以為要會寫 SQL 才能用」是他們的盲點，**寫 SQL 交給 Claude Code，你要會看結果對不對**。

當然這也是邊界——下面會說的，**它如果寫錯 SQL 你看不出來，那你就慘了**。

## Demo 4：從零部署個人網站到 GitHub Pages

第四個 demo 是「showcase」：從 0 開始，要它做一個個人形象網站、丟到 GitHub Pages 上、給我網址。

我打：

> 幫我做一個個人形象網站，介紹我是 AI 講師，放 Hero、About、聯絡資訊三個區塊，用 Astro，做完部署到 GitHub Pages。

它做了 7 件事：`mkdir` 專案資料夾、`npm create astro@latest`、跑 install、寫三個 component、跑 `npm run build`、`git init` + `git remote add` + push、設定 GitHub Pages 部署 workflow。

12 分鐘後我手機打開 URL 看到網站。

**這個 demo 不是為了教 Astro，是為了「製造看見」**——讓現場學員親眼看到「我不會寫前端也能有網站」這件事是真的。學完第一堂回家，你可以複製這個 prompt、丟給自己訂閱的 Claude Code 跑一次。

## Claude Code permission mode 4 種怎麼選

[官方文件](https://code.claude.com/docs/en/permission-modes)現在列了 6 種。課堂上教的是這 4 種，`Shift+Tab` 可以在前 3 種之間切換：

| 模式 | 行為 | 適用場景 |
|---|---|---|
| `default`（畫面顯示 manual） | 寫檔、跑指令前先問你 | 新環境、重要專案 |
| `acceptEdits` | 寫檔不問，`mkdir`、`mv`、`cp` 這類檔案指令也不問；其他指令還是問 | 改 code、整理檔案 |
| `plan` | 只讀不改，先列計畫等你同意 | 探索陌生 repo |
| `bypassPermissions` | 全部不問（`--dangerously-skip-permissions`） | 隔離環境裡的自動化 |

另外兩種是 `auto`（分類器逐一判斷要不要攔）和 `dontAsk`（沒有事先允許的一律拒絕，給 CI 用）。

第 4 種要用 CLI flag 啟動，平常按 `Shift+Tab` 不會切到，這是 Anthropic 故意的設計。它叫「dangerously-skip-permissions」就是要嚇你。它在 Linux／macOS 上拒絕用 root 執行，這是基本防護。

**現場示範**：我跑了一個簡單 prompt「在 tmp 資料夾建一個 hello.txt」，分別用 default、acceptEdits、bypassPermissions 跑三次。default 跳出 yes/no 對話框問我；acceptEdits 直接做；bypassPermissions 連 log 都沒多印——快是真的快，但你也少了一個「停下來看」的機會。

我自己的分法：**重要專案開 default，實驗資料夾開 acceptEdits，bypassPermissions 只在隔離環境跑自動化時用**。新手前兩週不要把 `--dangerously-skip-permissions` 設成 alias，先養成「看到對話框停一下、看清楚再同意」的習慣。

> **2026-12-27 更新**：上課時 [Auto Mode](https://www.anthropic.com/engineering/claude-code-auto-mode) 還沒開放給 Pro，現在可以用了。Claude Code 2.1.283 起，在終端機開新 session 預設就是 auto 模式。想跟著這一課練習「看到對話框停一下」，先按一次 `Shift+Tab` 切到 manual。

## 怎麼擋住 .env 外洩，以及 Claude 邊界是什麼

課堂上我教的是 `.claudeignore`，這是錯的。[官方文件](https://code.claude.com/docs/en/permissions)寫明專案裡的 `.claudeignore` 沒有作用，要把裡面的項目改寫成 `Read` 的拒絕規則，放在專案的 `.claude/settings.json`：

```json
{
  "permissions": {
    "deny": [
      "Read(./.env)",
      "Read(./.env.*)",
      "Read(./secrets/**)"
    ]
  }
}
```

**為什麼重要**：如果 `.env` 裡有 API key，你又叫它「幫我看看為什麼這個服務連不上」，它很可能會去讀那個檔，把 key 印在畫面上。你再截圖貼到社群或傳給朋友，就外洩了。

拒絕規則擋的是 Claude 的讀檔工具，不是萬靈丹。**最根本的防護是：憑證不要放進專案目錄，改放 `~/.config/`、1Password 或環境變數**。

### Claude 邊界——這堂課最重要的觀念

逐字稿原話：**「不要讓 AI 做你也不懂的事情。AI 犯錯的時候會非常自信。」**

具體舉例：
- **你會寫 Python,Claude 寫 Python**：你看得出 bug，放心給它做。
- **你不會寫 Rust,Claude 寫 Rust**：它寫了一個會 deadlock 的 mutex 結構，你看不出來，build 過了就以為對了——上線就爆。
- **你不懂稅法，Claude 寫稅務計算邏輯**：它可能引用 2019 年的稅率、把營業稅跟個人所得稅搞混，你看不出差別，客戶就拿你的試算結果去報稅。

這條規則不是要你「永遠別碰新東西」，是要你**碰新東西的時候多走一個查證步驟**：它說稅率是 5%，你去查國稅局官網確認；它說某 API 端點是 `/v2/users`，你去查那個服務的文件確認。Claude Code 自己會查文件，但那是輔助你的查證，不是替代。

> **下一課**：[Claude Code 第二堂：馴服 CLAUDE.md 與十大 prompt 定義](/blog/claude-code-lesson-2/)
> 這一課讓你「看見」這把刀；下一課教你把 CLAUDE.md（全域＋專案）寫好，讓 Claude Code 每次開啟都記得你是誰、用什麼框架、有什麼紀律。

## 延伸資源

- [下一課：Claude Code 第二堂——馴服 CLAUDE.md + 十大 prompt 定義](/blog/claude-code-lesson-2/)
- [完整系列總覽：Claude Code Pro 訂閱者初階班 4 堂路線](/blog/claude-code-pro-class-hub/)
- [Claude Pro 訂閱方案定價](https://claude.com/pricing) — 月繳 $20 / 年繳 $200，內含 Claude Code CLI 額度
- [Claude Code permission mode 官方文件](https://code.claude.com/docs/en/permission-modes) — 6 種模式的詳細行為對照
- [Claude Code Auto Mode 介紹](https://www.anthropic.com/engineering/claude-code-auto-mode) — 分類器怎麼判斷要不要攔
- [Astro Quick Start 官方文件](https://docs.astro.build/en/getting-started/) — Demo 4 從零部署網站用的框架
- 同站延伸：
  - [Hermes Agent 給完全新手看的介紹](/blog/hermes-agent-intro/) — 想試 Claude Code 以外的 AI agent 看這篇
  - [Astro base path 跟 TaskList 兩個教訓](/blog/claude-code-two-lessons-astro-and-tasklist/) — Demo 4 從零部署網站之後我自己踩的坑

---

**4 個 demo 的 prompt 都可以直接複製，回家自己跑一次。**跑完你會發現它每次都從零開始、不記得上次做了什麼，**這就是要 CLAUDE.md 上場的訊號**。
