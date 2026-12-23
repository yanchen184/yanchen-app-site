"""課程報名優惠計價模組。

純函式，不讀寫資料庫、不保存狀態。優惠碼的存在性查詢與使用次數的
計次／扣減由呼叫端負責。金額單位為新台幣整數元（含稅），回傳值為每人價格。
"""

import math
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


def _check_int(value, name: str) -> None:
    if isinstance(value, bool) or not isinstance(value, int):
        raise TypeError(f"{name} must be int, got {type(value).__name__}")


def _check_price(price) -> None:
    _check_int(price, "price")
    if price < 0:
        raise ValueError("price must be >= 0")


def normalize_code(raw: str) -> str:
    """回傳用來比對的優惠碼字串（NFKC、去空白、去 -/_、轉大寫）。"""
    if not isinstance(raw, str):
        raise TypeError(f"raw must be str, got {type(raw).__name__}")
    text = unicodedata.normalize("NFKC", raw)
    text = "".join(ch for ch in text if not ch.isspace())
    text = text.replace("-", "").replace("_", "")
    return text.upper()


def is_code_valid(expires_on: date, now: datetime) -> bool:
    """優惠碼在 expires_on 當天（業務時區）整天有效。"""
    if not isinstance(now, datetime):
        raise TypeError("now must be a datetime")
    if now.tzinfo is None or now.tzinfo.utcoffset(now) is None:
        raise ValueError("now must be timezone-aware")
    return now.astimezone(BUSINESS_TZ).date() <= expires_on


def early_bird_price(price: int, signup: date, event: date) -> int:
    """開課前 21 天（含）以前報名，價格 x 0.8（ROUND_HALF_UP）。"""
    _check_price(price)
    if (event - signup).days >= EARLY_BIRD_DAYS:
        # 0.8 = 8/10，以整數運算避免浮點誤差
        return (price * 8 + 5) // 10
    return price


def group_price(price: int, group_size: int) -> int:
    """團報人數 >= 3 時每人折 200 元，不得為負。"""
    _check_price(price)
    _check_int(group_size, "group_size")
    if group_size < 1:
        raise ValueError("group_size must be >= 1")
    if group_size >= GROUP_MIN_SIZE:
        return max(price - GROUP_DISCOUNT, 0)
    return price


def final_price(price: int, signup: date, event: date, group_size: int) -> int:
    """早鳥 -> 團報 -> 最低價（以原價計算）。"""
    p1 = early_bird_price(price, signup, event)
    p2 = group_price(p1, group_size)
    return apply_floor(price, p2)


def can_redeem(times_used: int) -> bool:
    """優惠碼是否還有名額（僅供預檢）。"""
    _check_int(times_used, "times_used")
    if times_used < 0:
        raise ValueError("times_used must be >= 0")
    return times_used < CODE_MAX_USES


def round_price(amount: float) -> int:
    """四捨五入，0.5 一律進位（遠離 0）。"""
    if isinstance(amount, bool):
        raise TypeError("amount must be a number")
    if isinstance(amount, float) and not math.isfinite(amount):
        raise ValueError("amount must be finite")
    dec = Decimal(str(amount))
    if not dec.is_finite():
        raise ValueError("amount must be finite")
    return int(dec.quantize(Decimal("1"), rounding=ROUND_HALF_UP))


def apply_floor(price: int, discounted: float) -> int:
    """折後價不得低於原價的 50%（ROUND_HALF_UP）。"""
    _check_price(price)
    floor = (price + 1) // 2
    return max(round_price(discounted), floor)
