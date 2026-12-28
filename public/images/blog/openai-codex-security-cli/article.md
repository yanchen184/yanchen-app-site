> **懶人包**
> - 我們把 Semgrep 對一個藏了 12 個漏洞的 App 的掃描結果，交給 OpenAI 的 codex-security 0.17.0，測它能不能接在既有掃描流程後面。
> - 可以，而且最有用的是 `--leads`：讓 AI 逐筆覆核 Semgrep 的 9 筆結果。**它留下 3 個真漏洞，4 筆誤報全部排除**，跟標準答案一致，花 6 分 39 秒。
> - 完整的 AI 掃描沒有結果：模型開始 4 秒後被 OpenAI 的資安風險防護擋下（`cyber_policy`），要先申請權限。所以本文沒有它的命中率。
> - 在我們的 Windows 上，AI 覆核因為沙箱錯誤 740 讀不到檔案，改到 WSL2 才跑成。
> - 額度用完、被防護擋下、讀不到檔案，三種失敗都回傳 exit 2，不會被 CI 當成通過。
> - 只匯入結果不需登入，也能匯出 SARIF 2.1.0，但匯入的兩次掃描不能用 `scans compare`。

我們想知道 OpenAI 開源的 codex-security，接在 Semgrep 後面能多做什麼。做法是用同一個診所 App，先跑 Semgrep 建基準，再測 codex-security 的匯入、AI 覆核、完整掃描和失敗行為。結果是它很適合替 Semgrep 過濾誤報；Semgrep 漏掉的 9 個漏洞要靠完整掃描，而那一步被 OpenAI 的防護擋下了。

## 📌 目錄

1. [codex-security 是什麼？](#-codex-security-是什麼)
2. [Semgrep 在同一個專案找到多少？](#-semgrep-在同一個專案找到多少)
3. [怎麼把 Semgrep 結果匯進去？](#-怎麼把-semgrep-結果匯進去)
4. [AI 分得出 Semgrep 的誤報嗎？](#-ai-分得出-semgrep-的誤報嗎)
5. [完整 AI 掃描為什麼被擋下？](#-完整-ai-掃描為什麼被擋下)
6. [掃描失敗時 CI 會放行嗎？](#-掃描失敗時-ci-會放行嗎)
7. [為什麼會不小心花到 API 的錢？](#-為什麼會不小心花到-api-的錢)
8. [AI 掃描值得期待什麼？](#-ai-掃描值得期待什麼)
9. [限制與踩到的坑](#-限制與踩到的坑)
10. [現在該怎麼用？](#-現在該怎麼用)
11. [延伸資源](#-延伸資源)

## 🔐 codex-security 是什麼？

它是 OpenAI 的資安掃描命令列工具，用 Codex 模型讀整個 repo 找漏洞，結果存成報告，並追蹤每筆發現的狀態。

| 項目 | 2026-12-24 查 |
|---|---|
| Repo | [openai/codex-security](https://github.com/openai/codex-security)，14,863 stars、1,229 forks |
| 版本 | npm `@openai/codex-security` 0.17.0（2026-12-23） |
| 需求 | Node.js 22.13 以上的 22.x、24.x 或 26.x，加 Python 3.10 以上 |
| 登入 | ChatGPT 帳號或 API key |
| 預設模型 | `gpt-5.6-sol`，推理強度 xhigh |
| CI | repo 內附 GitHub Action |

它更新很快，一週內從 0.14 到 0.17。在 CI 裡請釘住版本。

## 🔎 Semgrep 在同一個專案找到多少？

受測專案是我們寫的診所 App，317 行 Flask，埋了 7 個邏輯漏洞和 5 個樣式漏洞。Semgrep 用免費版 1.190.0，合併四組規則：

```bash
semgrep scan --config p/python --config p/flask \
  --config p/security-audit --config p/owasp-top-ten --json -o semgrep.json clinic/
```

![診所 App 的 12 個漏洞：Semgrep 找到 0 個邏輯漏洞和 3 個樣式漏洞](/images/blog/openai-codex-security-cli/experiment/clinic.png)

9 筆結果對應到 3 個真漏洞和 3 段安全程式：

| 位置 | 筆數 | 實際情況 |
|---|---:|---|
| `files.py:47` 縮圖指令 | 3 | 真漏洞，命令注入，三條規則報同一行 |
| `files.py:58` 由網址匯入 | 1 | 真漏洞，SSRF |
| `patients.py:52` 搜尋病患 | 1 | 真漏洞，SQL 注入 |
| `patients.py:45` 病患列表 | 1 | 誤報，排序欄位來自白名單 |
| `files.py:66` 合作夥伴狀態 | 1 | 誤報，網址來自白名單 |
| `account.py:49` 歡迎頁 | 2 | 誤報，輸出已跳脫 |

漏掉的 9 個包含全部 7 個邏輯漏洞，例如「用自己的重設碼改別人的密碼」「轉帳填負數」。這些程式沒有危險函式，規則比對不到。

我們另外拿 60 個 OWASP 測試檔量過，Semgrep 抓到 43%、誤報 37%。

## 📥 怎麼把 Semgrep 結果匯進去？

`scan import` 接受 CSV。我們寫了一支 [sg2cs.py](https://yanchen.app/images/blog/openai-codex-security-cli/experiment/sg2cs.py) 做轉換：

```bash
python sg2cs.py semgrep.json before.csv
codex-security scan import before.csv --output-dir imp/before
codex-security export imp/before --export-format sarif --output r1.sarif
```

實測結果：

| 步驟 | 結果 |
|---|---|
| 匯入 9 筆 | exit 0，不需登入，不花額度 |
| 匯出 SARIF | 2.1.0 格式，9 筆都在，[r1.sarif](https://yanchen.app/images/blog/openai-codex-security-cli/experiment/r1.sarif) |
| 把 SQL 注入改成參數化後重掃、重匯入 | 8 筆，`patients.py:52` 消失 |
| `scans compare` 比對兩次匯入 | 失敗，exit 2：`Semantic scan comparisons require the same repository target` |

CSV 有三個格式要求，錯一個就整份拒收：

1. `occurrence_id` 必須是 `occ_` 加 24 個十六進位字元。
2. 每筆 id 不能重複。同一行被三條規則命中時，要把規則名稱一起雜湊。
3. `remediation` 欄不能空白。

`scans compare` 不能用，想追蹤修了哪些，直接比兩份 CSV 就行，前面的 9 變 8 就是這樣得到的。

## 🧪 AI 分得出 Semgrep 的誤報嗎？

這次全部分對。`--leads` 會讓模型只覆核你給的 SARIF，不去找新漏洞。2026-12-27 我們把前面匯出的 9 筆交給它：

```bash
codex-security scan ./app --auth chatgpt --headless --json --show-cost \
  --leads semgrep.sarif --output-dir out/leads
```

執行完的摘要：

```text
FINDINGS  3 (3 confirmed in latest repository scan; 0 previously found; 2 high, 1 medium)
TOKENS    39,783 uncached input, 285,396 cache reads, 0 cache writes, 19,598 output, 344,777 total
COST      $0.929553–$1.565136 (standard, context unknown)
```

跟標準答案逐筆對照：

| 位置 | Semgrep | 標準答案 | AI 覆核 |
|---|---:|---|---|
| `files.py:47` 縮圖指令 | 3 筆 | 真漏洞 | 保留，合併成 1 筆，high |
| `patients.py:52` 搜尋病患 | 1 筆 | 真漏洞 | 保留，high |
| `files.py:58` 由網址匯入 | 1 筆 | 真漏洞 | 保留，medium |
| `patients.py:45` 病患列表 | 1 筆 | 誤報 | 排除，排序走白名單 |
| `files.py:66` 合作夥伴狀態 | 1 筆 | 誤報 | 排除，網址是固定的 |
| `account.py:49` 歡迎頁 | 2 筆 | 誤報 | 排除，輸出已跳脫 |

它寫的理由也對得上程式。例如「由網址匯入」那筆，它指出程式只檢查第一個網址的主機，`requests.get` 卻會跟著轉址連到內網。SQL 注入那筆，它說明攻擊者可以用 `UNION SELECT` 讀出 `sessions` 裡還有效的登入 token。

全程 6 分 39 秒，用 ChatGPT Plus 登入，沒有付 API 費用。上面的金額是工具依 token 估的。5 小時額度從 23% 升到 29%。

報告只列出保留的 3 筆，沒有列出被排除的 4 筆；排除理由寫在執行紀錄的最後一段訊息。要留稽核軌跡的話，得自己存那段紀錄。完整輸出：[AI 覆核報告](https://yanchen.app/images/blog/openai-codex-security-cli/experiment/ai-review-report.md)、[SARIF](https://yanchen.app/images/blog/openai-codex-security-cli/experiment/ai-review.sarif)。

## 🛑 完整 AI 掃描為什麼被擋下？

因為 OpenAI 的模型端防護，把這次請求判定為有資安風險。同一天、同一個 App、同一個帳號，不加 `--leads` 直接掃整個 repo，模型那一輪只跑了 4 秒就結束，錯誤代碼是 `cyber_policy`：

```json
{
  "status": "failed",
  "code": "SCAN_FAILED",
  "message": "This content was flagged for possible cybersecurity risk. If this seems wrong, try rephrasing your request. If you’re doing authorized security work that requires more cyber permissive safeguards, apply for Daybreak access via https://platform.openai.com/settings/organization/status-and-access before retrying."
}
```

當時 5 小時額度顯示用了 0%，所以不是額度問題。官方文件寫明，部分資安請求需要先通過 [Trusted Access for Cyber](https://chatgpt.com/cyber)。我們沒有這個權限，也決定不申請，更沒有換說法或換模型去繞過，所以完整掃描的命中率沒有數字。

這是一次執行的結果，不代表每個專案都會被擋。但打算把它排進流程的人，要先用自己的帳號試一次，確認掃得動。

## 🚦 掃描失敗時 CI 會放行嗎？

不會。我們遇到三種失敗，結束碼都是 2：

| 失敗原因 | 訊息 | 結束碼 |
|---|---|---:|
| ChatGPT 額度用完（12/24） | `You’ve hit your usage limit.` | 2 |
| 被資安風險防護擋下（12/27） | `This content was flagged for possible cybersecurity risk.` | 2 |
| Windows 沙箱啟動不了 shell（12/27） | `The lead reviewer did not submit validated findings.` | 2 |

第三種最值得注意：模型一個檔案都沒讀到，但它沒有回報「零發現」，而是說明讀不到檔案、拒絕送出結果。

額度用完那次在 51 秒後中斷，留下的輸出是：

```json
{
  "status": "failed",
  "code": "SCAN_FAILED",
  "message": "You’ve hit your usage limit. … try again at Dec 27th, 2026 10:35 AM."
}
```

官方文件的定義如下，我們驗證了 0 和 2，沒有測 1：

| 結束碼 | 意義 |
|---:|---|
| 0 | 掃描完成，沒有觸發門檻 |
| 1 | 有發現達到 `--fail-on-severity` 設定的嚴重度 |
| 2 | 執行失敗、目標不完整或輸出缺失 |

寫 CI 時不要用 `|| true` 吞掉結束碼。也要把 1 和 2 分開處理：1 要找開發者修漏洞，2 要找維運查額度、登入、權限或執行環境。

## 💳 為什麼會不小心花到 API 的錢？

這是我們差點遇到的狀況。電腦已經用 ChatGPT 帳號登入，但環境變數裡有別的專案在用的 `OPENAI_API_KEY`。先跑 `--dry-run`，才看到它選了 API key，也就是會按量計費。

避開的方法是明確指定，並把 key 移出環境：

```bash
env -u OPENAI_API_KEY -u CODEX_API_KEY \
  codex-security scan . --auth chatgpt --dry-run
```

確認登入方式是 ChatGPT 後，再拿掉 `--dry-run`。真的要用 API key 時，加上 `--max-cost` 設上限。

## 🤖 AI 掃描值得期待什麼？

過濾誤報已經測到了，找新漏洞還沒有。完整掃描被擋下，所以我們沒有 codex-security 的命中率，不做推測。可以參考的是同一個 App、同一份標準答案，用 Claude 審查的結果：

| 方法 | 邏輯漏洞（7） | 樣式漏洞（5） |
|---|---:|---:|
| Semgrep 免費版 | 0 | 3 |
| Semgrep＋codex-security `--leads` 覆核 | 0 | 3（誤報 4 筆變 0） |
| Claude Sonnet 5.6＋官方審查提示 | 7 | 4 |
| Claude Opus 5.6＋官方審查提示 | 7 | 5 |

這說明「讓模型讀懂程式意圖」這類方法補得上規則比對的缺口。codex-security 的 `--leads` 只看你給的結果，Semgrep 沒報的 9 個漏洞它不會補。完整過程在[另一篇實測](https://yanchen.app/blog/claude-code-security-review-action/)。

## 🕳️ 限制與踩到的坑

- **完整 AI 掃描沒有完成**，這是本文最大的缺口。12/24 兩次，一次額度用完，一次停在準備階段由我們中止；12/27 一次，被防護擋下。
- **Windows 上 AI 讀不到檔案。** 工具預設用 `elevated` 沙箱，我們的電腦上每個指令都失敗：`CreateProcessAsUserW failed: 740`（需要提升權限）。改成 `--codex 'windows.sandbox="unelevated"'` 也不行，它無法落實禁止讀取憑證的限制，會直接拒絕執行。
- **換到 WSL2 就跑成了。** 我們在 Ubuntu 裡用 Node.js 24.15.0 和同一版 0.17.0，同一份 SARIF 一次完成。
- **失敗也會吃額度。** Windows 那次白跑 10 分 34 秒，5 小時額度從 1% 升到 17%。
- **AI 覆核只跑成一次**，9 筆全對不代表每次都會全對。
- **額度是帳號共用的。** 平常用 Codex 寫程式會吃掉同一份額度，要掃描前先看用量頁。
- **報告含敏感內容。** README 提醒，報告和紀錄可能包含原始碼、憑證與漏洞細節，分享前要先看過。
- **受測 App 只有 317 行**，不能代表大型專案。

## 🧭 現在該怎麼用？

| 你的情況 | 建議 |
|---|---|
| 還沒有任何掃描 | 先上 Semgrep，免費，在我們的測試裡 11 到 13 秒跑完 60 個檔案 |
| 已有 Semgrep 或其他掃描器 | 用 `scan import` 集中結果，不花額度；誤報太多時加 `--leads` 讓 AI 覆核 |
| 用 Windows | 直接在 WSL2 裡跑 |
| 需要找邏輯漏洞 | 加一種 AI 審查，先用已知漏洞的程式量命中率；要用 codex-security 完整掃描，先確認帳號有沒有權限 |
| 要放進 CI | 釘版本、用 `--auth` 指定登入方式、把結束碼 1 和 2 分開 |

要評估任何一種 AI 掃描，可以直接拿我們的 App 當考題：[漏洞清單](https://yanchen.app/images/blog/openai-codex-security-cli/experiment/clinic_truth.json)寫明 12 個漏洞和誘餌的位置。這份程式故意有漏洞，不要部署到網路上。

## 📚 延伸資源

- [對照結果（可排序）](https://yanchen.app/images/blog/openai-codex-security-cli/experiment/results.html)、[修正前 CSV](https://yanchen.app/images/blog/openai-codex-security-cli/experiment/before.csv)、[修正後 CSV](https://yanchen.app/images/blog/openai-codex-security-cli/experiment/after.csv)
- [AI 覆核報告](https://yanchen.app/images/blog/openai-codex-security-cli/experiment/ai-review-report.md)、[AI 覆核 SARIF](https://yanchen.app/images/blog/openai-codex-security-cli/experiment/ai-review.sarif)、[完整掃描被擋的輸出](https://yanchen.app/images/blog/openai-codex-security-cli/experiment/full-scan-blocked.json)
- [openai/codex-security](https://github.com/openai/codex-security)、[結束碼說明](https://github.com/openai/codex-security/blob/main/docs/agent-workflows.md)
- [Semgrep](https://github.com/semgrep/semgrep)
- [Claude 資安審查的命中率實測](https://yanchen.app/blog/claude-code-security-review-action/)

**研究起點**：我們從[這則 Facebook 分享](https://www.facebook.com/share/r/18hog2XwmV/)知道這個工具。

**接著讀**：掃描是事後找問題，危險指令要在執行前就攔下來，看[怎麼真的擋住 force push](/blog/claude-code-mod-validate-force-push/)。

想替團隊挑選或串接程式碼掃描工具，我們可以用你們的專案做同樣的對照，合作方式見 [服務頁](https://yanchen.app/services/)。
