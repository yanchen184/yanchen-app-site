"""會員月訂閱計費模組。

所有函式皆為純函式。傳入的 date 一律視為台灣時間（Asia/Taipei）的營業日期。
"""

import calendar
from datetime import date, datetime, timedelta, timezone

try:
    from zoneinfo import ZoneInfo

    _TAIPEI = ZoneInfo("Asia/Taipei")
except Exception:  # 環境缺少 tzdata 時退回固定 UTC+8（台灣無日光節約時間）
    _TAIPEI = timezone(timedelta(hours=8))

_GRACE_DAYS = 3
_REFUND_DAYS = 7
_REFUND_MAX_ARTICLES = 3
_RETRY_DAYS = (1, 3)


def invoice_breakdown(price: int) -> tuple[int, int]:
    """price 為含稅價（元）。回傳 (未稅金額, 稅額)。

    稅額 = price / 1.05 * 0.05，四捨五入（half up），全程使用整數運算。
    """
    if isinstance(price, bool) or not isinstance(price, int):
        raise ValueError("價格必須是整數")
    if price < 0:
        raise ValueError("價格不可為負數")
    tax = (price * 10 + 105) // 210
    return price - tax, tax


def next_renewal(start: date, months: int) -> date:
    """回傳第 months 次續訂日；一律由 start 加 months 個月計算。"""
    if isinstance(months, bool) or not isinstance(months, int) or months < 1:
        raise ValueError("續訂次數必須大於或等於 1")
    total = start.year * 12 + (start.month - 1) + months
    year, month = divmod(total, 12)
    month += 1
    if year > 9999:
        raise ValueError("續訂日期超出可表示的範圍")
    last_day = calendar.monthrange(year, month)[1]
    return date(year, month, min(start.day, last_day))


def has_access(paid_until: date, today: date, payment_failed: bool) -> bool:
    """today 是否還能閱讀會員內容。寬限期僅在扣款失敗時適用。"""
    if today <= paid_until:
        return True
    return bool(payment_failed) and today <= paid_until + timedelta(days=_GRACE_DAYS)


def retry_charge_days() -> list[int]:
    """扣款失敗後第幾天重試（以首次失敗當天為第 0 天）。"""
    return list(_RETRY_DAYS)


def refundable(subscribed_on: date, today: date, articles_read: int) -> bool:
    """是否符合全額退款條件：7 天內（含第 7 天）且閱讀不超過 3 篇。"""
    elapsed = (today - subscribed_on).days
    return 0 <= elapsed <= _REFUND_DAYS and articles_read <= _REFUND_MAX_ARTICLES


def upgrade_credit(paid_on: date, today: date, monthly_price: int) -> int:
    """升級年費時，當期未用完月費的折抵金額（元，無條件捨去）。"""
    if isinstance(monthly_price, bool) or not isinstance(monthly_price, int):
        raise ValueError("月費必須是整數")
    if monthly_price < 0:
        raise ValueError("月費不可為負數")
    renewal = next_renewal(paid_on, 1)
    period_days = (renewal - paid_on).days
    remaining = (renewal - today).days
    # 剩餘天數限制在 [0, 當期天數]，避免折抵超過月費或出現負數
    remaining = max(0, min(remaining, period_days))
    return monthly_price * remaining // period_days


def access_end_after_cancel(cancel_on: date, period_end: date) -> date:
    """取消後仍可閱讀到當期最後一天。"""
    return period_end


def charge_date(now_utc: datetime) -> date:
    """回傳扣款的營業日期（Asia/Taipei）。now_utc 必須為 tz-aware。"""
    if now_utc.tzinfo is None or now_utc.tzinfo.utcoffset(now_utc) is None:
        raise ValueError("時間必須包含時區資訊")
    return now_utc.astimezone(_TAIPEI).date()
