"""課程報名優惠計價模組。

只使用標準函式庫。金額單位為新台幣元（int）。
業務日曆日以 Asia/Taipei（UTC+8）為準。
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

_PERCENT_BASE = 100


# ---------------------------------------------------------------- 驗證輔助

def _check_int(value, name: str) -> int:
    if isinstance(value, bool) or not isinstance(value, int):
        raise TypeError(f"{name} must be int, got {type(value).__name__}")
    return value


def _check_price(price) -> int:
    _check_int(price, "price")
    if price < 0:
        raise ValueError("price must be >= 0")
    return price


def _check_date(value, name: str) -> date:
    if isinstance(value, datetime) or not isinstance(value, date):
        raise TypeError(f"{name} must be date, got {type(value).__name__}")
    return value


def _check_group_size(group_size) -> int:
    _check_int(group_size, "group_size")
    if group_size <= 0:
        raise ValueError("group_size must be > 0")
    return group_size


def _check_dates(signup, event) -> None:
    _check_date(signup, "signup")
    _check_date(event, "event")
    if signup > event:
        raise ValueError("signup must not be after event")


def _round_ratio(numerator: int, denominator: int) -> int:
    """非負整數比值，四捨五入（0.5 進位）。"""
    return (2 * numerator + denominator) // (2 * denominator)


def _floor_price(price: int) -> int:
    """最低價：ceil(price * FLOOR_PERCENT / 100)，整數運算。"""
    return (price * FLOOR_PERCENT + _PERCENT_BASE - 1) // _PERCENT_BASE


def _is_early_bird(signup: date, event: date) -> bool:
    return (event - signup).days >= EARLY_BIRD_DAYS


# ---------------------------------------------------------------- 公開函式

def normalize_code(raw: str) -> str:
    """回傳用來比對的優惠碼字串。"""
    if not isinstance(raw, str):
        raise TypeError(f"raw must be str, got {type(raw).__name__}")
    return unicodedata.normalize("NFKC", raw).strip().upper()


def is_code_valid(expires_on: date, now: datetime) -> bool:
    """優惠碼到期日為 expires_on，now 為 tz-aware 時間，回傳是否有效。"""
    _check_date(expires_on, "expires_on")
    if not isinstance(now, datetime):
        raise TypeError(f"now must be datetime, got {type(now).__name__}")
    if now.tzinfo is None or now.utcoffset() is None:
        raise ValueError("now must be timezone-aware")
    return now.astimezone(TZ).date() <= expires_on


def early_bird_price(price: int, signup: date, event: date) -> int:
    """回傳套用早鳥規則後的每人價格（不符合就回原價）。"""
    _check_price(price)
    _check_dates(signup, event)
    if _is_early_bird(signup, event):
        return _round_ratio(price * EARLY_BIRD_PERCENT, _PERCENT_BASE)
    return price


def group_price(price: int, group_size: int) -> int:
    """回傳套用團報規則後的每人價格（不符合就回原價）。"""
    _check_price(price)
    _check_group_size(group_size)
    if group_size >= GROUP_MIN_SIZE:
        return _round_ratio(price * GROUP_PERCENT, _PERCENT_BASE)
    return price


def final_price(price: int, signup: date, event: date, group_size: int) -> int:
    """回傳最終每人價格。精確連乘後取整一次，再套用最低價。"""
    _check_price(price)
    _check_dates(signup, event)
    _check_group_size(group_size)

    early = EARLY_BIRD_PERCENT if _is_early_bird(signup, event) else _PERCENT_BASE
    group = GROUP_PERCENT if group_size >= GROUP_MIN_SIZE else _PERCENT_BASE

    rounded = _round_ratio(price * early * group, _PERCENT_BASE * _PERCENT_BASE)
    return apply_floor(price, rounded)


def can_redeem(times_used: int) -> bool:
    """優惠碼已被使用 times_used 次，回傳是否還能再用。"""
    _check_int(times_used, "times_used")
    if times_used < 0:
        raise ValueError("times_used must be >= 0")
    return times_used < REDEMPTION_LIMIT


def round_price(amount: float) -> int:
    """四捨五入（0.5 進位）回傳整數金額。"""
    if isinstance(amount, bool) or not isinstance(amount, (int, float, Decimal)):
        raise TypeError(f"amount must be a number, got {type(amount).__name__}")
    if isinstance(amount, float):
        dec = Decimal(repr(amount))
    elif isinstance(amount, Decimal):
        dec = amount
    else:
        dec = Decimal(amount)
    if not dec.is_finite():
        raise ValueError("amount must be finite")
    if dec < 0:
        raise ValueError("amount must be >= 0")
    return int(dec.to_integral_value(rounding=ROUND_HALF_UP))


def apply_floor(price: int, discounted: float) -> int:
    """套用最低價限制，且不超過原價。"""
    _check_price(price)
    rounded = round_price(discounted)  # 負數、nan、inf 會在此拋 ValueError
    return min(price, max(rounded, _floor_price(price)))
