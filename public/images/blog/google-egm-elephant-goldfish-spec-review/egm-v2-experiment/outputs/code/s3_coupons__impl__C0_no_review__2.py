from datetime import date, datetime, timezone
from decimal import Decimal, ROUND_HALF_UP
import unicodedata

# ---- 可調整的業務參數（設計文件未明訂，依判斷設定） ----
EARLY_BIRD_DAYS = 30        # 活動日前至少 30 天報名視為早鳥
EARLY_BIRD_PERCENT = 90     # 早鳥價 = 原價 90%（九折）
GROUP_MIN_SIZE = 5          # 5 人（含）以上視為團報
GROUP_PERCENT = 85          # 團報價 = 原價 85%（85 折）
MAX_REDEMPTIONS = 100       # 每個優惠碼使用次數上限
MIN_PRICE_PERCENT = 50      # 折後價不得低於原價 50%


def normalize_code(raw: str) -> str:
    """回傳用來比對的優惠碼字串。

    去除前後空白、全形轉半形(NFKC)、不分大小寫(統一轉大寫)。
    """
    if raw is None:
        return ""
    return unicodedata.normalize("NFKC", str(raw)).strip().upper()


def is_code_valid(expires_on: date, now: datetime) -> bool:
    """到期日當天（UTC）仍有效，隔天起失效。

    伺服器時區為 UTC，tz-aware 的 now 先轉成 UTC 再取日期；
    若傳入 naive datetime，視為 UTC。
    """
    if now.tzinfo is None:
        now_utc = now.replace(tzinfo=timezone.utc)
    else:
        now_utc = now.astimezone(timezone.utc)
    return now_utc.date() <= expires_on


def _percent_of(price: int, percent: int) -> int:
    """以整數運算計算 price * percent / 100，四捨五入（half up）。"""
    return (price * percent + 50) // 100


def early_bird_price(price: int, signup: date, event: date) -> int:
    """活動日前至少 EARLY_BIRD_DAYS 天報名享早鳥價，否則回原價。"""
    if price <= 0:
        return price
    days_before = (event - signup).days
    if days_before >= EARLY_BIRD_DAYS:
        return _percent_of(price, EARLY_BIRD_PERCENT)
    return price


def group_price(price: int, group_size: int) -> int:
    """人數達 GROUP_MIN_SIZE 享團報價，否則回原價。"""
    if price <= 0:
        return price
    if group_size >= GROUP_MIN_SIZE:
        return _percent_of(price, GROUP_PERCENT)
    return price


def final_price(price: int, signup: date, event: date, group_size: int) -> int:
    """回傳最終每人價格。

    規則 5 說早鳥與團報可合併，但補充說明同一筆報名只能套用一種優惠，
    由系統替客人選擇。兩者衝突時以補充說明（較具體、較保守）為準：
    比較各自折後價，選對客人最便宜的一種，不疊加。
    最後套用最低價限制並取整數。
    """
    early = early_bird_price(price, signup, event)
    group = group_price(price, group_size)
    best = min(early, group)
    return apply_floor(price, float(best))


def can_redeem(times_used: int) -> bool:
    """已使用次數未達上限才可再用。"""
    return times_used < MAX_REDEMPTIONS


def round_price(amount: float) -> int:
    """四捨五入取整數（half up，避免 Python 內建 round 的銀行家捨入）。"""
    d = Decimal(str(amount))
    return int(d.quantize(Decimal("1"), rounding=ROUND_HALF_UP))


def apply_floor(price: int, discounted: float) -> int:
    """套用最低價限制：折後價不得低於原價的 MIN_PRICE_PERCENT%。

    最低價無條件進位以確保不賠本；結果也不會高於原價。
    """
    if price <= 0:
        return max(price, 0)
    floor_price = -((-price * MIN_PRICE_PERCENT) // 100)  # 整數 ceil
    result = max(round_price(discounted), floor_price)
    return min(result, price)
