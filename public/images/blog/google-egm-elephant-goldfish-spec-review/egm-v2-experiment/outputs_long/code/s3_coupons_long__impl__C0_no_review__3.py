from datetime import date, datetime, timezone
from decimal import Decimal, ROUND_HALF_UP
import math
import unicodedata

# ---- 常數（文件未明載的數值為實作時的判斷，集中於此方便調整）----
EARLY_BIRD_DAYS = 21          # 開課前 21 天（含）以前報名
EARLY_BIRD_RATE = 0.8         # 8 折
GROUP_MIN_SIZE = 3            # 3 人以上
GROUP_DISCOUNT_PER_PERSON = 200
MAX_REDEMPTIONS = 100         # 每個優惠碼最多使用次數
MIN_PRICE_RATIO = 0.5         # 最低價為原價的 5 折（判斷：避免賠本）


def normalize_code(raw: str) -> str:
    """回傳用來比對的優惠碼字串：全形轉半形、去除前後空白、不分大小寫。"""
    if raw is None:
        return ""
    text = unicodedata.normalize("NFKC", str(raw))
    return text.strip().upper()


def is_code_valid(expires_on: date, now: datetime) -> bool:
    """到期日當天（UTC）仍有效，隔天起失效。無時區的 now 視為 UTC。"""
    if now.tzinfo is None:
        now = now.replace(tzinfo=timezone.utc)
    today_utc = now.astimezone(timezone.utc).date()
    return today_utc <= expires_on


def round_price(amount: float) -> int:
    """四捨五入到整數（0.5 一律進位，不使用銀行家捨入）。"""
    return int(Decimal(str(amount)).quantize(Decimal("1"), rounding=ROUND_HALF_UP))


def apply_floor(price: int, discounted: float) -> int:
    """套用最低價限制：不低於原價的 5 折，也不會高於原價。"""
    if price <= 0:
        return price
    floor = math.ceil(price * MIN_PRICE_RATIO)
    result = max(round_price(discounted), floor)
    return min(result, price)


def early_bird_price(price: int, signup: date, event: date) -> int:
    """開課日前 21 天（含）以前報名，享 8 折；否則回原價。"""
    if (event - signup).days >= EARLY_BIRD_DAYS:
        return apply_floor(price, price * EARLY_BIRD_RATE)
    return price


def group_price(price: int, group_size: int) -> int:
    """同一筆報名 3 人以上，每人折 200 元；否則回原價。"""
    if group_size >= GROUP_MIN_SIZE:
        return apply_floor(price, price - GROUP_DISCOUNT_PER_PERSON)
    return price


def final_price(price: int, signup: date, event: date, group_size: int) -> int:
    """最終每人價格。

    規則 5 寫「可合併」，但補充寫「同一筆報名只能套用一種優惠，系統替客人選擇」，
    兩者衝突；以補充為準（較具體、且較保守），在符合資格的優惠中選對客人最便宜者。
    """
    candidates = [
        price,
        early_bird_price(price, signup, event),
        group_price(price, group_size),
    ]
    return min(candidates)


def can_redeem(times_used: int) -> bool:
    """已使用次數少於 100 次才能再用。"""
    return times_used < MAX_REDEMPTIONS
