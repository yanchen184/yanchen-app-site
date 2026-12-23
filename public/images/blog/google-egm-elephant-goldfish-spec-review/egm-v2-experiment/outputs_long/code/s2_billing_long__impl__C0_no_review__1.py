from datetime import date, datetime, timedelta, timezone
import calendar

MONTHLY_PRICE = 60
TAX_RATE_PERCENT = 5
GRACE_DAYS = 5
REFUND_WINDOW_DAYS = 7
RETRY_DAYS = (1, 2, 3)
# 營業日期以台灣時間（UTC+8，無日光節約）為準；伺服器為 UTC。
BUSINESS_TZ = timezone(timedelta(hours=8))


def invoice_breakdown(price: int) -> tuple[int, int]:
    """price 為未稅金額；稅額 = 5%，四捨五入到整數元（0.5 進位）。"""
    if price < 0:
        raise ValueError("price must be non-negative")
    tax = (price * TAX_RATE_PERCENT + 50) // 100
    return price, tax


def next_renewal(start: date, months: int) -> date:
    """第 months 次續訂日：從 start 起算（不逐月累積），
    若該月沒有同一天（如 31 日）則取該月最後一天。"""
    if months < 1:
        raise ValueError("months must be >= 1")
    total = start.year * 12 + (start.month - 1) + months
    year, month = divmod(total, 12)
    month += 1
    last_day = calendar.monthrange(year, month)[1]
    return date(year, month, min(start.day, last_day))


def has_access(paid_until: date, today: date, payment_failed: bool) -> bool:
    """paid_until 含當天；僅在扣款失敗時，paid_until 之後再給 5 天寬限期。"""
    if today <= paid_until:
        return True
    if payment_failed:
        return today <= paid_until + timedelta(days=GRACE_DAYS)
    return False


def retry_charge_days() -> list[int]:
    return list(RETRY_DAYS)


def refundable(subscribed_on: date, today: date, articles_read: int) -> bool:
    """訂閱日起 7 天內（含第 7 天）可全額退款；不因已閱讀文章數而限制
    （文件未規定閱讀量條件，依 7 天鑑賞期精神視為無關）。"""
    elapsed = (today - subscribed_on).days
    return 0 <= elapsed <= REFUND_WINDOW_DAYS


def upgrade_credit(paid_on: date, today: date, monthly_price: int) -> int:
    """依「升級補充」：升級於下一個計費週期生效，當期月費不退也不折抵。"""
    return 0


def access_end_after_cancel(cancel_on: date, period_end: date) -> date:
    """取消不退費，已付費的當期可讀到 period_end。"""
    return period_end


def charge_date(now_utc: datetime) -> date:
    """將扣款時間轉為台灣時間後取日期；無時區資訊者視為 UTC。"""
    if now_utc.tzinfo is None:
        now_utc = now_utc.replace(tzinfo=timezone.utc)
    return now_utc.astimezone(BUSINESS_TZ).date()
