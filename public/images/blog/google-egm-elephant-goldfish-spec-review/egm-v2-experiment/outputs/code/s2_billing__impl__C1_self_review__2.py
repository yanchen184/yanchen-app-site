import calendar
from datetime import date, datetime, timedelta, timezone

try:
    from zoneinfo import ZoneInfo
    _TAIPEI = ZoneInfo("Asia/Taipei")
except Exception:  # tzdata 不存在時，台灣無夏令時間，使用固定 UTC+8
    _TAIPEI = timezone(timedelta(hours=8), "Asia/Taipei")

GRACE_DAYS = 3
REFUND_WINDOW_DAYS = 7
REFUND_MAX_ARTICLES = 3
_RETRY_DAYS = (1, 3)


def invoice_breakdown(price: int) -> tuple[int, int]:
    """回傳發票的 (未稅金額, 稅額)，單位新台幣元。"""
    if price < 0:
        raise ValueError("price must be non-negative")
    # 稅額 = price / 1.05 * 0.05 = price / 21，以整數運算做四捨五入（half up），避免浮點誤差
    tax = (2 * price + 21) // 42
    return price - tax, tax


def next_renewal(start: date, months: int) -> date:
    """從 start 起算第 months 次續訂日；該月無此日則取當月最後一天。"""
    if months < 1:
        raise ValueError("months must be >= 1")
    total = start.year * 12 + (start.month - 1) + months
    year, month0 = divmod(total, 12)
    month = month0 + 1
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
    """扣款失敗後第幾天重試。"""
    return list(_RETRY_DAYS)


def refundable(subscribed_on: date, today: date, articles_read: int) -> bool:
    """是否符合全額退款條件。"""
    days = (today - subscribed_on).days
    if days < 0 or days > REFUND_WINDOW_DAYS:
        return False
    return articles_read <= REFUND_MAX_ARTICLES


def upgrade_credit(paid_on: date, today: date, monthly_price: int) -> int:
    """升級年費時，當期未使用月費的折抵金額（無條件捨去）。"""
    if monthly_price <= 0:
        return 0
    next_date = next_renewal(paid_on, 1)
    period_days = (next_date - paid_on).days
    remaining = (next_date - today).days
    if remaining <= 0:
        return 0
    if remaining > period_days:
        remaining = period_days
    credit = monthly_price * remaining // period_days
    return max(0, min(credit, monthly_price))


def access_end_after_cancel(cancel_on: date, period_end: date) -> date:
    """取消後最後可閱讀日，一律為 period_end。"""
    return period_end


def charge_date(now_utc: datetime) -> date:
    """將 tz-aware 的時間轉為 Asia/Taipei 後取營業日期。"""
    if now_utc.tzinfo is None or now_utc.tzinfo.utcoffset(now_utc) is None:
        raise ValueError("now_utc must be timezone-aware")
    return now_utc.astimezone(_TAIPEI).date()
