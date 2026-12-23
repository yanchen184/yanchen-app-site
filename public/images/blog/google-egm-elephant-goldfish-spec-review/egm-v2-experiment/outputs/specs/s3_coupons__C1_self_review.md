# 設計文件

# 設計文件：課程報名優惠計價模組 coupons.py

## 背景
課程報名頁支援優惠碼、早鳥優惠與團體報名優惠。伺服器時區為 UTC，所有與日期有關的判斷一律以台灣時間（Asia/Taipei，UTC+8）為準。

## 規則

### 1. 優惠碼比對（`normalize_code`）
- 優惠碼不分大小寫。
- 比對前先去除前後空白（`strip()`），再轉為大寫（`upper()`），回傳正規化後的字串。
- 優惠碼庫中的碼也以同樣方式正規化後再比對。
- 系統比對正規化後的優惠碼是否存在；不存在則視為無效。

### 2. 優惠碼有效期限（`is_code_valid`）
- 到期日（`expires_on`）當天台灣時間 23:59:59 前（含 23:59:59）皆有效。
- `now` 為 tz-aware datetime（通常為 UTC）；先轉換為 Asia/Taipei（使用標準函式庫 `zoneinfo.ZoneInfo("Asia/Taipei")`），再取其日期與 `expires_on` 比較：`now_taipei.date() <= expires_on` 為有效，否則無效。
- 若 `now` 為 naive datetime，視為不合法輸入，拋出 `ValueError`。

### 3. 早鳥優惠（`early_bird_price`）
- 條件：`(event - signup).days >= 14`，即開課日前 14 天（含第 14 天）以前報名。
- 符合條件時，每人價格為原價的 80%（8 折）；開課前 13 天以內（含開課當天及之後）不適用，回傳原價。
- `signup`、`event` 皆為台灣時間日期。

### 4. 團體報名優惠（`group_price`）
- 條件：同一筆報名人數 `group_size >= 3`。2 人（含）以下不適用，回傳原價。
- 符合條件時，每人折 300 元（`price - 300`）。

### 5. 早鳥與團報不可疊加（`final_price`）
- 早鳥與團報不可合併使用，擇一套用。
- 系統自動比較兩者的折後價，選擇對客人最划算（價格較低）的一個；兩者相同時結果相同。
- 若兩者皆不符合，則為原價。
- 選定折後價後，依序進行：取整（見第 8 條）→ 套用最低價限制（見第 7 條），回傳最終每人價格。
- 計算順序說明：先以未取整的折後金額（浮點／精確值）作為 `discounted` 傳入 `apply_floor`，再對結果進行取整，確保最低價限制以精確值判斷。實作上 `final_price` 為：`round_price(max(discounted, price * 0.5))` 的等價流程，並保證回傳 `int`。

### 6. 優惠碼使用次數（`can_redeem`）
- 每個優惠碼最多可使用 50 次。
- `times_used < 50` 才可再使用；已使用 50 次（含）以上回傳 `False`。

### 7. 最低價限制（`apply_floor`）
- 折後價不得低於原價的 50%。
- 若 `discounted < price * 0.5`，以 `price * 0.5` 計；否則使用 `discounted`。
- 回傳值為取整後的 `int`（取整規則同第 8 條）。

### 8. 金額取整（`round_price`）
- 四捨五入到十位數，個位數 5 進位（round half up）。例：4444 → 4440，4445 → 4450。
- 不可使用 Python 內建 `round()`（採銀行家捨入，會造成 4445 → 4440 之類的錯誤）；應使用 `Decimal` 搭配 `ROUND_HALF_UP`，或以整數運算 `(int(amount) + 5) // 10 * 10`（僅限非負整數）處理，避免浮點誤差。
- 金額不為負數。

## 補充
- 同一筆報名只能套用一種優惠（早鳥或團報），由系統替客人選擇最划算者。
- 優惠碼本身的驗證（存在、未過期、未超過使用次數）與價格計算分屬不同函式，由呼叫端組合使用。

## 介面（Python 3.12，只用標準函式庫）

```python
from datetime import date, datetime

def normalize_code(raw: str) -> str:
    """回傳用來比對的優惠碼字串。（strip 後轉大寫）"""

def is_code_valid(expires_on: date, now: datetime) -> bool:
    """優惠碼到期日為 expires_on，now 為 tz-aware 時間，回傳是否有效。
    now 轉為 Asia/Taipei 後，日期 <= expires_on 即有效。"""

def early_bird_price(price: int, signup: date, event: date) -> int:
    """回傳套用早鳥規則後的每人價格（不符合就回原價）。
    (event - signup).days >= 14 時為 8 折。"""

def group_price(price: int, group_size: int) -> int:
    """回傳套用團報規則後的每人價格（不符合就回原價）。
    group_size >= 3 時每人折 300。"""

def final_price(price: int, signup: date, event: date, group_size: int) -> int:
    """回傳最終每人價格。早鳥與團報擇優（取較低者），
    再套用 50% 下限與取整。"""

def can_redeem(times_used: int) -> bool:
    """優惠碼已被使用 times_used 次，回傳是否還能再用。
    times_used < 50 為 True。"""

def round_price(amount: float) -> int:
    """回傳取整後的金額。四捨五入到十位數，個位 5 進位。"""

def apply_floor(price: int, discounted: float) -> int:
    """原價 price、折後 discounted，回傳套用最低價限制後的金額。
    結果不低於 price * 0.5，並取整為 int。"""
```

## 測試案例（邊界）
- `normalize_code("  abc12 ")` → `"ABC12"`
- `is_code_valid`：到期日 2026-12-31，`now` = 2026-12-31 15:59:59 UTC（台灣 23:59:59）→ `True`；`now` = 2026-12-31 16:00:00 UTC（台灣 2027-01-01 00:00:00）→ `False`
- `early_bird_price`：開課前 14 天 → 8 折；開課前 13 天 → 原價
- `group_price`：2 人 → 原價；3 人 → 每人減 300
- `final_price`：早鳥與團報皆符合時取較低者，不疊加
- `can_redeem(49)` → `True`；`can_redeem(50)` → `False`
- `round_price(4444)` → `4440`；`round_price(4445)` → `4450`
- `apply_floor(1000, 400)` → `500`