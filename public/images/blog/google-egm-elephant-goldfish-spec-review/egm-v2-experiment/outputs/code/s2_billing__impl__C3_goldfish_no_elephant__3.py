"""會員月訂閱計費模組。

只包含純函式與常數；不負責實際扣款、發票開立/作廢、通知或資料庫存取。
呼叫端必須對每個（訂閱, 計費週期）使用唯一冪等鍵送出扣款。
"""

import calendar
from datetime import date, datetime, timedelta, timezone

MONTHLY_PRICE = 60
ANNUAL_PRICE = 600
TAX_RATE_PERCENT = 5
GRACE_DAYS = 7
REFUND_WINDOW_DAYS = 7
REFUND_MAX_ARTICLES = 3
RETRY_DAYS = (1, 3, 5)

_TW_TZ = timezone(timedelta(hours=8))


def invoice_breakdown(price: int) -> tuple[int, int]:
    """回傳發票的 (未稅金額, 稅額)。"""
    if isinstance(price, bool) or not isinstance(price, int):
        raise ValueError("price must be an int")
    if price < 0:
        raise ValueError("price must be >= 0")
    if price == 0:
        return (0, 0)
    net = (200 * price + 105) // 210
    return (net, price - net)


def next_renewal(start: date, months: int) -> date:
    """由 start 直接計算第 months 次續訂日（月底夾取）。"""
    if isinstance(months, bool) or not isinstance(months, int):
        raise ValueError("months must be an int")
    if months < 1:
        raise ValueError("months must be >= 1")
    total = start.year * 12 + (start.month - 1) + months
    year, month0 = divmod(total, 12)
    month = month0 + 1
    if year > 9999:
        raise ValueError("resulting date out of range")
    last_day = calendar.monthrange(year, month)[1]
    return date(year, month, min(start.day, last_day))


def has_access(paid_until: date, today: date, payment_failed: bool) -> bool:
    """今天是否還能閱讀會員內容。"""
    if today <= paid_until:
        return True
    if payment_failed:
        return today <= paid_until + timedelta(days=GRACE_DAYS)
    return False


def retry_charge_days() -> list[int]:
    """回傳扣款失敗後要重試的天數（新的 list）。"""
    return list(RETRY_DAYS)


def refundable(subscribed_on: date, today: date, articles_read: int) -> bool:
    """是否符合首次訂閱的全額退款條件。"""
    if today < subscribed_on:
        raise ValueError("today is before subscribed_on")
    if articles_read < 0:
        raise ValueError("articles_read must be >= 0")
    elapsed = (today - subscribed_on).days
    return 0 <= elapsed <= REFUND_WINDOW_DAYS - 1 and articles_read <= REFUND_MAX_ARTICLES


def upgrade_credit(paid_on: date, today: date, monthly_price: int) -> int:
    """升級年費於下一期生效，當期不折抵，恆回傳 0。"""
    if today < paid_on:
        raise ValueError("today is before paid_on")
    if monthly_price < 0:
        raise ValueError("monthly_price must be >= 0")
    return 0


def access_end_after_cancel(cancel_on: date, period_end: date) -> date:
    """取消後最後可閱讀日，恆為 period_end。"""
    return period_end


def charge_date(now_utc: datetime) -> date:
    """扣款發生時間換算成台灣時間的日曆日。"""
    if now_utc.tzinfo is None or now_utc.tzinfo.utcoffset(now_utc) is None:
        raise ValueError("now_utc must be timezone-aware")
    return now_utc.astimezone(_TW_TZ).date()
