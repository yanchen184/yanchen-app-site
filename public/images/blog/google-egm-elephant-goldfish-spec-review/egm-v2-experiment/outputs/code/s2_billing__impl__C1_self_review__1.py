from calendar import monthrange
from datetime import date, datetime, timedelta, timezone

try:
    from zoneinfo import ZoneInfo

    _TAIPEI = ZoneInfo("Asia/Taipei")
except Exception:  # tzdata 不存在時（例如部分 Windows 環境），台灣無夏令時間，改用固定 UTC+8
    _TAIPEI = timezone(timedelta(hours=8))

GRACE_DAYS = 3
REFUND_WINDOW_DAYS = 7
REFUND_MAX_ARTICLES = 3
_RETRY_DAYS = (1, 3)


def invoice_breakdown(price: int) -> tuple[int, int]:
    """回傳發票的 (未稅金額, 稅額)，單位新台幣元。
    稅額 = price / 1.05 * 0.05 = price / 21，四捨五入（0.5 進位），
    以整數運算避免浮點誤差與銀行家捨入。"""
    if price < 0:
        raise ValueError("price must be non-negative")
    tax = (2 * price + 21) // 42
    return price - tax, tax


def next_renewal(start: date, months: int) -> date:
    """從 start 起算第 months 次續訂日；一律由 start 計算，不遞推。"""
    if months < 1:
        raise ValueError("months must be >= 1")
    total = start.year * 12 + (start.month - 1) + months
    year, month = divmod(total, 12)
    month += 1
    day = min(start.day, monthrange(year, month)[1])
    return date(year, month, day)


def has_access(paid_until: date, today: date, payment_failed: bool) -> bool:
    """today <= paid_until 可閱讀；扣款失敗時再給 3 天寬限期。"""
    if today <= paid_until:
        return True
    if payment_failed:
        return today <= paid_until + timedelta(days=GRACE_DAYS)
    return False


def retry_charge_days() -> list[int]:
    """扣款失敗後第 1、3 天各重試一次。"""
    return list(_RETRY_DAYS)


def refundable(subscribed_on: date, today: date, articles_read: int) -> bool:
    """訂閱後 7 天內（含）且閱讀不超過 3 篇可全額退款；today 早於訂閱日不合法。"""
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
    if remaining > period_days:  # today 早於 paid_on，視同當期全額
        remaining = period_days
    credit = monthly_price * remaining // period_days
    return max(0, min(credit, monthly_price))


def access_end_after_cancel(cancel_on: date, period_end: date) -> date:
    """取消後可使用到當期結束；晚取消也不延長。"""
    return period_end


def charge_date(now_utc: datetime) -> date:
    """將 tz-aware 的時間轉為 Asia/Taipei 後取營業日期；naive 視為錯誤。"""
    if now_utc.tzinfo is None or now_utc.tzinfo.utcoffset(now_utc) is None:
        raise ValueError("now_utc must be timezone-aware")
    return now_utc.astimezone(_TAIPEI).date()
