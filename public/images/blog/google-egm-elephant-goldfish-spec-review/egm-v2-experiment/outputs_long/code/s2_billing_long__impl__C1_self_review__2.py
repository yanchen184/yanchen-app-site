"""會員月訂閱計費模組。

所有 date 參數皆視為台灣營業日期（Asia/Taipei）。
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
    """回傳發票的 (未稅金額, 稅額)，單位新台幣元。

    稅額 = 含稅價 / 1.05 * 0.05，四捨五入（half up）到整數元，
    以整數運算避免浮點誤差。
    """
    if price < 0:
        raise ValueError("金額不可以是負數喔")
    tax = (price * 5 * 2 + 105) // 210
    return price - tax, tax


def next_renewal(start: date, months: int) -> date:
    """回傳第 months 次續訂日，永遠由 start 直接計算。"""
    if months < 1:
        raise ValueError("續訂次數要大於等於 1 喔")
    total = start.year * 12 + (start.month - 1) + months
    year, month_index = divmod(total, 12)
    month = month_index + 1
    last_day = calendar.monthrange(year, month)[1]
    return date(year, month, min(start.day, last_day))


def has_access(paid_until: date, today: date, payment_failed: bool) -> bool:
    """回傳 today 是否還能閱讀會員內容。"""
    if today <= paid_until:
        return True
    if payment_failed:
        return today <= paid_until + timedelta(days=GRACE_DAYS)
    return False


def retry_charge_days() -> list[int]:
    """回傳扣款失敗後要重試的天數：[1, 3]。"""
    return list(_RETRY_DAYS)


def refundable(subscribed_on: date, today: date, articles_read: int) -> bool:
    """回傳 today 申請退款是否符合全額退款條件。"""
    if today < subscribed_on:
        return False
    within_window = (today - subscribed_on).days <= REFUND_WINDOW_DAYS
    return within_window and articles_read <= REFUND_MAX_ARTICLES


def _renewal_after(paid_on: date, start: date | None) -> date:
    """回傳 paid_on 之後的下一個續訂日。

    有原始訂閱日 start 時，由 start 推算（避免月底截斷造成誤差）；
    否則以 paid_on 當作基準日。
    """
    if start is None:
        return next_renewal(paid_on, 1)
    months = 1
    while True:
        candidate = next_renewal(start, months)
        if candidate > paid_on:
            return candidate
        months += 1


def upgrade_credit(
    paid_on: date,
    today: date,
    monthly_price: int,
    start: date | None = None,
) -> int:
    """回傳升級年費時，當期未使用月費可折抵的金額（元，無條件捨去）。

    start 為原始訂閱日（選填）。若 paid_on 是月底截斷後的日期，
    建議傳入 start，才能正確推算下一個續訂日。
    """
    if monthly_price < 0:
        raise ValueError("月費不可以是負數喔")
    renewal = _renewal_after(paid_on, start)
    period_days = (renewal - paid_on).days
    if period_days <= 0:
        return 0
    remaining = (renewal - today).days
    remaining = max(0, min(remaining, period_days))
    return monthly_price * remaining // period_days


def access_end_after_cancel(cancel_on: date, period_end: date) -> date:
    """取消後可閱讀到當期最後一天 period_end。"""
    return period_end


def charge_date(now_utc: datetime) -> date:
    """回傳扣款的營業日期（Asia/Taipei）。"""
    if now_utc.tzinfo is None or now_utc.tzinfo.utcoffset(now_utc) is None:
        raise ValueError("時間需要帶時區資訊喔")
    return now_utc.astimezone(TAIPEI_TZ).date()
