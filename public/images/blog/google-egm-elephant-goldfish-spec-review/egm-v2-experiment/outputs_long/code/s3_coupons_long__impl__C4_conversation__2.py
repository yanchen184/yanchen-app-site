from datetime import date, datetime, timedelta, timezone
from decimal import Decimal, ROUND_HALF_UP

# 台灣沒有日光節約時間，固定 UTC+8，避免 Windows 環境缺少 tzdata
_TAIPEI = timezone(timedelta(hours=8), "Asia/Taipei")

EARLY_BIRD_DAYS = 14
EARLY_BIRD_RATE = Decimal("0.8")
GROUP_MIN_SIZE = 3
GROUP_DISCOUNT = 300
MAX_REDEEM = 50
FLOOR_RATE = Decimal("0.5")


def normalize_code(raw: str) -> str:
    """回傳用來比對的優惠碼字串（去除前後空白、轉大寫）。"""
    if raw is None:
        return ""
    return str(raw).strip().upper()


def is_code_valid(expires_on: date, now: datetime) -> bool:
    """到期日當天台灣時間 23:59:59 前（含）有效。"""
    if now.tzinfo is None:
        now = now.replace(tzinfo=timezone.utc)
    local = now.astimezone(_TAIPEI)
    return local.date() <= expires_on


def round_price(amount: float) -> int:
    """四捨五入到十位數（個位數 5 進位）。"""
    value = amount if isinstance(amount, Decimal) else Decimal(repr(amount))
    tens = (value / 10).quantize(Decimal("1"), rounding=ROUND_HALF_UP)
    return int(tens * 10)


def apply_floor(price: int, discounted: float) -> int:
    """折後價不得低於原價 50%，並取整。"""
    d = discounted if isinstance(discounted, Decimal) else Decimal(repr(discounted))
    floor = Decimal(price) * FLOOR_RATE
    if d < floor:
        d = floor
    return max(round_price(d), 0)


def early_bird_price(price: int, signup: date, event: date) -> int:
    """開課前 14 天（含）以前報名打 8 折，否則回原價。"""
    if (event - signup).days >= EARLY_BIRD_DAYS:
        return apply_floor(price, Decimal(price) * EARLY_BIRD_RATE)
    return price


def group_price(price: int, group_size: int) -> int:
    """3 人以上每人折 300 元，否則回原價。"""
    if group_size >= GROUP_MIN_SIZE:
        return apply_floor(price, Decimal(price - GROUP_DISCOUNT))
    return price


def final_price(price: int, signup: date, event: date, group_size: int) -> int:
    """早鳥與團報擇一，取對客人最划算者。"""
    early = early_bird_price(price, signup, event)
    group = group_price(price, group_size)
    return apply_floor(price, Decimal(min(early, group, price)))


def can_redeem(times_used: int) -> bool:
    """已使用 50 次就不能再用。"""
    return times_used < MAX_REDEEM
