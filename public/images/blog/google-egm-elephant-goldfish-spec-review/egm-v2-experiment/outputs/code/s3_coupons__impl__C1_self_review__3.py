from datetime import date, datetime
from decimal import Decimal, ROUND_HALF_UP
from zoneinfo import ZoneInfo

_TAIPEI = ZoneInfo("Asia/Taipei")
_MAX_REDEEM = 50
_EARLY_BIRD_DAYS = 14
_EARLY_BIRD_RATE = Decimal("0.8")
_GROUP_MIN_SIZE = 3
_GROUP_DISCOUNT = 300
_FLOOR_RATE = Decimal("0.5")


def _to_decimal(amount) -> Decimal:
    if isinstance(amount, Decimal):
        return amount
    if isinstance(amount, int):
        return Decimal(amount)
    # 經由 str 轉換，避免浮點二進位誤差（例如 0.1 + 0.2）
    return Decimal(str(amount))


def normalize_code(raw: str) -> str:
    """回傳用來比對的優惠碼字串（strip 後轉大寫）。"""
    return raw.strip().upper()


def is_code_valid(expires_on: date, now: datetime) -> bool:
    """now 轉為 Asia/Taipei 後，日期 <= expires_on 即有效。"""
    if now.tzinfo is None or now.tzinfo.utcoffset(now) is None:
        raise ValueError("now must be a timezone-aware datetime")
    now_taipei = now.astimezone(_TAIPEI)
    return now_taipei.date() <= expires_on


def _early_bird_exact(price: int, signup: date, event: date) -> Decimal:
    p = Decimal(price)
    if (event - signup).days >= _EARLY_BIRD_DAYS:
        return p * _EARLY_BIRD_RATE
    return p


def _group_exact(price: int, group_size: int) -> Decimal:
    p = Decimal(price)
    if group_size >= _GROUP_MIN_SIZE:
        return max(p - _GROUP_DISCOUNT, Decimal(0))
    return p


def round_price(amount: float) -> int:
    """四捨五入到十位數（個位 5 進位，round half up）；金額不為負。"""
    d = _to_decimal(amount)
    if d < 0:
        d = Decimal(0)
    tens = (d / 10).quantize(Decimal(1), rounding=ROUND_HALF_UP)
    return int(tens * 10)


def early_bird_price(price: int, signup: date, event: date) -> int:
    """(event - signup).days >= 14 時為 8 折，否則原價。"""
    if (event - signup).days >= _EARLY_BIRD_DAYS:
        return round_price(_early_bird_exact(price, signup, event))
    return price


def group_price(price: int, group_size: int) -> int:
    """group_size >= 3 時每人折 300，否則原價。"""
    if group_size >= _GROUP_MIN_SIZE:
        return int(_group_exact(price, group_size))
    return price


def apply_floor(price: int, discounted: float) -> int:
    """折後價不得低於原價 50%，並取整為 int。"""
    floor = Decimal(price) * _FLOOR_RATE
    d = _to_decimal(discounted)
    result = floor if d < floor else d
    return round_price(result)


def final_price(price: int, signup: date, event: date, group_size: int) -> int:
    """早鳥與團報擇優（取較低者、不疊加），再套用 50% 下限與取整。"""
    early = _early_bird_exact(price, signup, event)
    group = _group_exact(price, group_size)
    discounted = min(early, group)
    return int(apply_floor(price, discounted))


def can_redeem(times_used: int) -> bool:
    """times_used < 50 才可再使用。"""
    return times_used < _MAX_REDEEM
