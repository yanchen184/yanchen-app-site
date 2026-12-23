"""會員月訂閱計費模組。

僅包含純函式與常數，不負責扣款、發票開立/作廢、通知或資料庫存取。
所有業務日期皆以台灣時間（UTC+8）的日曆日計算。
"""

from calendar import monthrange
from datetime import date, datetime, timedelta, timezone

MONTHLY_PRICE = 60
ANNUAL_PRICE = 600
TAX_RATE_PERCENT = 5
GRACE_DAYS = 7
REFUND_WINDOW_DAYS = 7
REFUND_MAX_ARTICLES = 3
RETRY_DAYS = (1, 3, 5)

BUSINESS_TZ = timezone(timedelta(hours=8))


def invoice_breakdown(price: int) -> tuple[int, int]:
    """回傳發票的 (未稅金額, 稅額)，單位新台幣元。"""
    if isinstance(price, bool) or not isinstance(price, int):
        raise ValueError("price must be an int")
    if price < 0:
        raise ValueError("price must be >= 0")
    if price == 0:
        return (0, 0)
    net = (200 * price + 105) // 210
    return (net, price - net)


def next_renewal(start: date, months: int) -> date:
    """訂閱從 start 開始，回傳第 months 次續訂的日期（months >= 1）。"""
    if isinstance(months, bool) or not isinstance(months, int):
        raise ValueError("months must be an int")
    if months < 1:
        raise ValueError("months must be >= 1")
    total = start.year * 12 + (start.month - 1) + months
    year, month = divmod(total, 12)
    month += 1
    if year < 1 or year > 9999:
        raise ValueError("resulting date out of range")
    last_day = monthrange(year, month)[1]
    return date(year, month, min(start.day, last_day))


def has_access(paid_until: date, today: date, payment_failed: bool) -> bool:
    """已付費到 paid_until（含當天）。回傳 today 是否還能閱讀會員內容。"""
    if today <= paid_until:
        return True
    if payment_failed:
        return today <= paid_until + timedelta(days=GRACE_DAYS)
    return False


def retry_charge_days() -> list[int]:
    """回傳扣款失敗後第幾天要重試扣款，依序排列。"""
    return list(RETRY_DAYS)


def refundable(subscribed_on: date, today: date, articles_read: int) -> bool:
    """回傳 today 申請退款是否符合全額退款條件。"""
    if today < subscribed_on:
        raise ValueError("today is before subscribed_on")
    if articles_read < 0:
        raise ValueError("articles_read must be >= 0")
    elapsed = (today - subscribed_on).days
    return (
        0 <= elapsed <= REFUND_WINDOW_DAYS - 1
        and articles_read <= REFUND_MAX_ARTICLES
    )


def upgrade_credit(paid_on: date, today: date, monthly_price: int) -> int:
    """升級於下一週期生效，當期月費不退也不折抵，恆回傳 0。"""
    if today < paid_on:
        raise ValueError("today is before paid_on")
    if monthly_price < 0:
        raise ValueError("monthly_price must be >= 0")
    return 0


def access_end_after_cancel(cancel_on: date, period_end: date) -> date:
    """取消後可閱讀到當期最後一天 period_end。"""
    return period_end


def charge_date(now_utc: datetime) -> date:
    """回傳扣款發生時間換算成台灣時間後的日曆日。"""
    if now_utc.tzinfo is None or now_utc.tzinfo.utcoffset(now_utc) is None:
        raise ValueError("now_utc must be timezone-aware")
    return now_utc.astimezone(BUSINESS_TZ).date()
