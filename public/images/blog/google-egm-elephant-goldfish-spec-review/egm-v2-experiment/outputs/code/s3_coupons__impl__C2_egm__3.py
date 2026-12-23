from datetime import date, datetime, timedelta, timezone
from decimal import Decimal, ROUND_HALF_UP

# 台灣無日光節約時間，固定 UTC+8，避免 Windows 缺少 tzdata 時 zoneinfo 失效。
_TAIPEI = timezone(timedelta(hours=8), "Asia/Taipei")

_EARLY_BIRD_DAYS = 14
_EARLY_BIRD_RATE = Decimal("0.8")
_GROUP_MIN_SIZE = 3
_GROUP_DISCOUNT = 300
_REDEEM_LIMIT = 50
_FLOOR_RATE = Decimal("0.5")


def _validate_price(price: int) -> None:
    if price < 0:
        raise ValueError("price must be >= 0")


def normalize_code(raw: str) -> str:
    """去除前後空白並轉大寫，回傳用來比對的優惠碼字串。"""
    return raw.strip().upper()


def is_code_valid(expires_on: date, now: datetime) -> bool:
    """now 轉為 Asia/Taipei 後，日期 <= expires_on 即有效。naive 拋 ValueError。"""
    if now.tzinfo is None or now.utcoffset() is None:
        raise ValueError("now must be timezone-aware")
    local_date = now.astimezone(_TAIPEI).date()
    return local_date <= expires_on


def round_price(amount: float) -> int:
    """取整到十位數，個位數 5 進位（half up）。"""
    d = Decimal(str(amount))
    tens = (d / Decimal(10)).quantize(Decimal(1), rounding=ROUND_HALF_UP)
    return int(tens * 10)


def early_bird_price(price: int, signup: date, event: date) -> int:
    """開課日前 14 天（含）以前報名打 8 折並取整；不符合就回原價。"""
    _validate_price(price)
    if (event - signup).days >= _EARLY_BIRD_DAYS:
        return round_price(Decimal(price) * _EARLY_BIRD_RATE)
    return price


def group_price(price: int, group_size: int) -> int:
    """3 人以上每人折 300 元；不符合就回原價。"""
    _validate_price(price)
    if group_size < 0:
        raise ValueError("group_size must be >= 0")
    if group_size >= _GROUP_MIN_SIZE:
        return price - _GROUP_DISCOUNT
    return price


def apply_floor(price: int, discounted: float) -> int:
    """折後價不低於原價的 50%；回傳 round_price(max(discounted, price * 0.5))。"""
    floor = Decimal(price) * _FLOOR_RATE
    value = max(Decimal(str(discounted)), floor)
    return round_price(value)


def final_price(price: int, signup: date, event: date, group_size: int) -> int:
    """早鳥與團報擇一（取較低價，不疊加），再套用最低價限制。"""
    _validate_price(price)
    if group_size < 0:
        raise ValueError("group_size must be >= 0")
    e = early_bird_price(price, signup, event)
    g = group_price(price, group_size)
    discounted = min(e, g)
    return apply_floor(price, discounted)


def can_redeem(times_used: int) -> bool:
    """每個優惠碼上限 50 次；times_used < 50 才回傳 True。"""
    return times_used < _REDEEM_LIMIT
