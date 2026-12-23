import calendar
from datetime import date, datetime
from zoneinfo import ZoneInfo

_TAIPEI = ZoneInfo("Asia/Taipei")
_GRACE_DAYS = 3
_REFUND_WINDOW_DAYS = 7
_REFUND_MAX_ARTICLES = 3


def invoice_breakdown(price: int) -> tuple[int, int]:
    """回傳發票的 (未稅金額, 稅額)，單位新台幣元。

    price 為含稅價；稅額以整數運算做 half up 四捨五入，避免浮點誤差。
    例：60 -> (57, 3)。
    """
    if price < 0:
        raise ValueError("金額不能是負數喔")
    tax = (price * 5 * 2 + 105) // 210
    return price - tax, tax


def next_renewal(start: date, months: int) -> date:
    """回傳第 months 次續訂的日期（months >= 1），一律由 start 直接計算。"""
    if months < 1:
        raise ValueError("續訂次數要大於等於 1 喔")
    total = start.year * 12 + (start.month - 1) + months
    year, month = divmod(total, 12)
    month += 1
    last_day = calendar.monthrange(year, month)[1]
    return date(year, month, min(start.day, last_day))


def has_access(paid_until: date, today: date, payment_failed: bool) -> bool:
    """回傳 today 是否還能閱讀會員內容；扣款失敗時多 3 天寬限期。"""
    if payment_failed:
        return (today - paid_until).days <= _GRACE_DAYS
    return today <= paid_until


def retry_charge_days() -> list[int]:
    """回傳扣款失敗後第幾天要重試扣款：[1, 3]。"""
    return [1, 3]


def refundable(subscribed_on: date, today: date, articles_read: int) -> bool:
    """today 申請退款是否符合全額退款條件。"""
    if today < subscribed_on:
        return False
    days = (today - subscribed_on).days
    return days <= _REFUND_WINDOW_DAYS and articles_read <= _REFUND_MAX_ARTICLES


def _renewal_after(paid_on: date, original_start: date | None) -> date:
    """回傳 paid_on 之後的下一個續訂日。

    有提供原始訂閱日時，以它推算（處理月底截斷）；
    否則以 paid_on 本身的日當作訂閱日。
    """
    start = original_start if original_start is not None else paid_on
    n = (paid_on.year - start.year) * 12 + (paid_on.month - start.month)
    n = max(n, 1)
    while next_renewal(start, n) <= paid_on:
        n += 1
    return next_renewal(start, n)


def upgrade_credit(
    paid_on: date,
    today: date,
    monthly_price: int,
    original_start: date | None = None,
) -> int:
    """當期在 paid_on 扣款，today 升級年費，回傳可折抵的金額（元）。

    original_start 為原始訂閱日（選填）；paid_on 若為月底截斷後的日期，
    建議傳入以得到正確的下一個續訂日。折抵 = 月費 × 剩餘天數 // 當期天數。
    """
    if monthly_price < 0:
        raise ValueError("月費不能是負數喔")
    renewal = _renewal_after(paid_on, original_start)
    period_days = (renewal - paid_on).days
    remaining = (renewal - today).days
    remaining = max(0, min(remaining, period_days))
    return monthly_price * remaining // period_days


def access_end_after_cancel(cancel_on: date, period_end: date) -> date:
    """取消後可閱讀至當期最後一天 period_end。"""
    return period_end


def charge_date(now_utc: datetime) -> date:
    """回傳扣款的營業日期（Asia/Taipei）。輸入必須為 tz-aware。"""
    if now_utc.tzinfo is None or now_utc.tzinfo.utcoffset(now_utc) is None:
        raise ValueError("時間需要帶時區資訊喔")
    return now_utc.astimezone(_TAIPEI).date()
