# 設計文件

# 設計文件：會員月訂閱計費模組 billing.py

## 背景
網站推出會員月訂閱，月費 60 元，信用卡定期定額扣款，開立電子發票。伺服器時區為 UTC。

## 規則
1. 月費 60 元（未稅），另加 5% 營業稅，開立電子發票。
2. 每月同一天自動續訂。
3. 扣款失敗時有 5 天寬限期（paid_until 之後 5 天），寬限期內仍可閱讀會員內容。
4. 扣款失敗後第 1、2、3 天各自動重試一次。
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
