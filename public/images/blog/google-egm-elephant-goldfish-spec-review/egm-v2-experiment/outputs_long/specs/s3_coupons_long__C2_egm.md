# 設計文件

# 設計文件：課程報名優惠計價模組 coupons.py

## 背景
課程報名頁支援優惠碼、早鳥優惠與團體報名優惠。伺服器時區為 UTC，業務時區為台灣（Asia/Taipei，UTC+8）。金額單位為新台幣「元」，以整數表示。

## 範圍
- 本模組是一組純函式，只處理：優惠碼正規化、優惠碼到期判斷、早鳥價、團報價、使用次數上限判斷、取整、最低價限制，以及最終每人價格。
- 優惠碼的存在比對（規則 1 的「是否存在」）、優惠碼資料來源（PostgreSQL）、`times_used` 的計數與回補、並發控管，都由呼叫端負責，不在本模組內。
- **優惠碼本身的折扣內容（折多少、幾折）尚未決定**，本版 `final_price` 不處理優惠碼折扣，簽名也不含優惠碼參數。待另行決定後再擴充，不在本次實作範圍。
- 後台 CSV 匯出、管理介面、多語系、深色模式、A/B 測試都不在本模組範圍。

## 規則
1. **優惠碼正規化**：輸入先去除前後空白，再轉成大寫，用結果比對。不做其他轉換，中間的字元（含連字號、空白）保持原樣。
2. **優惠碼到期**：到期日當天仍有效，有效至到期日台灣時間（Asia/Taipei）23:59:59。`now` 必須是 tz-aware，先換算成 Asia/Taipei 再與 `expires_on` 比較，即「`now` 的台灣日期 <= `expires_on`」。傳入 naive datetime 時拋出 `ValueError`。
3. **早鳥**：開課日前 14 天（含第 14 天）以前報名，每人價格 × 0.8（8 折）。判斷式為 `(event - signup).days >= 14`。開課前 13 天以內（含報名日晚於或等於開課日）不適用，回原價。`signup` 為台灣日期，由呼叫端以 Asia/Taipei 換算後傳入。
4. **團報**：同一筆報名 `group_size >= 3`，每人折 300 元。2 人（含）以下不適用，回原價。
5. **早鳥與團報不可疊加，擇一**：系統自動選對客人最划算的，也就是兩者每人價格較低者。若都不適用則為原價，價格相同時結果相同。
6. **優惠碼使用次數**：每個優惠碼最多使用 **50 次**。已使用 50 次即不可再用，即 `times_used < 50` 才可使用。上限在本版為固定常數。「一次」如何計算（每筆報名或每人）、取消與退款是否回補，由呼叫端定義，並以原子操作（例如 DB 條件式 UPDATE）避免並發超賣。
7. **最低價**：折後價不得低於原價的 50%，低於時以原價的 50% 計。
8. **取整**：金額取整到十位數，個位數 5 進位（ROUND_HALF_UP 到 10 的倍數），例如 4444 → 4440、4445 → 4450。取整只在最後的 `apply_floor` 與各折扣函式回傳時發生，不在中間步驟重複套用。計算使用整數或 `Decimal`，避免 float 與銀行家捨入（不使用內建 `round()`）。

## 計算流程（`final_price`）
1. `early = early_bird_price(price, signup, event)`
2. `group = group_price(price, group_size)`
3. `best = min(early, group)`（擇一，取對客人較便宜者）
4. 回傳 `apply_floor(price, best)`

所有價格皆為每人價格，由呼叫端乘以人數得到總額。每人先取整，再乘以人數。

## 規則與函式對照
| 規則 | 函式 |
|---|---|
| 1 正規化 | `normalize_code` |
| 2 到期 | `is_code_valid` |
| 3 早鳥 | `early_bird_price` |
| 4 團報 | `group_price` |
| 5 擇一 | `final_price` |
| 6 次數 | `can_redeem` |
| 7 最低價 | `apply_floor` |
| 8 取整 | `round_price` |

## 介面（Python 3.12，只用標準函式庫）

```python
from datetime import date, datetime

def normalize_code(raw: str) -> str:
    """去除前後空白並轉大寫，回傳用來比對的優惠碼字串。"""

def is_code_valid(expires_on: date, now: datetime) -> bool:
    """優惠碼到期日為 expires_on，now 為 tz-aware 時間。
    將 now 換算為 Asia/Taipei，台灣日期 <= expires_on 即有效
    （到期日當天 23:59:59 前有效）。now 為 naive 時拋 ValueError。"""

def early_bird_price(price: int, signup: date, event: date) -> int:
    """(event - signup).days >= 14 時回傳 round_price(price * 0.8)，
    否則回原價。"""

def group_price(price: int, group_size: int) -> int:
    """group_size >= 3 時回傳 price - 300（每人），否則回原價。
    此函式不套用最低價，由 apply_floor 處理。
    group_size < 1 拋 ValueError。"""

def final_price(price: int, signup: date, event: date, group_size: int) -> int:
    """回傳最終每人價格：早鳥與團報取較低者，再套用最低價與取整。"""

def can_redeem(times_used: int) -> bool:
    """優惠碼已被使用 times_used 次；times_used < 50 回 True，否則 False。"""

def round_price(amount: float) -> int:
    """取整到十位數，個位數 5 進位（ROUND_HALF_UP）。
    4444 -> 4440，4445 -> 4450。"""

def apply_floor(price: int, discounted: float) -> int:
    """回傳 round_price(max(discounted, price * 0.5))，
    即折後價不低於原價的 50%，並完成取整。"""
```

## 輸入驗證
- 所有函式的 `price < 0` 拋 `ValueError`（`price == 0` 允許，回 0）。
- `group_size < 1` 拋 `ValueError`。
- `is_code_valid` 收到 naive `now` 拋 `ValueError`。
- 錯誤訊息只用繁體中文，語氣用「你」，例如「你輸入的時間缺少時區資訊」。
- 早鳥、團報不適用時是正常情況，回原價，不拋例外。

## 範例（測試向量）
| 情境 | 輸入 | 輸出 |
|---|---|---|
| 正規化 | `" spring-25 "` | `"SPRING-25"` |
| 到期日當天有效 | `expires_on=2026-01-31`，`now=2026-01-31 15:59:59 UTC` | `True`（台灣 23:59:59） |
| 到期日後無效 | 同上，`now=2026-01-31 16:00:00 UTC` | `False`（台灣 2026-02-01 00:00） |
| 早鳥剛好 14 天 | price=3000，相差 14 天 | 2400 |
| 早鳥 13 天 | price=3000，相差 13 天 | 3000 |
| 早鳥取整 | price=999，相差 20 天 | 800（799.2 取整到十位） |
| 團報 3 人 | price=3000，group_size=3 | 2700 |
| 團報 2 人 | price=3000，group_size=2 | 3000 |
| 只符合團報 | price=1000，相差 5 天，group_size=3 | 700 |
| 兩者皆符合，取較低 | price=3000，相差 14 天，group_size=3 | 2400（早鳥 2400，團報 2700） |
| 兩者皆符合，團報較低 | price=1000，相差 14 天，group_size=3 | 700（早鳥 800，團報 700） |
| 觸發最低價 | price=500，group_size=3 | 250（團報 200 < 500 × 50%） |
| 取整 | `round_price(4444)` / `round_price(4445)` | 4440 / 4450 |
| 次數上限 | `can_redeem(49)` / `can_redeem(50)` | `True` / `False` |

## 非功能需求與交付
- 只用標準函式庫，不加第三方依賴；時區使用 `zoneinfo`。
- 單一函式呼叫 10 毫秒內。
- 程式碼遵循 PEP 8，函式用 snake_case。
- 核心函式都要有單元測試，CI 通過才能合併。測試只用假資料，並涵蓋上表的邊界值。
- 附 README，內容只寫如何執行測試與有哪些函式；文件放在 repo 的 `docs/` 下，使用 markdown。
- Feature flag 讓上線初期可一鍵關閉，回滾方式為關閉 flag，不需要資料回滾。flag 的判斷在呼叫端，不在本模組內。
- Log 先寫 stdout，例外送 Sentry 並標註模組名稱 `coupons`；監控指標為成功率、失敗率、處理時間，接現有 Grafana。個資欄位依公司資安規範遮罩。這些由呼叫端與部署層處理。
- 部署在現有服務同一個 Kubernetes namespace，沿用現有 PostgreSQL，API 沿用 `/api/v1`，不升版。