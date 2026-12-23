# 需求對話

# 需求對話紀錄：會員月訂閱計費（billing.py）

使用者：網站要做會員月訂閱，月費 60 元，用信用卡定期定額扣款，要開電子發票。
大象：60 元是含稅還是未稅？
使用者：含稅。發票上拆成未稅金額和 5% 營業稅，稅額 = 含稅價 ÷ 1.05 × 0.05，四捨五入到整數元，未稅金額 = 含稅價 − 稅額。所以 60 元是未稅 57、稅 3。
大象：每月續訂日怎麼算？例如 1 月 31 日訂閱。
使用者：以原始訂閱日為準。那個月沒有這一天就取當月最後一天，下個月有就恢復。1/31 訂閱 → 2/28 → 3/31 → 4/30。
大象：扣款失敗呢？
使用者：給 3 天寬限期。已付到某天（paid_until），扣款失敗的話，paid_until 之後再 3 天內都還能看會員文章，第 4 天起不能看。
大象：失敗要重試扣款嗎？
使用者：要，在失敗後第 1 天和第 3 天各重試一次，總共兩次。
大象：退款規則？
使用者：訂閱後 7 天內（含第 7 天）可以全額退款，但前提是看過的會員文章不超過 3 篇。看了 4 篇以上就不退。
大象：升級成年費（600 元）怎麼算？
使用者：當期還沒用完的月費要折抵。折抵金額 = 月費 × 剩餘天數 ÷ 當期天數，無條件捨去到整數元。當期是從上次扣款日到下一個續訂日；剩餘天數是從今天到下一個續訂日的天數。
大象：取消訂閱後馬上不能看嗎？
使用者：不是。取消後還能用到當期結束（下一個續訂日的前一天，也就是 period_end），只是不再續扣。
大象：日期以什麼時區算？伺服器是 UTC。
使用者：所有營業日期都用台灣時間 Asia/Taipei 判定。UTC 3/31 17:00 扣款，營業日期算 4/1。


---

# 設計文件

# 設計文件：會員月訂閱計費模組 billing.py

## 背景
網站推出會員月訂閱，月費 60 元，信用卡定期定額扣款，開立電子發票。伺服器時區為 UTC。

## 規則
1. 月費 60 元，開立電子發票，稅額依法計算。
2. 每月同一天自動續訂。
3. 扣款失敗時有寬限期，寬限期內仍可閱讀會員內容。
4. 扣款失敗會自動重試。
5. 訂閱 7 天內可申請退款。
6. 使用者可從月訂閱升級為年費方案（600 元），升級時剩餘的月費可折抵年費。
7. 使用者可隨時取消訂閱。
8. 扣款日期以扣款當天的日期為準。

## 升級補充
為簡化帳務，升級於下一個計費週期生效，當期月費不退也不折抵。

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
