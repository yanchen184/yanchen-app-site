# 設計文件

# 設計文件：課程報名優惠計價模組 coupons.py

## 背景
課程報名頁支援優惠碼、早鳥優惠與團體報名優惠。伺服器時區為 UTC，**業務時區為 Asia/Taipei（UTC+8，無日光節約時間）**。所有「日期」判定一律以業務時區為準。

本文件定義新增的 `coupons.py`。它是一組純函式，不讀寫資料庫，也不保存狀態。優惠碼的查詢、使用次數的記錄與扣減由呼叫端負責（見「模組範圍」）。

## 名詞與單位
- 金額單位為**新台幣整數元，含稅**。折扣在含稅價上計算。
- 函式回傳的是**每人價格**。整筆報名總額由呼叫端以 `final_price(...) * group_size` 計算，總額不再另外取整。
- 「8 折」指價格 × 0.8，即支付 80%。

## 常數
`coupons.py` 以具名常數集中定義：

| 常數 | 值 | 說明 |
|---|---|---|
| `BUSINESS_TZ` | `timezone(timedelta(hours=8))` | 業務時區，固定 UTC+8，不依賴 tzdata |
| `EARLY_BIRD_DAYS` | 21 | 早鳥門檻天數 |
| `EARLY_BIRD_RATE` | 0.8 | 早鳥價格倍率 |
| `GROUP_MIN_SIZE` | 3 | 團報最低人數 |
| `GROUP_DISCOUNT` | 200 | 團報每人折抵金額（元） |
| `CODE_MAX_USES` | 100 | 每個優惠碼最多使用次數（所有優惠碼相同） |
| `FLOOR_RATE` | 0.5 | 最低價為原價的 50% |

## 規則

### 規則決策摘要
1. **優惠碼**：本模組只負責判斷優惠碼「格式正規化、是否在有效期內、是否還有名額」。**優惠碼不在本模組內產生價格折扣**（`final_price` 不含優惠碼參數）。優惠碼是否存在由呼叫端用 `normalize_code` 的結果查詢。若日後優惠碼要帶折扣，需另開設計文件，且不得與早鳥或團報並用。
2. **有效期**：優惠碼在 `expires_on` **當天（業務時區）整天有效**，次日 00:00（UTC+8）起失效。
3. **早鳥**：開課日前 21 天（含）以前報名，每人價格 × 0.8。條件為 `(event - signup).days >= 21`。
4. **團報**：同一筆報名 `group_size >= 3`，每人折 200 元。
5. **合併**：早鳥與團報**可合併**。原「補充」（同一筆只能套用一種優惠）已**刪除**，與規則 5 矛盾。不存在「系統替客人選擇」的行為，符合條件的優惠全部套用。
6. **使用次數**：每個優惠碼最多使用 100 次。
7. **最低價**：折後每人價格不得低於**原價的 50%**。此值為暫定的業務假設，見「待業務確認」。
8. **取整**：四捨五入，0.5 一律進位（`ROUND_HALF_UP`），不使用 Python 內建 `round()`。

### 計價順序（`final_price` 的處理流程）
1. `p1 = early_bird_price(price, signup, event)`，早鳥倍率在此套用並取整。
2. `p2 = group_price(p1, group_size)`，團報折抵在早鳥之後套用，即先 ×0.8 再 −200。
3. `return apply_floor(price, p2)`，以**原價**計算最低價並回傳最終整數。

範例：原價 2000，兩者皆符合，結果為 2000 × 0.8 − 200 = 1400，而非 (2000 − 200) × 0.8 = 1440。

取整只在 `early_bird_price`（乘法產生小數的唯一步驟）與 `apply_floor`（最低價為原價 × 0.5）內發生，且都使用同一套 `ROUND_HALF_UP` 規則。`round_price` 對整數輸入是恆等的，重複呼叫不會改變結果。

## 模組範圍

### 在本模組內
`normalize_code`、`is_code_valid`、`early_bird_price`、`group_price`、`final_price`、`can_redeem`、`round_price`、`apply_floor`。

### 由呼叫端負責（本模組不實作）
- **優惠碼是否存在**：呼叫端先用 `normalize_code` 正規化，再查詢儲存。儲存端寫入優惠碼時**必須使用同一個 `normalize_code`**。
- **使用次數的維護**：
  - 「使用一次」以**一筆報名**為單位，不論報名人數，5 人團報只算 1 次。
  - 在**付款成功**時才計次。
  - 取消或退款時歸還 1 次。
  - 為避免並發超賣，扣減必須是原子操作（例如資料庫的條件式 `UPDATE ... WHERE used < 100`）。`can_redeem` 只供預檢，不保證最終能成功使用。
- **`signup` 日期的來源**：呼叫端須把報名時間轉成業務時區（UTC+8）後取日期，再傳入。
- **防暴力猜碼**：對優惠碼嘗試加上限流。「不存在」、「已過期」、「已用完」對外使用相同的錯誤訊息。

## 介面（Python 3.12，只用標準函式庫）

簽名不變：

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

**`normalize_code(raw)`**
依序執行：
1. `unicodedata.normalize("NFKC", raw)`，全形轉半形。
2. 移除所有空白字元，包含前後與中間。
3. 移除 `-` 與 `_`。
4. 轉為大寫（`str.upper()`）。

不做 `0`／`O`、`1`／`l` 的混淆字元替換。若結果為空字串，回傳 `""`，呼叫端視為「不存在」。`raw` 不是 `str` 時拋 `TypeError`。

例：`" Spring-25 "` 與 `"ｓｐｒｉｎｇ２５"` 皆得 `"SPRING25"`。

**`is_code_valid(expires_on, now)`**
- `now` 為 naive（`now.tzinfo is None`）時拋 `ValueError`。
- 回傳 `now.astimezone(BUSINESS_TZ).date() <= expires_on`。

**`early_bird_price(price, signup, event)`**
- `price < 0` 拋 `ValueError`。
- 若 `(event - signup).days >= 21`，回傳 `price` × 0.8 取整（`ROUND_HALF_UP`）。實作用整數運算 `(price * 8 + 5) // 10`，避免浮點誤差。
- 否則回傳原價。`signup > event`（`days` 為負）屬於不符合條件，回傳原價，不拋例外。

**`group_price(price, group_size)`**
- `price < 0` 拋 `ValueError`。
- `group_size` 不是 `int` 或為 `bool` 時拋 `TypeError`；`group_size < 1` 拋 `ValueError`。
- `group_size >= 3` 時回傳 `max(price - 200, 0)`，不得為負；否則回傳原價。本函式不套用最低價，最低價由 `apply_floor` 處理。

**`final_price(price, signup, event, group_size)`**
按「計價順序」串接。輸入驗證由各子函式負責。`price == 0` 回傳 0。

**`can_redeem(times_used)`**
- `times_used < 0` 拋 `ValueError`。
- 回傳 `times_used < CODE_MAX_USES`。`99` 回傳 `True`，`100` 回傳 `False`。

**`round_price(amount)`**
使用 `Decimal(str(amount)).quantize(Decimal("1"), rounding=ROUND_HALF_UP)` 後轉 `int`。`0.5` 得 1，`2.5` 得 3，`799.2` 得 799，`799.5` 得 800。負數按 `ROUND_HALF_UP` 往遠離 0 的方向進位。`NaN` 與無限大拋 `ValueError`。

**`apply_floor(price, discounted)`**
- `price < 0` 拋 `ValueError`。
- `floor = round_price(price * FLOOR_RATE)`。實作以整數運算 `(price + 1) // 2`，結果等同。
- 回傳 `max(round_price(discounted), floor)`。

### 錯誤處理原則
- 型別錯誤拋 `TypeError`，數值或語意錯誤拋 `ValueError`，不回傳預設值掩蓋。
- 「條件不符合」（不到 21 天、人數不足）不是錯誤，回傳原價。
- 本模組不產生負價，也不產生低於最低價的結果。

## 規則與函式對照

| 規則 | 對應函式 |
|---|---|
| 1 優惠碼比對 | `normalize_code`（存在性由呼叫端查詢） |
| 2 有效期 | `is_code_valid` |
| 3 早鳥 | `early_bird_price` |
| 4 團報 | `group_price` |
| 5 合併 | `final_price` |
| 6 使用次數 | `can_redeem`（計次由呼叫端負責） |
| 7 最低價 | `apply_floor` |
| 8 取整 | `round_price`，並在 `early_bird_price` 與 `apply_floor` 內套用 |

## 驗收範例（可直接作為測試向量）

**`normalize_code`**

| 輸入 | 輸出 |
|---|---|
| `" Spring-25 "` | `"SPRING25"` |
| `"ｓｐｒｉｎｇ２５"` | `"SPRING25"` |
| `"  - "` | `""` |

**`is_code_valid`**（`expires_on = date(2026, 12, 31)`）

| `now`（UTC） | 台北時間 | 結果 |
|---|---|---|
| 2026-12-31 15:59:59 | 12-31 23:59:59 | `True` |
| 2026-12-31 16:00:00 | 2027-01-01 00:00:00 | `False` |
| 2026-12-30 20:00:00 | 12-31 04:00:00 | `True` |
| naive datetime | | 拋 `ValueError` |

**`can_redeem`**：`99` 得 `True`，`100` 得 `False`，`0` 得 `True`，`-1` 拋 `ValueError`。

**`round_price`**：`0.5` 得 1，`2.5` 得 3，`799.2` 得 799，`799.5` 得 800。

**`early_bird_price`**（`event = 2027-03-22`）

| `price` | `signup` | 距開課天數 | 結果 |
|---|---|---|---|
| 1000 | 2027-03-01 | 21 | 800 |
| 1000 | 2027-03-02 | 20 | 1000 |
| 1000 | 2027-02-28 | 22 | 800 |
| 999 | 2027-02-01 | 49 | 799（799.2 取整） |
| 1000 | 2027-03-23 | -1 | 1000 |

**`group_price`**

| `price` | `group_size` | 結果 |
|---|---|---|
| 1000 | 3 | 800 |
| 1000 | 2 | 1000 |
| 150 | 3 | 0 |
| 1000 | 0 | 拋 `ValueError` |

**`apply_floor`**

| `price` | `discounted` | 結果 |
|---|---|---|
| 1000 | 800 | 800 |
| 1000 | 300 | 500 |
| 1000 | 499.5 | 500 |
| 1 | 0 | 1 |

**`final_price`**（`event = 2027-03-22`）

| `price` | 報名距開課 | `group_size` | 計算 | 結果 |
|---|---|---|---|---|
| 1000 | 30 天 | 1 | 800 | 800 |
| 1000 | 21 天 | 3 | 800 → 600，最低價 500 | 600 |
| 1000 | 20 天 | 3 | 1000 → 800 | 800 |
| 1000 | 20 天 | 1 | 無優惠 | 1000 |
| 2000 | 30 天 | 3 | 1600 → 1400，最低價 1000 | 1400 |
| 300 | 30 天 | 3 | 240 → 40，最低價 150 | 150 |
| 250 | 10 天 | 3 | 250 → 50，最低價 125 | 125 |

## 測試要求
- 使用標準函式庫 `unittest`，測試檔為 `test_coupons.py`，與 `coupons.py` 放在同一目錄。
- 至少涵蓋上列所有驗收範例與邊界值：剛好 21 天與 20 天、剛好 3 人與 2 人、到期日當天最後一秒與次日零點、`times_used` 為 99 與 100。

## 待業務確認（目前採用的假設）
下列項目文件原文未給數值，本版暫採以下假設。若業務另有決定，只需修改「常數」表與對應範例：
1. 最低價為原價的 50%（`FLOOR_RATE = 0.5`）。
2. 業務時區為 Asia/Taipei，優惠碼到期日當天整天有效。
3. 優惠碼本身不帶價格折扣，本模組只做有效性與名額判斷。
4. 價格單位為新台幣整數元、含稅。
5. 每個優惠碼的使用上限一律為 100 次，不依碼個別設定。