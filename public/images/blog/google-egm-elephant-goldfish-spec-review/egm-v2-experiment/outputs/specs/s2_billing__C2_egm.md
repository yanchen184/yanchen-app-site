# 設計文件

# 設計文件：會員月訂閱計費模組 billing.py

## 背景
網站推出會員月訂閱，月費 60 元（新台幣、含稅），信用卡定期定額扣款，開立電子發票。伺服器時區為 UTC，但所有營業日期一律以台灣時間（Asia/Taipei，UTC+8）判定。

## 範圍
`billing.py` 只提供下列 8 個純函式，負責計算，不負責實際扣款、開立發票或作廢發票。扣款重試全數失敗後的處置（停權或取消）、年費方案自身的續訂與發票、退款時的發票作廢或折讓，均不在本模組範圍內。

## 名詞定義
- **續訂日**：每次扣款的營業日期，由 `next_renewal` 計算。
- **當期**：從上次扣款日（`paid_on`）到下一個續訂日之前。
- **period_end**：當期最後一天，等於下一個續訂日的前一天。
- **paid_until**：已付費到的最後一天（含當天），正常情況下等於 `period_end`。
- **營業日期**：UTC 時間轉成台灣時間（UTC+8）後的日期，沒有跳過假日或週末的概念。

## 規則
1. **月費與發票**：月費 60 元，為含稅價。發票拆為未稅金額與 5% 營業稅。
   - 稅額 = 含稅價 ÷ 1.05 × 0.05，四捨五入到整數元（0.5 進位）。
   - 未稅金額 = 含稅價 − 稅額，所以兩者相加必等於含稅價。
   - 範例：60 元 → (57, 3)；600 元 → (571, 29)。
2. **續訂日**：以原始訂閱日 `start` 為基準，每次都由 `start` 直接加 `months` 個月計算，不由上一次續訂日遞推。
   - 目標月份沒有該日時，取當月最後一天；之後月份有該日就恢復。
   - 範例（start = 1/31）：第 1 次 2/28（閏年 2/29）、第 2 次 3/31、第 3 次 4/30。
3. **寬限期**：扣款失敗時給 3 天寬限期。
   - `payment_failed=True`：`today <= paid_until + 3 天` 可閱讀（paid_until 後第 1 到 3 天可看，第 4 天起不可看）。
   - `payment_failed=False`：`today <= paid_until` 可閱讀，否則不可。
4. **扣款重試**：扣款失敗後自動重試兩次，分別在失敗後第 1 天與第 3 天（失敗當天為第 0 天）。最後一次重試落在寬限期最後一天。
5. **退款**：同時符合下列兩個條件才可全額退款。
   - 訂閱後 7 天內，含第 7 天（`today − subscribed_on` 的天數在 0 到 7 之間，第 8 天起不可退）。
   - 已閱讀的會員文章不超過 3 篇（`articles_read <= 3`；4 篇以上不退）。
6. **升級年費（600 元）**：當期未用完的月費可折抵年費。這取代舊版「升級於下一個計費週期生效、不退也不折抵」的簡化說法，該說法已刪除。
   - 折抵金額 = 月費 × 剩餘天數 ÷ 當期天數，無條件捨去到整數元。
   - 當期天數 = 從 `paid_on` 到下一個續訂日（`next_renewal(paid_on, 1)`）的天數。
   - 剩餘天數 = 從 `today` 到下一個續訂日的天數。
   - 範例：paid_on = 1/1、today = 1/16、月費 60 → 當期 31 天、剩餘 16 天，折抵 60×16÷31 = 30.96，取 30。
   - 當天升級（`today == paid_on`）時，剩餘天數等於當期天數，折抵為整月月費。
7. **取消**：取消後不立即停權，仍可閱讀到 `period_end`，只是不再續扣。
8. **日期與時區**：扣款的營業日期以台灣時間判定。範例：UTC 3/31 17:00 扣款，營業日期為 4/1。

## 介面（Python 3.12，只用標準函式庫）

```python
from datetime import date, datetime

def invoice_breakdown(price: int) -> tuple[int, int]:
    """回傳發票的 (未稅金額, 稅額)，單位新台幣元。
    price 為含稅價；稅額 = round_half_up(price / 1.05 * 0.05)，未稅 = price - 稅額。
    例：60 -> (57, 3)；600 -> (571, 29)。"""

def next_renewal(start: date, months: int) -> date:
    """訂閱從 start 開始，回傳第 months 次續訂的日期（months >= 1）。
    永遠由 start 直接加 months 個月；該月沒有 start 的日則取當月最後一天。
    例：start=1/31 -> 2/28, 3/31, 4/30。"""

def has_access(paid_until: date, today: date, payment_failed: bool) -> bool:
    """已付費到 paid_until（含當天）。回傳 today 是否還能閱讀會員內容。
    payment_failed=True：today <= paid_until + 3 天；
    payment_failed=False：today <= paid_until。"""

def retry_charge_days() -> list[int]:
    """回傳扣款失敗後第幾天要重試扣款，依序排列。失敗當天為第 0 天。固定回傳 [1, 3]。"""

def refundable(subscribed_on: date, today: date, articles_read: int) -> bool:
    """回傳 today 申請退款是否符合全額退款條件。
    條件：0 <= (today - subscribed_on).days <= 7 且 articles_read <= 3。"""

def upgrade_credit(paid_on: date, today: date, monthly_price: int) -> int:
    """當期在 paid_on 扣款，today 升級年費，回傳可折抵的金額（元）。
    = monthly_price * 剩餘天數 // 當期天數（無條件捨去）。
    當期天數 = next_renewal(paid_on, 1) - paid_on；剩餘天數 = next_renewal(paid_on, 1) - today。"""

def access_end_after_cancel(cancel_on: date, period_end: date) -> date:
    """使用者在 cancel_on 取消，當期最後一天是 period_end，回傳最後可閱讀的日期。
    取消後仍可用到當期結束，故回傳 period_end。"""

def charge_date(now_utc: datetime) -> date:
    """扣款發生在 now_utc（tz-aware），回傳該筆扣款的營業日期。
    將 now_utc 轉成台灣時間（UTC+8）後取日期。
    例：UTC 3/31 17:00 -> 4/1。"""
```

## 實作注意事項
- 台灣沒有日光節約時間，`charge_date` 以固定偏移 `timezone(timedelta(hours=8))` 實作。這樣不依賴 `zoneinfo` 的系統時區資料庫（Windows 上需另裝 `tzdata`），與只用標準函式庫的限制一致。
- `charge_date` 收到 naive datetime 時拋出 `ValueError`。
- `months < 1` 拋出 `ValueError`。
- `today < subscribed_on` 時，`refundable` 回傳 False。
- `has_access` 與 `refundable` 的 `today` 由呼叫端以營業日期（台灣時間）傳入，可由 `charge_date` 的同一轉換取得。

## 驗收範例（邊界）
- `invoice_breakdown(60) == (57, 3)`、`invoice_breakdown(600) == (571, 29)`
- `next_renewal(date(2025,1,31), 1) == date(2025,2,28)`、`months=2 → 2025-03-31`、`months=3 → 2025-04-30`
- `has_access(paid_until=6/10, today=6/13, payment_failed=True)` 為 True，`today=6/14` 為 False
- `has_access(paid_until=6/10, today=6/11, payment_failed=False)` 為 False
- `retry_charge_days() == [1, 3]`
- `refundable`：第 7 天且 3 篇 → True；第 8 天 → False；第 7 天且 4 篇 → False
- `upgrade_credit(date(2025,1,1), date(2025,1,16), 60) == 30`
- `access_end_after_cancel(cancel_on, period_end) == period_end`
- `charge_date(datetime(2025,3,31,17,0,tzinfo=timezone.utc)) == date(2025,4,1)`