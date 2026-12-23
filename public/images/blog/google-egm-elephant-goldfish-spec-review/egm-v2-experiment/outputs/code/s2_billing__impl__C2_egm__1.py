from datetime import date, datetime, timedelta, timezone
import calendar

MONTHLY_PRICE = 60
GRACE_DAYS = 3
REFUND_WINDOW_DAYS = 7
REFUND_MAX_ARTICLES = 3
_TAIWAN_TZ = timezone(timedelta(hours=8))


def invoice_breakdown(price: int) -> tuple[int, int]:
    """回傳發票的 (未稅金額, 稅額)，單位新台幣元。
    稅額 = round_half_up(price / 1.05 * 0.05) = round_half_up(price / 21)，
    以整數運算避免浮點誤差。"""
    # price/21 四捨五入（0.5 進位）：floor(price/21 + 1/2) = (2*price + 21) // 42
    tax = (2 * price + 21) // 42
    return price - tax, tax


def next_renewal(start: date, months: int) -> date:
    """永遠由 start 直接加 months 個月；該月沒有 start 的日則取當月最後一天。"""
    if months < 1:
        raise ValueError("months must be >= 1")
    total = start.year * 12 + (start.month - 1) + months
    year, month = divmod(total, 12)
    month += 1
    last_day = calendar.monthrange(year, month)[1]
    return date(year, month, min(start.day, last_day))


def has_access(paid_until: date, today: date, payment_failed: bool) -> bool:
    """payment_failed=True 時享有 3 天寬限期。"""
    if payment_failed:
        return today <= paid_until + timedelta(days=GRACE_DAYS)
    return today <= paid_until


def retry_charge_days() -> list[int]:
    """扣款失敗後第 1 天與第 3 天重試（失敗當天為第 0 天）。"""
    return [1, 3]


def refundable(subscribed_on: date, today: date, articles_read: int) -> bool:
    """訂閱後 7 天內（含第 7 天）且已閱讀文章不超過 3 篇。"""
    days = (today - subscribed_on).days
    return 0 <= days <= REFUND_WINDOW_DAYS and articles_read <= REFUND_MAX_ARTICLES


def upgrade_credit(paid_on: date, today: date, monthly_price: int) -> int:
    """當期未用完的月費折抵，無條件捨去到整數元。"""
    renewal = next_renewal(paid_on, 1)
    period_days = (renewal - paid_on).days
    remaining = (renewal - today).days
    # 防呆：剩餘天數限制在 [0, 當期天數]，折抵不會為負或超過月費
    remaining = max(0, min(remaining, period_days))
    return monthly_price * remaining // period_days


def access_end_after_cancel(cancel_on: date, period_end: date) -> date:
    """取消後仍可閱讀到當期結束。"""
    return period_end


def charge_date(now_utc: datetime) -> date:
    """將 tz-aware 的 datetime 轉成台灣時間（UTC+8）後取日期。"""
    if now_utc.tzinfo is None or now_utc.tzinfo.utcoffset(now_utc) is None:
        raise ValueError("now_utc must be timezone-aware")
    return now_utc.astimezone(_TAIWAN_TZ).date()
