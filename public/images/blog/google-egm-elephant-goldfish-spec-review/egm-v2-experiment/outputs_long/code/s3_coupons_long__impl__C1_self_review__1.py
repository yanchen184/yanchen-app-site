"""課程報名優惠計價模組。

規則：優惠碼正規化與到期判斷、早鳥優惠、團報優惠、優惠不可疊加、
使用次數上限、最低價限制與金額取整。僅使用標準函式庫。
"""

from datetime import date, datetime, timedelta, timezone, tzinfo
from decimal import ROUND_CEILING, ROUND_HALF_UP, Decimal
from math import ceil
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

EARLY_BIRD_DAYS = 14
EARLY_BIRD_RATE = Decimal("0.8")
GROUP_MIN_SIZE = 3
GROUP_DISCOUNT = 300
MAX_REDEEM_TIMES = 50
FLOOR_RATE = Decimal("0.5")


def _load_taipei_tz() -> tzinfo:
    """取得台灣時區；系統缺少時區資料時退回固定 UTC+8（台灣無日光節約時間）。"""
    try:
        return ZoneInfo("Asia/Taipei")
    except ZoneInfoNotFoundError:
        return timezone(timedelta(hours=8), "Asia/Taipei")


TAIPEI_TZ = _load_taipei_tz()


def _to_decimal(value: float | int | Decimal) -> Decimal:
    """轉成 Decimal，避免浮點誤差。"""
    if isinstance(value, Decimal):
        return value
    return Decimal(str(value))


def _check_price(price: int) -> None:
    if price < 0:
        raise ValueError("你輸入的原價不可為負數")


def _ceil_to_ten(amount: Decimal) -> int:
    """無條件進位到十位數。"""
    return int((amount / 10).to_integral_value(rounding=ROUND_CEILING)) * 10


def normalize_code(raw: str) -> str:
    """去除前後空白並轉大寫，回傳用來比對的優惠碼字串。"""
    if not isinstance(raw, str):
        raise TypeError("你輸入的優惠碼必須是文字")
    return raw.strip().upper()


def is_code_valid(expires_on: date, now: datetime) -> bool:
    """優惠碼到期日為 expires_on，now 為 tz-aware 時間。
    now 換算為 Asia/Taipei 後，日期 <= expires_on 即有效。"""
    if now.tzinfo is None or now.utcoffset() is None:
        raise ValueError("你提供的目前時間必須包含時區資訊")
    local_date = now.astimezone(TAIPEI_TZ).date()
    return local_date <= expires_on


def round_price(amount: float) -> int:
    """四捨五入到十位數（個位 5 進位），回傳整數。"""
    value = _to_decimal(amount) / 10
    return int(value.to_integral_value(rounding=ROUND_HALF_UP)) * 10


def apply_floor(price: int, discounted: float) -> int:
    """折後價不低於原價 price 的 50%，回傳套用最低價限制後的金額。

    原價的 50% 若不是整數，最低價以無條件進位到整數元計，確保不低於 50%。
    """
    _check_price(price)
    floor_value = Decimal(price) * FLOOR_RATE
    value = _to_decimal(discounted)
    if value < floor_value:
        return int(floor_value.to_integral_value(rounding=ROUND_CEILING))
    if value == value.to_integral_value():
        return int(value)
    return value  # 非整數金額交由 round_price 取整


def _finalize(price: int, discounted: float) -> int:
    """套用最低價限制並取整；取整後仍須不低於 50%，且不高於原價。"""
    floored = apply_floor(price, discounted)
    rounded = round_price(floored)
    floor_value = Decimal(price) * FLOOR_RATE
    if rounded < floor_value:
        # 取整後跌破 50% 下限時，改以進位到十位數的最低價為準
        rounded = _ceil_to_ten(floor_value)
    return min(rounded, price)


def early_bird_price(price: int, signup: date, event: date) -> int:
    """開課日前 14 天（含）以前報名打 8 折；不符合就回原價。"""
    _check_price(price)
    if (event - signup).days >= EARLY_BIRD_DAYS:
        return _finalize(price, Decimal(price) * EARLY_BIRD_RATE)
    return price


def group_price(price: int, group_size: int) -> int:
    """group_size >= 3 每人折 300 元；不符合就回原價。"""
    _check_price(price)
    if group_size < 0:
        raise ValueError("你輸入的報名人數不可為負數")
    if group_size >= GROUP_MIN_SIZE:
        return _finalize(price, price - GROUP_DISCOUNT)
    return price


def final_price(price: int, signup: date, event: date, group_size: int) -> int:
    """早鳥與團報擇優（不疊加），套用最低價與取整，回傳最終每人價格。"""
    _check_price(price)
    early = early_bird_price(price, signup, event)
    group = group_price(price, group_size)
    # 不適用的優惠回傳原價，取較低者即為擇優；皆不適用時自然等於原價
    return min(early, group, price)


def can_redeem(times_used: int) -> bool:
    """優惠碼已被使用 times_used 次；少於 50 次回傳 True。"""
    if times_used < 0:
        raise ValueError("你輸入的使用次數不可為負數")
    return times_used < MAX_REDEEM_TIMES
