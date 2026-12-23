"""課程報名優惠計價模組。

包含優惠碼正規化、到期判斷、早鳥與團報優惠、使用上限、
最低價限制與金額取整。只使用標準函式庫。
"""

from datetime import date, datetime, timedelta, timezone
from decimal import ROUND_CEILING, ROUND_HALF_UP, Decimal
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

try:
    _TAIPEI = ZoneInfo("Asia/Taipei")
except ZoneInfoNotFoundError:  # 系統缺少時區資料庫時，台灣無夏令時間，固定 UTC+8
    _TAIPEI = timezone(timedelta(hours=8))

EARLY_BIRD_DAYS = 14
EARLY_BIRD_RATE = Decimal("0.8")
GROUP_MIN_SIZE = 3
GROUP_DISCOUNT = 300
MAX_REDEEM = 50
FLOOR_RATE = Decimal("0.5")
_TEN = Decimal("1E1")


def _to_decimal(value) -> Decimal:
    """將數值轉為 Decimal，避免浮點誤差。"""
    if isinstance(value, Decimal):
        return value
    if isinstance(value, float):
        return Decimal(str(value))
    return Decimal(value)


def _check_price(price: int) -> None:
    if price < 0:
        raise ValueError("你輸入的原價不可為負數")


def normalize_code(raw: str) -> str:
    """去除前後空白並轉大寫，回傳用來比對的優惠碼字串。"""
    if not isinstance(raw, str):
        raise TypeError("你輸入的優惠碼必須是文字")
    return raw.strip().upper()


def is_code_valid(expires_on: date, now: datetime) -> bool:
    """優惠碼到期日為 expires_on，now 為 tz-aware 時間。
    now 換算為 Asia/Taipei 後，日期 <= expires_on 即有效。"""
    if now.tzinfo is None or now.tzinfo.utcoffset(now) is None:
        raise ValueError("你提供的時間必須包含時區資訊")
    if isinstance(expires_on, datetime):
        expires_on = expires_on.date()
    return now.astimezone(_TAIPEI).date() <= expires_on


def round_price(amount: float) -> int:
    """四捨五入到十位數（個位 5 進位），回傳整數。"""
    value = _to_decimal(amount)
    return int(value.quantize(_TEN, rounding=ROUND_HALF_UP))


def apply_floor(price: int, discounted: float) -> int:
    """折後價不低於原價 price 的 50%，回傳套用最低價限制後的金額。

    若原價 50% 不是整數，下限無條件進位到整數，確保不會低於 50%。
    """
    _check_price(price)
    floor_amount = Decimal(price) * FLOOR_RATE
    value = _to_decimal(discounted)
    if value <= floor_amount:
        return int(floor_amount.to_integral_value(rounding=ROUND_CEILING))
    return int(value.to_integral_value(rounding=ROUND_HALF_UP))


def _finalize(price: int, discounted: Decimal) -> int:
    """套用最低價限制與取整；取整後若低於 50% 下限則進位到下一個十位。"""
    floor_amount = Decimal(price) * FLOOR_RATE
    floored = max(_to_decimal(discounted), floor_amount)
    rounded = round_price(floored)
    if Decimal(rounded) < floor_amount:
        rounded = int(
            (floor_amount / _TEN).to_integral_value(rounding=ROUND_CEILING) * _TEN
        )
    return rounded


def early_bird_price(price: int, signup: date, event: date) -> int:
    """開課日前 14 天（含）以前報名打 8 折；不符合就回原價。"""
    _check_price(price)
    if (event - signup).days >= EARLY_BIRD_DAYS:
        return _finalize(price, Decimal(price) * EARLY_BIRD_RATE)
    return price


def group_price(price: int, group_size: int) -> int:
    """group_size >= 3 每人折 300 元；不符合就回原價。"""
    _check_price(price)
    if group_size < 1:
        raise ValueError("你輸入的報名人數必須至少為 1 人")
    if group_size >= GROUP_MIN_SIZE:
        return _finalize(price, Decimal(price - GROUP_DISCOUNT))
    return price


def final_price(price: int, signup: date, event: date, group_size: int) -> int:
    """早鳥與團報擇優（不疊加），套用最低價與取整，回傳最終每人價格。"""
    _check_price(price)
    if group_size < 1:
        raise ValueError("你輸入的報名人數必須至少為 1 人")
    candidates = []
    if (event - signup).days >= EARLY_BIRD_DAYS:
        candidates.append(early_bird_price(price, signup, event))
    if group_size >= GROUP_MIN_SIZE:
        candidates.append(group_price(price, group_size))
    if not candidates:
        return price
    return min(candidates)


def can_redeem(times_used: int) -> bool:
    """優惠碼已被使用 times_used 次；少於 50 次回傳 True。"""
    return times_used < MAX_REDEEM
