from datetime import date, datetime, timedelta, timezone
from decimal import Decimal, ROUND_HALF_UP
import unicodedata

# 業務常數
EARLY_BIRD_DAYS = 21          # 開課前 21 天（含）以前算早鳥
EARLY_BIRD_RATE = 0.8         # 早鳥 8 折
GROUP_MIN_SIZE = 3            # 團報最低人數
GROUP_DISCOUNT = 200          # 團報每人折扣金額
MAX_REDEEM_TIMES = 100        # 每個優惠碼最多使用次數
MIN_PRICE_RATE = 0.5          # 折後價不得低於原價的 5 折


def normalize_code(raw: str) -> str:
    """回傳用來比對的優惠碼字串。

    去除前後空白、全形轉半形（NFKC）、統一大小寫，
    使 " early-2026 " 與 "EARLY-2026" 視為同一組。
    """
    if raw is None:
        return ""
    text = unicodedata.normalize("NFKC", str(raw))
    return text.strip().upper()


def is_code_valid(expires_on: date, now: datetime) -> bool:
    """優惠碼到期日為 expires_on，now 為 tz-aware 時間，回傳是否有效。

    到期日當天整天仍有效（以 UTC 日期判斷，伺服器時區為 UTC）。
    若傳入 naive datetime，視為 UTC。
    """
    if now.tzinfo is None:
        now_utc = now.replace(tzinfo=timezone.utc)
    else:
        now_utc = now.astimezone(timezone.utc)
    return now_utc.date() <= expires_on


def round_price(amount: float) -> int:
    """回傳取整後的金額（四捨五入，0.5 一律進位，不使用銀行家捨入）。"""
    d = Decimal(str(amount)).quantize(Decimal("1"), rounding=ROUND_HALF_UP)
    return int(d)


def early_bird_price(price: int, signup: date, event: date) -> int:
    """回傳套用早鳥規則後的每人價格（不符合就回原價）。"""
    if signup <= event - timedelta(days=EARLY_BIRD_DAYS):
        return round_price(price * EARLY_BIRD_RATE)
    return price


def group_price(price: int, group_size: int) -> int:
    """回傳套用團報規則後的每人價格（不符合就回原價）。"""
    if group_size >= GROUP_MIN_SIZE:
        return max(price - GROUP_DISCOUNT, 0)
    return price


def apply_floor(price: int, discounted: float) -> int:
    """原價 price、折後 discounted，回傳套用最低價限制後的金額。

    最低價為原價的 5 折（四捨五入）；結果不會低於最低價，也不會高於原價。
    """
    floor = round_price(price * MIN_PRICE_RATE)
    result = max(round_price(discounted), floor)
    return min(result, price)


def final_price(price: int, signup: date, event: date, group_size: int) -> int:
    """回傳最終每人價格。

    補充規定「同一筆報名只能套用一種優惠，系統替客人選擇」，
    故早鳥與團報不疊加，取對客人最便宜者；最後套用最低價限制。
    """
    candidates = [
        price,
        early_bird_price(price, signup, event),
        group_price(price, group_size),
    ]
    best = min(candidates)
    return apply_floor(price, best)


def can_redeem(times_used: int) -> bool:
    """優惠碼已被使用 times_used 次，回傳是否還能再用。"""
    return times_used < MAX_REDEEM_TIMES
