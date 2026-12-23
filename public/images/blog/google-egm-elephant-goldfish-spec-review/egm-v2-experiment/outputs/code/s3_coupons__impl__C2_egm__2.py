from datetime import date, datetime, timedelta, timezone
from decimal import Decimal, ROUND_HALF_UP

try:
    from zoneinfo import ZoneInfo
    _TAIPEI = ZoneInfo("Asia/Taipei")
except Exception:  # tzdata 不存在時（例如 Windows），台灣無夏令時間，使用固定 UTC+8
    _TAIPEI = timezone(timedelta(hours=8))

EARLY_BIRD_DAYS = 14
EARLY_BIRD_RATE = Decimal("0.8")
GROUP_MIN_SIZE = 3
GROUP_DISCOUNT = 300
MAX_REDEEM = 50
FLOOR_RATE = Decimal("0.5")


def _to_decimal(amount) -> Decimal:
    return Decimal(str(amount))


def normalize_code(raw: str) -> str:
    """去除前後空白並轉大寫，回傳用來比對的優惠碼字串。"""
    return raw.strip().upper()


def is_code_valid(expires_on: date, now: datetime) -> bool:
    """now 轉為 Asia/Taipei 後，日期 <= expires_on 即有效。now 為 naive 時拋 ValueError。"""
    if now.tzinfo is None or now.tzinfo.utcoffset(now) is None:
        raise ValueError("now must be timezone-aware")
    local_date = now.astimezone(_TAIPEI).date()
    return local_date <= expires_on


def round_price(amount: float) -> int:
    """取整到十位數，個位數 5 進位（half up）。"""
    d = _to_decimal(amount) / Decimal(10)
    return int(d.quantize(Decimal("1"), rounding=ROUND_HALF_UP)) * 10


def early_bird_price(price: int, signup: date, event: date) -> int:
    """開課日前 14 天（含）以前報名打 8 折並取整；不符合就回原價。"""
    if price < 0:
        raise ValueError("price must be >= 0")
    if (event - signup).days >= EARLY_BIRD_DAYS:
        return round_price(_to_decimal(price) * EARLY_BIRD_RATE)
    return price


def group_price(price: int, group_size: int) -> int:
    """3 人以上每人折 300 元；不符合就回原價。"""
    if price < 0:
        raise ValueError("price must be >= 0")
    if group_size < 0:
        raise ValueError("group_size must be >= 0")
    if group_size >= GROUP_MIN_SIZE:
        return price - GROUP_DISCOUNT
    return price


def apply_floor(price: int, discounted: float) -> int:
    """折後價不低於原價的 50%；回傳 round_price(max(discounted, price * 0.5))。"""
    floor_value = _to_decimal(price) * FLOOR_RATE
    return round_price(max(_to_decimal(discounted), floor_value))


def final_price(price: int, signup: date, event: date, group_size: int) -> int:
    """早鳥與團報擇一（取較低價，不疊加），再套用最低價限制。"""
    if price < 0:
        raise ValueError("price must be >= 0")
    if group_size < 0:
        raise ValueError("group_size must be >= 0")
    e = early_bird_price(price, signup, event)
    g = group_price(price, group_size)
    discounted = min(e, g)
    return apply_floor(price, discounted)


def can_redeem(times_used: int) -> bool:
    """每個優惠碼上限 50 次；times_used < 50 才回傳 True。"""
    return times_used < MAX_REDEEM
