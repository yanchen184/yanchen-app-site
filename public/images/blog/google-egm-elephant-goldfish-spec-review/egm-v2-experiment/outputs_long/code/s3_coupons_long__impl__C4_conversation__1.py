from datetime import date, datetime, timedelta, timezone
from decimal import Decimal, ROUND_HALF_UP

# 台灣時區固定 UTC+8、無日光節約時間，直接用固定位移，避免依賴 tzdata。
_TAIPEI = timezone(timedelta(hours=8))

EARLY_BIRD_DAYS = 14
EARLY_BIRD_RATE = Decimal("0.8")
GROUP_MIN_SIZE = 3
GROUP_DISCOUNT_PER_PERSON = 300
MAX_REDEMPTIONS = 50
MIN_PRICE_RATIO = Decimal("0.5")


def normalize_code(raw: str) -> str:
    """回傳用來比對的優惠碼字串（去前後空白、轉大寫）。"""
    if raw is None:
        return ""
    return raw.strip().upper()


def is_code_valid(expires_on: date, now: datetime) -> bool:
    """到期日當天台灣時間 23:59:59 前（含）有效。"""
    if now.tzinfo is None:
        # 伺服器為 UTC，無時區資訊時視為 UTC。
        now = now.replace(tzinfo=timezone.utc)
    local_now = now.astimezone(_TAIPEI)
    return local_now.date() <= expires_on


def round_price(amount: float) -> int:
    """四捨五入到十位數，個位數 5 進位（4444 -> 4440，4445 -> 4450）。"""
    d = Decimal(str(amount))
    tens = (d / Decimal(10)).quantize(Decimal("1"), rounding=ROUND_HALF_UP)
    return int(tens) * 10


def apply_floor(price: int, discounted: float) -> int:
    """折後價不得低於原價 50%，之後再取整；結果不會高於原價。"""
    minimum = Decimal(price) * MIN_PRICE_RATIO
    value = Decimal(str(discounted))
    if value < minimum:
        value = minimum
    result = round_price(value)  # type: ignore[arg-type]
    return min(result, price) if price >= 0 else result


def early_bird_price(price: int, signup: date, event: date) -> int:
    """開課前 14 天（含）以前報名打 8 折；不符合回原價。"""
    if (event - signup).days >= EARLY_BIRD_DAYS:
        return apply_floor(price, float(Decimal(price) * EARLY_BIRD_RATE))
    return price


def group_price(price: int, group_size: int) -> int:
    """同一筆報名 3 人以上，每人折 300 元；不符合回原價。"""
    if group_size >= GROUP_MIN_SIZE:
        return apply_floor(price, price - GROUP_DISCOUNT_PER_PERSON)
    return price


def final_price(price: int, signup: date, event: date, group_size: int) -> int:
    """早鳥與團報不可疊加，自動取對客人最便宜者。"""
    return min(
        early_bird_price(price, signup, event),
        group_price(price, group_size),
    )


def can_redeem(times_used: int) -> bool:
    """優惠碼最多使用 50 次，已用滿則不能再用。"""
    return times_used < MAX_REDEMPTIONS
