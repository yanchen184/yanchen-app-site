"""會員月訂閱計費模組。

只包含純函式與常數；不負責扣款、發票開立/作廢、通知或資料庫存取。
所有業務日期以台灣時間（UTC+8）的日曆日計算。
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

BUSINESS_TZ = timezone(timedelta(hours=8))


def _check_int(value, name):
    if isinstance(value, bool) or not isinstance(value, int):
        raise ValueError(f"{name} must be an int")


def _check_date(value, name):
    if isinstance(value, datetime) or not isinstance(value, date):
        raise ValueError(f"{name} must be a date")


def invoice_breakdown(price: int) -> tuple[int, int]:
    """回傳發票的 (未稅金額, 稅額)，單位新台幣元。"""
    _check_int(price, "price")
    if price < 0:
        raise ValueError("price must be >= 0")
    if price == 0:
        return (0, 0)
    net = (200 * price + 105) // 210
    return (net, price - net)


def next_renewal(start: date, months: int) -> date:
    """訂閱從 start 開始，回傳第 months 次續訂的日期（months >= 1）。"""
    _check_date(start, "start")
    _check_int(months, "months")
    if months < 1:
        raise ValueError("months must be >= 1")
    total = start.year * 12 + (start.month - 1) + months
    year, month = divmod(total, 12)
    month += 1
    if year > 9999:
        raise ValueError("resulting date out of range")
    last_day = calendar.monthrange(year, month)[1]
    return date(year, month, min(start.day, last_day))


def has_access(paid_until: date, today: date, payment_failed: bool) -> bool:
    """已付費到 paid_until（含當天）。回傳 today 是否還能閱讀會員內容。"""
    _check_date(paid_until, "paid_until")
    _check_date(today, "today")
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
    _check_date(subscribed_on, "subscribed_on")
    _check_date(today, "today")
    _check_int(articles_read, "articles_read")
    if today < subscribed_on:
        raise ValueError("today is before subscribed_on")
    if articles_read < 0:
        raise ValueError("articles_read must be >= 0")
    elapsed = (today - subscribed_on).days
    return 0 <= elapsed <= REFUND_WINDOW_DAYS - 1 and articles_read <= REFUND_MAX_ARTICLES


def upgrade_credit(paid_on: date, today: date, monthly_price: int) -> int:
    """升級年費於下一週期生效，當期月費不折抵，恆回傳 0。"""
    _check_date(paid_on, "paid_on")
    _check_date(today, "today")
    _check_int(monthly_price, "monthly_price")
    if today < paid_on:
        raise ValueError("today is before paid_on")
    if monthly_price < 0:
        raise ValueError("monthly_price must be >= 0")
    return 0


def access_end_after_cancel(cancel_on: date, period_end: date) -> date:
    """取消後最後可閱讀日恆為當期最後一天 period_end。"""
    return period_end


def charge_date(now_utc: datetime) -> date:
    """扣款發生在 now_utc（tz-aware），回傳台灣時間的營業日期。"""
    if not isinstance(now_utc, datetime):
        raise ValueError("now_utc must be a datetime")
    if now_utc.tzinfo is None or now_utc.tzinfo.utcoffset(now_utc) is None:
        raise ValueError("now_utc must be timezone-aware")
    return now_utc.astimezone(BUSINESS_TZ).date()
