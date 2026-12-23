from datetime import date, datetime, timedelta, timezone
import calendar

_TAIPEI = timezone(timedelta(hours=8))
_GRACE_DAYS = 3
_REFUND_WINDOW_DAYS = 7
_REFUND_MAX_ARTICLES = 3


def invoice_breakdown(price: int) -> tuple[int, int]:
    """回傳發票的 (未稅金額, 稅額)，單位新台幣元。
    稅額 = round_half_up(price / 1.05 * 0.05) = round_half_up(price / 21)，
    以整數運算避免浮點誤差。"""
    # price / 21 四捨五入（0.5 進位）：floor(price/21 + 1/2) = (2*price + 21) // 42
    if price >= 0:
        tax = (2 * price + 21) // 42
    else:
        tax = -((2 * (-price) + 21) // 42)
    return price - tax, tax


def next_renewal(start: date, months: int) -> date:
    """訂閱從 start 開始，回傳第 months 次續訂的日期（months >= 1）。
    永遠由 start 直接加 months 個月；該月沒有 start 的日則取當月最後一天。"""
    if months < 1:
        raise ValueError("months must be >= 1")
    total = start.year * 12 + (start.month - 1) + months
    year, month_index = divmod(total, 12)
    month = month_index + 1
    last_day = calendar.monthrange(year, month)[1]
    return date(year, month, min(start.day, last_day))


def has_access(paid_until: date, today: date, payment_failed: bool) -> bool:
    """已付費到 paid_until（含當天）。回傳 today 是否還能閱讀會員內容。"""
    if payment_failed:
        return today <= paid_until + timedelta(days=_GRACE_DAYS)
    return today <= paid_until


def retry_charge_days() -> list[int]:
    """扣款失敗後第幾天重試（失敗當天為第 0 天）。固定 [1, 3]。"""
    return [1, 3]


def refundable(subscribed_on: date, today: date, articles_read: int) -> bool:
    """today 申請退款是否符合全額退款條件。"""
    if today < subscribed_on:
        return False
    days = (today - subscribed_on).days
    return 0 <= days <= _REFUND_WINDOW_DAYS and articles_read <= _REFUND_MAX_ARTICLES


def upgrade_credit(paid_on: date, today: date, monthly_price: int) -> int:
    """當期在 paid_on 扣款，today 升級年費，回傳可折抵金額（元，無條件捨去）。"""
    renewal = next_renewal(paid_on, 1)
    period_days = (renewal - paid_on).days
    remaining = (renewal - today).days
    # 超出當期範圍時夾在 [0, period_days]，避免產生負數或超額折抵
    remaining = max(0, min(remaining, period_days))
    return monthly_price * remaining // period_days


def access_end_after_cancel(cancel_on: date, period_end: date) -> date:
    """取消後仍可閱讀到當期結束，回傳 period_end。"""
    return period_end


def charge_date(now_utc: datetime) -> date:
    """將 tz-aware 的 now_utc 轉成台灣時間（UTC+8）後取日期。"""
    if now_utc.tzinfo is None or now_utc.tzinfo.utcoffset(now_utc) is None:
        raise ValueError("now_utc must be timezone-aware")
    return now_utc.astimezone(_TAIPEI).date()
