"""課程報名優惠計價模組。

業務日曆日以 Asia/Taipei (UTC+8) 為準，金額單位為新台幣元 (int)。
"""

import unicodedata
from datetime import date, datetime, timedelta, timezone
from decimal import ROUND_HALF_UP, Decimal

EARLY_BIRD_DAYS = 30
EARLY_BIRD_PERCENT = 90
GROUP_MIN_SIZE = 5
GROUP_PERCENT = 90
FLOOR_PERCENT = 60
REDEMPTION_LIMIT = 100
TZ = timezone(timedelta(hours=8))


# ---------------------------------------------------------------- 驗證輔助

def _check_int(value, name: str) -> int:
    if isinstance(value, bool) or not isinstance(value, int):
        raise TypeError(f"{name} 必須是 int，收到 {type(value).__name__}")
    return value


def _check_price(price) -> int:
    _check_int(price, "price")
    if price < 0:
        raise ValueError("price 不得為負數")
    return price


def _check_date(value, name: str) -> date:
    if isinstance(value, datetime) or not isinstance(value, date):
        raise TypeError(f"{name} 必須是 date，收到 {type(value).__name__}")
    return value


def _check_group_size(group_size) -> int:
    _check_int(group_size, "group_size")
    if group_size <= 0:
        raise ValueError("group_size 必須大於 0")
    return group_size


def _check_dates(signup, event) -> None:
    _check_date(signup, "signup")
    _check_date(event, "event")
    if signup > event:
        raise ValueError("signup 不得晚於 event")


def _to_decimal(amount) -> Decimal:
    if isinstance(amount, bool):
        raise TypeError("amount 不得為 bool")
    if isinstance(amount, Decimal):
        value = amount
    elif isinstance(amount, int):
        value = Decimal(amount)
    elif isinstance(amount, float):
        value = Decimal(repr(amount))
    else:
        raise TypeError(f"amount 必須是數字，收到 {type(amount).__name__}")
    if not value.is_finite():
        raise ValueError("amount 必須是有限數值")
    return value


# ---------------------------------------------------------------- 公開函式

def normalize_code(raw: str) -> str:
    """回傳用來比對的優惠碼字串。"""
    if not isinstance(raw, str):
        raise TypeError("raw 必須是 str")
    return unicodedata.normalize("NFKC", raw).strip().upper()


def is_code_valid(expires_on: date, now: datetime) -> bool:
    """到期日當天（台北日曆日）含在內仍有效。"""
    _check_date(expires_on, "expires_on")
    if not isinstance(now, datetime):
        raise TypeError("now 必須是 datetime")
    if now.tzinfo is None or now.utcoffset() is None:
        raise ValueError("now 必須帶有時區")
    return now.astimezone(TZ).date() <= expires_on


def round_price(amount: float) -> int:
    """四捨五入（0.5 進位）取整。"""
    value = _to_decimal(amount)
    if value < 0:
        raise ValueError("amount 不得為負數")
    return int(value.quantize(Decimal(1), rounding=ROUND_HALF_UP))


def apply_floor(price: int, discounted: float) -> int:
    """套用最低價（向上取整）並不得超過原價。"""
    _check_price(price)
    value = _to_decimal(discounted)
    if value < 0:
        raise ValueError("discounted 不得為負數")
    floor = (price * FLOOR_PERCENT + 99) // 100
    return min(price, max(round_price(value), floor))


def early_bird_price(price: int, signup: date, event: date) -> int:
    """早鳥單項計算（不套用最低價）。"""
    _check_price(price)
    _check_dates(signup, event)
    if (event - signup).days >= EARLY_BIRD_DAYS:
        return round_price(Decimal(price * EARLY_BIRD_PERCENT) / Decimal(100))
    return price


def group_price(price: int, group_size: int) -> int:
    """團報單項計算（不套用最低價）。"""
    _check_price(price)
    _check_group_size(group_size)
    if group_size >= GROUP_MIN_SIZE:
        return round_price(Decimal(price * GROUP_PERCENT) / Decimal(100))
    return price


def final_price(price: int, signup: date, event: date, group_size: int) -> int:
    """自動優惠連乘、取整一次、再套最低價。"""
    _check_price(price)
    _check_dates(signup, event)
    _check_group_size(group_size)

    early = EARLY_BIRD_PERCENT if (event - signup).days >= EARLY_BIRD_DAYS else 100
    group = GROUP_PERCENT if group_size >= GROUP_MIN_SIZE else 100

    exact = Decimal(price * early * group) / Decimal(10000)
    return apply_floor(price, exact)


def can_redeem(times_used: int) -> bool:
    """是否還能再使用優惠碼。"""
    _check_int(times_used, "times_used")
    if times_used < 0:
        raise ValueError("times_used 不得為負數")
    return times_used < REDEMPTION_LIMIT
