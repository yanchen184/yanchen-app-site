from datetime import date, datetime, timedelta, timezone
import calendar

# 台灣沒有日光節約時間，固定 UTC+8（等同 Asia/Taipei），避免依賴 tzdata。
_TAIPEI = timezone(timedelta(hours=8), "Asia/Taipei")

_TAX_RATE_NUM = 5      # 營業稅 5%
_TAX_RATE_DEN = 100
GRACE_DAYS = 3         # 寬限期 3 天（paid_until 之後 3 天內仍可閱讀）
RETRY_DAYS = [1, 3]    # 失敗後第 1、3 天各重試一次
REFUND_WINDOW_DAYS = 7
REFUND_MAX_ARTICLES = 3


def invoice_breakdown(price: int) -> tuple[int, int]:
    """回傳發票的 (未稅金額, 稅額)。price 為含稅價。

    稅額 = 含稅價 / 1.05 * 0.05，四捨五入（half up）到整數元；
    未稅金額 = 含稅價 - 稅額。使用整數運算避免浮點誤差。
    """
    # price * 5 / 105 四捨五入 => (price * 10 + 105) // 210
    tax = (price * 2 * _TAX_RATE_NUM + (100 + _TAX_RATE_NUM)) // (2 * (100 + _TAX_RATE_NUM))
    return price - tax, tax


def _add_months(start: date, months: int) -> date:
    index = start.year * 12 + (start.month - 1) + months
    year, month = divmod(index, 12)
    month += 1
    last_day = calendar.monthrange(year, month)[1]
    return date(year, month, min(start.day, last_day))


def next_renewal(start: date, months: int) -> date:
    """以原始訂閱日為準；該月沒有該日則取當月最後一天。"""
    if months < 1:
        raise ValueError("months must be >= 1")
    return _add_months(start, months)


def has_access(paid_until: date, today: date, payment_failed: bool) -> bool:
    """已付費到 paid_until（含當天）；扣款失敗時再給 3 天寬限期。"""
    if today <= paid_until:
        return True
    if payment_failed:
        return today <= paid_until + timedelta(days=GRACE_DAYS)
    return False


def retry_charge_days() -> list[int]:
    """扣款失敗後第幾天重試（第 1 天與第 3 天，共兩次）。"""
    return list(RETRY_DAYS)


def refundable(subscribed_on: date, today: date, articles_read: int) -> bool:
    """訂閱後 7 天內（含第 7 天）且閱讀會員文章不超過 3 篇可全額退款。"""
    elapsed = (today - subscribed_on).days
    if elapsed < 0:
        return False
    return elapsed <= REFUND_WINDOW_DAYS and articles_read <= REFUND_MAX_ARTICLES


def upgrade_credit(paid_on: date, today: date, monthly_price: int) -> int:
    """折抵 = 月費 × 剩餘天數 ÷ 當期天數，無條件捨去到整數元。

    當期為 paid_on 到下一個續訂日；剩餘天數為 today 到下一個續訂日。
    """
    period_end = next_renewal(paid_on, 1)
    total_days = (period_end - paid_on).days
    remaining = (period_end - today).days
    remaining = max(0, min(remaining, total_days))
    return monthly_price * remaining // total_days


def access_end_after_cancel(cancel_on: date, period_end: date) -> date:
    """取消後仍可使用到當期最後一天（period_end），不再續扣。"""
    return period_end


def charge_date(now_utc: datetime) -> date:
    """將 tz-aware 時間轉為 Asia/Taipei 的營業日期。"""
    if now_utc.tzinfo is None or now_utc.utcoffset() is None:
        raise ValueError("now_utc must be timezone-aware")
    return now_utc.astimezone(_TAIPEI).date()
