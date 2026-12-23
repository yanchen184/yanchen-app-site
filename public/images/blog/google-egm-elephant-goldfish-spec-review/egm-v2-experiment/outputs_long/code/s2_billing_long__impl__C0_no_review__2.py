from datetime import date, datetime, timedelta, timezone
import calendar

_TAX_RATE_PERCENT = 5
_GRACE_DAYS = 5
_REFUND_WINDOW_DAYS = 7
_RETRY_DAYS = [1, 2, 3]
# 營業日期以台灣時間 (UTC+8，無日光節約時間) 為準
_BUSINESS_TZ = timezone(timedelta(hours=8))


def invoice_breakdown(price: int) -> tuple[int, int]:
    """price 為未稅金額；回傳 (未稅金額, 稅額)，稅額四捨五入至整數元。"""
    if price < 0:
        raise ValueError("price must be non-negative")
    tax = (price * _TAX_RATE_PERCENT + 50) // 100
    return price, tax


def next_renewal(start: date, months: int) -> date:
    """從 start 起算第 months 次續訂日；當月無該日時取當月最後一天。"""
    if months < 1:
        raise ValueError("months must be >= 1")
    total = start.year * 12 + (start.month - 1) + months
    year, month = divmod(total, 12)
    month += 1
    last_day = calendar.monthrange(year, month)[1]
    return date(year, month, min(start.day, last_day))


def has_access(paid_until: date, today: date, payment_failed: bool) -> bool:
    """paid_until 含當天；扣款失敗時再給 5 天寬限期。"""
    if today <= paid_until:
        return True
    if payment_failed:
        return today <= paid_until + timedelta(days=_GRACE_DAYS)
    return False


def retry_charge_days() -> list[int]:
    """扣款失敗後第 1、2、3 天各重試一次。"""
    return list(_RETRY_DAYS)


def refundable(subscribed_on: date, today: date, articles_read: int) -> bool:
    """訂閱起 7 天內（含第 7 天）可全額退款；文件未以閱讀數限制，故不納入判斷。"""
    elapsed = (today - subscribed_on).days
    return 0 <= elapsed <= _REFUND_WINDOW_DAYS


def upgrade_credit(paid_on: date, today: date, monthly_price: int) -> int:
    """升級於下一個計費週期生效，當期月費不退也不折抵，故恆為 0。"""
    return 0


def access_end_after_cancel(cancel_on: date, period_end: date) -> date:
    """取消不會中斷已付費期間，可閱讀至當期最後一天。"""
    return period_end


def charge_date(now_utc: datetime) -> date:
    """將 tz-aware 的 UTC 時間轉為台灣時間 (UTC+8) 後取日期。"""
    if now_utc.tzinfo is None or now_utc.tzinfo.utcoffset(now_utc) is None:
        raise ValueError("now_utc must be timezone-aware")
    return now_utc.astimezone(_BUSINESS_TZ).date()
