from calendar import monthrange
from datetime import date, datetime, timedelta, timezone

# 營業時區：台灣 (UTC+8，無日光節約時間)。伺服器為 UTC，但發票與扣款以台灣日期為準。
_BUSINESS_TZ = timezone(timedelta(hours=8))

# 營業稅 5%，標價為含稅價。
_TAX_RATE_PERCENT = 5

# 扣款失敗後重試的天數（相對於原扣款日）。
_RETRY_DAYS = [1, 3, 5, 7]

# 寬限期天數：涵蓋最後一次重試，重試都失敗後才停止閱讀權限。
_GRACE_DAYS = _RETRY_DAYS[-1]

# 退款期限天數。
_REFUND_WINDOW_DAYS = 7


def invoice_breakdown(price: int) -> tuple[int, int]:
    """回傳發票的 (未稅金額, 稅額)，單位新台幣元。

    價格為含稅價，營業稅 5%。未稅金額四捨五入到整數，稅額 = 含稅價 - 未稅金額，
    確保兩者相加必定等於原價。
    """
    if price < 0:
        raise ValueError("price must be non-negative")
    denominator = 100 + _TAX_RATE_PERCENT
    # 整數四捨五入（避免浮點誤差）：round(price * 100 / 105)
    net = (price * 100 * 2 + denominator) // (denominator * 2)
    tax = price - net
    return net, tax


def next_renewal(start: date, months: int) -> date:
    """訂閱從 start 開始，回傳第 months 次續訂的日期（months >= 1）。

    每月同一天續訂；若該月沒有那一天（例如 31 日），取該月最後一天。
    一律從 start 起算，避免逐月累積造成日期漂移（1/31 -> 2/28 -> 3/31）。
    """
    if months < 1:
        raise ValueError("months must be >= 1")
    total = start.year * 12 + (start.month - 1) + months
    year, month_index = divmod(total, 12)
    month = month_index + 1
    day = min(start.day, monthrange(year, month)[1])
    return date(year, month, day)


def has_access(paid_until: date, today: date, payment_failed: bool) -> bool:
    """已付費到 paid_until（含當天）。回傳 today 是否還能閱讀會員內容。

    - 付費期間內（含 paid_until 當天）一律可閱讀。
    - 扣款失敗時，paid_until 之後有寬限期，期間內仍可閱讀。
    - 未扣款失敗但已超過 paid_until（例如已取消或到期）則不可閱讀。
    """
    if today <= paid_until:
        return True
    if payment_failed:
        return today <= paid_until + timedelta(days=_GRACE_DAYS)
    return False


def retry_charge_days() -> list[int]:
    """回傳扣款失敗後第幾天要重試扣款，依序排列。"""
    return list(_RETRY_DAYS)


def refundable(subscribed_on: date, today: date, articles_read: int) -> bool:
    """回傳 today 申請退款是否符合全額退款條件。

    設計文件只規定「訂閱 7 天內可申請退款」，未對閱讀量設限，
    因此 articles_read 不影響結果。訂閱當天算第 0 天，第 7 天（含）仍可退款。
    """
    elapsed = (today - subscribed_on).days
    return 0 <= elapsed <= _REFUND_WINDOW_DAYS


def upgrade_credit(paid_on: date, today: date, monthly_price: int) -> int:
    """當期在 paid_on 扣款，today 升級年費，回傳可折抵的金額（元）。

    依「升級補充」：升級於下一個計費週期生效，當期月費不退也不折抵，
    故折抵金額恆為 0。
    """
    return 0


def access_end_after_cancel(cancel_on: date, period_end: date) -> date:
    """使用者在 cancel_on 取消，當期最後一天是 period_end，回傳最後可閱讀的日期。

    取消只是停止下次續訂，已付費的當期仍可閱讀到 period_end。
    """
    return period_end


def charge_date(now_utc: datetime) -> date:
    """扣款發生在 now_utc（tz-aware），回傳該筆扣款的營業日期。

    伺服器為 UTC，但營業日期以台灣時間 (UTC+8) 為準，
    因此 UTC 16:00 之後已是台灣的隔天。
    """
    if now_utc.tzinfo is None or now_utc.tzinfo.utcoffset(now_utc) is None:
        raise ValueError("now_utc must be timezone-aware")
    return now_utc.astimezone(_BUSINESS_TZ).date()
