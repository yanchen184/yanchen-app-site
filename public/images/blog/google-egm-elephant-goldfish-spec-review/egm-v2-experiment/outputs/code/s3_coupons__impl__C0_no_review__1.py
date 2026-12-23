from datetime import date, datetime, timezone
from decimal import Decimal, ROUND_HALF_UP
import unicodedata

# ---- 業務參數（文件未明訂，依判斷決定） ----
EARLY_BIRD_DAYS = 30          # 活動前至少 30 天報名視為早鳥
EARLY_BIRD_PERCENT = 85       # 早鳥：原價 85 折後價（即 15% off）
GROUP_MIN_SIZE = 5            # 5 人（含）以上視為團報
GROUP_PERCENT = 90            # 團報：原價 9 折
FLOOR_PERCENT = 60            # 折後價不得低於原價 60%
MAX_REDEMPTIONS = 100         # 每個優惠碼使用次數上限


def normalize_code(raw: str) -> str:
    """回傳用來比對的優惠碼字串。

    NFKC 正規化（全形轉半形）、移除所有空白、轉大寫，
    讓大小寫、全形與前後空白不影響比對。
    """
    if raw is None:
        return ""
    text = unicodedata.normalize("NFKC", str(raw))
    text = "".join(text.split())
    return text.upper()


def is_code_valid(expires_on: date, now: datetime) -> bool:
    """優惠碼到期日為 expires_on，now 為 tz-aware 時間，回傳是否有效。

    到期日當天整天仍有效（含當日）；以伺服器時區 UTC 的日期判斷。
    """
    if now.tzinfo is None or now.tzinfo.utcoffset(now) is None:
        now_utc = now.replace(tzinfo=timezone.utc)
    else:
        now_utc = now.astimezone(timezone.utc)
    return now_utc.date() <= expires_on


def round_price(amount: float) -> int:
    """回傳取整後的金額（四捨五入，0.5 進位；不會小於 0）。"""
    value = Decimal(str(amount)).quantize(Decimal("1"), rounding=ROUND_HALF_UP)
    return max(int(value), 0)


def apply_floor(price: int, discounted: float) -> int:
    """原價 price、折後 discounted，回傳套用最低價限制後的金額。

    最低價為原價的 FLOOR_PERCENT%（無條件進位，避免賠本）；
    結果也不會高於原價。
    """
    floor_price = -(-price * FLOOR_PERCENT // 100)
    result = max(round_price(discounted), floor_price)
    return min(result, price)


def early_bird_price(price: int, signup: date, event: date) -> int:
    """回傳套用早鳥規則後的每人價格（不符合就回原價）。"""
    days_ahead = (event - signup).days
    if days_ahead < EARLY_BIRD_DAYS:
        return price
    return apply_floor(price, price * EARLY_BIRD_PERCENT / 100)


def group_price(price: int, group_size: int) -> int:
    """回傳套用團報規則後的每人價格（不符合就回原價）。"""
    if group_size < GROUP_MIN_SIZE:
        return price
    return apply_floor(price, price * GROUP_PERCENT / 100)


def final_price(price: int, signup: date, event: date, group_size: int) -> int:
    """回傳最終每人價格。

    規則 5 說早鳥與團報可合併，但補充說明同一筆報名只能套用一種優惠、
    由系統替客人選擇。兩者衝突時以較明確的補充說明為準：
    不疊加，取對客人最有利（價格最低）的一種。
    """
    return min(
        price,
        early_bird_price(price, signup, event),
        group_price(price, group_size),
    )


def can_redeem(times_used: int) -> bool:
    """優惠碼已被使用 times_used 次，回傳是否還能再用。"""
    return times_used < MAX_REDEMPTIONS
