> **懶人包**
> - 我們用 10 個日常任務測 Context Mode 2.2.24，裝與不裝各跑 3 次，Claude Sonnet 5.6 共 60 次，答案全對。
> - 十個任務合計，成本從 $0.801 降到 $0.450，少 43.8%。但省下的錢幾乎都來自三個「把大檔整份讀進來」的任務。
> - 找 HTML 表格最貴商品省 82.5%、查 YAML 重複 port 省 60.0%、審查 60 KB 程式省 42.7%；其他四個大輸出任務只省 3.6% 到 10.1%。
> - 三個小任務反而貴 3.5% 到 8.3%，因為外掛每次請求多帶約 980 token。
> - README 的 99.4% 量的是工具輸出的 bytes，不是帳單。同一題 HTML，我們量到 bytes 少 98.8%，成本少 82.5%。

我們想知道 README 寫的「省 99.4%」，換算成帳單是多少。做法是準備 10 個大小不同的任務，讓 Claude Code 裝與不裝各跑 3 次，成本直接取 Claude Code 回報的金額。結果是整體省 43.8%，其中三個任務省超過四成，三個小任務變貴。

## 📌 目錄

1. [Context Mode 怎麼省 token？](#-context-mode-怎麼省-token)
2. [實驗怎麼設計？](#-實驗怎麼設計)
3. [哪些任務真的省錢？](#-哪些任務真的省錢)
4. [99.4% 和 43.8% 為什麼差這麼多？](#-994-和-438-為什麼差這麼多)
5. [代價是什麼？](#-代價是什麼)
6. [實驗踩到的坑](#-實驗踩到的坑)
7. [你該不該裝？](#-你該不該裝)
8. [怎麼安裝和重跑？](#-怎麼安裝和重跑)
9. [延伸資源](#-延伸資源)

## 🧩 Context Mode 怎麼省 token？

Claude Code 每讀一個檔案、跑一個指令，輸出都會進入對話，之後每一輪都要再帶一次。Context Mode 用 hook 在中間攔截：

```kroki:mermaid
flowchart LR
    A[Claude 呼叫 Read 或 Bash] --> B{輸出很大嗎}
    B -->|小| C[原樣進入對話]
    B -->|大| D[存進本機 SQLite 索引]
    D --> E[只回傳相關片段]
    A --> F[ctx_execute：寫一段程式<br/>在本機處理，只回答案]
```

實際用起來有兩種行為：Bash 輸出超過約 4 KB 會被截短並存進索引；整份讀取超過約 16 KB 的檔案會被拒絕，並提示改用分段讀取或 `ctx_execute`。

| 項目 | 2026-12-24 查 |
|---|---|
| Repo | [mksglu/context-mode](https://github.com/mksglu/context-mode)，44,153 stars、2,909 forks |
| 版本 | v2.2.24（2026-12-22） |
| 授權 | ELv2：公司內部可用，不能包成託管服務賣給別人 |
| 需求 | Node.js 24.15.0 以上；Windows 另需 Git for Windows |

## 🧪 實驗怎麼設計？

十個任務分三類，每題都有唯一正確答案，由程式比對：

| 類型 | 任務 |
|---|---|
| 容易整份讀入 | 找 HTML 最貴商品（127 KB）、找 YAML 重複 port（28 KB）、審查程式與說明不符的函式（60 KB） |
| 資料大，但可以用指令算 | 數 log 錯誤（558 KB）、跑 500 個測試、加總 JSON（415 KB）、比對 14 個模組 |
| 小任務 | 改一個函式、解釋一個類別、查一個設定值 |

環境是 Claude Code 2.1.357、Claude Sonnet 5.6、Windows 11。兩組都用全新的設定資料夾，差別只有裝不裝外掛。每格 3 次，10 × 2 × 3 = 60 次，答案 60/60 正確，所以可以單純比成本。

## 📊 哪些任務真的省錢？

![十個任務的平均成本：HTML 任務從 26.6 美分降到 4.6 美分，小任務則略為變貴](/images/blog/context-mode-claude-code-token-test/experiment/ctx-cost.png)

| 任務 | 不裝 | 裝 | 成本變化 | 時間（秒） |
|---|---:|---:|---:|---:|
| 找 HTML 最貴商品 | 26.6¢ | 4.6¢ | **−82.5%** | 5.0 → 11.0 |
| 找 YAML 重複 port | 10.3¢ | 4.1¢ | **−60.0%** | 3.2 → 8.2 |
| 審查 60 KB 程式 | 14.9¢ | 8.5¢ | **−42.7%** | 8.4 → 17.6 |
| 跑 500 個測試 | 5.3¢ | 4.8¢ | −10.1% | 16.3 → 16.5 |
| 加總 JSON | 4.0¢ | 3.7¢ | −7.4% | 6.8 → 6.9 |
| 數 log 錯誤 | 4.6¢ | 4.4¢ | −3.9% | 8.2 → 10.2 |
| 比對 14 個模組 | 4.7¢ | 4.5¢ | −3.6% | 6.0 → 9.6 |
| 改一個小函式 | 3.7¢ | 3.9¢ | +3.5% | 7.3 → 8.3 |
| 解釋一個小類別 | 3.1¢ | 3.3¢ | +6.8% | 3.5 → 5.6 |
| 查一個設定值 | 3.0¢ | 3.2¢ | +8.3% | 3.3 → 5.3 |

最反直覺的是 558 KB 的 log，檔案最大，卻只省 3.9%。原因是 Claude 不裝外掛時本來就會用 `Grep` 和一行指令去數，進入對話的輸出只有 3.5 KB。**檔案大不大不重要，會不會被整份讀進來才重要。**

HTML、YAML 和程式審查就不同。這幾題沒有明顯的關鍵字可以搜，Claude 直接用 `Read` 打開整份檔案，外掛才有東西可擋。

## 🧮 99.4% 和 43.8% 為什麼差這麼多？

README 的 99.4% 是 2026-11-01 的基準，取原始輸出 10 KB 以上的 36 筆，算「工具輸出少了多少 bytes」的中位數。這個數字我們重現得出來，只是它不等於帳單：

| 任務 | 工具輸出 bytes | bytes 減少 | 成本減少 |
|---|---:|---:|---:|
| HTML | 133,671 → 1,584 | 98.8% | 82.5% |
| YAML | 35,833 → 969 | 97.3% | 60.0% |
| 審查程式 | 74,102 → 20,633 | 72.2% | 42.7% |

剩下的差距是固定開銷。連「查一個設定值」這種只有兩輪的任務，也要 40.1K token，幾乎全是系統提示和工具定義，外掛省不到。

還有一個看數字的陷阱：**審查任務的 token 總量沒有減少，是 114.6K 對 116.1K，成本卻少 42.7%。** 拆開來看就清楚了：

| 審查任務的輸入 token | 不裝 | 裝 |
|---|---:|---:|
| 第一次寫入快取 | 33.7K | 15.3K |
| 從快取重讀 | 80.9K | 100.9K |

Sonnet 5.6 每百萬 token 的價格，寫入 5 分鐘快取是 $2.50，重讀快取是 $0.10，差 25 倍（[官方定價](https://platform.claude.com/docs/en/about-claude/pricing)，2026-12-24 查）。外掛讓對話多了幾輪，重讀變多，但昂貴的首次寫入少了一半。評估這類工具請看金額，不要看 token 總數。

## ⏱️ 代價是什麼？

- **變慢**：十個任務都沒有變快，省最多的三個任務時間都變成兩倍以上。原因是它把「讀一次」換成「讀、被擋、改寫程式再跑」，輪數變多。
- **固定開銷**：查設定值從 40.1K 變 42.1K token，兩次請求，等於每次請求多約 980 token。整天都在改小東西的話，會一直付這筆錢。
- **審查型任務可能看漏**：它鼓勵模型用程式篩選，不逐行讀。這次的審查題 3 次都答對，但只有一個檔案，不足以證明大型審查沒有影響。

## 🕳️ 實驗踩到的坑

**第一批 60 次的數字不能用。** 測試資料夾放在使用者目錄底下時，Claude Code 會往上層找到個人的 `CLAUDE.md`，開場 context 從 19,821 token 膨脹到 44,355。基底變大，外掛省下的比例就會被低估。

自己量的話，這三件事要先做：

1. 工作目錄放在使用者資料夾外面。
2. `CLAUDE_CONFIG_DIR` 指到空資料夾，兩組各用一個。
3. 設 `CLAUDE_CODE_DISABLE_CLAUDE_MDS=1`。

**裝了卻完全沒省，先查 Node 版本。** 外掛需要 24.15.0 以上，跑 `/ctx-doctor` 會列出檢查結果。

**`ctx_execute` 的「沙盒」不是安全隔離。** README 寫明程式用你本人的權限執行，「沙盒」指的是輸出不進對話。

**這份實驗的限制**：都是 2 到 5 輪的短任務。長 session 裡，擋掉的內容每一輪都省一次重讀，效果可能更大，這點我們沒有測。

## 🧭 你該不該裝？

| 你的工作 | 建議 |
|---|---|
| 常叫 Claude 讀整份 HTML、設定檔、長程式 | 裝，這是省 43% 到 83% 的情境 |
| 主要是跑測試、查 log | 可裝可不裝，省 4% 到 10% |
| 多半是小修改、問答 | 不用裝，會貴 3% 到 8% |
| 在意回應速度 | 不建議 |

不裝也有替代做法：在 `CLAUDE.md` 寫一句「檔案超過 20 KB 時，先用 Grep 或寫程式擷取，不要整份讀取」。log 任務的結果支持這個方向，但這句話的效果我們沒有單獨測，未驗證。

## 🛠️ 怎麼安裝和重跑？

```bash
claude plugin marketplace add mksglu/context-mode
claude plugin install context-mode@context-mode
```

用一陣子後輸入 `/ctx-stats`，會列出這個 session 擋下多少輸出。記得它報的是 bytes。

重跑實驗需要在 `cfg/cm` 這個設定資料夾先裝好外掛，`cfg/base` 留空：

```bash
export CLAUDE_CODE_OAUTH_TOKEN=<claude setup-token 產生的 token>
python bench.py 3
python stats.py
```

- [60 次逐筆結果（可排序）](https://yanchen.app/images/blog/context-mode-claude-code-token-test/experiment/results.html)、[results.csv](https://yanchen.app/images/blog/context-mode-claude-code-token-test/experiment/results.csv)
- [bench.py](https://yanchen.app/images/blog/context-mode-claude-code-token-test/experiment/bench.py)、[make_fixture.py](https://yanchen.app/images/blog/context-mode-claude-code-token-test/experiment/make_fixture.py)（產生測試檔）、[claude_run.py](https://yanchen.app/images/blog/context-mode-claude-code-token-test/experiment/claude_run.py)

60 次總花費 $3.75。

## 📚 延伸資源

- [mksglu/context-mode](https://github.com/mksglu/context-mode)（README 與基準，2026-12-24 查）
- [Claude 官方定價與快取倍率](https://platform.claude.com/docs/en/about-claude/pricing)
- [Superpowers 和手寫 skill 的 60 次對照](https://yanchen.app/blog/superpowers-vs-handcrafted-skills/)
- [Ponytail 的 240 次對照](https://yanchen.app/blog/ponytail-ai-agent-less-code-plugin/)

想知道你們團隊的 Claude Code 帳單花在哪裡、哪個工具真的省，我們可以用你們的實際任務量一次，合作方式見 [服務頁](https://yanchen.app/services/)。
