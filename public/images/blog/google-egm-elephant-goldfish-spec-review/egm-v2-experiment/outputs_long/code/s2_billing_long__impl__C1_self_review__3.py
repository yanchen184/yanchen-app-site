"""會員月訂閱計費模組。

所有營業日期皆以台灣時間 (Asia/Taipei) 為準。
"""

import calendar
from datetime import date, datetime, timedelta
from zoneinfo import ZoneInfo

TAIPEI_TZ = ZoneInfo("Asia/Taipei")
GRACE_DAYS = 3
REFUND_WINDOW_DAYS = 7
REFUND_MAX_ARTICLES = 3
_RETRY_DAYS = (1, 3)


def invoice_breakdown(price: int) -> tuple[int, int]:
    """回傳發票的 (未稅金額, 稅額)，price 為含稅價，稅額四捨五入 (half up)。"""
    if price < 0:
        raise ValueError("金額不能是負數喔")
    tax = (price * 5 * 2 + 105) // 210
    return price - tax, tax


def next_renewal(start: date, months: int) -> date:
    """回傳第 months 次續訂日，永遠由原始訂閱日 start 直接計算。"""
    if months < 1:
        raise ValueError("續訂次數至少要是 1 喔")
    total = start.month - 1 + months
    year = start.year + total // 12
    month = total % 12 + 1
    last_day = calendar.monthrange(year, month)[1]
    return date(year, month, min(start.day, last_day))


def has_access(paid_until: date, today: date, payment_failed: bool) -> bool:
    """判斷 today 是否仍可閱讀會員內容。"""
    limit = paid_until + timedelta(days=GRACE_DAYS if payment_failed else 0)
    return today <= limit


def retry_charge_days() -> list[int]:
    """扣款失敗後要重試的天數：[1, 3]。"""
    return list(_RETRY_DAYS)


def refundable(subscribed_on: date, today: date, articles_read: int) -> bool:
    """是否符合全額退款條件（7 天內且閱讀不超過 3 篇）。"""
    days = (today - subscribed_on).days
    if days < 0:
        return False
    return days <= REFUND_WINDOW_DAYS and articles_read <= REFUND_MAX_ARTICLES


def _renewal_after(start: date, after: date) -> date:
    """回傳以 start 為原始訂閱日、嚴格晚於 after 的第一個續訂日。"""
    est = (after.year - start.year) * 12 + (after.month - start.month)
    n = max(1, est - 1)
    while next_renewal(start, n) <= after:
        n += 1
    return n and next_renewal(start, n)


def upgrade_credit(
    paid_on: date,
    today: date,
    monthly_price: int,
    original_start: date | None = None,
) -> int:
    """升級年費時，當期未使用月費的折抵金額（元，無條件捨去）。

    original_start 為原始訂閱日；若 paid_on 是月底截斷後的日期，
    請傳入原始訂閱日以正確推算下一個續訂日。未提供時以 paid_on 當作訂閱日。
    """
    if monthly_price < 0:
        raise ValueError("月費不能是負數喔")
    if original_start is None:
        renewal = next_renewal(paid_on, 1)
    else:
        renewal = _renewal_after(original_start, paid_on)
    period_days = (renewal - paid_on).days
    if period_days <= 0:
        return 0
    remaining = (renewal - today).days
    remaining = max(0, min(remaining, period_days))
    return monthly_price * remaining // period_days


def access_end_after_cancel(cancel_on: date, period_end: date) -> date:
    """取消後最後可閱讀的日期，即當期最後一天 period_end。"""
    return period_end


def charge_date(now_utc: datetime) -> date:
    """回傳扣款的營業日期（Asia/Taipei）。輸入必須是 tz-aware datetime。"""
    if now_utc.tzinfo is None or now_utc.tzinfo.utcoffset(now_utc) is None:
        raise ValueError("時間需要帶時區資訊喔")
    return now_utc.astimezone(TAIPEI_TZ).date()
