# 設計文件

# 設計文件：會員月訂閱計費模組 billing.py

## 背景
網站推出會員月訂閱，月費 60 元（含稅），信用卡定期定額扣款，開立電子發票。伺服器時區為 UTC，但所有營業日期一律以台灣時間（Asia/Taipei，UTC+8）判定。

本模組是全新模組，只含下方 8 個純函式。訂閱狀態的持久化、排程觸發扣款、電子發票的實際開立與作廢、後台 CSV 匯出（管理介面之後另做），都不在本模組範圍內。

## 術語
- **營業日期**：以 Asia/Taipei 判定的日期。所有傳入函式的 `date`（`start`、`paid_until`、`today`、`subscribed_on`、`paid_on`、`cancel_on`、`period_end`）都是營業日期。
- **當期**：從上次扣款日（`paid_on`）到下一個續訂日。
- **period_end**：當期最後一天，等於下一個續訂日的前一天。
- **paid_until**：已付費到的日期（含當天）。正常續訂下與 `period_end` 為同一天。
- **計費金額**：月費 60 元為含稅價，即信用卡實際扣款金額。

## 規則
1. **月費與發票**：月費 60 元（含稅），發票拆成未稅金額與 5% 營業稅。
   - 稅額 = 含稅價 ÷ 1.05 × 0.05，四捨五入（half up）到整數元。
   - 未稅金額 = 含稅價 − 稅額。
   - 60 元的結果是未稅 57、稅 3。
   - 計算須用整數運算，不可用 `float`，也不可用 Python 內建 `round()`（銀行家捨入）。
   - 稅額公式：`(price * 10 + 105) // 210`。
2. **續訂日**：每月續訂，以原始訂閱日 `start` 為錨點。
   - 第 `months` 次續訂日，一律從 `start` 加 `months` 個月重新計算，不逐月累加。
   - 該月沒有該日時取當月最後一天，下個月有就恢復。
   - 例：1/31 訂閱 → 2/28（閏年 2/29）→ 3/31 → 4/30。
   - 續訂日只由 `start` 與 `months` 決定，與實際扣款日無關。扣款重試成功也不改變錨點。
3. **寬限期（3 天）**：扣款失敗時，`paid_until` 之後 3 天內仍可閱讀會員內容。
   - `paid_until + 3` 當天仍可看，`paid_until + 4` 起不能看。
   - 寬限期只在 `payment_failed=True` 時適用。
   - 判斷式：`today <= paid_until`，或 `payment_failed and today <= paid_until + 3 天`。
4. **扣款重試**：扣款失敗後只重試兩次，在失敗後第 1 天與第 3 天各一次。
   - 以首次失敗當天為第 0 天。
   - 原因：銀行表示連續三天扣款會被風控。
   - `retry_charge_days()` 固定回傳 `[1, 3]`。
5. **退款**：訂閱後 7 天內（含第 7 天）可全額退款，前提是已閱讀的會員文章不超過 3 篇。
   - 判斷式：`0 <= (today - subscribed_on).days <= 7 and articles_read <= 3`。
   - 看了 4 篇以上不退。
   - `today < subscribed_on` 時回傳 `False`。
6. **升級年費（600 元）**：當期還沒用完的月費要折抵。
   - 折抵金額 = `monthly_price × 剩餘天數 ÷ 當期天數`，無條件捨去到整數元。
   - 當期天數 = `(下一個續訂日 − paid_on).days`。
   - 剩餘天數 = `(下一個續訂日 − today).days`。
   - 下一個續訂日 = `next_renewal(paid_on, 1)`。
   - 舊版「升級於下一個計費週期生效、當期月費不退也不折抵」的補充已作廢。
   - 年費 600 元的含稅／未稅及其發票處理，本次對話未決定，列為待確認事項，本模組不處理。
7. **取消**：使用者可隨時取消。
   - 取消後仍可閱讀到當期結束（`period_end`），只是不再續扣。
   - `access_end_after_cancel` 回傳 `period_end`。
   - 取消發生在寬限期內、退款後取消等情境，需求尚未決定，列為待確認事項。
8. **營業日期**：扣款日期以台灣時間（Asia/Taipei）判定。
   - 例：UTC 3/31 17:00 的扣款，營業日期為 4/1。
   - 此日期用於發票與帳務記錄，不影響規則 2 的續訂錨點。

## 介面（Python 3.12，只用標準函式庫）

```python
from datetime import date, datetime

def invoice_breakdown(price: int) -> tuple[int, int]:
    """price 為含稅價（元）。回傳發票的 (未稅金額, 稅額)，單位新台幣元。
    稅額 = price / 1.05 * 0.05，四捨五入（half up）到整數；未稅 = price - 稅額。
    例：invoice_breakdown(60) == (57, 3)。"""

def next_renewal(start: date, months: int) -> date:
    """訂閱從 start 開始，回傳第 months 次續訂的日期（months >= 1）。
    一律由 start 加 months 個月計算；當月無該日則取當月最後一天。
    months < 1 時 raise ValueError。"""

def has_access(paid_until: date, today: date, payment_failed: bool) -> bool:
    """已付費到 paid_until（含當天）。回傳 today 是否還能閱讀會員內容。
    today <= paid_until 為 True；否則 payment_failed 且 today <= paid_until + 3 天為 True；其餘 False。"""

def retry_charge_days() -> list[int]:
    """回傳扣款失敗後第幾天要重試扣款，依序排列。固定回傳 [1, 3]。"""

def refundable(subscribed_on: date, today: date, articles_read: int) -> bool:
    """回傳 today 申請退款是否符合全額退款條件。
    0 <= (today - subscribed_on).days <= 7 且 articles_read <= 3。"""

def upgrade_credit(paid_on: date, today: date, monthly_price: int) -> int:
    """當期在 paid_on 扣款，today 升級年費，回傳可折抵的金額（元）。
    monthly_price * 剩餘天數 // 當期天數（無條件捨去）。
    當期天數 = next_renewal(paid_on, 1) - paid_on；剩餘天數 = next_renewal(paid_on, 1) - today。"""

def access_end_after_cancel(cancel_on: date, period_end: date) -> date:
    """使用者在 cancel_on 取消，當期最後一天是 period_end，回傳最後可閱讀的日期（即 period_end）。"""

def charge_date(now_utc: datetime) -> date:
    """扣款發生在 now_utc（tz-aware），回傳該筆扣款的營業日期。
    先轉換為 Asia/Taipei 再取日期。now_utc 為 naive 時 raise ValueError。
    例：UTC 3/31 17:00 → 4/1。"""
```

## 範例（驗收用）
| 呼叫 | 結果 |
|---|---|
| `invoice_breakdown(60)` | `(57, 3)` |
| `next_renewal(date(2026,1,31), 1)` | `date(2026,2,28)` |
| `next_renewal(date(2026,1,31), 2)` | `date(2026,3,31)` |
| `next_renewal(date(2026,1,31), 3)` | `date(2026,4,30)` |
| `next_renewal(date(2024,1,31), 1)` | `date(2024,2,29)` |
| `has_access(paid_until, paid_until+3d, True)` | `True` |
| `has_access(paid_until, paid_until+4d, True)` | `False` |
| `has_access(paid_until, paid_until+1d, False)` | `False` |
| `retry_charge_days()` | `[1, 3]` |
| `refundable(d, d+7d, 3)` | `True` |
| `refundable(d, d+8d, 0)` | `False` |
| `refundable(d, d+2d, 4)` | `False` |
| `charge_date(2026-03-31 17:00 UTC)` | `date(2026,4,1)` |
| `charge_date(2026-03-31 15:59 UTC)` | `date(2026,3,31)` |

## 非功能與交付
- 命名依 PEP 8，函式用 snake_case。只用標準函式庫，不加第三方依賴。時區轉換使用 `zoneinfo`。部署環境為 Kubernetes（Linux），不需額外安裝 tzdata。
- 單一函式呼叫須在 10 毫秒內完成。
- 單元測試：核心函式都要有，CI 通過才能合併，使用 `unittest`，測試資料一律用假資料。
- 日誌寫到 stdout。例外送 Sentry，並標上模組名稱。個資欄位依公司資安規範遮罩。
- 上線初期以 feature flag 控制，可一鍵關閉。回滾只需關閉 flag，不需資料回滾。
- 監控指標為成功率、失敗率、處理時間，接現有 Grafana。
- 資料庫沿用現有 PostgreSQL，API 沿用 `/api/v1`。
- 文件放在 repo 的 `docs/`（markdown）。README 說明如何跑測試與有哪些函式。
- 錯誤訊息與文案只做繁體中文，文案用「你」。深色模式、A/B 測試、壓力測試本版不做。
- 時程：兩週內上 staging，月底上正式，上線日避開週五，選週二或週三。

## 待確認事項（需求對話未決定，本模組不處理）
- 年費 600 元是否含稅，以及年費的續訂、寬限、退款規則。
- 退款時電子發票的作廢或折讓流程。
- 寬限期內取消、退款後取消時的存取權限。
- 最終重試失敗後的訂閱狀態（停權或取消）與通知方式。