# 設計文件

# 設計文件：會員月訂閱計費模組 billing.py

## 背景
網站推出會員月訂閱，月費 60 元（含稅），信用卡定期定額扣款，開立電子發票。伺服器時區為 UTC，但所有營業日期一律以台灣時間（Asia/Taipei，UTC+8）判定。

## 規則

### 1. 月費與電子發票
- 月費 60 元為**含稅價**。
- 稅額 = 含稅價 ÷ 1.05 × 0.05，**四捨五入到整數元**；未稅金額 = 含稅價 − 稅額。
- 60 元 → 未稅 57 元、稅額 3 元。
- 發票上須拆列未稅金額與 5% 營業稅。

### 2. 續訂日
- 以**原始訂閱日**為基準計算，每次續訂皆由 start 加上 months 個月，不可由上一次續訂日遞推（避免日期漂移）。
- 若該月沒有該日，取當月最後一天；下個月若有該日則恢復。
- 範例：1/31 訂閱 → 2/28（閏年 2/29）→ 3/31 → 4/30 → 5/31。

### 3. 扣款失敗與寬限期
- 寬限期為 3 天。paid_until 為已付費到的日期（含當天）。
- 扣款失敗（payment_failed = True）時，paid_until 之後 3 天內（paid_until+1 ~ paid_until+3）仍可閱讀會員文章；第 4 天（paid_until+4）起不可閱讀。
- 未失敗時，today ≤ paid_until 可閱讀，之後不可。
- paid_until 當天及之前（today ≤ paid_until）一律可閱讀，不論是否失敗。

### 4. 扣款重試
- 扣款失敗後自動重試兩次：失敗後第 1 天與第 3 天各一次，共兩次。`retry_charge_days()` 回傳 `[1, 3]`。

### 5. 退款
- 訂閱後 7 天內（含第 7 天，即 today − subscribed_on ≤ 7 天）可申請全額退款。
- 另須符合：已閱讀會員文章不超過 3 篇（articles_read ≤ 3）。閱讀 4 篇（含）以上不予退款。
- today 早於 subscribed_on 視為不合法，不可退款。

### 6. 升級年費方案（600 元）
- 升級時，當期尚未使用的月費須折抵年費（**取代**先前「下一週期生效、不退不折抵」的簡化說法，該說法已作廢）。
- 折抵金額 = 月費 × 剩餘天數 ÷ 當期天數，**無條件捨去**到整數元。
- 當期：從上次扣款日（paid_on）到下一個續訂日（不含）；當期天數 = 下一續訂日 − paid_on。
- 剩餘天數 = 下一個續訂日 − today。
- 下一個續訂日以 paid_on 為基準、依規則 2 的月底處理計算一個月後之日期。
- 邊界：today = paid_on 時剩餘天數等於當期天數，折抵全額；today ≥ 下一續訂日時折抵為 0；折抵不超過月費。

### 7. 取消訂閱
- 取消後**不會立即停止**權限，可使用到當期結束，即 period_end（下一個續訂日的前一天）。
- 取消後不再續扣。`access_end_after_cancel` 回傳 period_end（最後可閱讀日）。
- 若 cancel_on 已晚於 period_end，最後可閱讀日仍為 period_end，不延長。

### 8. 時區與營業日期
- 所有營業日期以 Asia/Taipei 判定，**不是**伺服器 UTC 日期，也不是單純「扣款當天」的 UTC 日期。
- `charge_date(now_utc)` 須將 tz-aware 的 now_utc 轉換為 Asia/Taipei 後取日期。例：UTC 3/31 17:00 → 營業日期 4/1。
- 使用標準函式庫 `zoneinfo.ZoneInfo("Asia/Taipei")`（台灣無夏令時間，亦可用固定 UTC+8）。
- 傳入 naive datetime 視為錯誤（raise ValueError）。

## 介面（Python 3.12，只用標準函式庫）

```python
from datetime import date, datetime

def invoice_breakdown(price: int) -> tuple[int, int]:
    """回傳發票的 (未稅金額, 稅額)，單位新台幣元。
    price 為含稅價；稅額 = round(price / 1.05 * 0.05)（四捨五入到整數元），未稅 = price - 稅額。
    60 -> (57, 3)。"""

def next_renewal(start: date, months: int) -> date:
    """訂閱從 start 開始，回傳第 months 次續訂的日期（months >= 1）。
    以 start 的日為準；該月無此日則取當月最後一天。"""

def has_access(paid_until: date, today: date, payment_failed: bool) -> bool:
    """已付費到 paid_until（含當天）。回傳 today 是否還能閱讀會員內容。
    today <= paid_until 為 True；payment_failed 時 today <= paid_until + 3 天亦為 True。"""

def retry_charge_days() -> list[int]:
    """回傳扣款失敗後第幾天要重試扣款，依序排列。回傳 [1, 3]。"""

def refundable(subscribed_on: date, today: date, articles_read: int) -> bool:
    """回傳 today 申請退款是否符合全額退款條件。
    0 <= (today - subscribed_on).days <= 7 且 articles_read <= 3。"""

def upgrade_credit(paid_on: date, today: date, monthly_price: int) -> int:
    """當期在 paid_on 扣款，today 升級年費，回傳可折抵的金額（元）。
    monthly_price * 剩餘天數 // 當期天數（無條件捨去）。"""

def access_end_after_cancel(cancel_on: date, period_end: date) -> date:
    """使用者在 cancel_on 取消，當期最後一天是 period_end，回傳最後可閱讀的日期。
    回傳 period_end。"""

def charge_date(now_utc: datetime) -> date:
    """扣款發生在 now_utc（tz-aware），回傳該筆扣款的營業日期。
    轉為 Asia/Taipei 後取 date。"""
```

## 修訂摘要
- 明確月費為含稅價，並定義稅額四捨五入規則。
- 續訂日改以原始訂閱日計算，並說明月底處理。
- 寬限期、重試天數（第 1、3 天）、退款（7 天含、≤3 篇）具體化。
- 刪除與需求矛盾的「升級下一週期生效、不折抵」，改為依剩餘天數折抵、無條件捨去。
- 取消後可使用到 period_end，而非立即失效。
- 「扣款日期以當天為準」改為一律以 Asia/Taipei 判定營業日期。