# 設計文件

# 設計文件：會員月訂閱計費模組 billing.py（修訂版）

## 1. 背景與範圍

網站推出會員月訂閱，月費 60 元（未稅），信用卡定期定額扣款，開立電子發票。伺服器時區為 UTC，但所有營業日期一律以台灣時間為準（見 §2.1）。

### 1.1 本模組範圍

`billing.py` 只包含 §5 的 8 個純函式，不含 I/O，也不保存狀態。以下事項不在本模組範圍，由呼叫端（訂閱服務）負責：

- 訂閱狀態持久化與狀態轉移。
- 金流串接與扣款排程。
- 重試的冪等控制，建議以 (訂閱, 週期, 嘗試序號) 作為冪等鍵，避免重複扣款。
- 發票實際開立、作廢、折讓與開立失敗補償。
- 使用者通知。
- 年費方案的續訂、寬限與退款規則（本版只定義年費價格與升級生效時點）。
- 信用卡資料處理（只存金流供應商 token）。

### 1.2 價格常數

| 項目 | 未稅 | 稅額（5%） | 實際請款 |
|---|---|---|---|
| 月費 | 60 | 3 | 63 |
| 年費 | 600 | 30 | 630 |

月費與年費皆為未稅價，另加 5% 營業稅。使用者實際被扣款的金額是含稅價（月費 63 元）。

## 2. 全域約定

### 2.1 時區與日期

- 營業時區為台灣時間，固定 UTC+8。台灣無日光節約時間，實作使用 `timezone(timedelta(hours=8))`，不依賴 `zoneinfo` 與 tzdata。
- 所有 `date` 參數（`start`、`paid_until`、`today`、`subscribed_on`、`paid_on`、`cancel_on`、`period_end`）都代表台灣日期。
- 呼叫端不得用伺服器的 `date.today()` 取得 `today`，應使用 `charge_date(datetime.now(timezone.utc))` 或等價的台灣日期。
- 「營業日期」定義為：某個時間點換算成 UTC+8 後的日曆日期。

### 2.2 期間模型與術語

| 術語 | 定義 |
|---|---|
| `start` / `subscribed_on` | 首次訂閱（首次扣款成功）的台灣日期。兩者為同一概念，只是各函式的參數名不同。 |
| 計費週期 k（k ≥ 1） | 從 `next_renewal(start, k-1)` 起，到 `next_renewal(start, k) - 1 天` 止。其中 `next_renewal(start, 0)` 視為 `start`。 |
| `period_end` / `paid_until` | 同一個值，即當期最後一個已付費日（含當天），等於 `next_renewal(start, k) - 1 天`。 |
| 續訂日 | `paid_until + 1 天`，即 `next_renewal(start, k)`。自動扣款在這天進行。 |
| `paid_on` | 當期實際扣款成功的營業日期。正常情況下等於週期起日，重試成功時可能晚於週期起日。 |
| 首次失敗日 | 續訂日當天扣款失敗的日期，亦即 `paid_until + 1 天`。 |

範例：`start = 2026-01-15`。第 1 期為 1/15 到 2/14，`paid_until = 2026-02-14`，續訂日為 2026-02-15。

### 2.3 錯誤處理

非法輸入一律 `raise ValueError`。各函式的前置條件見 §5。

### 2.4 金額

- 金額一律使用整數新台幣元，不使用 `float`。
- 稅額採「四捨五入，0.5 進位」，以整數運算實作：`tax = (price * 5 + 50) // 100`。禁止使用內建 `round()`，因為它是銀行家捨入。

## 3. 規則

1. **費用與發票**
   - 月費 60 元（未稅），加 5% 營業稅，實際請款 63 元，並開立電子發票。
   - 稅額計算與捨入見 §2.4 與 `invoice_breakdown`。
2. **續訂日**
   - 每月同一天自動續訂。第 n 次續訂日由 `start` 與 n 唯一決定，一律從 `start` 重新計算，不從上一次續訂日逐月累加，因此不會漂移。
   - 當月沒有該日時，取當月最後一天。
   - 續訂日與實際扣款日無關，扣款重試成功也不改變續訂錨點。
3. **扣款失敗與寬限期**
   - 續訂日扣款失敗時，使用者在 `paid_until + 5 天`（含當天）之前仍可閱讀會員內容。
   - `has_access` 的真值表見 §5。
   - 寬限期結束後（`paid_until + 6 天` 起）若仍未扣款成功，訂閱視為失效，無閱讀權限。狀態轉移由呼叫端負責。
4. **重試扣款**
   - 以首次失敗日（續訂日）為第 0 天，在第 1、2、3 天各重試一次，共 3 次，亦即 `paid_until + 2、+3、+4 天`。
   - 第 3 次重試失敗後不再扣款。第 `paid_until + 5 天` 為寬限期最後一天，只保留閱讀權限。
   - 任一次重試成功時，該期 `paid_until` 仍為原錨點計算的值（`next_renewal(start, k+1) - 1 天`），不因延遲扣款而順延。
5. **退款**
   - 首次訂閱後 7 天內可申請全額退款，退款金額為含稅實收 63 元。
   - 以 `subscribed_on` 為第 0 天，第 7 天（含）仍可退款，第 8 天起不可退款。
   - 本規則只適用首次訂閱的扣款，續訂扣款不適用。
   - 閱讀量（`articles_read`）不影響退款資格。原規則沒有閱讀量條件，函式保留此參數以維持介面相容。若日後要加入閱讀量門檻，需另行修訂本規則。
   - 退款後的發票作廢或折讓由呼叫端處理。退款成立時，呼叫端應立即終止使用者的閱讀權限。
6. **升級年費（規則修訂）**
   - 使用者可從月訂閱升級為年費方案（600 元未稅，加稅後請款 630 元）。
   - 升級於下一個計費週期生效，亦即當期 `paid_until + 1 天` 起改為年費。
   - 當期月費不退也不折抵，原「剩餘月費折抵年費」的敘述廢止，以本條為準。
   - 升級後年費的扣款、寬限與退款規則不在本版範圍。
7. **取消**
   - 使用者可隨時取消訂閱，取消後不再自動續訂，也不再重試扣款。
   - 取消不退款（規則 5 的退款是另一個流程）。使用者可閱讀到當期最後一天 `period_end`。
   - 在寬限期內取消時，仍回傳 `period_end`。取消後呼叫端應將 `payment_failed` 視為 `False`，因此寬限期閱讀權限隨之終止。
8. **扣款日期**
   - 發票日期、退款期限的起算日（`subscribed_on`）與帳務記錄，以扣款當下換算為台灣時間的日期為準，不使用 UTC 日期。
   - 規則 8 與規則 2 不衝突：續訂日（規則 2）由 `start` 決定，不受實際扣款日影響。

## 4. 錯誤處理與輸入約定（摘要）

| 函式 | 前置條件，違反時 `ValueError` |
|---|---|
| `invoice_breakdown` | `price >= 0` |
| `next_renewal` | `months >= 1` |
| `has_access` | 無（任何日期組合皆有定義） |
| `retry_charge_days` | 無 |
| `refundable` | `today >= subscribed_on` 且 `articles_read >= 0` |
| `upgrade_credit` | `today >= paid_on` 且 `monthly_price >= 0` |
| `access_end_after_cancel` | 無 |
| `charge_date` | `now_utc` 必須為 tz-aware（`tzinfo` 不為 `None`） |

## 5. 介面（Python 3.12，只用標準函式庫）

函式名稱與簽名固定不變。

```python
from datetime import date, datetime

def invoice_breakdown(price: int) -> tuple[int, int]:
    """回傳發票的 (未稅金額, 稅額)，單位新台幣元。

    price 為「未稅」金額。稅額 = (price * 5 + 50) // 100（四捨五入，0.5 進位）。
    回傳 (price, tax)；實際請款金額為 price + tax。
    price < 0 時 raise ValueError。
    """
```

範例：

| 輸入 | 輸出 |
|---|---|
| `invoice_breakdown(60)` | `(60, 3)` |
| `invoice_breakdown(600)` | `(600, 30)` |
| `invoice_breakdown(50)` | `(50, 3)`（2.5 進位） |
| `invoice_breakdown(70)` | `(70, 4)`（3.5 進位） |
| `invoice_breakdown(0)` | `(0, 0)` |
| `invoice_breakdown(-1)` | `ValueError` |

```python
def next_renewal(start: date, months: int) -> date:
    """訂閱從 start 開始，回傳第 months 次續訂的日期（months >= 1）。

    結果為 start 加 months 個月；當月沒有 start.day 時取當月最後一天。
    一律由 start 直接計算，不逐月累加。months < 1 時 raise ValueError。
    """
```

範例：

| 輸入 | 輸出 |
|---|---|
| `next_renewal(date(2026,1,15), 1)` | `2026-02-15` |
| `next_renewal(date(2026,1,31), 1)` | `2026-02-28` |
| `next_renewal(date(2024,1,31), 1)` | `2024-02-29`（閏年） |
| `next_renewal(date(2026,1,31), 2)` | `2026-03-31` |
| `next_renewal(date(2026,1,31), 3)` | `2026-04-30` |
| `next_renewal(date(2026,1,31), 13)` | `2027-02-28` |
| `next_renewal(date(2025,12,31), 2)` | `2026-02-28` |
| `next_renewal(date(2026,1,15), 0)` | `ValueError` |

```python
def has_access(paid_until: date, today: date, payment_failed: bool) -> bool:
    """已付費到 paid_until（含當天）。回傳 today 是否還能閱讀會員內容。

    公式：today <= paid_until
          or (payment_failed and today <= paid_until + 5 天)
    payment_failed 表示「該期續訂扣款已失敗且尚未成功、也未取消」。
    """
```

真值表（`paid_until = 2026-02-14`）：

| today | payment_failed | 結果 | 說明 |
|---|---|---|---|
| 2026-02-14 | False | True | 已付費期間最後一天 |
| 2026-02-14 | True | True | 仍在已付費期間內 |
| 2026-02-15 | False | False | 已過期且無失敗標記（已取消，或尚未處理續訂） |
| 2026-02-15 | True | True | 寬限期第 1 天 |
| 2026-02-19 | True | True | `paid_until + 5`，寬限期最後一天 |
| 2026-02-20 | True | False | 寬限期已結束 |

續訂日當天，呼叫端須在扣款成功後更新 `paid_until`，或在扣款失敗後設 `payment_failed=True`。

```python
def retry_charge_days() -> list[int]:
    """回傳扣款失敗後第幾天要重試扣款，依序排列。

    固定回傳 [1, 2, 3]。第 0 天為首次失敗日（續訂日，即 paid_until + 1 天）；
    對應日期為 paid_until + 2、+3、+4 天。
    """
```

```python
def refundable(subscribed_on: date, today: date, articles_read: int) -> bool:
    """回傳 today 申請退款是否符合全額退款條件。

    條件：0 <= (today - subscribed_on).days <= 7。
    articles_read 不影響結果（規則 5）。
    today < subscribed_on 或 articles_read < 0 時 raise ValueError。
    僅適用首次訂閱；subscribed_on 為首次扣款成功的台灣日期。
    """
```

範例（`subscribed_on = 2026-01-15`）：

| today | articles_read | 輸出 |
|---|---|---|
| 2026-01-15 | 0 | `True`（第 0 天） |
| 2026-01-22 | 5 | `True`（第 7 天） |
| 2026-01-23 | 0 | `False`（第 8 天） |
| 2026-01-14 | 0 | `ValueError` |
| 2026-01-16 | -1 | `ValueError` |

```python
def upgrade_credit(paid_on: date, today: date, monthly_price: int) -> int:
    """當期在 paid_on 扣款，today 升級年費，回傳可折抵的金額（元）。

    依規則 6，升級於下一個計費週期生效，當期月費不退也不折抵，因此恆回傳 0。
    today < paid_on 或 monthly_price < 0 時 raise ValueError。
    """
```

範例：

| 輸入 | 輸出 |
|---|---|
| `upgrade_credit(date(2026,1,15), date(2026,1,20), 60)` | `0` |
| `upgrade_credit(date(2026,1,15), date(2026,1,15), 60)` | `0` |
| `upgrade_credit(date(2026,1,15), date(2026,1,14), 60)` | `ValueError` |

```python
def access_end_after_cancel(cancel_on: date, period_end: date) -> date:
    """使用者在 cancel_on 取消，當期最後一天是 period_end，回傳最後可閱讀的日期。

    恆回傳 period_end（規則 7）。cancel_on 不影響結果，
    即使 cancel_on 在 period_end 之後（寬限期內取消）也回傳 period_end。
    """
```

範例：

| 輸入 | 輸出 |
|---|---|
| `access_end_after_cancel(date(2026,2,1), date(2026,2,14))` | `2026-02-14` |
| `access_end_after_cancel(date(2026,2,14), date(2026,2,14))` | `2026-02-14` |
| `access_end_after_cancel(date(2026,2,16), date(2026,2,14))` | `2026-02-14`（寬限期內取消） |

```python
def charge_date(now_utc: datetime) -> date:
    """扣款發生在 now_utc（tz-aware），回傳該筆扣款的營業日期。

    將 now_utc 換算為台灣時間（UTC+8，固定偏移）後取其日期。
    now_utc 為 naive datetime（tzinfo 為 None）時 raise ValueError。
    非 UTC 的 tz-aware 輸入也會正確換算。
    """
```

範例：

| 輸入 | 輸出 |
|---|---|
| `datetime(2026,1,31,15,59,59, tzinfo=UTC)` | `2026-01-31` |
| `datetime(2026,1,31,16,0,0, tzinfo=UTC)` | `2026-02-01` |
| `datetime(2026,12,31,16,0,0, tzinfo=UTC)` | `2027-01-01` |
| `datetime(2026,1,31,12,0,0)`（naive） | `ValueError` |

## 6. 驗收與測試

- 使用標準函式庫 `unittest`，測試檔為 `test_billing.py`。
- 測試至少涵蓋 §5 中每個範例表的所有列，包含邊界值與 `ValueError` 案例。
- 額外檢查：
  - `invoice_breakdown` 不得使用 `float` 與 `round()`。
  - `next_renewal` 對 `months` 為 1 到 24 的任意結果，必須與直接由 `start` 計算的結果一致（不漂移）。

## 7. 修訂摘要

| 議題 | 決議 |
|---|---|
| 規則 6 與升級補充矛盾 | 以補充為準，折抵廢止；`upgrade_credit` 恆回傳 0（保留簽名）。 |
| 時區 | 營業日期為 UTC+8 的日期；`charge_date` 轉換後取日期；naive 輸入報錯。 |
| 稅與金額 | `price` 為未稅，稅額四捨五入，請款額為 63 元；年費 600 為未稅。 |
| 月底續訂 | 從 `start` 計算，取當月最後一天，不逐月累加。 |
| 規則 2 與規則 8 | 續訂日只由 `start` 與 `months` 決定；扣款日只用於發票、退款起算與帳務記錄。 |
| 寬限期與重試 | 首次失敗日為第 0 天；重試為 +1、+2、+3 天；寬限期含第 5 天。 |
| 退款 | 第 7 天含；閱讀量不影響；僅適用首次訂閱。 |
| 取消 | 保留到 `period_end`；不退款；取消後停止重試。 |
| 術語 | `period_end` 與 `paid_until` 為同一值，並與續訂日的關係見 §2.2。 |
| 錯誤處理 | 非法輸入一律 `ValueError`，見 §4。 |