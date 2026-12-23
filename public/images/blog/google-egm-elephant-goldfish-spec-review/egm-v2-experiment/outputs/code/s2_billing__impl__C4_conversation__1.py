from calendar import monthrange
from datetime import date, datetime, timedelta, timezone

try:
    from zoneinfo import ZoneInfo
    _TAIPEI = ZoneInfo("Asia/Taipei")
except Exception:  # tzdata 不存在時（例如 Windows），台灣無日光節約時間，固定 UTC+8
    _TAIPEI = timezone(timedelta(hours=8))

GRACE_DAYS = 3
RETRY_DAYS = [1, 3]
REFUND_WINDOW_DAYS = 7
REFUND_MAX_ARTICLES = 3

# 設計文件的「升級補充」（當期不折抵）與需求對話（當期未用完的月費要折抵）互相矛盾，
# 以使用者親口說明的需求對話為準，故實作折抵。


def invoice_breakdown(price: int) -> tuple[int, int]:
    # 稅額 = price / 1.05 * 0.05 = price / 21，四捨五入（half up），全程整數運算避免浮點誤差
    tax = (2 * price + 21) // 42
    return price - tax, tax


def next_renewal(start: date, months: int) -> date:
    # 永遠以原始訂閱日為基準，當月沒有該日則取月底
    total = start.year * 12 + (start.month - 1) + months
    year, month = divmod(total, 12)
    month += 1
    day = min(start.day, monthrange(year, month)[1])
    return date(year, month, day)


def has_access(paid_until: date, today: date, payment_failed: bool) -> bool:
    if today <= paid_until:
        return True
    if payment_failed:
        return today <= paid_until + timedelta(days=GRACE_DAYS)
    return False


def retry_charge_days() -> list[int]:
    return list(RETRY_DAYS)


def refundable(subscribed_on: date, today: date, articles_read: int) -> bool:
    days = (today - subscribed_on).days
    if days < 0 or days > REFUND_WINDOW_DAYS:
        return False
    return articles_read <= REFUND_MAX_ARTICLES


def upgrade_credit(paid_on: date, today: date, monthly_price: int) -> int:
    period_end_exclusive = next_renewal(paid_on, 1)  # 下一個續訂日
    total_days = (period_end_exclusive - paid_on).days
    remaining = (period_end_exclusive - today).days
    if total_days <= 0:
        return 0
    remaining = max(0, min(remaining, total_days))
    # 無條件捨去
    return monthly_price * remaining // total_days


def access_end_after_cancel(cancel_on: date, period_end: date) -> date:
    # 取消不會縮短已付費期間，仍可使用到當期最後一天
    return period_end


def charge_date(now_utc: datetime) -> date:
    if now_utc.tzinfo is None:
        now_utc = now_utc.replace(tzinfo=timezone.utc)
    return now_utc.astimezone(_TAIPEI).date()
