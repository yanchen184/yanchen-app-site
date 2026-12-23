# EGM 對照實驗

3 份規格各預埋 8 個缺陷，比較 5 種審查方式交給 AI 實作者後，隱藏測試通過幾項。

資料流：`conversation.md` + `spec_v1.md` → 審查（自審／金魚＋大象／只有金魚）→ 3 位實作者各寫一份 `.py` → `tests.py` 打分 → `results*.csv`、`summary*.json`

## 東西放哪

| 路徑 | 內容 |
|---|---|
| `scenarios/<sc>/conversation.md` | 需求對話（真值來源） |
| `scenarios/<sc>/spec_v1.md` | 大象初稿，含 8 個缺陷與函式簽名 |
| `scenarios/<sc>/tests.py` | 隱藏測試，每個決策 D1～D8 一項 |
| `scenarios/<sc>/meta.json` | 缺陷清單（給評分 session 用） |
| `scenarios/<sc>_long/` | 實驗 B：對話插入 30 段無關討論與 3 處改口，規格留舊值 |
| `personas/` | EGM 官方 persona 原文，來源 commit 見 `SOURCE_COMMIT.md` |
| `reference/` | 參考實作，三份都通過 24/24，用來證明測試本身正確 |
| `outputs*/` | 每次 `claude -p` 的完整 JSON、修訂後規格、實作者程式碼 |
| `make_long.py` | 由實驗 A 的情境產生 `_long` 情境 |

## 條件

| 代號 | 實作者拿到 |
|---|---|
| C0_no_review | 初稿 |
| C1_self_review | 大象看著對話自審後的稿 |
| C2_egm | 3 位金魚（comprehension、design_critic、implementation_readiness，`Mode: REVIEW`，只看初稿）→ 大象看對話＋意見 resolve 後的稿 |
| C3_goldfish_no_elephant | 同一批金魚意見 → 沒有對話的編輯修訂後的稿 |
| C4_conversation | 初稿＋完整對話 |

## 重跑

需要已登入的 Claude Code CLI 與 Python 3.11。

```bash
for s in s1_reminders:reminders s2_billing:billing s3_coupons:coupons; do sc=${s%%:*}; m=${s##*:}; python scenarios/$sc/tests.py reference/$m.py; done
python run.py                     # 實驗 A，已存在的輸出會跳過
EGM_SUFFIX=_long EGM_SCENARIOS=s1_reminders_long,s2_billing_long,s3_coupons_long python run.py   # 實驗 B
python run.py --score             # 只重新打分
```

每次呼叫是 `claude -p --model sonnet --setting-sources "" --strict-mcp-config --tools ""`，在空的暫存目錄執行，不載入 CLAUDE.md、MCP 與工具。

## 結果（2026-12-23）

| 條件 | 實驗 A | 實驗 B |
|---|---|---|
| C0 | 32/72 | 27/72 |
| C1 | 72/72 | 72/72 |
| C2 | 72/72 | 72/72 |
| C3 | 30/72 | 30/72 |
| C4 | 72/72 | 72/72 |

金魚偵測：實驗 A 三份規格都 8/8；實驗 B 為 5/8、6/8、5/8，漏掉的 8 個都是規格留著的舊值。
