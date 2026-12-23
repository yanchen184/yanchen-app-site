# 設計文件

# 設計文件：課程報名優惠計價模組 coupons.py

## 1. 背景與範圍

課程報名頁支援優惠碼、早鳥優惠與團體報名優惠。本模組（`coupons.py`，Python 3.12，只用標準函式庫）負責計算「每人最終價格」。

- 伺服器時區為 UTC。
- 業務日曆日一律以 **Asia/Taipei（UTC+8，無日光節約）** 為準。實作使用 `timezone(timedelta(hours=8))`，不依賴 tzdata。
- 呼叫端負責把時間戳轉成 Asia/Taipei 的 `date`，再傳入 `signup`、`event`。
- 金額單位為**新台幣元**，型別為 `int`。
- 本文件所有數值都定義為 `coupons.py` 頂端的具名常數，不得硬編碼在函式內。

### 1.1 模組與呼叫端的分工

函式簽名固定，因此分工如下：

- 本模組的 8 個函式是純函式，不碰資料庫，也不保存狀態。
- `final_price(price, signup, event, group_size)` 只計算**自動優惠**（早鳥、團報）與最低價限制，不處理優惠碼。
- 優惠碼的查詢、折扣率與使用次數存放在呼叫端的資料層。本模組只提供比對、有效性與次數檢查的輔助函式。呼叫端結合方式見第 4 節。

## 2. 常數

| 常數 | 值 | 說明 |
|---|---|---|
| `EARLY_BIRD_DAYS` | 30 | 活動日前至少 30 天報名算早鳥，剛好 30 天含在內 |
| `EARLY_BIRD_PERCENT` | 90 | 早鳥價為原價的 90%（9 折） |
| `GROUP_MIN_SIZE` | 5 | 團報最低人數，含 5 人 |
| `GROUP_PERCENT` | 90 | 團報價為原價的 90%（9 折） |
| `FLOOR_PERCENT` | 60 | 最低價為原價的 60%，向上取整 |
| `REDEMPTION_LIMIT` | 100 | 單一優惠碼使用次數上限 |
| `TZ` | UTC+8 | 業務時區 |

## 3. 規則（已消除矛盾）

### 3.1 優惠類型與疊加

- **自動優惠**：早鳥與團報。兩者**可疊加**，採連乘。例如早鳥加團報為原價 × 0.9 × 0.9 = 0.81。
- **優惠碼**：折扣率由呼叫端資料決定，為 1–99 的整數百分比折扣，作用在**每人價格**上。
- **互斥原則**：「同一筆報名只能套用一種優惠」指**優惠碼與自動優惠（早鳥加團報的組合）二選一，不可併用**。選擇準則見 4.2。
- 規則 5 的「早鳥與團報可合併」仍成立，因為兩者同屬「自動優惠」這一種。

### 3.2 計算順序與取整時機

`final_price` 依下列順序計算：

1. 用整數或 `Decimal` 精確運算：`原價 × (早鳥 % ÷ 100) × (團報 % ÷ 100)`。不符合的項目視為 100%。**中間不取整**。
2. 以 `round_price` 取整一次。
3. 以 `apply_floor` 套用最低價限制。

說明：

- `early_bird_price` 與 `group_price` 是各自獨立的單項計算，各自回傳取整後的 `int`。
- `final_price` **不得**串接呼叫這兩個函式，否則會產生連續取整誤差。它必須使用精確的連乘。

### 3.3 取整

- 一律**四捨五入，0.5 進位**（`ROUND_HALF_UP`），**不得使用內建 `round()`**（銀行家捨入）。
- 實作使用 `decimal.Decimal`。`float` 輸入以 `Decimal(repr(x))` 轉換，避免二進位誤差。

### 3.4 最低價

- 最低價 = `ceil(原價 × FLOOR_PERCENT / 100)`，**向上取整**，使用整數運算。
- 任何折後價低於最低價時，一律提高到最低價。
- 折後價高於原價時，不得超過原價。
- 最低價以**每人價格**為單位，在所有折扣與取整之後只套用一次。

### 3.5 優惠碼

- **正規化**：NFKC 正規化、去除前後空白、轉大寫。內部字元（含連字號與內部空白）保留不動。
- **到期**：到期日**當天含在內**。以 Asia/Taipei 日曆日判斷，即 `now` 轉為 UTC+8 後，其日期 ≤ `expires_on` 為有效。
- **使用次數**：每碼上限 `REDEMPTION_LIMIT`。一筆團報訂單算使用 **1 次**，不依人數計算。

## 4. 呼叫端整合流程

### 4.1 優惠碼驗證順序與回報

1. `normalize_code` 後查詢資料。查無此碼，回報「優惠碼無效」。
2. `is_code_valid` 為 False，回報「優惠碼已過期」。
3. `can_redeem` 為 False，回報「優惠碼已被使用完畢」。

為降低暴力猜碼風險：

- 呼叫端必須對優惠碼查詢加上速率限制。
- 「查無此碼」與其他原因的對外訊息可視產品需求統一。

### 4.2 價格選擇

1. `auto = final_price(...)`。
2. 若有有效優惠碼，則 `coupon = apply_floor(price, round_price(price × (100 − p) / 100))`。這裡 `p` 為優惠碼折扣百分比。
3. 最終價為 `min(auto, coupon)`。**平手時採用自動優惠，且不消耗優惠碼次數**。
4. 只有最終採用優惠碼時，才扣一次使用次數。

### 4.3 使用次數的原子性與歸還

- `can_redeem` 只是預檢，不保證併發安全。
- 呼叫端扣次必須是原子操作，例如資料庫 `UPDATE ... SET used = used + 1 WHERE used < limit`。受影響筆數為 0 時，視為已用完。
- 訂單取消或退款時，呼叫端歸還 1 次。付款失敗未成立訂單時不扣次。

## 5. 介面

函式名稱與簽名不變。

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

### 各函式行為

- **`normalize_code(raw)`**
  - 步驟：`unicodedata.normalize("NFKC", raw).strip().upper()`。
  - 空字串回傳 `""`，由呼叫端視為查無此碼。
  - 非 `str` 拋 `TypeError`。
- **`is_code_valid(expires_on, now)`**
  - `now.tzinfo is None` 拋 `ValueError`。
  - 回傳 `now.astimezone(TZ).date() <= expires_on`。
- **`early_bird_price(price, signup, event)`**
  - `(event - signup).days >= EARLY_BIRD_DAYS` 時回傳 `round_price(price × 0.9)`，否則回傳原價。
  - `signup > event` 拋 `ValueError`。
  - 結果不套用最低價。最低價只在 `final_price` 與優惠碼流程中套用。
- **`group_price(price, group_size)`**
  - `group_size >= GROUP_MIN_SIZE` 時回傳 `round_price(price × 0.9)`，否則回傳原價。
  - `group_size <= 0` 拋 `ValueError`。
- **`final_price(price, signup, event, group_size)`**
  - 依 3.2 節計算。
  - 驗證規則同上，非法輸入拋 `ValueError`。
- **`can_redeem(times_used)`**
  - 回傳 `times_used < REDEMPTION_LIMIT`。
  - `times_used < 0` 拋 `ValueError`。
- **`round_price(amount)`**
  - 依 3.3 節取整。
  - `amount < 0` 拋 `ValueError`。
  - `nan` 或 `inf` 拋 `ValueError`。
- **`apply_floor(price, discounted)`**
  - 計算：`min(price, max(round_price(discounted), ceil(price × 60 / 100)))`。
  - `discounted` 為負數拋 `ValueError`。
  - 函式內自行取整，呼叫端不需先呼叫 `round_price`。

### 輸入驗證（全模組統一）

- `price` 必須是 `int` 且 `>= 0`，否則 `ValueError`。`price == 0` 時各函式回傳 0。
- 型別錯誤（例如 `bool`、`str`）拋 `TypeError`。
- 一律拋例外，不得靜默回傳原價。

## 6. 驗收範例

以下為必須通過的測試案例。原價單位為元，活動日為 2027-03-31。

### final_price

| price | signup | group_size | 預期 | 說明 |
|---|---|---|---|---|
| 1000 | 2027-03-01 | 1 | 900 | 剛好 30 天，早鳥 |
| 1000 | 2027-03-02 | 1 | 1000 | 29 天，不符合 |
| 1000 | 2027-03-02 | 5 | 900 | 團報剛好 5 人 |
| 1000 | 2027-03-02 | 4 | 1000 | 4 人，不符合 |
| 1000 | 2027-03-01 | 5 | 810 | 早鳥加團報，連乘 0.81 |
| 105 | 2027-03-01 | 5 | 85 | 精確值 85.05，取整一次。若連續取整會得到 86 |
| 0 | 2027-03-01 | 5 | 0 | 零價 |
| 1000 | 2027-04-01 | 1 | ValueError | `signup > event` |
| 1000 | 2027-03-01 | 0 | ValueError | `group_size <= 0` |

### 單項函式

| 呼叫 | 預期 |
|---|---|
| `early_bird_price(105, 2027-03-01, 2027-03-31)` | 95（94.5 進位） |
| `group_price(105, 5)` | 95 |
| `round_price(0.5)` | 1 |
| `round_price(2.5)` | 3 |
| `round_price(2.4999)` | 2 |
| `round_price(-1)` | ValueError |
| `apply_floor(1000, 500.0)` | 600 |
| `apply_floor(1000, 810.4)` | 810 |
| `apply_floor(1000, 1200.0)` | 1000 |
| `apply_floor(101, 10.0)` | 61（`ceil(60.6)`） |
| `can_redeem(99)` | True |
| `can_redeem(100)` | False |
| `can_redeem(-1)` | ValueError |
| `normalize_code("  spring-10 ")` | `"SPRING-10"` |
| `normalize_code("ＳＰＲＩＮＧ１０")` | `"SPRING10"` |
| `normalize_code("")` | `""` |

### is_code_valid

以 `expires_on = date(2027, 1, 31)` 為例：

| now | 預期 | 說明 |
|---|---|---|
| 2027-01-31 15:59:59 UTC | True | 台北 23:59:59，仍為當天 |
| 2027-01-31 16:00:00 UTC | False | 台北已是 2 月 1 日 |
| 2027-01-31 12:00:00（naive） | ValueError | 無時區 |

### 優惠碼與自動優惠選擇

- price 1000，優惠碼 15%，自動優惠 810：優惠碼 850、自動 810，採 810，不扣次。
- price 1000，優惠碼 30%，自動 810：優惠碼 700（高於最低價 600），採 700，扣一次。
- price 1000，優惠碼 50%：先取整為 500，再被最低價提高到 600。

## 7. 檔案範圍

- `coupons.py`：8 個函式與第 2 節常數。
- `test_coupons.py`：涵蓋第 6 節所有案例，另補各函式的非法輸入測試。
- 優惠碼資料表、速率限制與原子扣次屬於呼叫端，不在本模組範圍內。