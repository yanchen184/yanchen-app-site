from datetime import date, datetime, timedelta, timezone
from decimal import Decimal, ROUND_HALF_UP

try:
    from zoneinfo import ZoneInfo
    _TAIPEI = ZoneInfo("Asia/Taipei")
except Exception:  # tzdata 不可用時，台灣無日光節約時間，固定 UTC+8
    _TAIPEI = timezone(timedelta(hours=8))

MAX_REDEMPTIONS = 50
EARLY_BIRD_DAYS = 14
EARLY_BIRD_RATE = Decimal("0.8")
GROUP_MIN_SIZE = 3
GROUP_DISCOUNT = 300
FLOOR_RATE = Decimal("0.5")


def normalize_code(raw: str) -> str:
    """回傳用來比對的優惠碼字串：去前後空白並轉大寫。"""
    if raw is None:
        return ""
    return str(raw).strip().upper()


def is_code_valid(expires_on: date, now: datetime) -> bool:
    """到期日當天台灣時間 23:59:59 前（含）有效。"""
    if now.tzinfo is None:
        now = now.replace(tzinfo=timezone.utc)
    local = now.astimezone(_TAIPEI)
    if isinstance(expires_on, datetime):
        expires_on = expires_on.date()
    # 台灣時間的日期不晚於到期日即有效（當天 23:59:59.999999 以前皆算）
    return local.date() <= expires_on


def _round_dec(amount) -> int:
    d = Decimal(str(amount)) if not isinstance(amount, Decimal) else amount
    # 四捨五入到十位數，個位 5 進位
    return int((d / 10).quantize(Decimal("1"), rounding=ROUND_HALF_UP)) * 10


def round_price(amount: float) -> int:
    """四捨五入到十位數（個位數 5 進位）。4444 → 4440，4445 → 4450。"""
    return _round_dec(amount)


def _early_bird_raw(price: int, signup: date, event: date) -> Decimal:
    p = Decimal(price)
    if (event - signup).days >= EARLY_BIRD_DAYS:
        return p * EARLY_BIRD_RATE
    return p


def _group_raw(price: int, group_size: int) -> Decimal:
    p = Decimal(price)
    if group_size >= GROUP_MIN_SIZE:
        return p - GROUP_DISCOUNT
    return p


def _floor_dec(price: int, discounted) -> Decimal:
    p = Decimal(price)
    d = Decimal(str(discounted)) if not isinstance(discounted, Decimal) else discounted
    return max(d, p * FLOOR_RATE)


def apply_floor(price: int, discounted: float) -> int:
    """折後價不低於原價 50%，低於以原價 50% 計。"""
    return _round_dec(_floor_dec(price, discounted))


def early_bird_price(price: int, signup: date, event: date) -> int:
    """開課日前 14 天（含）以前報名打 8 折；不符合回原價。"""
    if (event - signup).days < EARLY_BIRD_DAYS:
        return price
    return apply_floor(price, _early_bird_raw(price, signup, event))


def group_price(price: int, group_size: int) -> int:
    """3 人以上每人折 300 元；不符合回原價。"""
    if group_size < GROUP_MIN_SIZE:
        return price
    return apply_floor(price, _group_raw(price, group_size))


def final_price(price: int, signup: date, event: date, group_size: int) -> int:
    """早鳥與團報擇一，取對客人最划算（最低）者。"""
    candidates = [price]
    if (event - signup).days >= EARLY_BIRD_DAYS:
        candidates.append(early_bird_price(price, signup, event))
    if group_size >= GROUP_MIN_SIZE:
        candidates.append(group_price(price, group_size))
    return min(candidates)


def can_redeem(times_used: int) -> bool:
    """已使用 50 次就不能再用。"""
    return times_used < MAX_REDEMPTIONS
