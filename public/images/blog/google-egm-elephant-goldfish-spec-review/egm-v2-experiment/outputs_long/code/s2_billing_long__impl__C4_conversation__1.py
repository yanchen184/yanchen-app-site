from datetime import date, datetime, timedelta, timezone
import calendar

MONTHLY_PRICE = 60  # 含稅
TAX_NUMERATOR = 5
TAX_DENOMINATOR = 105  # 稅額 = 含稅價 / 1.05 * 0.05 = 含稅價 / 21
GRACE_DAYS = 3
RETRY_DAYS = [1, 3]
REFUND_WINDOW_DAYS = 7
REFUND_MAX_ARTICLES = 3

# 台灣無日光節約時間，固定 UTC+8 即等同 Asia/Taipei（避免 Windows 缺 tzdata）
_TAIPEI = timezone(timedelta(hours=8), "Asia/Taipei")


def invoice_breakdown(price: int) -> tuple[int, int]:
    """回傳發票的 (未稅金額, 稅額)，單位新台幣元。price 為含稅價。"""
    if price < 0:
        raise ValueError("price must be non-negative")
    # 稅額 = price * 5 / 105，四捨五入（half up），全程整數運算避免浮點誤差
    num = price * TAX_NUMERATOR
    tax = (2 * num + TAX_DENOMINATOR) // (2 * TAX_DENOMINATOR)
    return price - tax, tax


def _add_months(start: date, months: int) -> date:
    index = start.year * 12 + (start.month - 1) + months
    year, month = divmod(index, 12)
    month += 1
    last_day = calendar.monthrange(year, month)[1]
    return date(year, month, min(start.day, last_day))


def next_renewal(start: date, months: int) -> date:
    """訂閱從 start 開始，回傳第 months 次續訂的日期（months >= 1）。
    以原始訂閱日為準，當月沒有該日則取當月最後一天。"""
    if months < 1:
        raise ValueError("months must be >= 1")
    return _add_months(start, months)


def has_access(paid_until: date, today: date, payment_failed: bool) -> bool:
    """已付費到 paid_until（含當天）。扣款失敗時再給 3 天寬限期，第 4 天起不能看。"""
    if today <= paid_until:
        return True
    if payment_failed:
        return today <= paid_until + timedelta(days=GRACE_DAYS)
    return False


def retry_charge_days() -> list[int]:
    """扣款失敗後第 1 天與第 3 天各重試一次。"""
    return list(RETRY_DAYS)


def refundable(subscribed_on: date, today: date, articles_read: int) -> bool:
    """訂閱後 7 天內（含第 7 天）且看過的會員文章不超過 3 篇才可全額退款。"""
    elapsed = (today - subscribed_on).days
    if elapsed < 0 or elapsed > REFUND_WINDOW_DAYS:
        return False
    return articles_read <= REFUND_MAX_ARTICLES


def upgrade_credit(paid_on: date, today: date, monthly_price: int) -> int:
    """折抵金額 = 月費 × 剩餘天數 ÷ 當期天數，無條件捨去到整數元。
    當期為 paid_on 到下一個續訂日；剩餘天數為 today 到下一個續訂日。"""
    period_end = next_renewal(paid_on, 1)
    period_days = (period_end - paid_on).days
    remaining = (period_end - today).days
    remaining = max(0, min(remaining, period_days))
    return monthly_price * remaining // period_days


def access_end_after_cancel(cancel_on: date, period_end: date) -> date:
    """取消後仍可使用到當期最後一天（period_end），只是不再續扣。"""
    return period_end


def charge_date(now_utc: datetime) -> date:
    """扣款的營業日期，以 Asia/Taipei 判定。"""
    if now_utc.tzinfo is None or now_utc.utcoffset() is None:
        raise ValueError("now_utc must be timezone-aware")
    return now_utc.astimezone(_TAIPEI).date()
