> **懶人包**
> - 這頁是初階班四堂課的索引，順序是「看見 → 馴服 → 自動化 → 接生態」。
> - 第一堂：4 個 demo、權限模式、哪些事不能交給它。
> - 第二堂：兩層 CLAUDE.md、十大 prompt 定義、`/compact`。
> - 第三堂：Skill、Subagent、Slash Command 怎麼選，加上 `/loop`、Hook、Remote Control。
> - 第四堂：Superpowers、MCP、GitHub、`claude -p` 批次執行。
> - 全部讀完約 80 分鐘，照著做一遍約 4 到 6 小時。

> **本文寫給誰看**：訂閱了 Claude Pro（$20/月）、想有系統學會 Claude Code 的人。四篇文章的指令與規則在 2026-12-27 依官方文件更新過。

## 目錄

- [這個小班是什麼](#這個小班是什麼)
- [四堂課快速索引表](#四堂課快速索引表)
- [第一堂:Claude Code 入門——訂了 Pro 之後怎麼開始](#第一堂claude-code-入門訂了-pro-之後怎麼開始)
- [第二堂：CLAUDE.md 怎麼寫——兩層指示檔](#第二堂claudemd-怎麼寫兩層指示檔)
- [第三堂:Skill / Subagent / Slash Command 差在哪——自動化實戰](#第三堂skill--subagent--slash-command-差在哪自動化實戰)
- [第四堂：Superpowers + MCP + GitHub + Headless——接生態系](#第四堂superpowers--mcp--github--headless接生態系)
- [常見問題 FAQ](#常見問題-faq)
- [這個小班結束之後該怎麼繼續學](#這個小班結束之後該怎麼繼續學)
- [延伸資源](#延伸資源)

## 這個小班是什麼

2026 年 4 月 28 日到 5 月 19 日，我在自己的學員社群開了「Claude Code Pro 訂閱初階班」，四堂課的逐字稿整理成文章公開，沒參加現場的人也能跟上。

**為什麼開這個小班**：很多人訂了 Claude Pro（$20/月），只把它當聊天框用，沒打開過 Claude Code。這個訂閱其實包含一個能讀檔、改檔、跑指令的助理。

**四堂結構**：每堂約 1 小時，獨立但有順序，一堂建立一塊認知。

## 四堂課快速索引表

| 堂 | 主題 | 核心觀念 | 一個動作驗證 | 適合什麼程度 |
|---|---|---|---|---|
| 1 | 看見 | 4 個 demo + 權限模式 + 邊界 | 跑出個人網站 | 完全沒用過 Claude Code |
| 2 | 馴服 | 兩層 CLAUDE.md + 十大定義 + ultrathink | 寫好兩份 CLAUDE.md | 會打 prompt 但沒系統 |
| 3 | 自動化 | Skill／Subagent／Slash Command + /loop + Hook + Remote Control | 設一個 /loop | 想讓它自己跑重複工作 |
| 4 | 接生態 | Superpowers + MCP + GitHub + Headless | 裝 Superpowers + 接一個 MCP | 想接開放資料、GitHub |

## 第一堂:Claude Code 入門——訂了 Pro 之後怎麼開始

**[完整文章:Claude Code 入門第一堂](/blog/claude-code-lesson-1/)**

**這堂教什麼**:
- 4 個 demo：一句話讀 CSV、整理 24 個亂檔案、用 SQLite 查 4 月營收、從零部署個人網站
- 4 種常用權限模式（default／acceptEdits／plan／bypassPermissions）什麼時候用哪個
- Claude Code 的邊界：你不懂的事不要讓它做

**這堂講完你會的事**：用 Claude Code 跑出自己的第一個專案，知道哪個資料夾該開哪種權限模式。

**踩坑**：`.claudeignore` 擋不住憑證，要用 `permissions.deny`。

## 第二堂：CLAUDE.md 怎麼寫——兩層指示檔

**[完整文章：CLAUDE.md 怎麼寫？Claude Code 第二堂](/blog/claude-code-lesson-2/)**

**這堂教什麼**:
- CLAUDE.md 兩層架構（全域 `~/.claude/CLAUDE.md` + 專案層 `./CLAUDE.md`)
- 十大 prompt 定義（指令、上下文、人設、輸出格式、約束、範例、評估、迭代、護欄、記憶）
- 用 `ultrathink` 讓它這一次多想一點
- Status Line 客製化、`/compact` 救命指令

**這堂講完你會的事**：寫好自己的 CLAUDE.md，讓 Claude Code 照你的規矩改程式。

**踩坑**：CLAUDE.md 越長，遵守率越低，官方建議每份控制在 200 行內。

## 第三堂:Skill / Subagent / Slash Command 差在哪——自動化實戰

**[完整文章:Claude Code Skill / Subagent / Slash Command 差在哪？](/blog/claude-code-lesson-3/)**

**這堂教什麼**:
- Skill / Subagent / Slash Command 三個容易混的東西怎麼選
- `/loop` 和 `/schedule` 差在哪：一個在你開著的 session 裡重複跑，一個在雲端定時跑
- Hook：任務超過 5 分鐘自動推播
- Remote Control：用手機接手電腦上的 session

**這堂講完你會的事**：設一個 `/loop` 跑重複的事，設一個 Hook 在做完時通知你。

**踩坑**：ralph-loop 預設沒有次數上限，一定要加 `--max-iterations`。

## 第四堂：Superpowers + MCP + GitHub + Headless——接生態系

**[完整文章：Superpowers 怎麼裝？Claude Code 第四堂](/blog/claude-code-lesson-4/)**

**這堂教什麼**:
- Superpowers plugin 怎麼裝（現場卡關 3 次的紀錄，和現在一行裝好的方法）
- Twinkle Hub MCP 怎麼接（查 2024 國防部決標）
- GitHub 註冊 + `gh auth login`（被學員救場）
- `claude -p` 怎麼半夜跑批次

**這堂講完你會的事**：裝好 Superpowers、接一個 MCP 查台灣政府開放資料、用 `claude -p` 跑無人值守的批次。

**踩坑**：用訂閱登入時，`claude -p` 跟互動模式共用同一份額度。

## 常見問題 FAQ

**Q1:四堂課完全沒寫程式經驗的人能跟嗎？**
A:第一堂可以、第二堂可以、第三堂前半可以、第四堂後半（GitHub + Headless）會比較吃力。建議「行政 / 業務 / 內容創作」族群至少看完第一二堂，把 Claude Code 當「會做事的助理」用，先建立信心再接第三四堂。

**Q2：看完四堂需要多久？**
A：每篇約 15 到 20 分鐘，四篇連續看約 80 分鐘。照做、寫 CLAUDE.md、裝 Superpowers，約 4 到 6 小時。建議分四天，每天一堂。

**Q3：一定要訂 Claude Pro 嗎？免費版能跟嗎？**
A：免費版不能用 Claude Code。要 Pro 以上的訂閱（$20/月，年繳 $200），或按量付費的 API key。

**Q4：Mac / Windows / Linux 都能跟嗎？**
A：都可以。Windows 可以直接裝原生版，不一定要 WSL；裝了 Git for Windows 會用 Git Bash 執行指令，沒裝就用 PowerShell。

**Q5：Claude Code 跟 Cursor / Cline 差在哪？**
A：Claude Code 是 Anthropic 官方的工具，直接用 Claude 訂閱，終端機、VS Code、桌面版和網頁都能用。Cursor 是獨立的編輯器，有自己的訂閱；Cline 是編輯器外掛，要自己接模型的 API。

**Q6：這個小班的逐字稿、錄影有開放嗎？**
A：錄影只在學員社群內部，逐字稿整理成這四篇文章公開。

## 這個小班結束之後該怎麼繼續學

四堂上完，想照順序往下學，看[學習路線](/learn/)：全站文章排成課程，四堂課在第 1 單元，後面接 memory、skill、agent。想挑主題深入：

1. **進階：寫自己的 plugin / skill**——參考 Jesse Vincent 的 [obra/superpowers](https://github.com/obra/superpowers) 結構，自己寫一個你公司內部用的 skill
2. **進階：接公司內網 LLM**——走 Anthropic-compatible API wrapper 自架，參考 [MemPalace + claude -p HTTP proxy](/blog/mempalace-3-3-5-claude-p-proxy/)
3. **進階：多 agent orchestration**——一個主 agent 派工給多個 subagent，參考 [Ralph Loop 實戰](/blog/ralph-loop-real-world/)
4. **進階：跨工具並用**——Cursor / Cline / Hermes Agent 各有強項，參考 [Hermes Agent 入門](/blog/hermes-agent-intro/)

想讓團隊一起上這套課，或要客製公司內訓，看[課程與合作方式](https://yanchen.app/services/)。

## 延伸資源

- [Claude Code 官方文件](https://code.claude.com/docs/) — Anthropic 官方，最完整
- [Claude 方案與價格](https://claude.com/pricing) — Pro $20/月
- [obra/superpowers](https://github.com/obra/superpowers) — Jesse Vincent 的 plugin
- [Twinkle Hub MCP](https://hub.twinkleai.tw/en) — 台灣政府開放資料 MCP
- 同站延伸:
  - [Claude Code 入門第一堂](/blog/claude-code-lesson-1/) — 看見篇
  - [CLAUDE.md 怎麼寫？Claude Code 第二堂](/blog/claude-code-lesson-2/) — 馴服篇
  - [Claude Code Skill / Subagent / Slash Command 差在哪？](/blog/claude-code-lesson-3/) — 自動化篇
  - [Superpowers 怎麼裝？Claude Code 第四堂](/blog/claude-code-lesson-4/) — 接生態篇
  - [Claude Code 兩堂課的 Astro 跟 TaskList 整理](/blog/claude-code-two-lessons-astro-and-tasklist/) — 我自己寫部落格站的踩坑
  - [Claude Code Remote Control](/blog/claude-code-remote-control/) — 手機觸發桌機的進階玩法

---

**四堂課的核心只有一句**：Claude Pro 不只是聊天框，是一個能動手的助理。四堂課教你怎麼叫醒它、立規矩、讓它自己跑，再接上別人做好的東西。

回家作業：**看完四堂，做一件你以前不會做的事**，記下 prompt、它做了什麼、你怎麼驗收。
