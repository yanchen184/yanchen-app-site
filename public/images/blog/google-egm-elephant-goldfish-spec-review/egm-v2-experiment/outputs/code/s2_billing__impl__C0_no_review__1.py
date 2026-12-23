from datetime import date, datetime, timedelta, timezone
import calendar

# 常數
MONTHLY_PRICE = 60
YEARLY_PRICE = 600
VAT_RATE_PERCENT = 5              # 台灣營業稅 5%，月費 60 元為含稅價
GRACE_PERIOD_DAYS = 7             # 扣款失敗後的閱讀寬限期（天）
RETRY_DAYS = [1, 3, 5]            # 扣款失敗後第 1、3、5 天重試，全部落在寬限期內
REFUND_WINDOW_DAYS = 7            # 訂閱後 7 天內可申請全額退款
BUSINESS_TZ = timezone(timedelta(hours=8))  # 營業日以台灣時間（UTC+8）為準


def invoice_breakdown(price: int) -> tuple[int, int]:
    """回傳發票的 (未稅金額, 稅額)，單位新台幣元。

    價格為含稅價。未稅金額 = 含稅價 / 1.05，四捨五入至整數，
    稅額 = 含稅價 - 未稅金額，確保兩者相加等於含稅價。
    """
    if price < 0:
        raise ValueError("price must be non-negative")
    denom = 100 + VAT_RATE_PERCENT
    # 整數四捨五入（half up），避免浮點誤差
    net = (price * 100 * 2 + denom) // (denom * 2)
    tax = price - net
    return net, tax


def next_renewal(start: date, months: int) -> date:
    """訂閱從 start 開始，回傳第 months 次續訂的日期（months >= 1）。

    每月同一天續訂；若該月沒有該日（如 31 日），則取當月最後一天。
    一律由 start 起算，避免逐月累積造成日期漂移（1/31 -> 2/28 -> 3/31）。
    """
    if months < 1:
        raise ValueError("months must be >= 1")
    total = start.year * 12 + (start.month - 1) + months
    year, month = divmod(total, 12)
    month += 1
    last_day = calendar.monthrange(year, month)[1]
    return date(year, month, min(start.day, last_day))


def has_access(paid_until: date, today: date, payment_failed: bool) -> bool:
    """已付費到 paid_until（含當天）。回傳 today 是否還能閱讀會員內容。"""
    if today <= paid_until:
        return True
    if payment_failed:
        return (today - paid_until).days <= GRACE_PERIOD_DAYS
    return False


def retry_charge_days() -> list[int]:
    """回傳扣款失敗後第幾天要重試扣款，依序排列。"""
    return list(RETRY_DAYS)


def refundable(subscribed_on: date, today: date, articles_read: int) -> bool:
    """回傳 today 申請退款是否符合全額退款條件。

    規則只規定「訂閱 7 天內可申請退款」，未對閱讀量設限，
    因此 articles_read 不影響判斷。
    """
    elapsed = (today - subscribed_on).days
    return 0 <= elapsed <= REFUND_WINDOW_DAYS


def upgrade_credit(paid_on: date, today: date, monthly_price: int) -> int:
    """當期在 paid_on 扣款，today 升級年費，回傳可折抵的金額（元）。

    依「升級補充」：升級於下一個計費週期生效，當期月費不退也不折抵，
    故折抵金額恆為 0。
    """
    return 0


def access_end_after_cancel(cancel_on: date, period_end: date) -> date:
    """使用者在 cancel_on 取消，當期最後一天是 period_end，回傳最後可閱讀的日期。

    取消後不再續訂，但已付費的當期仍可閱讀到期末。
    """
    return period_end


def charge_date(now_utc: datetime) -> date:
    """扣款發生在 now_utc（tz-aware），回傳該筆扣款的營業日期。

    伺服器為 UTC，但營業日以台灣時間（UTC+8）計算，
    例如 UTC 16:30 已是台灣隔天。若傳入 naive datetime，視為 UTC。
    """
    if now_utc.tzinfo is None:
        now_utc = now_utc.replace(tzinfo=timezone.utc)
    return now_utc.astimezone(BUSINESS_TZ).date()
