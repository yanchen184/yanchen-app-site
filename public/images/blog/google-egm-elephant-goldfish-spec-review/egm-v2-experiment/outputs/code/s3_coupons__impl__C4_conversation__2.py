from datetime import date, datetime, timedelta, timezone
from decimal import Decimal, ROUND_HALF_UP

_TAIPEI = timezone(timedelta(hours=8))  # 台灣無日光節約時間，固定 UTC+8
_EARLY_BIRD_DAYS = 14
_EARLY_BIRD_NUM, _EARLY_BIRD_DEN = 8, 10  # 8 折
_GROUP_MIN_SIZE = 3
_GROUP_DISCOUNT = 300
_MAX_REDEEM = 50
_FLOOR_RATIO = Decimal("0.5")


def normalize_code(raw: str) -> str:
    """回傳用來比對的優惠碼字串（去前後空白、轉大寫）。"""
    return (raw or "").strip().upper()


def is_code_valid(expires_on: date, now: datetime) -> bool:
    """到期日當天台灣時間 23:59:59 前（含）有效。"""
    if now.tzinfo is None:
        now = now.replace(tzinfo=timezone.utc)  # 伺服器為 UTC
    local = now.astimezone(_TAIPEI)
    return local.date() <= expires_on


def round_price(amount: float) -> int:
    """四捨五入到十位數，個位數 5 進位。"""
    d = Decimal(repr(amount)) if isinstance(amount, float) else Decimal(amount)
    return int((d / 10).quantize(Decimal("1"), rounding=ROUND_HALF_UP) * 10)


def apply_floor(price: int, discounted: float) -> int:
    """折後價不得低於原價 50%，並取整到十位。"""
    floor = Decimal(price) * _FLOOR_RATIO
    value = Decimal(repr(discounted)) if isinstance(discounted, float) else Decimal(discounted)
    if value < floor:
        value = floor
    return round_price(float(value))


def _early_bird_raw(price: int, signup: date, event: date):
    if (event - signup).days >= _EARLY_BIRD_DAYS:
        return price * _EARLY_BIRD_NUM / _EARLY_BIRD_DEN
    return None


def _group_raw(price: int, group_size: int):
    if group_size >= _GROUP_MIN_SIZE:
        return price - _GROUP_DISCOUNT
    return None


def early_bird_price(price: int, signup: date, event: date) -> int:
    raw = _early_bird_raw(price, signup, event)
    if raw is None:
        return price
    return apply_floor(price, raw)


def group_price(price: int, group_size: int) -> int:
    raw = _group_raw(price, group_size)
    if raw is None:
        return price
    return apply_floor(price, raw)


def final_price(price: int, signup: date, event: date, group_size: int) -> int:
    """早鳥與團報擇一，取對客人最划算者（不疊加）。"""
    return min(
        price,
        early_bird_price(price, signup, event),
        group_price(price, group_size),
    )


def can_redeem(times_used: int) -> bool:
    return times_used < _MAX_REDEEM
