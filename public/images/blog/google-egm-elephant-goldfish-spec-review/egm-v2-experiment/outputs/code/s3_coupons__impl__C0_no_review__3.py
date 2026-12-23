from __future__ import annotations

import math
import unicodedata
from datetime import date, datetime, timezone
from decimal import Decimal, ROUND_HALF_UP

# ---------------------------------------------------------------------------
# 設計決定（文件未明確規定處，依判斷設定）
# - 優惠碼比對：NFKC 正規化（全形轉半形）、去除前後空白、轉大寫，不分大小寫。
# - 到期日當天仍有效（含當天），以 UTC 日期判斷（伺服器時區為 UTC）。
#   now 若為 naive datetime，視為 UTC；若為其他時區則先轉成 UTC。
# - 早鳥：活動日前至少 30 天報名，享 9 折。
# - 團報：人數 >= 5 人，享 85 折。
# - 文件規則 5（早鳥與團報可合併）與「補充」（同一筆只能套用一種優惠，
#   系統替客人選擇）互相矛盾。採用補充的限制：只套用一種，
#   並自動選擇對客人最便宜的那一種。
# - 使用次數上限：每個優惠碼最多 100 次（times_used < 100 才可再用）。
# - 最低價：不得低於原價的 50%，也不會高於原價。
# - 取整：四捨五入（half up，非銀行家捨入），以 Decimal 避免浮點誤差。
# ---------------------------------------------------------------------------

EARLY_BIRD_DAYS = 30
EARLY_BIRD_PERCENT = 90          # 9 折
GROUP_MIN_SIZE = 5
GROUP_PERCENT = 85               # 85 折
MAX_REDEMPTIONS = 100
MIN_PRICE_PERCENT = 50           # 最低為原價 50%


def normalize_code(raw: str) -> str:
    """回傳用來比對的優惠碼字串。"""
    if raw is None:
        return ""
    return unicodedata.normalize("NFKC", str(raw)).strip().upper()


def is_code_valid(expires_on: date, now: datetime) -> bool:
    """優惠碼到期日為 expires_on，now 為 tz-aware 時間，回傳是否有效。"""
    if now.tzinfo is None or now.tzinfo.utcoffset(now) is None:
        now_utc = now.replace(tzinfo=timezone.utc)
    else:
        now_utc = now.astimezone(timezone.utc)
    return now_utc.date() <= expires_on


def _percent_of(price: int, percent: int) -> int:
    """以整數運算計算 price * percent / 100，四捨五入（half up）。"""
    return (price * percent * 2 + 100) // 200


def early_bird_price(price: int, signup: date, event: date) -> int:
    """回傳套用早鳥規則後的每人價格（不符合就回原價）。"""
    if price <= 0:
        return price
    if (event - signup).days >= EARLY_BIRD_DAYS:
        return _percent_of(price, EARLY_BIRD_PERCENT)
    return price


def group_price(price: int, group_size: int) -> int:
    """回傳套用團報規則後的每人價格（不符合就回原價）。"""
    if price <= 0:
        return price
    if group_size >= GROUP_MIN_SIZE:
        return _percent_of(price, GROUP_PERCENT)
    return price


def final_price(price: int, signup: date, event: date, group_size: int) -> int:
    """回傳最終每人價格。"""
    if price <= 0:
        return price
    # 同一筆報名只能套用一種優惠：選對客人最便宜的。
    best = min(
        price,
        early_bird_price(price, signup, event),
        group_price(price, group_size),
    )
    return apply_floor(price, best)


def can_redeem(times_used: int) -> bool:
    """優惠碼已被使用 times_used 次，回傳是否還能再用。"""
    return times_used < MAX_REDEMPTIONS


def round_price(amount: float) -> int:
    """回傳取整後的金額。"""
    return int(Decimal(str(amount)).quantize(Decimal("1"), rounding=ROUND_HALF_UP))


def apply_floor(price: int, discounted: float) -> int:
    """原價 price、折後 discounted，回傳套用最低價限制後的金額。"""
    floor_amount = math.ceil(price * MIN_PRICE_PERCENT / 100)
    result = max(round_price(discounted), floor_amount)
    return min(result, price) if price >= 0 else result
