"""課程報名優惠計價模組。

純函式，不讀寫資料庫、不保存狀態。金額單位為新台幣整數元（含稅），
回傳值為每人價格。
"""

import math
import unicodedata
from datetime import date, datetime, timedelta, timezone
from decimal import Decimal, ROUND_HALF_UP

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
    s = unicodedata.normalize("NFKC", raw)
    s = "".join(ch for ch in s if not ch.isspace())
    s = s.replace("-", "").replace("_", "")
    return s.upper()


def is_code_valid(expires_on: date, now: datetime) -> bool:
    """優惠碼在 expires_on 當天（業務時區）整天有效。"""
    if now.tzinfo is None or now.tzinfo.utcoffset(now) is None:
        raise ValueError("now must be timezone-aware")
    return now.astimezone(BUSINESS_TZ).date() <= expires_on


def round_price(amount: float) -> int:
    """四捨五入（ROUND_HALF_UP），0.5 一律遠離 0 進位。"""
    if isinstance(amount, bool):
        raise TypeError("amount must be a number")
    if isinstance(amount, int):
        return amount
    if isinstance(amount, float):
        if math.isnan(amount) or math.isinf(amount):
            raise ValueError("amount must be finite")
    d = Decimal(str(amount))
    if not d.is_finite():
        raise ValueError("amount must be finite")
    return int(d.quantize(Decimal("1"), rounding=ROUND_HALF_UP))


def early_bird_price(price: int, signup: date, event: date) -> int:
    """開課前 21 天（含）以前報名，價格 × 0.8；否則回原價。"""
    _check_price(price)
    if (event - signup).days >= EARLY_BIRD_DAYS:
        # 等同 price * 0.8 做 ROUND_HALF_UP，以整數運算避免浮點誤差
        return (price * 8 + 5) // 10
    return price


def group_price(price: int, group_size: int) -> int:
    """group_size >= 3 時每人折 200 元，不得為負。"""
    _check_price(price)
    if isinstance(group_size, bool) or not isinstance(group_size, int):
        raise TypeError("group_size must be an int")
    if group_size < 1:
        raise ValueError("group_size must be >= 1")
    if group_size >= GROUP_MIN_SIZE:
        return max(price - GROUP_DISCOUNT, 0)
    return price


def apply_floor(price: int, discounted: float) -> int:
    """折後價不得低於原價的 50%（四捨五入）。"""
    _check_price(price)
    floor = (price + 1) // 2
    return max(round_price(discounted), floor)


def final_price(price: int, signup: date, event: date, group_size: int) -> int:
    """早鳥 → 團報 → 最低價，回傳最終每人價格。"""
    p1 = early_bird_price(price, signup, event)
    p2 = group_price(p1, group_size)
    return apply_floor(price, p2)


def can_redeem(times_used: int) -> bool:
    """優惠碼是否還有名額（僅供預檢）。"""
    if isinstance(times_used, bool) or not isinstance(times_used, int):
        raise TypeError("times_used must be an int")
    if times_used < 0:
        raise ValueError("times_used must be >= 0")
    return times_used < CODE_MAX_USES
