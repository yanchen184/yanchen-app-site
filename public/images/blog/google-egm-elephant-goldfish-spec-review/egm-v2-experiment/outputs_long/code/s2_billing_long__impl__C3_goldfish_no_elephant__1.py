from calendar import monthrange
from datetime import date, datetime, timedelta, timezone

_TW_TZ = timezone(timedelta(hours=8))

MONTHLY_PRICE = 60
ANNUAL_PRICE = 600
TAX_RATE_PERCENT = 5
REFUND_WINDOW_DAYS = 7
GRACE_DAYS = 5
_RETRY_DAYS = (1, 2, 3)


def invoice_breakdown(price: int) -> tuple[int, int]:
    """回傳發票的 (未稅金額, 稅額)，單位新台幣元。"""
    if isinstance(price, bool) or not isinstance(price, int):
        raise ValueError("price must be an int")
    if price < 0:
        raise ValueError("price must be >= 0")
    tax = (price * TAX_RATE_PERCENT + 50) // 100
    return price, tax


def next_renewal(start: date, months: int) -> date:
    """從 start 直接計算第 months 次續訂日；當月無該日則取月底。"""
    if isinstance(months, bool) or not isinstance(months, int):
        raise ValueError("months must be an int")
    if months < 1:
        raise ValueError("months must be >= 1")
    total = start.year * 12 + (start.month - 1) + months
    year, month0 = divmod(total, 12)
    month = month0 + 1
    if year > 9999:
        raise ValueError("resulting date out of range")
    day = min(start.day, monthrange(year, month)[1])
    return date(year, month, day)


def has_access(paid_until: date, today: date, payment_failed: bool) -> bool:
    """today 是否還能閱讀會員內容。"""
    if today <= paid_until:
        return True
    if payment_failed:
        try:
            grace_end = paid_until + timedelta(days=GRACE_DAYS)
        except OverflowError:
            return True
        return today <= grace_end
    return False


def retry_charge_days() -> list[int]:
    """扣款失敗後第幾天重試，固定 [1, 2, 3]。"""
    return list(_RETRY_DAYS)


def refundable(subscribed_on: date, today: date, articles_read: int) -> bool:
    """today 申請退款是否符合全額退款條件（閱讀量不影響）。"""
    if isinstance(articles_read, bool) or not isinstance(articles_read, int):
        raise ValueError("articles_read must be an int")
    if articles_read < 0:
        raise ValueError("articles_read must be >= 0")
    if today < subscribed_on:
        raise ValueError("today must be >= subscribed_on")
    return (today - subscribed_on).days <= REFUND_WINDOW_DAYS


def upgrade_credit(paid_on: date, today: date, monthly_price: int) -> int:
    """升級於下一週期生效，當期月費不折抵，恆回傳 0。"""
    if isinstance(monthly_price, bool) or not isinstance(monthly_price, int):
        raise ValueError("monthly_price must be an int")
    if monthly_price < 0:
        raise ValueError("monthly_price must be >= 0")
    if today < paid_on:
        raise ValueError("today must be >= paid_on")
    return 0


def access_end_after_cancel(cancel_on: date, period_end: date) -> date:
    """取消後最後可閱讀日恆為 period_end。"""
    return period_end


def charge_date(now_utc: datetime) -> date:
    """將 tz-aware 時間換算為台灣時間（UTC+8）後取日期。"""
    if now_utc.tzinfo is None or now_utc.utcoffset() is None:
        raise ValueError("now_utc must be timezone-aware")
    return now_utc.astimezone(_TW_TZ).date()
