from calendar import monthrange
from datetime import date, datetime, timedelta, timezone

_TW = timezone(timedelta(hours=8))

MONTHLY_PRICE = 60
YEARLY_PRICE = 600
GRACE_DAYS = 5
REFUND_DAYS = 7
_RETRY_DAYS = (1, 2, 3)


def _check_int(value, name: str) -> None:
    # bool is a subclass of int; reject it as a money/count value.
    if not isinstance(value, int) or isinstance(value, bool):
        raise ValueError(f"{name} must be an int")


def invoice_breakdown(price: int) -> tuple[int, int]:
    """Return (untaxed amount, tax) in whole NTD. Tax rounds half up."""
    _check_int(price, "price")
    if price < 0:
        raise ValueError("price must be >= 0")
    tax = (price * 5 + 50) // 100
    return price, tax


def next_renewal(start: date, months: int) -> date:
    """Date of the months-th renewal, computed directly from start."""
    _check_int(months, "months")
    if months < 1:
        raise ValueError("months must be >= 1")
    total = start.year * 12 + (start.month - 1) + months
    year, month0 = divmod(total, 12)
    month = month0 + 1
    day = min(start.day, monthrange(year, month)[1])
    return date(year, month, day)


def has_access(paid_until: date, today: date, payment_failed: bool) -> bool:
    """Whether the member can read at `today`."""
    if today <= paid_until:
        return True
    return bool(payment_failed) and today <= paid_until + timedelta(days=GRACE_DAYS)


def retry_charge_days() -> list[int]:
    """Days after the first failure on which to retry the charge."""
    return list(_RETRY_DAYS)


def refundable(subscribed_on: date, today: date, articles_read: int) -> bool:
    """Full refund allowed within 7 days (inclusive) of first subscription."""
    _check_int(articles_read, "articles_read")
    if articles_read < 0:
        raise ValueError("articles_read must be >= 0")
    if today < subscribed_on:
        raise ValueError("today must be >= subscribed_on")
    return (today - subscribed_on).days <= REFUND_DAYS


def upgrade_credit(paid_on: date, today: date, monthly_price: int) -> int:
    """Upgrade takes effect next period; no credit for the current one."""
    _check_int(monthly_price, "monthly_price")
    if monthly_price < 0:
        raise ValueError("monthly_price must be >= 0")
    if today < paid_on:
        raise ValueError("today must be >= paid_on")
    return 0


def access_end_after_cancel(cancel_on: date, period_end: date) -> date:
    """Last readable day after cancellation is always period_end."""
    return period_end


def charge_date(now_utc: datetime) -> date:
    """Business (Taiwan, UTC+8) date of a tz-aware timestamp."""
    if now_utc.tzinfo is None or now_utc.tzinfo.utcoffset(now_utc) is None:
        raise ValueError("now_utc must be timezone-aware")
    return now_utc.astimezone(_TW).date()
