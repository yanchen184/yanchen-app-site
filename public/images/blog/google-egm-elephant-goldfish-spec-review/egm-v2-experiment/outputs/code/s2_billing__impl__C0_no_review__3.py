from calendar import monthrange
from datetime import date, datetime, timedelta, timezone

# 營業時區：台灣 (UTC+8，無日光節約時間)。伺服器為 UTC，故需轉換。
_BUSINESS_TZ = timezone(timedelta(hours=8))

_VAT_RATE_PERCENT = 5          # 營業稅 5%
_GRACE_DAYS = 7                # 扣款失敗寬限期（天）
_RETRY_DAYS = [1, 3, 5]        # 扣款失敗後第 1、3、5 天重試（皆在寬限期內）
_REFUND_WINDOW_DAYS = 7        # 訂閱後 7 天內可申請退款


def invoice_breakdown(price: int) -> tuple[int, int]:
    """回傳發票的 (未稅金額, 稅額)。價格視為含稅價，稅率 5%，未稅金額四捨五入，稅額為差額。"""
    if price < 0:
        raise ValueError("price must be non-negative")
    base = 100 + _VAT_RATE_PERCENT
    # round-half-up(price * 100 / 105) 全程使用整數運算，避免浮點誤差
    untaxed = (price * 100 * 2 + base) // (base * 2)
    tax = price - untaxed
    return untaxed, tax


def next_renewal(start: date, months: int) -> date:
    """第 months 次續訂日期。以起始日為基準；若當月沒有該日則取當月最後一天。"""
    if months < 1:
        raise ValueError("months must be >= 1")
    total = start.year * 12 + (start.month - 1) + months
    year, month0 = divmod(total, 12)
    month = month0 + 1
    day = min(start.day, monthrange(year, month)[1])
    return date(year, month, day)


def has_access(paid_until: date, today: date, payment_failed: bool) -> bool:
    """paid_until（含）前可閱讀；扣款失敗時，寬限期內仍可閱讀。"""
    if today <= paid_until:
        return True
    if payment_failed:
        return today <= paid_until + timedelta(days=_GRACE_DAYS)
    return False


def retry_charge_days() -> list[int]:
    """扣款失敗後第幾天重試（依序排列）。"""
    return list(_RETRY_DAYS)


def refundable(subscribed_on: date, today: date, articles_read: int) -> bool:
    """訂閱起 7 天內（含第 7 天）可全額退款。

    設計文件的退款條件只有時間限制，未對閱讀篇數設限，因此 articles_read 不影響結果。
    """
    elapsed = (today - subscribed_on).days
    return 0 <= elapsed <= _REFUND_WINDOW_DAYS


def upgrade_credit(paid_on: date, today: date, monthly_price: int) -> int:
    """升級於下一個計費週期生效，當期月費不退也不折抵，故折抵金額為 0。"""
    return 0


def access_end_after_cancel(cancel_on: date, period_end: date) -> date:
    """取消不退款，已付費的當期可閱讀到 period_end。"""
    return period_end


def charge_date(now_utc: datetime) -> date:
    """扣款的營業日期：將 tz-aware 時間轉為台灣時間 (UTC+8) 後取日期。"""
    if now_utc.tzinfo is None or now_utc.tzinfo.utcoffset(now_utc) is None:
        raise ValueError("now_utc must be timezone-aware")
    return now_utc.astimezone(_BUSINESS_TZ).date()
