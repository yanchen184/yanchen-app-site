"""課程報名優惠計價模組。

包含優惠碼正規化、到期判斷、早鳥與團報優惠、最低價限制與金額取整。
僅使用標準函式庫。
"""

from datetime import date, datetime, timedelta, timezone
from decimal import ROUND_HALF_UP, Decimal
from fractions import Fraction
from math import floor

try:
    from zoneinfo import ZoneInfo

    _TAIPEI = ZoneInfo("Asia/Taipei")
except Exception:  # 系統缺少時區資料庫時，台灣無日光節約時間，固定 UTC+8 即可
    _TAIPEI = timezone(timedelta(hours=8))

EARLY_BIRD_DAYS = 14
EARLY_BIRD_RATE = Fraction(8, 10)
GROUP_MIN_SIZE = 3
GROUP_DISCOUNT = 300
MAX_REDEEM = 50
FLOOR_RATE = Fraction(1, 2)


def _check_price(price: int) -> None:
    if isinstance(price, bool) or not isinstance(price, int) or price < 0:
        raise ValueError("你輸入的原價必須是不小於 0 的整數")


def _round_to_ten(value: Fraction) -> int:
    """以 Fraction 精確計算，四捨五入（個位 5 進位）到十位數。"""
    return floor(value / 10 + Fraction(1, 2)) * 10


def _finalize(price: int, discounted: Fraction) -> int:
    """套用最低價限制與取整，並確保結果不低於原價 50%、不高於原價。"""
    minimum = Fraction(price) * FLOOR_RATE
    value = max(discounted, minimum)
    result = _round_to_ten(value)
    if result < minimum:  # 取整後掉到下限以下，進位到下一個十位數
        result += 10
    return min(result, price)


def normalize_code(raw: str) -> str:
    """去除前後空白並轉大寫，回傳用來比對的優惠碼字串。"""
    if not isinstance(raw, str):
        raise ValueError("你輸入的優惠碼必須是文字")
    return raw.strip().upper()


def is_code_valid(expires_on: date, now: datetime) -> bool:
    """優惠碼到期日為 expires_on，now 為 tz-aware 時間。
    now 換算為 Asia/Taipei 後，日期 <= expires_on 即有效。"""
    if now.tzinfo is None or now.utcoffset() is None:
        raise ValueError("你提供的時間必須包含時區資訊")
    return now.astimezone(_TAIPEI).date() <= expires_on


def early_bird_price(price: int, signup: date, event: date) -> int:
    """開課日前 14 天（含）以前報名打 8 折；不符合就回原價。"""
    _check_price(price)
    if (event - signup).days >= EARLY_BIRD_DAYS:
        return _finalize(price, Fraction(price) * EARLY_BIRD_RATE)
    return price


def group_price(price: int, group_size: int) -> int:
    """group_size >= 3 每人折 300 元；不符合就回原價。"""
    _check_price(price)
    if group_size >= GROUP_MIN_SIZE:
        return _finalize(price, Fraction(price - GROUP_DISCOUNT))
    return price


def final_price(price: int, signup: date, event: date, group_size: int) -> int:
    """早鳥與團報擇優（不疊加），套用最低價與取整，回傳最終每人價格。"""
    _check_price(price)
    candidates = [
        early_bird_price(price, signup, event),
        group_price(price, group_size),
    ]
    return min(candidates + [price])


def can_redeem(times_used: int) -> bool:
    """優惠碼已被使用 times_used 次；少於 50 次回傳 True。"""
    if times_used < 0:
        raise ValueError("你輸入的使用次數不可為負數")
    return times_used < MAX_REDEEM


def round_price(amount: float) -> int:
    """四捨五入到十位數（個位 5 進位），回傳整數。"""
    value = Decimal(str(amount)) / 10
    return int(value.quantize(Decimal("1"), rounding=ROUND_HALF_UP)) * 10


def apply_floor(price: int, discounted: float) -> int:
    """折後價不低於原價 price 的 50%，回傳套用最低價限制後的金額。"""
    _check_price(price)
    minimum = Fraction(price) * FLOOR_RATE
    value = Fraction(Decimal(str(discounted)))
    if value < minimum:
        value = minimum
    # 回傳整數元；原價 50% 非整數時向上取整，確保不低於下限
    result = floor(value)
    if result < value and value == minimum:
        result += 1
    elif result < value:
        result = floor(value + Fraction(1, 2))
    return result
