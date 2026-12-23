"""會員月訂閱計費模組。

規則依需求對話的最終決議實作（對話後段的調整覆蓋設計文件的舊規則）：
- 月費 60 元為含稅價；稅額 = 含稅價 / 1.05 * 0.05，四捨五入到整數元。
- 寬限期 3 天；扣款失敗後第 1、3 天各重試一次。
- 升級年費時，當期未用完的月費折抵（無條件捨去）。
- 營業日期一律以 Asia/Taipei（UTC+8，無日光節約時間）判定。
只使用標準函式庫。
"""

import calendar
from datetime import date, datetime, timedelta, timezone

GRACE_DAYS = 3
RETRY_DAYS = [1, 3]
REFUND_WINDOW_DAYS = 7
REFUND_MAX_ARTICLES = 3

# 台灣沒有日光節約時間，固定 UTC+8，避免 Windows 缺 tzdata 的問題。
_TAIPEI = timezone(timedelta(hours=8), "Asia/Taipei")


def invoice_breakdown(price: int) -> tuple[int, int]:
    """回傳發票的 (未稅金額, 稅額)，price 為含稅價。"""
    if price < 0:
        raise ValueError("price must be non-negative")
    # tax = price / 1.05 * 0.05 = price / 21，用整數運算做四捨五入（half up）
    tax = (2 * price + 21) // 42
    return price - tax, tax


def _add_months(start: date, months: int) -> date:
    index = start.year * 12 + (start.month - 1) + months
    year, month = divmod(index, 12)
    month += 1
    day = min(start.day, calendar.monthrange(year, month)[1])
    return date(year, month, day)


def next_renewal(start: date, months: int) -> date:
    """訂閱從 start 開始，回傳第 months 次續訂的日期。

    以原始訂閱日為準；該月沒有這一天就取當月最後一天。
    """
    if months < 1:
        raise ValueError("months must be >= 1")
    return _add_months(start, months)


def has_access(paid_until: date, today: date, payment_failed: bool) -> bool:
    """paid_until（含當天）前都可閱讀；扣款失敗時再給 3 天寬限期。"""
    if today <= paid_until:
        return True
    if payment_failed:
        return today <= paid_until + timedelta(days=GRACE_DAYS)
    return False


def retry_charge_days() -> list[int]:
    """扣款失敗後第 1 天與第 3 天各重試一次。"""
    return list(RETRY_DAYS)


def refundable(subscribed_on: date, today: date, articles_read: int) -> bool:
    """訂閱後 7 天內（含第 7 天）且看過的會員文章不超過 3 篇才可全額退款。"""
    days = (today - subscribed_on).days
    if days < 0:
        return False
    return days <= REFUND_WINDOW_DAYS and articles_read <= REFUND_MAX_ARTICLES


def upgrade_credit(paid_on: date, today: date, monthly_price: int) -> int:
    """折抵金額 = 月費 × 剩餘天數 ÷ 當期天數，無條件捨去到整數元。

    當期為 paid_on 到下一個續訂日；剩餘天數為 today 到下一個續訂日。
    """
    period_end = next_renewal(paid_on, 1)
    total_days = (period_end - paid_on).days
    remaining = (period_end - today).days
    remaining = max(0, min(remaining, total_days))
    return monthly_price * remaining // total_days


def access_end_after_cancel(cancel_on: date, period_end: date) -> date:
    """取消後仍可用到當期最後一天（period_end），只是不再續扣。"""
    return period_end


def charge_date(now_utc: datetime) -> date:
    """回傳扣款的營業日期（Asia/Taipei）。"""
    if now_utc.tzinfo is None or now_utc.utcoffset() is None:
        raise ValueError("now_utc must be timezone-aware")
    return now_utc.astimezone(_TAIPEI).date()
