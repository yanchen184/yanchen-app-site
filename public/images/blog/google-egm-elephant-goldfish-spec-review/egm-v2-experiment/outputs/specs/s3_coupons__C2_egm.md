# 設計文件

# 設計文件：課程報名優惠計價模組 coupons.py

## 背景
課程報名頁支援優惠碼、早鳥優惠與團體報名優惠。伺服器時區為 UTC，但優惠碼到期以台灣時間（Asia/Taipei）計算。所有金額單位為新台幣「元」，以 `int` 表示。

## 規則

### 1. 優惠碼正規化與比對
- 使用者輸入的優惠碼先去除前後空白，再轉為大寫，之後才拿來比對。不分大小寫。
- `normalize_code` 的步驟：`raw.strip().upper()`。（使用者常多打前後空白。內部字元不處理。）

### 2. 優惠碼到期
- 到期日（`expires_on`）當天仍可使用，有效期限至該日台灣時間（Asia/Taipei，UTC+8）23:59:59。
- `is_code_valid(expires_on, now)`：將 `now`（tz-aware，通常為 UTC）轉成 Asia/Taipei，取其日期 `d`；`d <= expires_on` 時回傳 `True`，否則 `False`。
- 範例：`expires_on = 2026-03-10`；`now = 2026-03-10 15:59:59 UTC`（台灣 23:59:59）→ 有效；`now = 2026-03-10 16:00:00 UTC`（台灣 3/11 00:00:00）→ 無效。
- 傳入 naive datetime 時拋出 `ValueError`。

### 3. 早鳥
- 開課日前 14 天（含第 14 天）以前報名，每人價格打 8 折（乘 0.8）。
- 條件：`(event - signup).days >= 14`。開課前 13 天（含）以內沒有早鳥。
- 範例：開課日 6/30，報名 6/16（差 14 天）→ 享早鳥；報名 6/17（差 13 天）→ 不享。
- 不符合條件時，`early_bird_price` 回傳原價。符合時回傳 `round_price(price * 0.8)`。

### 4. 團報
- 同一筆報名 3 人以上（`group_size >= 3`），每人折 300 元。2 人（含）以下不算團報。
- 符合時 `group_price` 回傳 `price - 300`；不符合時回傳原價。
- 團報折扣為整數元，不需取整。

### 5. 早鳥與團報：擇一，不可疊加
- 早鳥與團報不可合併。系統自動選對客人最划算（折後價最低）的那一個。
- 若兩者折後價相同，結果相同，任取其一即可。
- 兩者皆不符合時為原價。
- `final_price` 的流程：
  1. `e = early_bird_price(price, signup, event)`
  2. `g = group_price(price, group_size)`
  3. `discounted = min(e, g)`
  4. 回傳 `apply_floor(price, discounted)`
- 優惠碼的有效性判斷（`normalize_code`、`is_code_valid`、`can_redeem`）由呼叫端在報名流程中分別呼叫；`final_price` 只負責早鳥／團報的每人價格計算。本次需求未定義優惠碼本身的折扣內容，不在本模組範圍。
- 範例（原價 3000）：
  - 開課前 20 天、2 人 → 早鳥 2400，團報不適用（3000）→ 取 2400。
  - 開課前 5 天、4 人 → 早鳥不適用，團報 2700 → 取 2700。
  - 開課前 20 天、4 人 → 早鳥 2400、團報 2700 → 取 2400（不疊加）。

### 6. 優惠碼使用次數
- 每個優惠碼最多可使用 50 次。
- `can_redeem(times_used)`：`times_used < 50` 回傳 `True`；已用 50 次（含）以上回傳 `False`。
- 範例：49 → `True`；50 → `False`。

### 7. 折後價下限
- 折後價不得低於原價的 50%；低於時以原價的 50% 計。
- `apply_floor(price, discounted)`：`max(discounted, price * 0.5)`，結果以 `round_price` 取整後回傳。
- 範例：原價 1000、折後 400 → 500；原價 1000、折後 800 → 800。

### 8. 金額取整
- 取整到十位數，個位數 5 進位（四捨五入，half up；不使用 Python 內建 `round()` 的銀行家捨入）。
- 範例：4444 → 4440；4445 → 4450；4449 → 4440；4451 → 4450。
- 實作建議：使用 `decimal.Decimal`（以 `str(amount)` 建立）搭配 `ROUND_HALF_UP`，量化到 10 的倍數，避免浮點誤差。
- `round_price(amount)` 回傳 `int`。
- 取整時機：`early_bird_price` 內計算 8 折後取整；`apply_floor` 最後再取整一次。團報為整數元減 300，不另外取整。

### 9. 輸入驗證
- `price < 0`、`group_size < 0` 時拋出 `ValueError`。
- `group_size` 為 0 或 1 視為不符合團報，回原價。
- `signup > event`（報名晚於開課）時不符合早鳥，回原價，不拋例外。

## 補充
- 同一筆報名只能套用一種優惠（早鳥或團報擇一），由系統自動選擇對客人最划算者。此規則取代任何「可合併」的說法。
- `signup`、`event` 為台灣時間（Asia/Taipei）的日期，由呼叫端負責轉換後傳入。

## 驗收案例摘要

| 函式 | 輸入 | 輸出 |
|---|---|---|
| `normalize_code` | `"  spring10 "` | `"SPRING10"` |
| `is_code_valid` | 到期 2026-03-10，now = 2026-03-10 15:59:59 UTC | `True` |
| `is_code_valid` | 到期 2026-03-10，now = 2026-03-10 16:00:00 UTC | `False` |
| `early_bird_price` | 3000，差 14 天 | 2400 |
| `early_bird_price` | 3000，差 13 天 | 3000 |
| `group_price` | 3000，3 人 | 2700 |
| `group_price` | 3000，2 人 | 3000 |
| `final_price` | 3000，差 20 天，4 人 | 2400 |
| `final_price` | 3000，差 5 天，4 人 | 2700 |
| `can_redeem` | 49 / 50 | `True` / `False` |
| `round_price` | 4444 / 4445 | 4440 / 4450 |
| `apply_floor` | 1000, 400 | 500 |

## 介面（Python 3.12，只用標準函式庫）

```python
from datetime import date, datetime

def normalize_code(raw: str) -> str:
    """去除前後空白並轉大寫，回傳用來比對的優惠碼字串。"""

def is_code_valid(expires_on: date, now: datetime) -> bool:
    """優惠碼到期日為 expires_on，now 為 tz-aware 時間。
    轉為 Asia/Taipei 後，日期 <= expires_on 即有效（到期日當天 23:59:59 前）。
    now 為 naive 時拋 ValueError。"""

def early_bird_price(price: int, signup: date, event: date) -> int:
    """開課日前 14 天（含）以前報名打 8 折並取整；不符合就回原價。"""

def group_price(price: int, group_size: int) -> int:
    """3 人以上每人折 300 元；不符合就回原價。"""

def final_price(price: int, signup: date, event: date, group_size: int) -> int:
    """早鳥與團報擇一（取較低價，不疊加），再套用最低價限制，回傳最終每人價格。"""

def can_redeem(times_used: int) -> bool:
    """每個優惠碼上限 50 次；times_used < 50 才回傳 True。"""

def round_price(amount: float) -> int:
    """取整到十位數，個位數 5 進位（half up）。"""

def apply_floor(price: int, discounted: float) -> int:
    """折後價不低於原價的 50%；回傳 round_price(max(discounted, price * 0.5))。"""
```