# 設計文件

# 設計文件：會員月訂閱計費模組 billing.py

## 背景
網站推出會員月訂閱，月費 60 元（含稅），信用卡定期定額扣款，開立電子發票。伺服器時區為 UTC，但所有營業日期一律以台灣時間（Asia/Taipei）判定。

## 規則

1. **月費與發票**
   - 月費 60 元，**含稅**。
   - 發票拆分為未稅金額與 5% 營業稅：
     - 稅額 = 含稅價 ÷ 1.05 × 0.05，四捨五入到整數元。
     - 未稅金額 = 含稅價 − 稅額。
   - 60 元 → 未稅 57、稅 3。
   - 年費 600 元同樣視為含稅價，以同一公式拆分。

2. **續訂日**
   - 以原始訂閱日為準，每月同一天自動續訂。
   - 該月沒有該日時取當月最後一天，下個月有該日則恢復。
   - 範例：1/31 訂閱 → 2/28（閏年 2/29）→ 3/31 → 4/30。
   - 第 n 次續訂日一律由原始訂閱日計算，不可由上一次續訂日遞推。

3. **寬限期**
   - 已付費到 paid_until（含當天）。
   - 扣款失敗時，寬限期為 paid_until 之後 3 天：paid_until + 1 至 paid_until + 3 天仍可閱讀會員內容，第 4 天起不可閱讀。
   - 扣款未失敗時，today ≤ paid_until 可閱讀，之後不可閱讀。

4. **扣款重試**
   - 扣款失敗後，只在第 1 天與第 3 天各重試一次，共兩次（銀行風控，不可連續三天扣款）。
   - `retry_charge_days()` 回傳 `[1, 3]`。

5. **退款**
   - 訂閱後 7 天內（含第 7 天）可申請全額退款，即 today − subscribed_on ≤ 7 天。
   - 前提是已閱讀會員文章不超過 3 篇（articles_read ≤ 3）；4 篇（含）以上不退款。
   - 兩個條件須同時成立。today 早於 subscribed_on 視為不符合。

6. **升級年費（600 元）**
   - 當期未使用的月費折抵年費，升級立即生效（取代先前「下一個計費週期生效、不折抵」的簡化方案）。
   - 折抵金額 = 月費 × 剩餘天數 ÷ 當期天數，無條件捨去到整數元。
   - 當期 = 上次扣款日（paid_on）到下一個續訂日；當期天數 = 下一個續訂日 − paid_on。
   - 剩餘天數 = 下一個續訂日 − today（today 為升級當天）。
   - 下一個續訂日依規則 2 的月底處理方式計算。
   - 剩餘天數不得為負，也不得超過當期天數（邊界值夾限在 0～當期天數）。

7. **取消訂閱**
   - 使用者可隨時取消。
   - 取消後不會立即失效，可閱讀至當期結束（period_end，即下一個續訂日的前一天），之後不再續扣。
   - `access_end_after_cancel` 回傳 period_end。

8. **營業日期與時區**
   - 扣款營業日期以 Asia/Taipei 判定，不使用伺服器 UTC 日期。
   - 例：UTC 3/31 17:00 → 台灣 4/1 01:00 → 營業日期 4/1。
   - `charge_date` 的輸入必須為 tz-aware datetime，否則拋出 ValueError。
   - 所有函式的 date 參數皆視為已是營業日期（台灣日期）。

## 非功能需求
- Python 3.12，只用標準函式庫（時區用 `zoneinfo`），不新增依賴；遵循 PEP 8、snake_case。
- 單一函式呼叫須在 10 毫秒內完成。
- 單元測試涵蓋所有核心函式，CI 通過才可合併。測試使用假資料，不使用正式資料。
- 例外送 Sentry 並標註模組名稱；log 輸出至 stdout；個資欄位須遮罩。
- 以 feature flag 控制上線，可一鍵關閉；回滾只需關閉 flag，不需資料回滾。
- 監控指標：成功率、失敗率、處理時間，接現有 Grafana。
- 資料庫沿用現有 PostgreSQL；API 沿用 `/api/v1`。
- 文案使用繁體中文、口氣輕鬆（用「你」），錯誤訊息僅中文。
- 提供 README（如何跑測試、函式清單），文件放 `docs/` 下，使用 markdown。
- 時程：兩週內上 staging，月底上正式；避開週五，週二或週三上線。

## 不在範圍內
- 深色模式、A/B 測試、多語系、舊版 App 支援、壓力測試。
- 後台 CSV 匯出（由管理介面另行實作）。

## 介面（Python 3.12，只用標準函式庫）

```python
from datetime import date, datetime

def invoice_breakdown(price: int) -> tuple[int, int]:
    """回傳發票的 (未稅金額, 稅額)，單位新台幣元。
    price 為含稅價；稅額 = round(price / 1.05 * 0.05)（四捨五入到整數元），
    未稅金額 = price - 稅額。例：60 -> (57, 3)。"""

def next_renewal(start: date, months: int) -> date:
    """訂閱從 start 開始，回傳第 months 次續訂的日期（months >= 1）。
    以 start 的日為準；當月無該日取當月最後一天。"""

def has_access(paid_until: date, today: date, payment_failed: bool) -> bool:
    """已付費到 paid_until（含當天）。回傳 today 是否還能閱讀會員內容。
    payment_failed 為 True 時，寬限 3 天（today <= paid_until + 3 天）。"""

def retry_charge_days() -> list[int]:
    """回傳扣款失敗後第幾天要重試扣款，依序排列：[1, 3]。"""

def refundable(subscribed_on: date, today: date, articles_read: int) -> bool:
    """回傳 today 申請退款是否符合全額退款條件。
    (today - subscribed_on).days <= 7 且 articles_read <= 3。"""

def upgrade_credit(paid_on: date, today: date, monthly_price: int) -> int:
    """當期在 paid_on 扣款，today 升級年費，回傳可折抵的金額（元）。
    monthly_price * 剩餘天數 // 當期天數（無條件捨去）。"""

def access_end_after_cancel(cancel_on: date, period_end: date) -> date:
    """使用者在 cancel_on 取消，當期最後一天是 period_end，回傳最後可閱讀的日期。
    回傳 period_end。"""

def charge_date(now_utc: datetime) -> date:
    """扣款發生在 now_utc（tz-aware），回傳該筆扣款的營業日期（Asia/Taipei）。"""
```

## 實作注意事項
- 稅額四捨五入使用「四捨五入（half up）」而非 Python 內建 `round` 的銀行家捨入；建議以整數運算實作：`tax = (price * 5 * 2 + 105) // 210`，避免浮點誤差。
- 升級折抵使用整數除法 `//`，避免浮點誤差。
- `next_renewal` 每次由 `start` 與 `months` 直接計算，月份溢位時年份進位，並以 `calendar.monthrange` 取當月最後一天。
- 當期天數由 paid_on 與其下一個續訂日計算；若 paid_on 本身為月底截斷後的日期，仍以原始訂閱日推算下一個續訂日，必要時由呼叫端傳入原始訂閱日資訊。