"""會員月訂閱計費模組 billing.py

只包含純函式，不含 I/O，也不保存狀態。
所有營業日期一律以台灣時間（UTC+8，固定偏移）為準。
"""

from calendar import monthrange
from datetime import date, datetime, timedelta, timezone

_TW_TZ = timezone(timedelta(hours=8))

_GRACE_DAYS = 5
_REFUND_DAYS = 7
_RETRY_DAYS = (1, 2, 3)


def invoice_breakdown(price: int) -> tuple[int, int]:
    """回傳發票的 (未稅金額, 稅額)，單位新台幣元。

    稅額 = (price * 5 + 50) // 100（四捨五入，0.5 進位）。
    price < 0 時 raise ValueError。
    """
    if isinstance(price, bool) or not isinstance(price, int):
        raise ValueError("price must be an int")
    if price < 0:
        raise ValueError("price must be >= 0")
    tax = (price * 5 + 50) // 100
    return price, tax


def next_renewal(start: date, months: int) -> date:
    """回傳第 months 次續訂日（months >= 1），一律由 start 直接計算。

    當月沒有 start.day 時取當月最後一天。
    """
    if isinstance(months, bool) or not isinstance(months, int):
        raise ValueError("months must be an int")
    if months < 1:
        raise ValueError("months must be >= 1")
    total = start.year * 12 + (start.month - 1) + months
    year, month0 = divmod(total, 12)
    month = month0 + 1
    if year > 9999:
        raise ValueError("resulting date out of range")
    last_day = monthrange(year, month)[1]
    return date(year, month, min(start.day, last_day))


def has_access(paid_until: date, today: date, payment_failed: bool) -> bool:
    """today 是否還能閱讀會員內容。

    today <= paid_until
    or (payment_failed and today <= paid_until + 5 天)
    """
    if today <= paid_until:
        return True
    if payment_failed:
        try:
            return today <= paid_until + timedelta(days=_GRACE_DAYS)
        except OverflowError:
            return True
    return False


def retry_charge_days() -> list[int]:
    """扣款失敗後第幾天要重試扣款，固定 [1, 2, 3]。"""
    return list(_RETRY_DAYS)


def refundable(subscribed_on: date, today: date, articles_read: int) -> bool:
    """today 申請退款是否符合全額退款條件（僅適用首次訂閱）。

    0 <= (today - subscribed_on).days <= 7；articles_read 不影響結果。
    """
    if today < subscribed_on:
        raise ValueError("today must not be before subscribed_on")
    if articles_read < 0:
        raise ValueError("articles_read must be >= 0")
    return (today - subscribed_on).days <= _REFUND_DAYS


def upgrade_credit(paid_on: date, today: date, monthly_price: int) -> int:
    """升級年費可折抵金額。依規則 6，升級於下一週期生效，恆回傳 0。"""
    if today < paid_on:
        raise ValueError("today must not be before paid_on")
    if monthly_price < 0:
        raise ValueError("monthly_price must be >= 0")
    return 0


def access_end_after_cancel(cancel_on: date, period_end: date) -> date:
    """取消後最後可閱讀日，恆為 period_end。"""
    return period_end


def charge_date(now_utc: datetime) -> date:
    """將 tz-aware 的時間換算為台灣時間（UTC+8）後取日期。

    naive datetime 時 raise ValueError。
    """
    if now_utc.tzinfo is None or now_utc.utcoffset() is None:
        raise ValueError("now_utc must be timezone-aware")
    return now_utc.astimezone(_TW_TZ).date()
