> **懶人包**
> - CLAUDE.md 是每次開啟 Claude Code 都會載入的指示檔。全域放 `~/.claude/CLAUDE.md`，寫你這個人不變的偏好；專案放 `<專案>/CLAUDE.md`，寫這個 repo 的技術細節。
> - 寫不出來時，對照「十大 prompt 定義」（指令、上下文、人設、輸出格式、約束、範例、評估、迭代、護欄、記憶）看漏了哪幾項，不用十項都寫。
> - context 快滿時用 `/compact` 保留摘要；關掉 terminal 之後用 `claude --continue` 接回上次的對話。
> - 需要它多想一點時，在 prompt 裡打 `ultrathink`，只影響那一次。
> - `/schedule` 可以讓它每天定時在雲端跑一個任務，電腦關著也會執行。

> **本文寫給誰看**：看過 [Claude Code 入門第一堂](/blog/claude-code-lesson-1/) 4 個 demo 的人。上一課讓你看見 Claude Code，這一課教你**馴服它**。內容是 2026-05-05 第二堂的紀錄，指令與規則在 2026-12-27 依官方文件更新過。

## 目錄

- [第一堂的 Demo 4 回家作業：從零部署網站結果回顧](#第一堂的-demo-4-回家作業從零部署網站結果回顧)
- [Claude Code Status Line 怎麼客製化](#claude-code-status-line-怎麼客製化)
- [/compact 怎麼用？Context Window 滿了的救命指令](#compact-怎麼用context-window-滿了的救命指令)
- [`claude --continue` 跟 /resume 怎麼救回上次 session](#claude---continue-跟-resume-怎麼救回上次-session)
- [pwd / ls / cd 在 Claude Code 裡的座標系](#pwd--ls--cd-在-claude-code-裡的座標系)
- [CLAUDE.md 十大定義：全域 + 專案兩層差在哪](#claudemd-十大定義全域--專案兩層差在哪)
- [Claude Code Subagent 怎麼建——第一個現場 demo](#claude-code-subagent-怎麼建第一個現場-demo)
- [Claude Code MCP 是什麼？給 AI 加新工具](#claude-code-mcp-是什麼給-ai-加新工具)
- [Ultra Think Claude Code:Extended Thinking 馬力全開](#ultra-think-claude-codeextended-thinking-馬力全開)
- [Claude Code /schedule 怎麼用？早上 7 點 LINE 通知](#claude-code-schedule-怎麼用早上-7-點-line-通知)
- [延伸資源](#延伸資源)

## 第一堂的 Demo 4 回家作業：從零部署網站結果回顧

回家作業是 [第一堂](/blog/claude-code-lesson-1/) 的 Demo 4——從零部署個人網站。現場 7 個人有 5 個跑出網站、2 個卡在 GitHub Pages 設定（後來 office hour 救回來）。我把這當第二堂的開場:**你已經有一個「能跑出網站的本能」，接下來要養成的是「每次叫 Claude 做事都不浪費」**。

## Claude Code Status Line 怎麼客製化

打開 Claude Code，輸入框底下會有一行狀態。想自己決定顯示什麼，可以在 `~/.claude/settings.json` 裡加一個 `statusLine` 設定，指到一支 shell script，印出你要的內容，例如目前的 model、已用的 context。

我自己的 status line 多加了兩個東西:
1. 當前 git branch
2. 目前的額度用了多少

不想自己寫的話，在 Claude Code 裡打 `/statusline`，後面用一句話描述你想看到什麼，它會幫你產生。

## /compact 怎麼用？Context Window 滿了的救命指令

Claude Code 的 context window 是有限的。上課時（2026-05）常見的是 200K tokens，現在 Opus 4.7 之後、Sonnet 5 之後的模型是 1M。變大不代表可以不管：**內容越長，每次請求越貴，前面講過的細節也越容易被忽略**。

用到接近上限時，Claude Code 會自動壓縮，你也可以自己提早做：打 `/compact`。

`/compact` 做的事是「保留摘要、扔掉細節」——把前面所有對話濃縮成一份簡明備忘錄，你之後跟它聊的時候，它記得「我們在做什麼」、但不記得「兩小時前那個 import 路徑長什麼樣」。

**我的習慣**：做完一個段落就主動 `/compact`，不等它自動壓縮，這樣摘要會留在一個乾淨的斷點。

如果你想完全重來，`/clear` 直接清光，但前提是你已經把該寫的進 CLAUDE.md 了——不然下次它又從零開始，失憶。

## `claude --continue` 跟 /resume 怎麼救回上次 session

兩個情境會用到:

**情境 1:terminal 不小心關了**——重開 terminal、`cd` 回專案資料夾、跑 `claude --continue`，它會從上次離開的點接回來，連 context 都還在。這比 ChatGPT「對話歷史」可靠多了，因為它存在你本機 `~/.claude/projects/<path-encoded>/`。

**情境 2：你切到別的 session，想回來這個**——`/resume` 會列出之前的 session，選一個跳回去。

## pwd / ls / cd 在 Claude Code 裡的座標系

Claude Code 可以直接執行 shell 指令，會不會先問你，看上一課講的權限模式。三個最常用：

```bash
pwd           # 我現在在哪個資料夾
ls -la        # 這個資料夾裡有什麼
cd ~/workspace/my-project   # 切到指定資料夾
```

**為什麼第二堂才講**——因為第一堂的目標是「看見它能做什麼」，你不需要懂底層。第二堂開始你要「指揮它」，就要知道「指揮的座標系」是什麼:**你的 working directory + 你的檔案結構**。Claude 看不到你心裡想的「桌面那個檔案」，它只看到 `pwd` 印出來的路徑。

實際示範：我用 `cd ~/Downloads` + `ls` + 「幫我看看哪些檔案超過 30 天沒動」一氣呵成。**清晰的座標 + 明確的指令 = 它做得對的根本。**

## CLAUDE.md 十大定義：全域 + 專案兩層差在哪

這是第二堂最核心的觀念。Claude Code 開啟時會自動讀 **兩個** `CLAUDE.md`:

```
~/.claude/CLAUDE.md          ← 全域,所有專案共用(你是誰、你的偏好)
<專案目錄>/CLAUDE.md          ← 專案,只在這個 repo 生效(這專案的技術棧、紀律)
```

兩個都會在每次對話開頭載入，等於「永遠在最前面的指示」。它是給模型看的 context，不是強制執行的設定，所以寫得越具體，越容易被照做。

寫好這份檔是一門小學問。我把 prompt 的構成歸納成**十大定義**，這是我課堂上整理的，概念參考 Anthropic 官方 [Prompt Engineering 指南](https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview)：

| # | 定義 | 講什麼 | 寫在哪一層 |
|---|---|---|---|
| 1 | 指令 (Prompt) | 你要它做什麼 | 對話 |
| 2 | 上下文 (Context) | 它需要知道的背景 | 對話 / 專案 CLAUDE.md |
| 3 | 人設 (Persona) | 它扮演什麼角色 | 全域 CLAUDE.md |
| 4 | 輸出格式 (Output Format) | 回我表格/條列/code block | 全域或對話 |
| 5 | 約束 (Constraint) | 不要做哪些事 | 全域 CLAUDE.md |
| 6 | 範例 (Few-shot) | 「像這樣寫」的範本 | 對話 |
| 7 | 評估 (Eval) | 怎樣算對 | 專案 CLAUDE.md |
| 8 | 迭代 (Iteration) | 不對就改、改幾次 | 對話 |
| 9 | 護欄 (Guardrail) | 安全限制（別動 production) | 全域 CLAUDE.md |
| 10 | 記憶 (Memory) | 長期累積的偏好 | 全域 CLAUDE.md |

**十大不是十個寫滿才合格**，是「你寫 CLAUDE.md 卡住的時候對照看自己漏了哪幾項」。我的全域 CLAUDE.md 重點放在 3、4、5、9、10——人設（資深工程師同事）、輸出格式（繁體中文簡潔）、約束（不准 commit credentials)、護欄（不准 force push)、記憶（memory 索引在哪）。

> **現場小笑點**：有學員問「我可以寫『不要讚美我』嗎？」可以，而且很有用。我的 CLAUDE.md 第一條就是「禁開場白：太棒了／這是個好問題／沒問題」。這種規則好用，是因為它列出了明確的字串，有沒有違反一看就知道。

## Claude Code Subagent 怎麼建——第一個現場 demo

Claude Code 有 subagent 機制：讓主 agent 開一個小弟去做特定任務，再把結果回報。課堂上我現場建了一個叫 `weekly-report` 的。現在的做法是直接叫 Claude 幫你建，或自己寫一個檔案 `.claude/agents/weekly-report.md`：

```markdown
---
name: weekly-report
description: 從團隊訊息撈一週重點寫週報
---

你是行銷部週報寫手。讀過去 7 天的訊息紀錄，挑 5 件重要的，
用條列寫，每條 60 字以內。
```

建完之後跟主 agent 說「用 weekly-report 跑一下」，它就會派這個 subagent 去做，回你一份 markdown。資料從哪裡來要另外給，例如把訊息匯出成檔案，或接下一節講的 MCP。

**這個 demo 在這一課是埋種子**。subagent 跟 Skill、Slash Command 的差別，新手很容易混淆，[下一課](/blog/claude-code-lesson-3/)會拆開講。

## Claude Code MCP 是什麼？給 AI 加新工具

MCP = Model Context Protocol,Anthropic 推的「給 AI 工具」標準協議。一句話講:**讓 Claude 能呼叫你電腦/網路上不在它預設能力範圍裡的東西**。

舉例:
- **MCP playwright**：讓它能開瀏覽器、點按鈕、截圖
- **MCP github**：讓它能直接讀 PR、留 comment、merge
- **MCP twinkle-hub**：[整合台灣政府開放資料的 MCP](https://hub.twinkleai.tw)，讓它能查標案、實價登錄、立法院議案

這裡先建立概念：**MCP = 工具背包，可以加東西**。實際安裝在[第四堂](/blog/claude-code-lesson-4/)。

## Ultra Think Claude Code:Extended Thinking 馬力全開

Extended Thinking 是讓模型在回覆前先想一段時間。現在的模型會依任務難度自己決定要不要想、想多久，你可以用兩個方式調整：

- **只加強這一次**：在 prompt 裡任何位置打 `ultrathink`。官方文件寫明，只有這個字會被當成關鍵字，「think hard」「think more」都只是一般文字。
- **整段對話都調整**：用 `/effort` 改 effort level。要開關 thinking，macOS 按 `Option+T`，Windows／Linux 按 `Alt+T`。

> 課堂上我示範過另一組快捷鍵 `Alt+Ctrl+Shift+H`。官方文件查不到這組，請以上面兩種為準。按 `Option+T` 沒反應的話，可能是 terminal（WezTerm、iTerm2）先攔走了，要去它的 keybinding 設定排除。

**什麼時候用 Ultra Think**:
- 設計階段——技術選型、資料模型、API shape
- Debug 一個你已經想 30 分鐘的怪 bug
- 寫 prompt 的 prompt(meta-prompt)

**什麼時候不要開**:
- 簡單 CRUD、改 typo、跑 build
- 你已經知道答案，只是要它打字

想得越多，token 和時間都花得越多，所以留給真的難的題目。

## Claude Code /schedule 怎麼用？早上 7 點 LINE 通知

這一課的收尾，也是學員回家最有感的一個。

`/schedule` 讓你設定「定時跑某個 prompt」，任務在 Anthropic 的雲端執行（[官方文件](https://code.claude.com/docs/en/routines)）。我現場設了一個：

> 每天早上 7:00 跑這個任務：讀這個 repo 的 CLAUDE.md 跟昨天的 commit log，挑出 1 個你覺得我可能會忘的踩坑，推一則 LINE 訊息給我，訊息結尾附今天該補的一件事。

它建好排程，回我「明天早上 7 點開始」。照做時有兩件事要注意：

- **它在雲端跑，讀的是你連接的 GitHub repo，讀不到你電腦裡的檔案。**
- **課堂上用的 LINE Notify 已經在 2025-03-31 停止服務**，要改用 LINE 官方帳號的 Messaging API，或寄 email、發 Slack。

**為什麼這個 demo 讓人印象深刻**：學員的反應是「原來 AI 可以主動找我，不只是我問它才回」。這是從**被動回答到主動做事**的跨越。它用的是同一份訂閱額度，每天跑一次的小任務負擔不大。

> `/schedule` 最短間隔是 1 小時。它跟 `/loop` 怎麼選，看[這張對照表](/blog/claude-code-5hour-limit-schedule-loop/)。

> **下一課**：[Claude Code 第三堂：Skill / Subagent / Slash Command 拆乾淨 + /loop + Hook](/blog/claude-code-lesson-3/)
> 這一課寫好 CLAUDE.md 馴服了它；下一課讓它**自己幹活**：拆清楚三個概念的差別、用 `/loop` 重複執行任務、用 Hook 在固定時機跑指令、用 Remote Control 從手機下指令。

> 📅 **明天（2026-05-22）會發**:[Claude Code 第三堂:Skill / Subagent / Slash Command 拆乾淨 + /loop + Hook](/blog/claude-code-lesson-3/)
> 第二堂寫好 CLAUDE.md 馴服了它；第三堂讓它**自己幹活**——拆清楚 Skill / Subagent / Slash Command 三個概念的差別、用 `/loop` 跑遞迴任務、用 Hook 守住手抖、用 Remote Control 從手機遠端下指令。

## 延伸資源

- [上一課：Claude Code 入門第一堂——4 個 demo + permission mode](/blog/claude-code-lesson-1/)
- [下一課：Claude Code 第三堂——Skill / Subagent / Slash Command 拆乾淨](/blog/claude-code-lesson-3/)
- [完整系列總覽:Claude Code Pro 訂閱者初階班 4 堂路線](/blog/claude-code-pro-class-hub/)
- [Claude Code permission mode 官方文件](https://code.claude.com/docs/en/permission-modes) — 上一課講的權限模式
- [Anthropic Prompt Engineering 官方指南](https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview) — 十大 prompt 定義的官方對應材料
- [Claude Code 雲端排程官方文件](https://code.claude.com/docs/en/routines) — `/schedule` 的規則與限制
- [Claude Code /loop 官方文件](https://code.claude.com/docs/en/scheduled-tasks) — 在本機 session 裡重複執行
- [Claude Code Headless mode 官方文件](https://code.claude.com/docs/en/headless) — `claude -p` 與 `--continue`
- [Model Context Protocol MCP 官方入門](https://modelcontextprotocol.io/) — 第四堂才會真的裝，先看概念
- 同站延伸:
  - [MemPalace 3.3.5 救援實錄 + claude -p HTTP proxy](/blog/mempalace-3-3-5-claude-p-proxy/) — 把 Claude Code headless 模式包成 OpenAI 端點的進階玩法

---

**寫 CLAUDE.md 不是寫文件，是練習把話對 Claude 講清楚**。十大定義是骨架，實際的 CLAUDE.md 都是邊用邊改，我自己這份檔到 2026-05 為止改了 47 次 commit。你的第一版不會完美，但有第一版才有第二版。檔案變長之後怎麼減肥，[第 2 單元的第一課](/blog/claude-md-too-long-context-audit/)會實際量給你看。
