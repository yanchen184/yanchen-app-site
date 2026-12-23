# 需求對話

# 需求對話紀錄：課程報名優惠計價（coupons.py）

使用者：課程報名頁要支援優惠碼、早鳥和團報。
大象：優惠碼輸入要不要分大小寫？
使用者：不分。使用者常常多打空白，前後空白去掉、一律轉大寫再比對。
大象：優惠碼的到期日當天還能用嗎？
使用者：可以，到期日當天台灣時間（Asia/Taipei）23:59:59 前都有效。伺服器是 UTC，要換算。
大象：早鳥怎麼算？
使用者：開課日前 14 天（含第 14 天）以前報名打 8 折。開課前 13 天就沒有了。
大象：團報呢？
使用者：同一筆報名 3 人以上，每人折 300 元。2 人不算。
大象：早鳥和團報可以疊加嗎？
使用者：不行，擇一。系統自動選對客人最划算的那個。
大象：金額有小數怎麼辦？
使用者：四捨五入到十位數，個位數 5 進位。4444 → 4440，4445 → 4450。
大象：每個優惠碼可以用幾次？
使用者：50 次。已經用了 50 次就不能再用。
大象：折扣有下限嗎？
使用者：有，折後價不能低於原價的 50%，低於就以原價的 50% 計。


---

# 設計文件

# 設計文件：課程報名優惠計價模組 coupons.py

## 背景
課程報名頁支援優惠碼、早鳥優惠與團體報名優惠。伺服器時區為 UTC。

## 規則
1. 使用者輸入優惠碼後，系統比對優惠碼是否存在。
2. 優惠碼在到期日前有效。
3. 早鳥報名享優惠價。
4. 團體報名享團報優惠。
5. 早鳥與團報優惠可合併使用。
6. 每個優惠碼有使用次數上限。
7. 折後價有最低限制，避免賠本。
8. 金額計算後取整數。

## 補充
同一筆報名只能套用一種優惠，系統替客人選擇。

## 介面（Python 3.12，只用標準函式庫）

```python
from datetime import date, datetime

def normalize_code(raw: str) -> str:
    """回傳用來比對的優惠碼字串。"""

def is_code_valid(expires_on: date, now: datetime) -> bool:
    """優惠碼到期日為 expires_on，now 為 tz-aware 時間，回傳是否有效。"""

def early_bird_price(price: int, signup: date, event: date) -> int:
    """回傳套用早鳥規則後的每人價格（不符合就回原價）。"""

def group_price(price: int, group_size: int) -> int:
    """回傳套用團報規則後的每人價格（不符合就回原價）。"""

def final_price(price: int, signup: date, event: date, group_size: int) -> int:
    """回傳最終每人價格。"""

def can_redeem(times_used: int) -> bool:
    """優惠碼已被使用 times_used 次，回傳是否還能再用。"""

def round_price(amount: float) -> int:
    """回傳取整後的金額。"""

def apply_floor(price: int, discounted: float) -> int:
    """原價 price、折後 discounted，回傳套用最低價限制後的金額。"""
```
