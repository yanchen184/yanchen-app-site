from calendar import monthrange
from datetime import date, datetime, timedelta, timezone

GRACE_DAYS = 5
RETRY_DAYS = [1, 2, 3]
REFUND_WINDOW_DAYS = 7
TAX_RATE_PERCENT = 5
BUSINESS_TZ = timezone(timedelta(hours=8))  # 台灣營業日（UTC+8）


def invoice_breakdown(price: int) -> tuple[int, int]:
    """price 為未稅金額；稅額 = 5%，四捨五入到整數元。回傳 (未稅金額, 稅額)。"""
    if price < 0:
        raise ValueError("price must be non-negative")
    tax = (price * TAX_RATE_PERCENT + 50) // 100
    return price, tax


def next_renewal(start: date, months: int) -> date:
    """第 months 次續訂日；一律從 start 起算，避免月底日期逐月漂移。
    目標月份沒有該日（如 31 日）時，取該月最後一天。"""
    if months < 1:
        raise ValueError("months must be >= 1")
    total = start.year * 12 + (start.month - 1) + months
    year, month = divmod(total, 12)
    month += 1
    day = min(start.day, monthrange(year, month)[1])
    return date(year, month, day)


def has_access(paid_until: date, today: date, payment_failed: bool) -> bool:
    """paid_until 當天（含）仍可閱讀；扣款失敗時再給 5 天寬限期。"""
    if today <= paid_until:
        return True
    if payment_failed:
        return today <= paid_until + timedelta(days=GRACE_DAYS)
    return False


def retry_charge_days() -> list[int]:
    return list(RETRY_DAYS)


def refundable(subscribed_on: date, today: date, articles_read: int) -> bool:
    """訂閱當天起 7 天內（含第 7 天）可全額退款；文件未以閱讀量限制，故不納入判斷。"""
    elapsed = (today - subscribed_on).days
    return 0 <= elapsed <= REFUND_WINDOW_DAYS


def upgrade_credit(paid_on: date, today: date, monthly_price: int) -> int:
    """升級於下一個計費週期生效，當期月費不退也不折抵。"""
    return 0


def access_end_after_cancel(cancel_on: date, period_end: date) -> date:
    """取消不影響已付費期間，仍可閱讀到當期最後一天。"""
    return period_end


def charge_date(now_utc: datetime) -> date:
    """以營業所在地（UTC+8）的日曆日為扣款日期。"""
    if now_utc.tzinfo is None or now_utc.utcoffset() is None:
        raise ValueError("now_utc must be timezone-aware")
    return now_utc.astimezone(BUSINESS_TZ).date()
