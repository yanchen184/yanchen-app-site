"""會員月訂閱計費模組。

只含純函式，不處理持久化、排程、發票開立與匯出。
所有 date 皆為營業日期（Asia/Taipei）。
"""

from __future__ import annotations

import calendar
from datetime import date, datetime, timedelta, timezone, tzinfo

MONTHLY_PRICE = 60
GRACE_DAYS = 3
REFUND_WINDOW_DAYS = 7
REFUND_MAX_ARTICLES = 3
_RETRY_CHARGE_DAYS = (1, 3)


def _taipei_tz() -> tzinfo:
    """取得 Asia/Taipei 時區；若系統缺少 tzdata，退回固定 UTC+8（台灣無夏令時間）。"""
    try:
        from zoneinfo import ZoneInfo

        return ZoneInfo("Asia/Taipei")
    except Exception:
        return timezone(timedelta(hours=8), "Asia/Taipei")


_TAIPEI = _taipei_tz()


def invoice_breakdown(price: int) -> tuple[int, int]:
    """price 為含稅價（元）。回傳發票的 (未稅金額, 稅額)，單位新台幣元。

    稅額 = price / 1.05 * 0.05，四捨五入（half up）到整數；未稅 = price - 稅額。
    全程使用整數運算。
    """
    if isinstance(price, bool) or not isinstance(price, int):
        raise TypeError("價格必須是整數")
    if price < 0:
        raise ValueError("價格不可為負數")
    tax = (price * 10 + 105) // 210
    return price - tax, tax


def next_renewal(start: date, months: int) -> date:
    """回傳第 months 次續訂的日期（months >= 1）。

    一律由 start 加 months 個月計算；當月無該日則取當月最後一天。
    """
    if isinstance(months, bool) or not isinstance(months, int):
        raise TypeError("月數必須是整數")
    if months < 1:
        raise ValueError("月數必須大於或等於 1")
    total = start.year * 12 + (start.month - 1) + months
    year, month = divmod(total, 12)
    month += 1
    last_day = calendar.monthrange(year, month)[1]
    return date(year, month, min(start.day, last_day))


def has_access(paid_until: date, today: date, payment_failed: bool) -> bool:
    """回傳 today 是否還能閱讀會員內容。

    today <= paid_until 為 True；否則 payment_failed 且
    today <= paid_until + 3 天為 True；其餘 False。
    """
    if today <= paid_until:
        return True
    return bool(payment_failed) and today <= paid_until + timedelta(days=GRACE_DAYS)


def retry_charge_days() -> list[int]:
    """回傳扣款失敗後第幾天要重試扣款（以首次失敗當天為第 0 天）。固定 [1, 3]。"""
    return list(_RETRY_CHARGE_DAYS)


def refundable(subscribed_on: date, today: date, articles_read: int) -> bool:
    """回傳 today 申請退款是否符合全額退款條件。

    0 <= (today - subscribed_on).days <= 7 且 articles_read <= 3。
    """
    days = (today - subscribed_on).days
    return 0 <= days <= REFUND_WINDOW_DAYS and articles_read <= REFUND_MAX_ARTICLES


def upgrade_credit(paid_on: date, today: date, monthly_price: int) -> int:
    """當期在 paid_on 扣款，today 升級年費，回傳可折抵的金額（元）。

    monthly_price * 剩餘天數 // 當期天數（無條件捨去）。
    剩餘天數限制在 [0, 當期天數]，因此折抵不會為負，也不會超過月費。
    """
    if monthly_price < 0:
        raise ValueError("月費不可為負數")
    renewal = next_renewal(paid_on, 1)
    period_days = (renewal - paid_on).days
    remaining = (renewal - today).days
    remaining = max(0, min(remaining, period_days))
    return monthly_price * remaining // period_days


def access_end_after_cancel(cancel_on: date, period_end: date) -> date:
    """使用者在 cancel_on 取消，回傳最後可閱讀的日期（即 period_end）。"""
    return period_end


def charge_date(now_utc: datetime) -> date:
    """回傳該筆扣款的營業日期（先轉 Asia/Taipei 再取日期）。

    now_utc 為 naive 時 raise ValueError。
    """
    if now_utc.tzinfo is None or now_utc.tzinfo.utcoffset(now_utc) is None:
        raise ValueError("時間必須包含時區資訊")
    return now_utc.astimezone(_TAIPEI).date()
