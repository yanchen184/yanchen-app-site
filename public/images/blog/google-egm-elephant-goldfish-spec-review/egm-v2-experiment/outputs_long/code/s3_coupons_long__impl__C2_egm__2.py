from datetime import date, datetime, timedelta, timezone
from decimal import Decimal, ROUND_HALF_UP

try:
    from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

    try:
        _TAIPEI = ZoneInfo("Asia/Taipei")
    except ZoneInfoNotFoundError:
        # 系統缺少 tzdata 時的備援；台灣目前沒有日光節約時間，固定 UTC+8。
        _TAIPEI = timezone(timedelta(hours=8))
except ImportError:  # pragma: no cover
    _TAIPEI = timezone(timedelta(hours=8))

MAX_REDEMPTIONS = 50
EARLY_BIRD_DAYS = 14
EARLY_BIRD_RATE = Decimal("0.8")
GROUP_MIN_SIZE = 3
GROUP_DISCOUNT = 300
FLOOR_RATE = Decimal("0.5")


def _to_decimal(value) -> Decimal:
    if isinstance(value, Decimal):
        return value
    if isinstance(value, float):
        return Decimal(str(value))
    return Decimal(value)


def _check_price(price: int) -> None:
    if price < 0:
        raise ValueError("你輸入的價格不可為負數")


def normalize_code(raw: str) -> str:
    """去除前後空白並轉大寫，回傳用來比對的優惠碼字串。"""
    return raw.strip().upper()


def is_code_valid(expires_on: date, now: datetime) -> bool:
    """到期日當天（台灣時間 23:59:59 前）仍有效；now 為 naive 時拋 ValueError。"""
    if now.tzinfo is None or now.tzinfo.utcoffset(now) is None:
        raise ValueError("你輸入的時間缺少時區資訊")
    return now.astimezone(_TAIPEI).date() <= expires_on


def round_price(amount: float) -> int:
    """取整到十位數，個位數 5 進位（ROUND_HALF_UP）。"""
    value = _to_decimal(amount) / Decimal(10)
    return int(value.quantize(Decimal(1), rounding=ROUND_HALF_UP)) * 10


def early_bird_price(price: int, signup: date, event: date) -> int:
    """開課前 14 天（含）以前報名打 8 折並取整，否則回原價。"""
    _check_price(price)
    if (event - signup).days >= EARLY_BIRD_DAYS:
        return round_price(Decimal(price) * EARLY_BIRD_RATE)
    return price


def group_price(price: int, group_size: int) -> int:
    """group_size >= 3 時每人折 300 元，否則回原價；不套用最低價。"""
    _check_price(price)
    if group_size < 1:
        raise ValueError("你輸入的報名人數必須至少為 1 人")
    if group_size >= GROUP_MIN_SIZE:
        return price - GROUP_DISCOUNT
    return price


def can_redeem(times_used: int) -> bool:
    """優惠碼已使用次數小於 50 才可再使用。"""
    if times_used < 0:
        raise ValueError("你輸入的使用次數不可為負數")
    return times_used < MAX_REDEMPTIONS


def apply_floor(price: int, discounted: float) -> int:
    """折後價不低於原價 50%，並完成取整。"""
    _check_price(price)
    floor = Decimal(price) * FLOOR_RATE
    return round_price(max(_to_decimal(discounted), floor))


def final_price(price: int, signup: date, event: date, group_size: int) -> int:
    """早鳥與團報擇一取較低者，再套用最低價與取整，回傳每人價格。"""
    _check_price(price)
    early = early_bird_price(price, signup, event)
    group = group_price(price, group_size)
    best = min(early, group)
    return apply_floor(price, best)
