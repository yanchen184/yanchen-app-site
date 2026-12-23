"""課程報名優惠計價模組。

純函式，不讀寫資料庫、不保存狀態。金額單位為新台幣整數元（含稅），
函式回傳的是每人價格。
"""

import unicodedata
from datetime import date, datetime, timedelta, timezone
from decimal import ROUND_HALF_UP, Decimal

BUSINESS_TZ = timezone(timedelta(hours=8))
EARLY_BIRD_DAYS = 21
EARLY_BIRD_RATE = 0.8
GROUP_MIN_SIZE = 3
GROUP_DISCOUNT = 200
CODE_MAX_USES = 100
FLOOR_RATE = 0.5


def _check_price(price: int) -> None:
    if isinstance(price, bool) or not isinstance(price, int):
        raise TypeError("price must be an int")
    if price < 0:
        raise ValueError("price must be >= 0")


def normalize_code(raw: str) -> str:
    """回傳用來比對的優惠碼字串。"""
    if not isinstance(raw, str):
        raise TypeError("raw must be a str")
    text = unicodedata.normalize("NFKC", raw)
    text = "".join(ch for ch in text if not ch.isspace())
    text = text.replace("-", "").replace("_", "")
    return text.upper()


def is_code_valid(expires_on: date, now: datetime) -> bool:
    """優惠碼到期日為 expires_on，now 為 tz-aware 時間，回傳是否有效。"""
    if now.tzinfo is None or now.utcoffset() is None:
        raise ValueError("now must be timezone-aware")
    return now.astimezone(BUSINESS_TZ).date() <= expires_on


def early_bird_price(price: int, signup: date, event: date) -> int:
    """回傳套用早鳥規則後的每人價格（不符合就回原價）。"""
    _check_price(price)
    if (event - signup).days >= EARLY_BIRD_DAYS:
        # price * 0.8 以整數運算 ROUND_HALF_UP，避免浮點誤差
        return (price * 8 + 5) // 10
    return price


def group_price(price: int, group_size: int) -> int:
    """回傳套用團報規則後的每人價格（不符合就回原價）。"""
    _check_price(price)
    if isinstance(group_size, bool) or not isinstance(group_size, int):
        raise TypeError("group_size must be an int")
    if group_size < 1:
        raise ValueError("group_size must be >= 1")
    if group_size >= GROUP_MIN_SIZE:
        return max(price - GROUP_DISCOUNT, 0)
    return price


def final_price(price: int, signup: date, event: date, group_size: int) -> int:
    """回傳最終每人價格。"""
    p1 = early_bird_price(price, signup, event)
    p2 = group_price(p1, group_size)
    return apply_floor(price, p2)


def can_redeem(times_used: int) -> bool:
    """優惠碼已被使用 times_used 次，回傳是否還能再用。"""
    if isinstance(times_used, bool) or not isinstance(times_used, int):
        raise TypeError("times_used must be an int")
    if times_used < 0:
        raise ValueError("times_used must be >= 0")
    return times_used < CODE_MAX_USES


def round_price(amount: float) -> int:
    """回傳取整後的金額（ROUND_HALF_UP，0.5 遠離 0 進位）。"""
    if isinstance(amount, bool) or not isinstance(amount, (int, float, Decimal)):
        raise TypeError("amount must be a number")
    value = Decimal(str(amount))
    if value.is_nan() or value.is_infinite():
        raise ValueError("amount must be finite")
    return int(value.quantize(Decimal("1"), rounding=ROUND_HALF_UP))


def apply_floor(price: int, discounted: float) -> int:
    """原價 price、折後 discounted，回傳套用最低價限制後的金額。"""
    _check_price(price)
    # 等同 round_price(price * FLOOR_RATE)，以整數運算避免浮點誤差
    floor = (price + 1) // 2
    return max(round_price(discounted), floor)
