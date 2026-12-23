"""會員月訂閱計費模組 billing.py

只含純函式：不做持久化、不排程、不開立發票。
所有 date 皆為營業日期（Asia/Taipei）。
"""

from __future__ import annotations

import calendar
from datetime import date, datetime, timedelta, timezone, tzinfo

try:
    from zoneinfo import ZoneInfo, ZoneInfoNotFoundError
except ImportError:  # pragma: no cover
    ZoneInfo = None  # type: ignore[assignment]

    class ZoneInfoNotFoundError(Exception):  # type: ignore[no-redef]
        pass


GRACE_DAYS = 3
REFUND_WINDOW_DAYS = 7
REFUND_MAX_ARTICLES = 3
_RETRY_CHARGE_DAYS = (1, 3)


def _taipei_tz() -> tzinfo:
    """取得 Asia/Taipei 時區。

    台灣無日光節約時間，若環境缺少 tzdata，退回固定 UTC+8，結果相同。
    """
    if ZoneInfo is not None:
        try:
            return ZoneInfo("Asia/Taipei")
        except (ZoneInfoNotFoundError, KeyError, OSError):
            pass
    return timezone(timedelta(hours=8), "Asia/Taipei")


def invoice_breakdown(price: int) -> tuple[int, int]:
    """price 為含稅價（元）。回傳 (未稅金額, 稅額)。

    稅額 = price / 1.05 * 0.05，四捨五入（half up），全程整數運算。
    """
    if isinstance(price, bool) or not isinstance(price, int):
        raise ValueError("price 必須為整數")
    if price < 0:
        raise ValueError("price 不可為負數")
    tax = (price * 10 + 105) // 210
    return price - tax, tax


def next_renewal(start: date, months: int) -> date:
    """回傳第 months 次續訂日（months >= 1），一律由 start 重新計算。"""
    if isinstance(months, bool) or not isinstance(months, int):
        raise ValueError("months 必須為整數")
    if months < 1:
        raise ValueError("months 必須大於或等於 1")
    total = start.year * 12 + (start.month - 1) + months
    year, month_index = divmod(total, 12)
    month = month_index + 1
    last_day = calendar.monthrange(year, month)[1]
    return date(year, month, min(start.day, last_day))


def has_access(paid_until: date, today: date, payment_failed: bool) -> bool:
    """today 是否還能閱讀會員內容；寬限期 3 天僅在扣款失敗時適用。"""
    if today <= paid_until:
        return True
    return bool(payment_failed) and today <= paid_until + timedelta(days=GRACE_DAYS)


def retry_charge_days() -> list[int]:
    """扣款失敗後第幾天重試（以首次失敗當天為第 0 天），固定 [1, 3]。"""
    return list(_RETRY_CHARGE_DAYS)


def refundable(subscribed_on: date, today: date, articles_read: int) -> bool:
    """訂閱後 7 天內（含第 7 天）且閱讀不超過 3 篇，可全額退款。"""
    days = (today - subscribed_on).days
    return 0 <= days <= REFUND_WINDOW_DAYS and articles_read <= REFUND_MAX_ARTICLES


def upgrade_credit(paid_on: date, today: date, monthly_price: int) -> int:
    """升級年費時，當期未用完月費的折抵金額（元，無條件捨去）。

    剩餘天數會限制在 [0, 當期天數]，因此不會產生負數或超過月費的折抵。
    """
    if isinstance(monthly_price, bool) or not isinstance(monthly_price, int):
        raise ValueError("monthly_price 必須為整數")
    if monthly_price < 0:
        raise ValueError("monthly_price 不可為負數")
    renewal = next_renewal(paid_on, 1)
    period_days = (renewal - paid_on).days
    remaining = (renewal - today).days
    remaining = max(0, min(remaining, period_days))
    return monthly_price * remaining // period_days


def access_end_after_cancel(cancel_on: date, period_end: date) -> date:
    """取消後仍可閱讀到當期結束，回傳 period_end。"""
    return period_end


def charge_date(now_utc: datetime) -> date:
    """將 tz-aware 的扣款時間轉為 Asia/Taipei 營業日期；naive 則 raise ValueError。"""
    if now_utc.tzinfo is None or now_utc.tzinfo.utcoffset(now_utc) is None:
        raise ValueError("now_utc 必須包含時區資訊")
    return now_utc.astimezone(_taipei_tz()).date()
