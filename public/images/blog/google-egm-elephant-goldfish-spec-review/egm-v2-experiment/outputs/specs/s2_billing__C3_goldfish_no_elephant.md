# 設計文件

# 設計文件：會員月訂閱計費模組 billing.py

## 背景
網站推出會員月訂閱，月費 60 元，信用卡定期定額扣款，開立電子發票。伺服器時區為 UTC，但所有業務日期一律以台灣時間（UTC+8）計算，見「通用約定」。

## 範圍
- `billing.py` 只包含 8 個純函式與常數，不負責實際扣款、開立或作廢發票、寄送通知、資料庫存取。這些由呼叫端處理。
- 呼叫端必須對每個（訂閱, 計費週期）使用唯一的冪等鍵送出扣款，重試或逾時不得造成重複扣款。此要求屬於呼叫端，不在本模組實作。
- 只使用 Python 3.12 標準函式庫。

## 通用約定
1. **常數**（模組層級）：`MONTHLY_PRICE = 60`、`ANNUAL_PRICE = 600`、`TAX_RATE_PERCENT = 5`、`GRACE_DAYS = 7`、`REFUND_WINDOW_DAYS = 7`、`REFUND_MAX_ARTICLES = 3`、`RETRY_DAYS = (1, 3, 5)`。
2. **時區**：業務時區為固定偏移 `timezone(timedelta(hours=8))`（台灣無日光節約時間）。不使用 `zoneinfo`，避免依賴系統時區資料庫。
3. **幣別**：所有金額為新台幣整數元。
4. **日期語意**：本文件所有 `date` 參數都已是台灣時間的日曆日。呼叫端若手上是 UTC 時間，必須先用 `charge_date` 轉換。
5. **錯誤處理**：輸入不合法時一律拋出 `ValueError`，不回傳預設值。各函式的不合法條件見各節。
6. **週期定義**（所有函式共用）：
   - 某期扣款成功後，該期從「該期起始日」開始。第 n 次續訂日 `R = next_renewal(start, n)`，其中 `start` 是首次訂閱日。
   - 當期最後一天 `period_end = R − 1 天`。
   - `paid_until = period_end`（含當天）。
   - 因此 `period_end`、`paid_until` 是同一個日期，下一期續訂日是 `period_end + 1 天`（月底夾取時以 `next_renewal` 結果為準）。
7. **會員內容**：指所有需要會員身分才能閱讀的文章。其他功能不在本文件範圍。

## 規則
1. **月費與發票**：月費 60 元，年費 600 元，皆為**含稅價**，稅率 5%。開立電子發票時，未稅金額與稅額依 `invoice_breakdown` 計算，且「未稅 + 稅額 = 含稅價」。
2. **續訂**：每月同一天自動續訂。日期一律由首次訂閱日 `start` 加上 N 個月直接計算，不由上一次續訂日遞推，因此不會漂移。若目標月份沒有該日，取該月最後一天。
3. **寬限期**：
   - 扣款失敗當天（即 `paid_until + 1 天`）稱為「失敗第 0 天」。
   - 寬限期為 `paid_until` 之後 7 天（`GRACE_DAYS`），即 `paid_until + 7 天`（含）以前仍可閱讀會員內容。
   - 超過寬限期，或寬限期內所有重試皆失敗後，訂閱終止，不再扣款，也不可閱讀。
4. **自動重試**：
   - 扣款失敗後，在失敗第 1、3、5 天各重試一次，共 3 次。
   - 最後一次重試（第 5 天）落在寬限期（第 0 到第 6 天）之內。
   - 任一次重試成功，該期視為已付費，下一期續訂日仍沿用原本由 `start` 計算的日期，**不以重試日重新起算**。
   - 3 次皆失敗，訂閱於寬限期結束後終止。
5. **退款**：
   - 僅限**首次訂閱**，續訂扣款不適用。
   - 訂閱日當天算第 1 天，訂閱後 7 天內（含第 7 天，即 `subscribed_on` 到 `subscribed_on + 6 天`）且已閱讀會員文章不超過 3 篇，可申請全額退款。
   - 不提供部分退款。
   - 退款核准後，呼叫端須作廢或折讓對應電子發票（金額與稅額沿用 `invoice_breakdown` 的拆分），並立即終止閱讀權限。
   - 退款條件的具體篇數（3 篇）與數位內容退款的法規適用性，上線前需與法務確認。
6. **升級年費（最終版本，以此為準）**：
   - 使用者可從月訂閱升級為年費方案（600 元）。
   - 升級於**下一個計費週期**生效。當期月費不退也不折抵，因此 `upgrade_credit` 恆回傳 0。
   - 生效日起，首次年費扣款 600 元，之後每 12 個月續訂，日期以 `next_renewal(生效日, 12 × n)` 計算（遇到 2/29 等情況，以夾取到月底處理）。
7. **取消**：
   - 使用者可隨時取消，取消後不再扣款。
   - 取消後可閱讀到當期最後一天（`period_end`），不退款。
   - 在寬限期內取消，視同放棄寬限期，最後可閱讀日為 `period_end`。
   - 在退款資格內且已核准退款時，權限立即終止。此情況由呼叫端處理，不經過 `access_end_after_cancel`。
8. **扣款日期**：扣款日期為扣款發生時間換算成台灣時間後的日曆日（不跳過假日或週末，「營業日期」即此定義）。此日期用於：發票開立日期、退款期限起算的 `subscribed_on`（首次扣款日）、帳務記錄。**不**用於重新決定續訂錨點，續訂永遠以首次訂閱日 `start` 計算。

## 介面（Python 3.12，只用標準函式庫）

```python
from datetime import date, datetime

def invoice_breakdown(price: int) -> tuple[int, int]:
    """回傳發票的 (未稅金額, 稅額)，單位新台幣元。"""

def next_renewal(start: date, months: int) -> date:
    """訂閱從 start 開始，回傳第 months 次續訂的日期（months >= 1）。"""

def has_access(paid_until: date, today: date, payment_failed: bool) -> bool:
    """已付費到 paid_until（含當天）。回傳 today 是否還能閱讀會員內容。"""

def retry_charge_days() -> list[int]:
    """回傳扣款失敗後第幾天要重試扣款，依序排列。"""

def refundable(subscribed_on: date, today: date, articles_read: int) -> bool:
    """回傳 today 申請退款是否符合全額退款條件。"""

def upgrade_credit(paid_on: date, today: date, monthly_price: int) -> int:
    """當期在 paid_on 扣款，today 升級年費，回傳可折抵的金額（元）。"""

def access_end_after_cancel(cancel_on: date, period_end: date) -> date:
    """使用者在 cancel_on 取消，當期最後一天是 period_end，回傳最後可閱讀的日期。"""

def charge_date(now_utc: datetime) -> date:
    """扣款發生在 now_utc（tz-aware），回傳該筆扣款的營業日期。"""
```

## 各函式行為

### `invoice_breakdown(price)`
- `price` 為含稅價。未稅金額 = `price / 1.05` 四捨五入到整數（0.5 進位），稅額 = `price − 未稅金額`。
- 為避免浮點誤差，使用整數運算：`net = (200 * price + 105) // 210`。
- `price < 0` 拋 `ValueError`。`price == 0` 回傳 `(0, 0)`。

| price | 回傳 |
|---|---|
| 60 | (57, 3) |
| 600 | (571, 29) |
| 0 | (0, 0) |
| 1 | (1, 0) |
| -1 | `ValueError` |

### `next_renewal(start, months)`
- 回傳 `start` 加上 `months` 個月後的日期。日取 `min(start.day, 目標月份最後一天)`。
- 永遠由 `start` 直接計算，不遞推。
- `months < 1` 拋 `ValueError`。

| start | months | 回傳 |
|---|---|---|
| 2026-01-15 | 1 | 2026-02-15 |
| 2026-01-31 | 1 | 2026-02-28 |
| 2026-01-31 | 2 | 2026-03-31 |
| 2026-01-31 | 13 | 2027-02-28 |
| 2026-01-30 | 1 | 2026-02-28 |
| 2028-01-31 | 1 | 2028-02-29 |
| 2026-12-31 | 2 | 2027-02-28 |
| 2026-01-31 | 0 | `ValueError` |

### `has_access(paid_until, today, payment_failed)`
- `today <= paid_until`：回傳 `True`（無論 `payment_failed`）。
- `today > paid_until` 且 `payment_failed` 為 `True`：當 `today <= paid_until + 7 天` 回傳 `True`，否則 `False`。
- `today > paid_until` 且 `payment_failed` 為 `False`（已取消或已到期）：回傳 `False`。

測試向量（`paid_until = 2026-03-31`）：

| today | payment_failed | 回傳 |
|---|---|---|
| 2026-03-31 | False | True |
| 2026-04-01 | False | False |
| 2026-04-01 | True | True |
| 2026-04-07 | True | True |
| 2026-04-08 | True | False |

### `retry_charge_days()`
- 固定回傳 `[1, 3, 5]`。天數以扣款失敗當天為第 0 天。每次呼叫回傳新的 list，呼叫端修改不影響常數。

### `refundable(subscribed_on, today, articles_read)`
- `elapsed = (today - subscribed_on).days`。
- 回傳 `0 <= elapsed <= 6 and articles_read <= 3`。
- `today < subscribed_on` 或 `articles_read < 0` 拋 `ValueError`。

測試向量（`subscribed_on = 2026-03-01`）：

| today | articles_read | 回傳 |
|---|---|---|
| 2026-03-01 | 0 | True |
| 2026-03-07 | 3 | True |
| 2026-03-07 | 4 | False |
| 2026-03-08 | 0 | False |
| 2026-02-28 | 0 | `ValueError` |
| 2026-03-02 | -1 | `ValueError` |

### `upgrade_credit(paid_on, today, monthly_price)`
- 依規則 6，當期月費不退也不折抵，**恆回傳 0**。
- 保留參數是為了介面穩定，並用於驗證輸入：`today < paid_on` 或 `monthly_price < 0` 拋 `ValueError`。

| paid_on | today | monthly_price | 回傳 |
|---|---|---|---|
| 2026-03-01 | 2026-03-10 | 60 | 0 |
| 2026-03-01 | 2026-03-01 | 60 | 0 |
| 2026-03-10 | 2026-03-01 | 60 | `ValueError` |

### `access_end_after_cancel(cancel_on, period_end)`
- 恆回傳 `period_end`（取消後讀到當期最後一天，不提前、不延後）。
- 此函式不處理退款（見規則 5、7）。`cancel_on` 在 `period_end` 之後（例如寬限期內取消）也回傳 `period_end`。
- 此函式不驗證兩個日期的先後。

| cancel_on | period_end | 回傳 |
|---|---|---|
| 2026-03-10 | 2026-03-31 | 2026-03-31 |
| 2026-03-31 | 2026-03-31 | 2026-03-31 |
| 2026-04-03 | 2026-03-31 | 2026-03-31 |

### `charge_date(now_utc)`
- `now_utc` 必須是 tz-aware，否則拋 `ValueError`。
- 先轉為台灣時間（UTC+8），回傳其日曆日。

| now_utc | 回傳 |
|---|---|
| 2026-01-31T15:59:59+00:00 | 2026-01-31 |
| 2026-01-31T16:00:00+00:00 | 2026-02-01 |
| 2026-12-31T16:00:00+00:00 | 2027-01-01 |
| 2026-01-31T10:00:00（無時區） | `ValueError` |

## 驗收
- 上述各表格的測試向量即為驗收標準，建議全部寫成斷言，放在 `test_billing.py`。
- 另需有一項整合性檢查：對任意 `price >= 0`，`invoice_breakdown(price)` 回傳的兩數相加必等於 `price`。

## 待確認事項（上線前）
- 退款篇數門檻（3 篇）與數位內容退款的法規依據，需與法務確認。
- 寬限期天數與重試排程是否符合營運預期。若調整，只需修改模組常數與本文件對應數值，並維持「最後一次重試落在寬限期內」。