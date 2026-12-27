> **懶人包**
> - 裝 Superpowers 只要一行：在 Claude Code 裡打 `/plugin install superpowers@claude-plugins-official`。課堂上我卡了 3 次，原因和現在的正確做法都寫在文中。
> - 接 MCP 最省事的方法是把它的網址貼給 Claude，叫它幫你裝。示範用 Twinkle Hub 查台灣政府標案，10 秒回來 12 筆。
> - 連上 GitHub 只要裝 `gh`、跑 `gh auth login`，之後 Claude Code 就能讀 PR、開 issue。
> - `claude -p` 是一次性執行，適合半夜跑批次；用訂閱登入時，它跟互動模式共用同一份額度。
> - 四堂課的主軸：先看見、再馴服、再自動化，最後學會用別人寫好的東西。

> **本文寫給誰看**：已看過 [第一堂](/blog/claude-code-lesson-1/)、[第二堂](/blog/claude-code-lesson-2/)、[第三堂](/blog/claude-code-lesson-3/) 的人。上一課講內建功能，這一課講「怎麼用別人寫的」。內容是 2026-05-19 第四堂的紀錄，照實際發生的寫，不是教學計畫的版本；安裝指令與額度規則在 2026-12-27 重新查證過。

## 目錄

- [為什麼 Claude Code 第四堂砍掉重練——從 Git 改成「用別人寫的」](#為什麼-claude-code-第四堂砍掉重練從-git-改成用別人寫的)
- [obra superpowers 怎麼裝？安裝卡 3 次的完整紀錄](#obra-superpowers-怎麼裝安裝卡-3-次的完整紀錄)
- [Twinkle Hub MCP 怎麼接？查 2024 國防部決標 demo](#twinkle-hub-mcp-怎麼接查-2024-國防部決標-demo)
- [GitHub 註冊 + gh CLI auth 怎麼弄？被學員救場的踩坑](#github-註冊--gh-cli-auth-怎麼弄被學員救場的踩坑)
- [Claude Code Headless 模式怎麼用？`claude -p` 半夜跑 batch](#claude-code-headless-模式怎麼用claude--p-半夜跑-batch)
- [Claude Code Pro 訂閱初階班四堂回顧](#claude-code-pro-訂閱初階班四堂回顧)
- [這個小班結束之後該怎麼繼續學](#這個小班結束之後該怎麼繼續學)
- [延伸資源](#延伸資源)

## 為什麼 Claude Code 第四堂砍掉重練——從 Git 改成「用別人寫的」

教學計畫寫好的第四堂是「Git 三動作 + 四堂總回顧 + 推薦進階班」。第三堂下課後我寫了完整 lecture note，投影片做了 30 張。

但 2026-05-19 早上，我打開 Claude Code 想最後演練一次，聊著聊著它提醒我：前三堂都在教「讓 Claude 替你做事」，第四堂教 Git 三動作會不會太「工程師思維」？學員一半是行政、業務，他們對 add／commit／push 沒感覺。

我看了一下逐字稿，它說對了。**前三堂的設計是「我教你怎麼指揮 AI 做你不會的事」**，第四堂突然變成教 Git 就斷掉了，學員會說「那我用 Dropbox 就好」。

所以我下午改題:**「今天主題應該叫做：我們自己寫一定不是最優解，要如何使用別人寫的」**。具體展開:
1. 別人寫的 plugin(Superpowers)
2. 別人寫的 MCP server(Twinkle Hub 接政府資料）
3. 別人寫的 hosting / version control 服務（GitHub)
4. 別人寫的執行模式（headless `-p`)

四件事都是「站在巨人肩膀上」，接得上前三堂。

## obra superpowers 怎麼裝？安裝卡 3 次的完整紀錄

[Superpowers](https://github.com/obra/superpowers) 是 Jesse Vincent 寫的 Claude Code plugin，把「先想清楚、先寫測試、系統化除錯、派 subagent 執行」這些開發習慣寫成一組 skill。上課時是 5.1.0，2026-12-24 查是 7.1.0，有 15 個 skill。

**先給現在的正確裝法**。它已經上架 Anthropic 的官方市集，在 Claude Code 裡打一行就好：

```text
/plugin install superpowers@claude-plugins-official
```

想從作者自己的 [Superpowers Marketplace](https://github.com/obra/superpowers-marketplace) 裝，要先登記市集：

```text
/plugin marketplace add obra/superpowers-marketplace
/plugin install superpowers@superpowers-marketplace
```

下面是課堂上卡住的三次，花了 18 分鐘。

### 第一次卡關:`/plugin` 沒搜到

現場我打開 `/plugin` 搜尋 superpowers，重打 3 次都沒看到。後來直接把 `https://github.com/obra/superpowers` 貼進對話，講「幫我裝這個 plugin 到我的 Claude Code」，它讀完頁面就裝好了。

**原因**：plugin 要先登記市集才搜得到，我漏了 `/plugin marketplace add` 那一步。

### 第二次卡關:Skill 沒生效

裝完之後我跟 Claude 講「我想用 TDD 寫一個小功能」，它**完全沒載入 Superpowers 的 skill**。當時我照 Claude 的建議，在 `settings.json` 加了一段 skill 搜尋路徑，重開 session 後就正常了。

回頭查官方文件，沒有這個設定。plugin 的 skill 會自動載入，剛裝好時要重開 session，或打 `/reload-plugins`，真正有效的應該是重開那一下。**照著做的時候，裝完先重開，再打 `/plugin` 確認它是啟用狀態。**

### 第三次卡關：一直要我跑測試

Superpowers 有一個 `verification-before-completion`，要求 Claude 說「做完了」之前先跑驗證。立意良善，但我示範的 Astro 專案沒有測試，Claude 就不斷重試，context 一直被吃掉。

解法是在專案的 CLAUDE.md 寫清楚這個專案怎麼驗證：

```markdown
這個專案沒有測試。完成前跑 `npm run build`，通過就算驗證完成。
```

Superpowers 的說明寫明，使用者的指示優先於它的 skill，所以這樣寫就會改用 build 當驗證。

學員看完的反應是：「原來連你也卡這麼久？」對，**裝別人寫的東西卡關很正常，會問問題、會讓 Claude 幫你查，才是真本事**。該裝它還是自己寫一份，我另外做了[60 次對照實驗](/blog/superpowers-vs-handcrafted-skills/)。

## Twinkle Hub MCP 怎麼接？查 2024 國防部決標 demo

[Twinkle Hub](https://hub.twinkleai.tw) 是台灣的 MCP Hub，整合 [data.gov.tw](https://data.gov.tw) 政府開放資料、立法院與政府電子採購網。上課時是 alpha 階段，免費使用。

裝法走網址貼上去那招（學乖了）:

```
我打開 hub.twinkleai.tw 的網址貼給 Claude:
> 幫我裝這個 MCP server 到我的 Claude Code,我要查台灣政府開放資料。
```

它讀網頁、找到安裝說明、寫進設定檔的 `mcpServers` 區塊，重新連線後就能用了。

現場 demo 我跟它講:**「幫我查 2024 年國防部的決標案，前 10 筆」**

它呼叫 `mcp__twinkle-hub__opendata-query_rows`,query 是:

```sql
SELECT * FROM "pcc-tender"
WHERE agency ILIKE '%國防部%'
  AND announcement_type = '決標公告'
  AND date >= '2024-01-01' AND date < '2025-01-01'
ORDER BY date DESC LIMIT 10
```

10 秒後回來 12 筆（其中 2 筆是重複的決標公告），標題、決標金額、得標廠商、決標日期都在。

**現場反應最大的一刻**：學員裡有一位是公部門承辦，平常查標案要登入採購網、輸入條件、過驗證碼，再匯出 CSV。看完直接跟我說「我下班要回家自己裝」。

[Twinkle Hub 文件](https://hub.twinkleai.tw/en) 列了它涵蓋的領域，包括不動產、立法院、採購、醫療、環境、治安，查資料寫報告很省時間。

MCP 也可以自己寫。我用 216 行 Python 標準庫做過一支 [讓 Claude 查台股的 MCP](/blog/claude-stock-mcp-longbridge-taiwan/)，免帳號、只讀，上市和上櫃都查得到。

> **小坑**：走 HTTP 的 MCP server（像 Twinkle Hub）需要連網，電腦一斷網就會失去連線，要重新連。

## GitHub 註冊 + gh CLI auth 怎麼弄？被學員救場的踩坑

第三件事是 GitHub。學員裡有 4 個沒有 GitHub 帳號，對行政、業務來說這很正常，他們以前也不需要。

但要用 Claude Code 的進階生態（plugin、deploy、跟 AI 一起做 portfolio site),GitHub 是基礎。我帶著現場註冊:

1. 開 [github.com/join](https://github.com/join)
2. 填 email、username、password

**卡關**:CAPTCHA 連續判定我是機器人 5 次，每次都換新的驗證題。

有一位本身就有 GitHub 帳號的學員看我卡很久，跟我講：「老師你開無痕視窗試試看。」我開無痕、換一個 email 註冊，一次就過。

**這個救場有教育意義**：四堂課我都在當「指揮 AI」的講師，但 CAPTCHA 這種事 AI 幫不了你，是旁邊懂的人提醒你才解掉。

註冊完跑 `gh auth login`：

```bash
brew install gh   # macOS,Windows 走 winget install GitHub.cli
gh auth login
# 選 GitHub.com → HTTPS → Login with web browser
# 它印一個 device code、開瀏覽器、貼進去、按 Continue
```

跑完之後 Claude Code 可以直接呼叫 `gh` 指令：讀 PR、寫 comment、開 issue、merge。**這條線打通，Claude Code 就能跟你在 GitHub 上一起工作。**

## Claude Code Headless 模式怎麼用？`claude -p` 半夜跑 batch

最後一件事是 [headless mode](https://code.claude.com/docs/en/headless)—— `claude -p "..."` 是 stateless 一次性執行，不開互動 session，跑完 stdout 印結果、退出。

逐字稿原句:**「你可以給他一個終點，叫他做到完再來跟我說話。」**

實際 demo:**半夜把 100 個 markdown 翻譯成英文**

```bash
for f in ~/workspace/blog/zh/*.md; do
  claude -p "把這份 markdown 翻成英文，保留 markdown 結構，只輸出譯文" \
    < "$f" > ~/workspace/blog/en/"$(basename "$f")"
done
```

100 個檔案、每個約 10 秒，總計約 17 分鐘，用量約 400K input、200K output tokens。這會占掉一部分訂閱額度，先拿 3 個檔案試跑，看 `/usage` 掉多少再決定要不要全跑。

> **額度怎麼算（2026-12-27 查）**：上課時官方公告，2026-06-15 起 `claude -p` 會改扣另一份 Agent SDK 額度。[這項變更後來暫停了](https://support.claude.com/en/articles/15036540)：用訂閱帳號登入時，`claude -p` 仍然跟互動模式共用同一份額度，半夜跑批次會影響隔天可用的量。

要每天固定執行，用上一課的 `/schedule`；要在自己的電腦跑，就把 `claude -p` 放進 cron 或 Windows 工作排程器。無人值守時，用 `--allowedTools` 只放行需要的工具，比全部跳過權限安全。

## Claude Code Pro 訂閱初階班四堂回顧

| 堂 | 主題 | 核心觀念 | 一個動作驗證 |
|---|---|---|---|
| 1 | 看見 | 4 demo + permission 4 mode + 邊界 | 跑出個人網站 |
| 2 | 馴服 | CLAUDE.md 兩層 + 十大定義 + Ultra Think | 寫好兩份 CLAUDE.md |
| 3 | 自動化 | Skill/Agent/Command + Loop + Hook + Remote | 設一個 /loop |
| 4 | 接生態 | Plugin + MCP + GitHub + Headless | 裝 Superpowers + 接一個 MCP |

四堂結束你應該能做到：**給 Claude 一個方向和驗收方式，讓它做完再來找你**。

> **下一課**：[Claude Code /powerup：內建的 10 堂互動課](/blog/claude-code-powerup-tutorial/)
> 四堂課沒講到的內建功能，用官方的互動教學快速掃過一遍。四堂的索引在[初階班總覽](/blog/claude-code-pro-class-hub/)。

## 這個小班結束之後該怎麼繼續學

四堂課就到這裡。想繼續深入，有三個方向：
1. **寫自己的 plugin / skill**：學習路線第 3 單元整個在講這件事，從[我自己的旗艦 skill](/blog/claude-code-flagship-skills/)開始
2. **接公司內網 LLM**：[MemPalace + claude -p HTTP proxy](/blog/mempalace-3-3-5-claude-p-proxy/) 是這個方向
3. **跟其他 agent 並用**：各有強項，可以看 [Hermes Agent 入門](/blog/hermes-agent-intro/) 對照

想讓團隊一起上這套課，看[課程與合作方式](https://yanchen.app/services/)。

## 延伸資源

- [obra/superpowers](https://github.com/obra/superpowers) — Jesse Vincent 的 Superpowers plugin 主 repo
- [obra/superpowers-marketplace](https://github.com/obra/superpowers-marketplace) — 作者自己的 plugin 市集
- [Twinkle Hub MCP](https://hub.twinkleai.tw/en) — 台灣政府開放資料 MCP,alpha 免費
- [Headless Mode 官方文件](https://code.claude.com/docs/en/headless) — `claude -p` 的參數與輸出格式
- [GitHub CLI 安裝](https://cli.github.com/) — `gh auth login` 入口
- [data.gov.tw 政府資料開放平台](https://data.gov.tw/) — Twinkle Hub 的原始資料來源
- 同站延伸:
  - [Claude Code Pro 訂閱初階班完整索引](/blog/claude-code-pro-class-hub/) — 四堂一次看完的 Hub 頁
  - [Claude Code 入門第一堂：訂閱開始怎麼用](/blog/claude-code-lesson-1/) — 4 demo + permission mode + 邊界
  - [CLAUDE.md 怎麼寫？Claude Code 第二堂](/blog/claude-code-lesson-2/) — 馴服系統提示 + 十大 prompt 定義
  - [Claude Code Skill / Subagent / Slash Command 差在哪？](/blog/claude-code-lesson-3/) — 第三堂自動化實戰
  - [obra superpowers vs 手寫 skill 比較](/blog/superpowers-vs-handcrafted-skills/) — 什麼時候該裝、什麼時候該自己寫
  - [Ralph Loop 實戰](/blog/ralph-loop-real-world/) — 沒做完不准停的迴圈怎麼用在真實任務

---

**第四堂的主題是「不要事事自己造輪子」**：會用 Claude Code 之後，最大的誘惑是「我什麼都自己寫」，但社群已經把很多東西做得很好，先找再寫。

回家作業最後一個：**寫一篇「我用 Claude Code 做的第一件有用的事」**，記下你給的 prompt、它做了什麼、你怎麼驗收。
