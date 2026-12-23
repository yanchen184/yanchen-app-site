from datetime import date, datetime, timedelta, timezone
from decimal import Decimal, ROUND_HALF_UP, ROUND_CEILING

_TAIPEI = timezone(timedelta(hours=8))  # 台灣無日光節約時間，固定 UTC+8
_EARLY_BIRD_DAYS = 14
_EARLY_BIRD_RATE = Decimal("0.8")
_GROUP_MIN_SIZE = 3
_GROUP_DISCOUNT = 300
_MAX_REDEMPTIONS = 50
_FLOOR_RATE = Decimal("0.5")


def normalize_code(raw: str) -> str:
    """回傳用來比對的優惠碼字串（去除前後空白、轉大寫）。"""
    return raw.strip().upper()


def is_code_valid(expires_on: date, now: datetime) -> bool:
    """到期日當天台灣時間 23:59:59 前（含）有效。"""
    if now.tzinfo is None:
        # 無時區資訊時視為 UTC（伺服器時區）
        now = now.replace(tzinfo=timezone.utc)
    local_date = now.astimezone(_TAIPEI).date()
    return local_date <= expires_on


def round_price(amount: float) -> int:
    """四捨五入到十位數（個位數 5 進位）。"""
    d = Decimal(str(amount))
    tens = (d / Decimal(10)).quantize(Decimal("1"), rounding=ROUND_HALF_UP)
    return int(tens * 10)


def apply_floor(price: int, discounted: float) -> int:
    """折後價不得低於原價 50%，並取整到十位數。"""
    floor_value = Decimal(price) * _FLOOR_RATE
    d = Decimal(str(discounted))
    if d < floor_value:
        d = floor_value
    result = round_price(d)
    if Decimal(result) < floor_value:
        # 四捨五入後仍不可低於下限，向上取到十位
        result = int((floor_value / Decimal(10)).to_integral_value(rounding=ROUND_CEILING) * 10)
    return result


def early_bird_price(price: int, signup: date, event: date) -> int:
    """開課前 14 天（含）以前報名打 8 折，否則原價。"""
    if (event - signup).days >= _EARLY_BIRD_DAYS:
        return apply_floor(price, Decimal(price) * _EARLY_BIRD_RATE)
    return price


def group_price(price: int, group_size: int) -> int:
    """3 人以上每人折 300 元，否則原價。"""
    if group_size >= _GROUP_MIN_SIZE:
        return apply_floor(price, Decimal(price - _GROUP_DISCOUNT))
    return price


def final_price(price: int, signup: date, event: date, group_size: int) -> int:
    """早鳥與團報擇一，取對客人最划算（最低價）者。"""
    return min(
        early_bird_price(price, signup, event),
        group_price(price, group_size),
        price,
    )


def can_redeem(times_used: int) -> bool:
    """已使用未滿 50 次才可再使用。"""
    return times_used < _MAX_REDEMPTIONS
