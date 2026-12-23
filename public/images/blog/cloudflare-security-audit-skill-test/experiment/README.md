# 三種 AI 資安審法對答案

同一份有洞的後端，用三種審法各跑 3 次，再跟事先寫好的 59 項答案卷比對。

`app/`（靶子）→ `audit_run.py`（執行）→ `score.py`／`cffinal.py`（評分）→ `override.py`、`cluster.py` → `collect.py` → `build_page.py`

## 執行順序

`app/`、`runs/`、Cloudflare 的最終報告 `work/cf-N/audit/final.json` 與 `scores/cfcore-N.json` 在 `../audit-recall-experiment.zip` 內。
子代理的原始紀錄沒有附上，花費合計在 `runs.json`。

| 步驟 | 指令 | 作用 |
|---|---|---|
| 1 | `python audit_run.py single 1` | 一個 Claude、一句話。`ccsr`、`cf` 換工具名，尾數換 1～3 |
| 2 | `python score.py single-1` | 另一個 Opus 5.6 逐條讀碼，對答案卷 |
| 3 | `python cffinal.py 1` | Cloudflare 最終報告的評分。會沿用 `scores/cfcore-1.json` 的既有判定，只評新增條目 |
| 4 | `python grader_check.py` | 用 12 條真、12 條假的發現校準評分模型 |
| 5 | `node backslash-check.js` | 實測反斜線路徑穿越的三種寫法（Windows） |
| 6 | `python override.py` | 依第 5 步結果改判 Cloudflare 的對應條目 |
| 7 | `python cluster.py` | 答案卷以外的真問題去重 |
| 8 | `python collect.py` | 產生 `results.csv`、`data.json` |
| 9 | `python build_page.py` | 產生 `../audit-recall-results.html` |

第 1 步的 `ccsr` 與 `cf` 需要先把兩個 repo clone 到 `../src/`：
`anthropics/claude-code-security-review`（a036246）與 `cloudflare/security-audit-skill`（ff8913c）。

## 檔案

| 檔案 | 內容 |
|---|---|
| `key.json` | 59 項答案卷：`V` 45 項對到官方題庫，`X` 14 項是我們讀碼加的 |
| `scores/` | 每次執行的每條發現、判定與理由 |
| `runs.json` | 每次的秒數與花費，Cloudflare 含所有子代理 |
| `results.csv` | 每次執行一列的總表 |

## 環境

Windows 11、Python 3.11.9、Node 24.22.3、Claude Code 2.1.357、模型 `claude-opus-5-6`，2026-12-24 執行。

## 授權

`app/` 改自 [OWASP Juice Shop](https://github.com/juice-shop/juice-shop) v20.5.0（2ce4a9b），MIT 授權，原授權檔在 `app-LICENSE`。
程式是故意寫壞的，不要部署到對外的主機。
