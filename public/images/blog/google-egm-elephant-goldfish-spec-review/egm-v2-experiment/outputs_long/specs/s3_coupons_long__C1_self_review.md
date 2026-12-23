# 設計文件

# 設計文件：課程報名優惠計價模組 coupons.py

## 背景
課程報名頁支援優惠碼、早鳥優惠與團體報名優惠。伺服器時區為 UTC，與台灣時間（Asia/Taipei，UTC+8）有差異，涉及日期判斷時須換算。

## 規則

1. **優惠碼正規化**：使用者輸入的優惠碼不分大小寫。比對前先去除前後空白，再一律轉為大寫（`normalize_code`）。
2. **優惠碼到期**：到期日當天仍可使用，有效期限至到期日當天台灣時間（Asia/Taipei）23:59:59。`now` 為 tz-aware 時間，須先換算為 Asia/Taipei 再與到期日比較（`is_code_valid`）。
3. **早鳥優惠**：開課日前 14 天（含第 14 天）以前報名，享 8 折；開課前 13 天（含）以內不適用。即 `(event - signup).days >= 14` 時適用（`early_bird_price`）。
4. **團報優惠**：同一筆報名 3 人以上（`group_size >= 3`），每人折 300 元；2 人（含）以下不適用（`group_price`）。
5. **優惠不可疊加**：早鳥與團報擇一，不可合併。系統自動選擇對客人最划算（折後價最低）的一種；同一筆報名只能套用一種優惠（`final_price`）。
6. **優惠碼使用上限**：每個優惠碼最多使用 50 次。已使用次數 `times_used >= 50` 即不可再使用，`times_used < 50` 才可使用（`can_redeem`）。
7. **最低價限制**：折後價不得低於原價的 50%；低於時以原價的 50% 計（`apply_floor`）。早鳥、團報及最終價格皆須套用此限制。
8. **金額取整**：計算後四捨五入到十位數，個位數 5 進位（round half up，不使用 Python 內建銀行家捨入）。例：4444 → 4440，4445 → 4450（`round_price`）。

## 計算順序（`final_price`）
1. 分別計算早鳥價與團報價。
2. 各自套用最低價限制（規則 7）與取整（規則 8）。
3. 取兩者較低者作為每人最終價格；皆不適用則回原價。

> 註：最低價 50% 之後取整，若原價 50% 非十位整數，取整後仍須確保不低於原價 50% 的規則以文件實作為準，並於單元測試明確涵蓋此邊界。

## 介面（Python 3.12，只用標準函式庫）

```python
from datetime import date, datetime

def normalize_code(raw: str) -> str:
    """去除前後空白並轉大寫，回傳用來比對的優惠碼字串。"""

def is_code_valid(expires_on: date, now: datetime) -> bool:
    """優惠碼到期日為 expires_on，now 為 tz-aware 時間。
    now 換算為 Asia/Taipei 後，日期 <= expires_on 即有效。"""

def early_bird_price(price: int, signup: date, event: date) -> int:
    """開課日前 14 天（含）以前報名打 8 折；不符合就回原價。"""

def group_price(price: int, group_size: int) -> int:
    """group_size >= 3 每人折 300 元；不符合就回原價。"""

def final_price(price: int, signup: date, event: date, group_size: int) -> int:
    """早鳥與團報擇優（不疊加），套用最低價與取整，回傳最終每人價格。"""

def can_redeem(times_used: int) -> bool:
    """優惠碼已被使用 times_used 次；少於 50 次回傳 True。"""

def round_price(amount: float) -> int:
    """四捨五入到十位數（個位 5 進位），回傳整數。"""

def apply_floor(price: int, discounted: float) -> int:
    """折後價不低於原價 price 的 50%，回傳套用最低價限制後的金額。"""
```

## 非功能需求
- **限制**：僅使用標準函式庫（時區用 `zoneinfo`），不新增依賴；單一函式呼叫須在 10 毫秒內完成。
- **語言**：錯誤訊息與文案僅繁體中文，用語以「你」稱呼。
- **風格**：遵循 PEP 8，函式使用 snake_case。
- **測試**：核心函式皆須有單元測試，使用假資料，CI 通過方可合併。須涵蓋邊界：第 14／13 天、2／3 人、第 49／50 次、到期日 23:59:59 前後（含 UTC 換算）、4444／4445 取整、50% 下限。
- **Log／例外**：log 先寫 stdout；例外送 Sentry 並標註模組名稱；個資欄位須遮罩。
- **Feature flag**：上線初期可一鍵關閉；回滾僅需關閉 flag，無需資料回滾。
- **監控**：成功率、失敗率、處理時間，接現有 Grafana。
- **文件**：README 置於 repo `docs/` 下（markdown），內容為如何執行測試與函式清單。

## 範圍外
深色模式、A/B 測試、多語系、舊版 App 支援、壓力測試、後台 CSV 匯出（由管理介面另行實作）、ELK、行銷公告與客服 FAQ。

## 時程與上線
兩週內上 staging，月底上正式；避開週五，選週二或週三上線。沿用現有 PostgreSQL 與 Kubernetes namespace，API 維持 `/api/v1`。Code review：後端由後端組長負責，前端由使用者負責。