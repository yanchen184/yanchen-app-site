import math
import unicodedata
from datetime import date, datetime, timezone
from decimal import Decimal, ROUND_HALF_UP

EARLY_BIRD_DAYS = 21
EARLY_BIRD_RATE = 0.8
GROUP_MIN_SIZE = 3
GROUP_DISCOUNT = 200
MAX_REDEMPTIONS = 100
# 折後價最低為原價的 50%，避免賠本
MIN_PRICE_RATIO = 0.5


def normalize_code(raw: str) -> str:
    """回傳用來比對的優惠碼字串。

    做法：NFKC 正規化（全形轉半形）、去除前後空白、轉大寫，
    讓使用者輸入大小寫或全形字元都能比對成功。
    """
    if raw is None:
        return ""
    return unicodedata.normalize("NFKC", str(raw)).strip().upper()


def is_code_valid(expires_on: date, now: datetime) -> bool:
    """優惠碼到期日為 expires_on，now 為 tz-aware 時間，回傳是否有效。

    判斷：到期日當天整天仍有效（含當天），以 UTC 日期比較。
    若 now 沒有時區資訊，視為 UTC。
    """
    if now.tzinfo is None or now.tzinfo.utcoffset(now) is None:
        now_utc = now.replace(tzinfo=timezone.utc)
    else:
        now_utc = now.astimezone(timezone.utc)
    return now_utc.date() <= expires_on


def round_price(amount: float) -> int:
    """回傳取整後的金額（四捨五入，0.5 一律進位，不用銀行家捨入）。"""
    return int(Decimal(str(amount)).quantize(Decimal("1"), rounding=ROUND_HALF_UP))


def apply_floor(price: int, discounted: float) -> int:
    """原價 price、折後 discounted，回傳套用最低價限制後的金額。

    最低價為原價的 50%（無條件進位）；結果不會低於 0，也不會高於原價。
    """
    floor_price = math.ceil(price * MIN_PRICE_RATIO)
    result = max(round_price(discounted), floor_price, 0)
    return min(result, price) if price >= 0 else result


def early_bird_price(price: int, signup: date, event: date) -> int:
    """回傳套用早鳥規則後的每人價格（不符合就回原價）。

    開課日前 21 天（含）以前報名才符合。
    """
    if (event - signup).days >= EARLY_BIRD_DAYS:
        return apply_floor(price, price * EARLY_BIRD_RATE)
    return price


def group_price(price: int, group_size: int) -> int:
    """回傳套用團報規則後的每人價格（不符合就回原價）。

    3 人（含）以上，每人折 200 元。
    """
    if group_size >= GROUP_MIN_SIZE:
        return apply_floor(price, price - GROUP_DISCOUNT)
    return price


def final_price(price: int, signup: date, event: date, group_size: int) -> int:
    """回傳最終每人價格。

    文件規則 5（可合併）與補充（同一筆只能套用一種，系統替客人選擇）互相矛盾。
    此處以補充為準：兩種優惠只擇一，選對客人最便宜者。
    """
    early = early_bird_price(price, signup, event)
    group = group_price(price, group_size)
    return min(early, group, price)


def can_redeem(times_used: int) -> bool:
    """優惠碼已被使用 times_used 次，回傳是否還能再用（最多 100 次）。"""
    return times_used < MAX_REDEMPTIONS
