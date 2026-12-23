from datetime import date, datetime
from fractions import Fraction
from math import floor
from zoneinfo import ZoneInfo

_TAIPEI = ZoneInfo("Asia/Taipei")
_MAX_REDEEM = 50
_EARLY_BIRD_DAYS = 14
_GROUP_MIN_SIZE = 3
_GROUP_DISCOUNT = 300


def _to_fraction(value) -> Fraction:
    """Convert int/float/Fraction to an exact Fraction (floats via their repr)."""
    if isinstance(value, Fraction):
        return value
    if isinstance(value, int):
        return Fraction(value)
    return Fraction(str(value))


def _round_half_up(value: Fraction) -> int:
    """Round a Fraction to the nearest integer, halves going up."""
    return floor(value + Fraction(1, 2))


def _early_bird_exact(price: int, signup: date, event: date) -> Fraction:
    if (event - signup).days >= _EARLY_BIRD_DAYS:
        return Fraction(price) * Fraction(4, 5)
    return Fraction(price)


def _group_exact(price: int, group_size: int) -> Fraction:
    if group_size >= _GROUP_MIN_SIZE:
        return Fraction(max(price - _GROUP_DISCOUNT, 0))
    return Fraction(price)


def normalize_code(raw: str) -> str:
    """回傳用來比對的優惠碼字串。（strip 後轉大寫）"""
    return raw.strip().upper()


def is_code_valid(expires_on: date, now: datetime) -> bool:
    """now 轉為 Asia/Taipei 後，日期 <= expires_on 即有效。naive 則拋 ValueError。"""
    if now.tzinfo is None or now.tzinfo.utcoffset(now) is None:
        raise ValueError("now must be a timezone-aware datetime")
    return now.astimezone(_TAIPEI).date() <= expires_on


def early_bird_price(price: int, signup: date, event: date) -> int:
    """(event - signup).days >= 14 時為 8 折，否則原價。"""
    return _round_half_up(_early_bird_exact(price, signup, event))


def group_price(price: int, group_size: int) -> int:
    """group_size >= 3 時每人折 300，否則原價。"""
    return _round_half_up(_group_exact(price, group_size))


def can_redeem(times_used: int) -> bool:
    """times_used < 50 才可再使用。"""
    return times_used < _MAX_REDEEM


def round_price(amount: float) -> int:
    """四捨五入到十位數（個位 5 進位，round half up）；金額不為負。"""
    value = _to_fraction(amount)
    if value <= 0:
        return 0
    return floor(value / 10 + Fraction(1, 2)) * 10


def apply_floor(price: int, discounted: float) -> int:
    """折後價不低於原價 50%，結果取整為 int。"""
    floor_value = Fraction(price) / 2
    value = _to_fraction(discounted)
    if value < floor_value:
        value = floor_value
    return round_price(value)


def final_price(price: int, signup: date, event: date, group_size: int) -> int:
    """早鳥與團報擇優（取較低者，不疊加），再套用 50% 下限與取整。"""
    early = _early_bird_exact(price, signup, event)
    group = _group_exact(price, group_size)
    discounted = min(early, group)
    return int(apply_floor(price, discounted))
