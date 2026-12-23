from calendar import monthrange
from datetime import date, datetime, timedelta, timezone

try:
    from zoneinfo import ZoneInfo

    _TAIPEI = ZoneInfo("Asia/Taipei")
except Exception:  # tzdata 不可用時，台灣無夏令時間，改用固定 UTC+8
    _TAIPEI = timezone(timedelta(hours=8), "Asia/Taipei")

GRACE_DAYS = 3
REFUND_DAYS = 7
REFUND_MAX_ARTICLES = 3
_RETRY_DAYS = (1, 3)


def invoice_breakdown(price: int) -> tuple[int, int]:
    """回傳 (未稅金額, 稅額)。稅額 = price / 1.05 * 0.05 = price / 21，四捨五入（0.5 進位）。"""
    if price < 0:
        raise ValueError("price must be non-negative")
    # 以整數運算做 half-up，避免浮點誤差與銀行家捨入
    tax = (2 * price + 21) // 42
    return price - tax, tax


def _add_months(start: date, months: int) -> date:
    total = start.year * 12 + (start.month - 1) + months
    year, month = divmod(total, 12)
    month += 1
    day = min(start.day, monthrange(year, month)[1])
    return date(year, month, day)


def next_renewal(start: date, months: int) -> date:
    """第 months 次續訂日，永遠以 start 為基準，不做遞推。"""
    if months < 1:
        raise ValueError("months must be >= 1")
    return _add_months(start, months)


def has_access(paid_until: date, today: date, payment_failed: bool) -> bool:
    if today <= paid_until:
        return True
    if payment_failed and today <= paid_until + timedelta(days=GRACE_DAYS):
        return True
    return False


def retry_charge_days() -> list[int]:
    return list(_RETRY_DAYS)


def refundable(subscribed_on: date, today: date, articles_read: int) -> bool:
    days = (today - subscribed_on).days
    if days < 0 or days > REFUND_DAYS:
        return False
    return articles_read <= REFUND_MAX_ARTICLES


def upgrade_credit(paid_on: date, today: date, monthly_price: int) -> int:
    """未使用月費折抵：monthly_price * 剩餘天數 // 當期天數，介於 0 與月費之間。"""
    if monthly_price <= 0:
        return 0
    next_due = next_renewal(paid_on, 1)
    period_days = (next_due - paid_on).days
    remaining = (next_due - today).days
    if remaining <= 0:
        return 0
    if remaining >= period_days:
        return monthly_price
    return monthly_price * remaining // period_days


def access_end_after_cancel(cancel_on: date, period_end: date) -> date:
    return period_end


def charge_date(now_utc: datetime) -> date:
    if now_utc.tzinfo is None or now_utc.tzinfo.utcoffset(now_utc) is None:
        raise ValueError("now_utc must be timezone-aware")
    return now_utc.astimezone(_TAIPEI).date()
