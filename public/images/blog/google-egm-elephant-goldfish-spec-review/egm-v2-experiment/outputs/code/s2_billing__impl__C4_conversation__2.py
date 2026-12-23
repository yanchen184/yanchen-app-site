from calendar import monthrange
from datetime import date, datetime, timedelta, timezone

try:
    from zoneinfo import ZoneInfo
    _TAIPEI = ZoneInfo("Asia/Taipei")
except Exception:  # tzdata 不存在時退回固定 UTC+8（台灣無日光節約時間）
    _TAIPEI = timezone(timedelta(hours=8))

GRACE_DAYS = 3
RETRY_DAYS = [1, 3]
REFUND_WINDOW_DAYS = 7
REFUND_MAX_ARTICLES = 3


def invoice_breakdown(price: int) -> tuple[int, int]:
    """回傳 (未稅金額, 稅額)。稅額 = 含稅價 / 1.05 * 0.05 = price / 21，四捨五入（half up）。"""
    if price < 0:
        raise ValueError("price must be non-negative")
    tax = (2 * price + 21) // 42  # 整數運算的 round-half-up，避免浮點誤差
    return price - tax, tax


def next_renewal(start: date, months: int) -> date:
    """以原始訂閱日為準；當月沒有該日則取當月最後一天。"""
    if months < 1:
        raise ValueError("months must be >= 1")
    total = start.year * 12 + (start.month - 1) + months
    year, month = divmod(total, 12)
    month += 1
    last_day = monthrange(year, month)[1]
    return date(year, month, min(start.day, last_day))


def has_access(paid_until: date, today: date, payment_failed: bool) -> bool:
    """已付費到 paid_until（含）；扣款失敗時再加 3 天寬限，第 4 天起不能看。"""
    if today <= paid_until:
        return True
    if payment_failed:
        return today <= paid_until + timedelta(days=GRACE_DAYS)
    return False


def retry_charge_days() -> list[int]:
    """扣款失敗後第 1 天與第 3 天各重試一次。"""
    return list(RETRY_DAYS)


def refundable(subscribed_on: date, today: date, articles_read: int) -> bool:
    """訂閱後 7 天內（含第 7 天）且看過會員文章不超過 3 篇才可全額退款。"""
    elapsed = (today - subscribed_on).days
    if elapsed < 0 or elapsed > REFUND_WINDOW_DAYS:
        return False
    return articles_read <= REFUND_MAX_ARTICLES


def upgrade_credit(paid_on: date, today: date, monthly_price: int) -> int:
    """折抵 = 月費 × 剩餘天數 ÷ 當期天數，無條件捨去。
    當期 = paid_on 至下一個續訂日；剩餘天數 = today 至下一個續訂日。"""
    period_end_exclusive = next_renewal(paid_on, 1)
    period_days = (period_end_exclusive - paid_on).days
    remaining = (period_end_exclusive - today).days
    remaining = max(0, min(remaining, period_days))
    return monthly_price * remaining // period_days


def access_end_after_cancel(cancel_on: date, period_end: date) -> date:
    """取消後仍可使用到當期結束（period_end），只是不再續扣。"""
    return period_end


def charge_date(now_utc: datetime) -> date:
    """營業日期以 Asia/Taipei 判定。"""
    if now_utc.tzinfo is None:
        now_utc = now_utc.replace(tzinfo=timezone.utc)
    return now_utc.astimezone(_TAIPEI).date()
