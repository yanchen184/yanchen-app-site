> **懶人包**
> - 研究了什麼：多 agent 編排工具 ruflo 號稱「60 個 agent、省 75% API 費用」。我們想知道，照官方 README 的第一個任務跑一次，它和單一 Claude Code 比，成本、速度和成果差多少。
> - 怎麼驗證：2026-12-24 做了一個埋好 3 個 bug 的小專案，用同一句 prompt 各跑 3 次。A 組是單一 Claude Code（`claude -p --model sonnet`），B 組是 `ruflo@3.88.1 init` 加 swarm 版 prompt。跑完用腳本把每次寫出的測試放到「只留一個 bug」的版本上檢查。
> - 成本：ruflo 平均每次 $0.517，單一 agent 是 $0.102，差 5.1 倍。時間 90 秒對 35 秒，Sonnet token 71.0 萬對 15.6 萬。
> - 成果：6 次全部抓到 3/3 個 bug，兩組打平。ruflo 多寫了幾個測試（11–14 個對 9 個），但沒有多抓到任何 bug。
> - 數字：`init` 預設只裝 17 個 agent 檔，加 `--all-agents` 是 89 個。「省 75%」不在官方 README 裡；swarm 登記的 agent 標成 Haiku，實際做事的卻是 Sonnet 子代理，Haiku 每次只花 $0.0001。

我們研究的是：多 agent 編排工具 ruflo 宣稱的「60 個 agent 並行、省 75% API 費用」，換成真實的一次任務，到底省在哪、強在哪。驗證方式是拿官方 README「Run your first task」的原句，在同一個埋了 3 個 bug 的專案裡，讓 ruflo swarm 和單一 Claude Code 各跑 3 次，記下每一次的花費、時間、寫出的測試，再用腳本判斷測試有沒有抓到 bug。結果兩組都抓到 3/3 個 bug，但 ruflo 每次多花 5.1 倍的錢、多等 2.6 倍的時間；它登記成 Haiku 的 agent 並沒有真的用 Haiku 跑。

![ruflo 3.88.1 swarm 與單一 Claude Code 對照：平均成本、時間、逐次結果、Haiku 分流是否發生、init 實際安裝內容](/images/blog/ruflo-multi-agent-claude/ruflo-vs-single-results.png)

## 📌 目錄

- [ruflo 是什麼？2026-12 的現況](#-ruflo-是什麼2026-12-的現況)
- [「60 個 agent」：init 實際裝了什麼](#-60-個-agentinit-實際裝了什麼)
- [實驗設計：同一句 prompt，兩種跑法](#-實驗設計同一句-prompt兩種跑法)
- [結果：成本 5.1 倍，抓到的 bug 一樣多](#-結果成本-51-倍抓到的-bug-一樣多)
- [錢花在哪：agent_spawn 只是登記](#-錢花在哪agentspawn-只是登記)
- [意外收穫：單一 agent 抓到我們參考答案的 bug](#-意外收穫單一-agent-抓到我們參考答案的-bug)
- [安裝踩坑：預設會寫到全域設定](#-安裝踩坑預設會寫到全域設定)
- [什麼時候值得用](#-什麼時候值得用)
- [限制](#-限制)
- [常見問題](#-常見問題)
- [重跑這個實驗](#-重跑這個實驗)
- [研究起點、來源與延伸資源](#-研究起點來源與延伸資源)

## 🧰 ruflo 是什麼？2026-12 的現況

ruflo（前身 claude-flow，舊 repo 網址會轉到新的）是給 Claude Code 用的多 agent 編排工具。它把 agent 定義、skills、slash commands、hooks 和一個 MCP server 寫進你的專案，讓主對話可以「開一群 agent」分工。

| 項目 | 2026-12-24 查到的值 |
|------|------|
| GitHub | [ruvnet/ruflo](https://github.com/ruvnet/ruflo)，85,036 stars、9,991 forks、689 個 open issue，MIT 授權，最後 push 是 2026-12-23 |
| 舊文寫的數字 | 47,093 stars、5,224 forks，半年內 stars 幾乎翻倍 |
| 最新版 | npm `ruflo` 3.88.1（2026-12-22 發布），`engines` 要求 Node `>=20` |
| 下載量 | `ruflo` 一週 48,788 次，舊名 `claude-flow` 一週 12,235 次（npm 官方統計 API） |
| 官方第一個任務 | `npx ruflo@latest init`，再對 Claude Code 說 `Use a ruflo swarm to review this repo: find the riskiest module, write tests for it, and summarise what you changed.` |

專案非常活躍，版本號跳得很快。下面的數字都綁在 3.88.1，換版本可能不同。

## 🔢 「60 個 agent」：init 實際裝了什麼

社群貼文寫 60 個，README 的安裝段寫「98 agents」，功能表寫「100+ Agents」。我們直接數 `init` 寫進專案的檔案：

| 項目 | 實測 |
|------|------|
| 預設 `init` 的 agent 檔 | **17 個**：consensus 7、sparc 4、swarm 3、testing 2、core 1 |
| `init --all-agents` | **89 個**（`--help` 寫「default is ~24 substrate agents; this restores the full set of ~89」） |
| 一起寫進專案的 | 250 個檔案、2.2 MB：22 個 skill、148 個 command、44 個 helper、`CLAUDE.md` 10,602 bytes |
| hooks | 9 種事件共 11 個（PreToolUse、PostToolUse、UserPromptSubmit、SessionStart、Stop 等） |
| `.mcp.json` | 註冊 `claude-flow` MCP server，環境變數 `CLAUDE_FLOW_MAX_AGENTS=15` |
| `settings.json` | 啟用 4 個 ruflo plugin，允許 `Bash(npx claude-flow*)` 與 `mcp__claude-flow__*` |
| 耗時 | 8 秒（npx 已有快取時） |

所以「60」、「98」、「100+」都不是你裝完就會有的數字。預設的 17 個裡沒有名叫 coder 或 reviewer 的檔案。swarm 裡的 agent 名稱是建立時自己取的，`.mcp.json` 另外把 `CLAUDE_FLOW_MAX_AGENTS` 設成 15。

## 🧪 實驗設計：同一句 prompt，兩種跑法

測試專案 `tiny-shop` 只有三個小模組。`shop/pricing.py` 負責算錢，沒有測試，README 寫了三條規則，程式各違反一條：

| bug | README 規則 | 程式實際行為 |
|-----|------|------|
| 級距 | 買 10 件以上 5% off，50 件以上 15% off | 用 `qty > min_qty`，剛好 10 件、50 件拿不到折扣 |
| 折價券 | 折價券 0–100%，價格不能變負 | 沒有限制，150% 的券算出負價 |
| 稅 | 稅 5%，四捨五入到分 | 用 `round()`，2.50 含稅算成 2.62（應為 2.63） |

兩組的條件：

| | A：單一 agent | B：ruflo swarm |
|---|---|---|
| 前置 | 無 | `npx -y ruflo@3.88.1 init`（關掉所有會碰全域設定的選項） |
| prompt | `Review this repo: find the riskiest module, write tests for it, and summarise what you changed.` | 同一句，開頭加 `Use a ruflo swarm to`（README 原句） |
| 模型 | `claude -p --model sonnet` | 同左，加掛 ruflo 的 MCP server 和專案 `CLAUDE.md` |
| 次數 | 3 次 | 3 次 |

兩組都用 `CLAUDE_CODE_DISABLE_CLAUDE_MDS=1`，不讀我們自己電腦上的全域 `CLAUDE.md`。第一次試跑時沒關，單一 agent 讀到了全域指示，跑去建程式碼索引，那一輪資料作廢重跑。

評分不看模型自己的總結，而是看它寫出的測試：把 `pricing.py` 換成「只留一個 bug、其他修好」的三個版本和全修好版，分別跑 pytest。某個版本的結果和全修好版不同，就算抓到那個 bug。測試若標成 `xfail(strict=True)`（先承認是已知 bug），一樣算抓到。

## 📊 結果：成本 5.1 倍，抓到的 bug 一樣多

| run | 條件 | 成本（USD） | 牆鐘時間 | 新增測試 | 抓到 bug | MCP 呼叫 | 子代理 |
|-----|------|------|------|------|------|------|------|
| A1 | 單一 | 0.102 | 33 秒 | 9 | 3/3 | 0 | 0 |
| A2 | 單一 | 0.094 | 29 秒 | 9 | 3/3 | 0 | 0 |
| A3 | 單一 | 0.109 | 43 秒 | 9 | 3/3 | 0 | 0 |
| B1 | ruflo | 0.531 | 100 秒 | 12 | 3/3 | 4 | 2 |
| B2 | ruflo | 0.527 | 81 秒 | 14 | 3/3 | 4 | 2 |
| B3 | ruflo | 0.494 | 89 秒 | 11 | 3/3 | 3 | 2 |
| **平均** | 單一 | **0.102** | **35 秒** | 9 | 9/9 | | |
| **平均** | ruflo | **0.517** | **90 秒** | 12.3 | 9/9 | | |

- 成本差 5.1 倍，Sonnet token 平均 15.6 萬對 71.0 萬（4.6 倍）。
- 6 次都選對最危險的模組（`shop/pricing.py`），都沒有改原始碼，都把 3 個 bug 寫進總結。
- ruflo 每次都開一個唯讀的 reviewer 子代理和一個 tester 子代理。reviewer 獨立找到的 3 個 bug，和 tester 寫進測試的是同樣 3 個。多出來的那一輪審查，在這個規模的任務上沒有帶來新資訊。
- 成本是 `claude -p` 回報的 `total_cost_usd`，照 API 價格換算。用訂閱方案的人不會收到帳單，但會照比例吃掉 5 小時與每週額度。

## 🔍 錢花在哪：agent_spawn 只是登記

「省 75%」的說法來自一篇 2026-03-23 的 dev.to 推廣文：「3-tier intelligent model routing」把約 75% 的任務交給輕量模型。官方 README 沒有這個數字；repo 裡的 `docs/dream-cycle/2026-06-15-performance-sota.md` 評 3.6.10 版時寫的是「3-tier routing active」，效能欄填「Unmeasured」。

我們從 B 組的紀錄看實際發生了什麼。主對話先呼叫 `swarm_init`，再呼叫兩次 `agent_spawn`。每次的回傳都長這樣（節錄）：

```json
{
  "model": "haiku",
  "modelRoutedBy": "router",
  "status": "registered",
  "tier": 2,
  "note": "Agent registered for coordination. Three execution paths: (1) call agent_execute(agentId, prompt) — direct LLM call via Anthropic Messages API (requires ANTHROPIC_API_KEY); (2) Claude Code Task tool — spawns a real subagent; (3) claude -p — headless background instance."
}
```

`agent_spawn` 只是在 ruflo 的狀態檔裡「登記」一個 agent，路由器幫它標上 Haiku。真正做事的，是主對話接著用 Claude Code 內建的 Agent 工具開的兩個 general-purpose 子代理，跑在主對話的模型上，也就是 Sonnet。Haiku 那一行每次只花 $0.0001，A 組也有一模一樣的金額，是 Claude Code 本身的背景小呼叫，和 ruflo 無關。

要讓 Haiku 分流真的生效，得走 `agent_execute`，而它要的是 `ANTHROPIC_API_KEY`，按 API 用量計費。用 Claude 訂閱登入、照 README 第一個任務跑的人，走的是第 (2) 條路，分流不會發生。swarm 的協調工作（建 swarm、登記、關閉、多一層審查）反而多出一份 Sonnet 的花費。

## 🧠 意外收穫：單一 agent 抓到我們參考答案的 bug

評分要有一份「修好版」。我們的稅金修法是 `Decimal(str(amount * 1.05))` 再四捨五入。A1 和 A3 寫的測試裡有一條 `with_tax(1.9) == 2.00`，在我們的修好版上失敗了。

原因是 `1.9 * 1.05` 在浮點數裡是 `1.9949999999999999`，先乘再轉 `Decimal` 已經太晚，四捨五入成 1.99。正確做法是先把 `1.9` 和稅率轉成 `Decimal` 再乘。這條測試是對的，錯的是我們。

這也是一個提醒：模型寫的測試要拿規格去對，不能只拿「目前的程式」去對。兩組的 prompt 裡都沒提，但 6 次都主動以 README 的規則為準。B 組 3 次的主對話都把「Derive expected values from the business rules in README.md」寫進派給 tester 的指示裡。單一 agent 不用人交代也這樣做。

## 🛠️ 安裝踩坑：預設會寫到全域設定

`ruflo init --help` 列出的預設行為，有幾項會碰到專案以外的東西：

| 選項 | 預設行為（`--help` 原文摘要） | 我們的做法 |
|------|------|------|
| `--no-global` | 不加的話，會在 `~/.claude/CLAUDE.md` 寫一段「Ruflo Integration」 | 加上 |
| `--plugin-install` | 預設會刷新 ruflo marketplace、執行 `claude plugin install` | 用 `--no-plugin-install` 關掉 |
| `--no-skills-sh` | 不加的話，會跑 `npx skills add ruvnet/ruflo` | 加上 |
| `--no-codex-detect` | 不加的話，偵測到 Codex CLI 會去設定它的 MCP | 加上 |
| `--no-signup` | 不加的話，init 完會跳出 Cognitum 註冊提示 | 加上 |

我們另外把 `USERPROFILE` 指到一個空資料夾再跑 init，跑完比對 `~/.claude/CLAUDE.md` 與 `~/.claude/settings.json` 的 SHA-1，兩個都沒變。

另外兩個要注意的地方：

- init 寫進專案的 `.claude/settings.json` 有 11 個 hooks，每次用工具、送 prompt、開關 session 都會跑 ruflo 的 helper。專案原本有自己的 hooks 的話，先備份再 init（它會自動留一份 `settings.json.bak-ruflo-mods-*`）。
- 跑完 swarm 後，專案多出 `.claude-flow/`、`.swarm/` 底下的狀態檔，`git status` 會看到。B 組 3 次的總結都提醒了這件事。

## 🧭 什麼時候值得用

這個實驗只證明一件事：**小而清楚的任務，單一 agent 已經做滿分，swarm 只是更貴更慢**。但多 agent 的論點本來就不在這裡。我們會這樣判斷：

- **任務切得開、互不相依**，例如十幾個模組各自補測試、多個服務各自升級套件。這時並行才可能省時間。省的是時間，不是錢。
- **想要一個「不看實作的人」獨立審一次**，例如送出前的安全審查。B 組那個唯讀 reviewer 就是這個用途。但 Claude Code 內建的子代理就做得到，不一定要整套 ruflo。
- **要真的省錢**，該做的是把便宜的工作指定給便宜模型（Claude Code 子代理可以在定義裡指定 `model`），而不是期待 swarm 自動分流。
- **還沒量過自己的任務之前**，先用單一 agent 跑一次當基準，再用 ruflo 內建的 `ruflo-cost-tracker` 或 `claude -p --output-format json` 的 `total_cost_usd` 比較。

## ⚠️ 限制

- 每組只跑 3 次，專案只有 3 個模組、3 個 bug。大型 repo 和能並行的任務可能是另一個結果。
- 只測了 Sonnet、只測了 README 的第一個任務。`agent_execute` 加 API key 的 Haiku 分流路線沒有測，因為那需要另外用 API 計費。
- B 組用 `--append-system-prompt-file` 補回 ruflo 的專案 `CLAUDE.md`，和直接開互動式 Claude Code 的載入方式不完全一樣。
- 時間是我們這台 Windows 11 的牆鐘時間，兩組同時開跑，網路和 API 負載會影響。

## ❓ 常見問題

**Q：ruflo 裝完真的有 60 個 agent 嗎？**
A：3.88.1 版預設 `init` 只寫進 17 個 agent 定義檔，加 `--all-agents` 是 89 個。README 寫 98 或 100+，社群貼文寫 60，都和實際安裝不同。

**Q：ruflo 能省 75% 的 API 費用嗎？**
A：在我們照 README 第一個任務跑的 3 次裡，它比單一 Claude Code 貴 5.1 倍。75% 這個數字出自社群推廣文，官方 README 沒有。它的 Haiku 分流要走 `agent_execute` 加 `ANTHROPIC_API_KEY` 才會發生，用訂閱登入時不會。

**Q：swarm 的品質比較好嗎？**
A：這個實驗裡打平。兩組 6 次全部抓到 3/3 個 bug，ruflo 多寫了 2–5 個測試，但沒有多抓到 bug。

**Q：ruflo init 會不會動到我電腦其他地方？**
A：預設會在 `~/.claude/CLAUDE.md` 加一段，也會嘗試安裝 plugin、跑 `npx skills add`。加上 `--no-global --no-plugin-install --no-skills-sh --no-codex-detect --no-signup` 可以只寫專案資料夾。

**Q：那多 agent 還值得學嗎？**
A：值得，但先用 Claude Code 內建的子代理。把任務切成互不相依的幾塊、替便宜的工作指定便宜的模型，再量一次成本。量過之後還需要更多協調功能，再考慮 ruflo。

## 🔁 重跑這個實驗

測試專案、執行腳本、評分腳本和全部原始數據都放在 [`experiment/`](/images/blog/ruflo-multi-agent-claude/experiment/README.md)：

| 檔案 | 內容 |
|------|------|
| [tiny-shop.zip](/images/blog/ruflo-multi-agent-claude/experiment/tiny-shop.zip) | 測試專案和修好版 `pricing.py` |
| [run2.sh](/images/blog/ruflo-multi-agent-claude/experiment/run2.sh) | 單次執行：`./run2.sh A 1`、`./run2.sh B 1` |
| [eval.py](/images/blog/ruflo-multi-agent-claude/experiment/eval.py) | 評分：新測試數、在 4 個版本上的 pytest 結果 |
| [results.csv](/images/blog/ruflo-multi-agent-claude/experiment/results.csv) | 6 次執行的成本、時間、工具呼叫、抓到的 bug |
| [runs-summary.json](/images/blog/ruflo-multi-agent-claude/experiment/runs-summary.json) | 每次的完整評分、各模型 token 與花費、模型總結 |
| [init-evidence.json](/images/blog/ruflo-multi-agent-claude/experiment/init-evidence.json) | init 寫進專案的 agent 清單、hooks、權限、`agent_spawn` 回傳 |

結果圖的 HTML 版：[ruflo-vs-single-results.html](/images/blog/ruflo-multi-agent-claude/ruflo-vs-single-results.html)。

環境：Windows 11 + Git Bash、Node v24.22.3、Python 3.11、pytest 9.0.1、Claude Code 2.1.357。

要自己同時開好幾個 agent，先解決「看得出誰卡住」：[herdr 終端機多工器實測](/blog/herdr-terminal-agent-runtime/)。

如果你的團隊也在評估要不要導入多 agent 架構，想先量清楚成本和效果，可以參考我們的[AI 工具導入評估與內訓](https://yanchen.app/services/)。

## 🔗 研究起點、來源與延伸資源

這篇的起點是 IG 與 TikTok 上介紹 RuFlow 的短影音貼文，文案寫「最多可同時啟動 60 個專業 AI」並以留言索取教學。資料查詢日期 2026-12-24。

- [ruvnet/ruflo](https://github.com/ruvnet/ruflo)：README 的「Run your first task」與安裝說明
- [npm：ruflo](https://www.npmjs.com/package/ruflo)：3.88.1 版本與 `engines`
- [npm 下載統計 API](https://api.npmjs.org/downloads/point/last-week/ruflo)：一週下載量
- [dev.to 推廣文：RuFlow (Ruflo)…Slashes API Costs by 75%](https://dev.to/arshkharbanda2010/ruflow-ruflo-the-multi-agent-claude-ai-orchestrator-that-slashes-api-costs-by-75-2nmc)：「省 75%」「60+ agents」說法的出處（2026-03-23）
- [Claude Code 子代理文件](https://code.claude.com/docs/en/sub-agents)：在子代理定義裡指定 `model`
- 同站相關實測：[大象與金魚（EGM）90 份實作對照](/blog/google-egm-elephant-goldfish-spec-review/)
