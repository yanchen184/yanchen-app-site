"""課程報名優惠計價模組。

只計算每人最終價格；優惠碼的查詢、折扣率與原子扣次由呼叫端負責。
"""

import math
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


# ---------------------------------------------------------------- 內部工具

def _check_int(value, name: str, minimum: int | None = None) -> int:
    if isinstance(value, bool) or not isinstance(value, int):
        raise TypeError(f"{name} must be int, got {type(value).__name__}")
    if minimum is not None and value < minimum:
        raise ValueError(f"{name} must be >= {minimum}, got {value}")
    return value


def _check_price(price) -> int:
    return _check_int(price, "price", 0)


def _check_date(value, name: str) -> date:
    if not isinstance(value, date):
        raise TypeError(f"{name} must be date, got {type(value).__name__}")
    return value


def _to_decimal(amount) -> Decimal:
    if isinstance(amount, bool):
        raise TypeError("amount must be a number, not bool")
    if isinstance(amount, Decimal):
        d = amount
    elif isinstance(amount, int):
        d = Decimal(amount)
    elif isinstance(amount, float):
        d = Decimal(repr(amount))
    else:
        raise TypeError(f"amount must be a number, got {type(amount).__name__}")
    if not d.is_finite():
        raise ValueError("amount must be finite")
    if d < 0:
        raise ValueError("amount must be >= 0")
    return d


def _round_fraction(numerator: int, denominator: int) -> int:
    """對非負有理數 numerator/denominator 做 ROUND_HALF_UP（純整數運算）。"""
    return (2 * numerator + denominator) // (2 * denominator)


def _floor_price(price: int) -> int:
    """最低價 = ceil(price * FLOOR_PERCENT / 100)，整數運算。"""
    return -((-price * FLOOR_PERCENT) // 100)


def _check_dates(signup, event) -> int:
    _check_date(signup, "signup")
    _check_date(event, "event")
    if signup > event:
        raise ValueError("signup must not be after event")
    return (event - signup).days


def _check_group_size(group_size) -> int:
    return _check_int(group_size, "group_size", 1)


def _is_early_bird(days: int) -> bool:
    return days >= EARLY_BIRD_DAYS


def _is_group(group_size: int) -> bool:
    return group_size >= GROUP_MIN_SIZE


# ---------------------------------------------------------------- 公開函式

def normalize_code(raw: str) -> str:
    """回傳用來比對的優惠碼字串。"""
    if not isinstance(raw, str):
        raise TypeError(f"raw must be str, got {type(raw).__name__}")
    return unicodedata.normalize("NFKC", raw).strip().upper()


def is_code_valid(expires_on: date, now: datetime) -> bool:
    """優惠碼到期日為 expires_on，now 為 tz-aware 時間，回傳是否有效。"""
    if not isinstance(now, datetime):
        raise TypeError(f"now must be datetime, got {type(now).__name__}")
    _check_date(expires_on, "expires_on")
    if isinstance(expires_on, datetime):
        raise TypeError("expires_on must be date, not datetime")
    if now.tzinfo is None or now.utcoffset() is None:
        raise ValueError("now must be timezone-aware")
    return now.astimezone(TZ).date() <= expires_on


def early_bird_price(price: int, signup: date, event: date) -> int:
    """回傳套用早鳥規則後的每人價格（不符合就回原價）。"""
    _check_price(price)
    days = _check_dates(signup, event)
    if _is_early_bird(days):
        return _round_fraction(price * EARLY_BIRD_PERCENT, 100)
    return price


def group_price(price: int, group_size: int) -> int:
    """回傳套用團報規則後的每人價格（不符合就回原價）。"""
    _check_price(price)
    _check_group_size(group_size)
    if _is_group(group_size):
        return _round_fraction(price * GROUP_PERCENT, 100)
    return price


def final_price(price: int, signup: date, event: date, group_size: int) -> int:
    """回傳最終每人價格。"""
    _check_price(price)
    days = _check_dates(signup, event)
    _check_group_size(group_size)

    early = EARLY_BIRD_PERCENT if _is_early_bird(days) else 100
    group = GROUP_PERCENT if _is_group(group_size) else 100

    # 精確連乘，只取整一次
    rounded = _round_fraction(price * early * group, 100 * 100)
    return min(price, max(rounded, _floor_price(price)))


def can_redeem(times_used: int) -> bool:
    """優惠碼已被使用 times_used 次，回傳是否還能再用。"""
    _check_int(times_used, "times_used", 0)
    return times_used < REDEMPTION_LIMIT


def round_price(amount: float) -> int:
    """回傳取整後的金額（四捨五入，0.5 進位）。"""
    d = _to_decimal(amount)
    return int(d.quantize(Decimal(1), rounding=ROUND_HALF_UP))


def apply_floor(price: int, discounted: float) -> int:
    """原價 price、折後 discounted，回傳套用最低價限制後的金額。"""
    _check_price(price)
    rounded = round_price(discounted)
    return min(price, max(rounded, _floor_price(price)))
