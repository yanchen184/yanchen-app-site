from calendar import monthrange
from datetime import date, datetime, timedelta, timezone

try:
    from zoneinfo import ZoneInfo
    _TAIPEI = ZoneInfo("Asia/Taipei")
except Exception:  # 沒有 tzdata 時退回固定 UTC+8（台灣無日光節約時間）
    _TAIPEI = timezone(timedelta(hours=8))

TAX_RATE_NUM = 5      # 5% 營業稅
GRACE_DAYS = 3        # 寬限期天數
REFUND_WINDOW_DAYS = 7
REFUND_MAX_ARTICLES = 3


def invoice_breakdown(price: int) -> tuple[int, int]:
    """回傳發票的 (未稅金額, 稅額)，單位新台幣元。

    稅額 = 含稅價 / 1.05 * 0.05 = 含稅價 / 21，四捨五入（half up），
    以整數運算避免浮點誤差。未稅金額 = 含稅價 - 稅額。
    """
    tax = (2 * price + 21) // 42
    return price - tax, tax


def next_renewal(start: date, months: int) -> date:
    """訂閱從 start 開始，回傳第 months 次續訂的日期（months >= 1）。

    以原始訂閱日為準；當月沒有該日則取當月最後一天。
    """
    if months < 0:
        raise ValueError("months must be >= 0")
    total = start.year * 12 + (start.month - 1) + months
    year, month = divmod(total, 12)
    month += 1
    day = min(start.day, monthrange(year, month)[1])
    return date(year, month, day)


def has_access(paid_until: date, today: date, payment_failed: bool) -> bool:
    """已付費到 paid_until（含當天）。回傳 today 是否還能閱讀會員內容。

    扣款失敗時，paid_until 之後 3 天內仍可閱讀，第 4 天起不行。
    """
    if today <= paid_until:
        return True
    if payment_failed:
        return today <= paid_until + timedelta(days=GRACE_DAYS)
    return False


def retry_charge_days() -> list[int]:
    """扣款失敗後第 1 天與第 3 天各重試一次。"""
    return [1, 3]


def refundable(subscribed_on: date, today: date, articles_read: int) -> bool:
    """訂閱後 7 天內（含第 7 天）且已讀會員文章不超過 3 篇才可全額退款。"""
    elapsed = (today - subscribed_on).days
    if elapsed < 0:
        return False
    return elapsed <= REFUND_WINDOW_DAYS and articles_read <= REFUND_MAX_ARTICLES


def upgrade_credit(paid_on: date, today: date, monthly_price: int) -> int:
    """升級年費時當期未用完月費的折抵金額（無條件捨去到整數元）。

    折抵 = 月費 * 剩餘天數 // 當期天數。
    當期 = paid_on 到下一個續訂日；剩餘天數 = today 到下一個續訂日。
    （依需求對話採折抵；設計文件的「不折抵」補充與使用者明確規則衝突，以使用者為準。）
    """
    period_end = next_renewal(paid_on, 1)
    total_days = (period_end - paid_on).days
    if total_days <= 0:
        return 0
    remaining = (period_end - today).days
    remaining = max(0, min(remaining, total_days))
    return monthly_price * remaining // total_days


def access_end_after_cancel(cancel_on: date, period_end: date) -> date:
    """取消後仍可使用到當期結束（period_end），只是不再續扣。"""
    return period_end


def charge_date(now_utc: datetime) -> date:
    """扣款的營業日期，以 Asia/Taipei 判定。"""
    if now_utc.tzinfo is None:
        now_utc = now_utc.replace(tzinfo=timezone.utc)
    return now_utc.astimezone(_TAIPEI).date()
