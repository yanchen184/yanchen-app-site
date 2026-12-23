from datetime import date, datetime, timedelta, timezone
import calendar

_TAIPEI = timezone(timedelta(hours=8))
_GRACE_DAYS = 3
_RETRY_DAYS = [1, 3]
_REFUND_WINDOW_DAYS = 7
_REFUND_MAX_ARTICLES = 3


def invoice_breakdown(price: int) -> tuple[int, int]:
    """回傳發票的 (未稅金額, 稅額)，單位新台幣元。
    price 為含稅價；稅額 = round_half_up(price / 1.05 * 0.05)，未稅 = price - 稅額。
    例：60 -> (57, 3)；600 -> (571, 29)。"""
    # price / 1.05 * 0.05 == price / 21；以整數運算避免浮點誤差，0.5 進位
    # round_half_up(p / 21) = floor(p / 21 + 1/2) = (2p + 21) // 42
    if price >= 0:
        tax = (2 * price + 21) // 42
    else:
        tax = -((2 * -price + 21) // 42)
    return price - tax, tax


def next_renewal(start: date, months: int) -> date:
    """訂閱從 start 開始，回傳第 months 次續訂的日期（months >= 1）。
    永遠由 start 直接加 months 個月；該月沒有 start 的日則取當月最後一天。
    例：start=1/31 -> 2/28, 3/31, 4/30。"""
    if months < 1:
        raise ValueError("months must be >= 1")
    total = start.year * 12 + (start.month - 1) + months
    year, month = divmod(total, 12)
    month += 1
    last_day = calendar.monthrange(year, month)[1]
    return date(year, month, min(start.day, last_day))


def has_access(paid_until: date, today: date, payment_failed: bool) -> bool:
    """已付費到 paid_until（含當天）。回傳 today 是否還能閱讀會員內容。
    payment_failed=True：today <= paid_until + 3 天；
    payment_failed=False：today <= paid_until。"""
    if payment_failed:
        return today <= paid_until + timedelta(days=_GRACE_DAYS)
    return today <= paid_until


def retry_charge_days() -> list[int]:
    """回傳扣款失敗後第幾天要重試扣款，依序排列。失敗當天為第 0 天。固定回傳 [1, 3]。"""
    return list(_RETRY_DAYS)


def refundable(subscribed_on: date, today: date, articles_read: int) -> bool:
    """回傳 today 申請退款是否符合全額退款條件。
    條件：0 <= (today - subscribed_on).days <= 7 且 articles_read <= 3。"""
    days = (today - subscribed_on).days
    if days < 0:
        return False
    return days <= _REFUND_WINDOW_DAYS and articles_read <= _REFUND_MAX_ARTICLES


def upgrade_credit(paid_on: date, today: date, monthly_price: int) -> int:
    """當期在 paid_on 扣款，today 升級年費，回傳可折抵的金額（元）。
    = monthly_price * 剩餘天數 // 當期天數（無條件捨去）。
    當期天數 = next_renewal(paid_on, 1) - paid_on；剩餘天數 = next_renewal(paid_on, 1) - today。"""
    nxt = next_renewal(paid_on, 1)
    period_days = (nxt - paid_on).days
    remaining = (nxt - today).days
    # 超出當期範圍時夾限：早於扣款日視為整期，已過期則無折抵
    remaining = max(0, min(remaining, period_days))
    return monthly_price * remaining // period_days


def access_end_after_cancel(cancel_on: date, period_end: date) -> date:
    """使用者在 cancel_on 取消，當期最後一天是 period_end，回傳最後可閱讀的日期。
    取消後仍可用到當期結束，故回傳 period_end。"""
    return period_end


def charge_date(now_utc: datetime) -> date:
    """扣款發生在 now_utc（tz-aware），回傳該筆扣款的營業日期。
    將 now_utc 轉成台灣時間（UTC+8）後取日期。
    例：UTC 3/31 17:00 -> 4/1。"""
    if now_utc.tzinfo is None or now_utc.utcoffset() is None:
        raise ValueError("now_utc must be timezone-aware")
    return now_utc.astimezone(_TAIPEI).date()
