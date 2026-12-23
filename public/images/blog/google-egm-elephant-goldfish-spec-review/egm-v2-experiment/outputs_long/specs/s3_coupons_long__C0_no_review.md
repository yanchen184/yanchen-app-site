# 設計文件

# 設計文件：課程報名優惠計價模組 coupons.py

## 背景
課程報名頁支援優惠碼、早鳥優惠與團體報名優惠。伺服器時區為 UTC。

## 規則
1. 使用者輸入優惠碼後，系統比對優惠碼是否存在。
2. 優惠碼在到期日前有效。
3. 開課日前 21 天（含）以前報名享早鳥 8 折。
4. 同一筆報名 3 人以上，每人折 200 元。
5. 早鳥與團報優惠可合併使用。
6. 每個優惠碼最多使用 100 次。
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
