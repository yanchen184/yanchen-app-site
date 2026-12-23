# 設計文件

# 設計文件：LINE 待辦提醒推播模組 reminders.py

## 背景
待辦 App 新增 LINE 推播：待辦到期前推一則提醒，另有每日摘要。使用者可按「稍後提醒」延後。伺服器時區為 UTC，使用者皆在台灣。

本模組（`reminders.py`）定位為**純函式規則庫**：只提供下列 8 個無狀態的判斷函式。排程、實際發送、重試執行、紀錄儲存、管理員查詢介面（含 CSV 匯出）由其他模組負責，不在本模組範圍。

## 詞彙
- **推播**：一次對 LINE 的推送（「推送」同義）。
- **稍後提醒**：使用者延後提醒的操作；其後的等待期稱為**冷卻期**。
- **推播紀錄**：每次推播的儲存紀錄，由其他模組維護。

## 功能需求
1. 使用者按「稍後提醒」後進入 **72 小時**冷卻期（精確的 72 小時，非日曆日），冷卻期內不再推送同一則提醒。
2. 每天早上 9 點（**台灣時間，Asia/Taipei**）推送每日摘要，換算為 **UTC 01:00**。`day` 為該台灣日期，回傳為當日 UTC 01:00。
3. 推送失敗會自動重試 3 次，每次重試前分別等待 **1、5、25 分鐘**（各自為相對於上一次失敗的間隔，非累計）。
4. 為避免打擾，每人每日最多推送 **5 則**；超過就不推，隔天再說。`sent_today < 5` 才能再推（4 → True，5 → False）。
5. 管理員可以查看所有使用者的推播紀錄。管理員判定：`user["role"] == "ADMIN"`（精確、區分大小寫），**只**看此條件，email 網域等一律不算；`role` 缺漏或為其他值則為 False。
6. 系統需避免重複推播。去重鍵由 `user_id`、`todo_id`、`notify_type` 三個欄位組成：同一個待辦同一種通知只推一次，即使使用者之後修改到期日也不再推。**到期日不放進鍵**。`dedupe_key` 簽名中的 `due_at` 參數保留但不參與鍵的計算。
7. LINE API 回傳錯誤處理（`handle_line_error`）：
   - 429（限流）→ `"retry"`，依上述重試排程。
   - 403（使用者封鎖官方帳號）→ `"deactivate"`：將該使用者標記停用，不重試。
   - 其他 4xx → `"drop"`：直接丟棄並記 log。
8. 推播紀錄保留 **90 天**：超過 90 天的紀錄於每天凌晨清除，**剛好 90 天的保留**（`now - log_created_at > 90 天` 才清除）。

## 非功能需求
- 語言與依賴：Python 3.12，只用標準函式庫，不新增依賴；遵循 PEP 8，函式用 snake_case。
- 時區：固定使用 UTC+8（Asia/Taipei 無夏令時間），可用 `timezone(timedelta(hours=8))` 避免依賴 `tzdata`。
- 效能：單一函式呼叫 10 毫秒內。
- 日誌：寫 stdout；例外送 Sentry 並標註模組名稱；個資欄位遮罩。
- 監控：成功率、失敗率、處理時間，接現有 Grafana。
- Feature flag：上線初期可一鍵關閉；回滾即關閉 flag，不需資料回滾。
- 資料庫：沿用現有 PostgreSQL；API 沿用 `/api/v1`。
- 文案：繁體中文，口氣用「你」；僅中文錯誤訊息；本版不做深色模式、A/B 測試、壓力測試，不支援舊版 App。
- 測試：核心函式皆需單元測試，使用假資料，CI 通過才能合併。
- 文件：README 說明如何跑測試與函式清單，放在 repo 的 `docs/`（markdown）。
- 部署：與現有服務同一個 Kubernetes namespace。
- Code review：後端組長負責。
- 時程：兩週內上 staging，月底上正式；避開週五，週二或週三上線。

## 介面（Python 3.12，只用標準函式庫）
所有 datetime 參數與回傳值都是帶時區（tz-aware）的物件。收到 naive datetime 時拋出 `ValueError`。回傳的 datetime 其 tzinfo 為 `timezone.utc`。

```python
from datetime import datetime, date

def snooze_until(snoozed_at: datetime) -> datetime:
    """使用者在 snoozed_at 按下稍後提醒，回傳冷卻期結束時間（UTC）。
    = snoozed_at 轉 UTC 後加 72 小時。
    例：2026-01-01 00:00 UTC -> 2026-01-04 00:00 UTC。"""

def daily_summary_send_time(day: date) -> datetime:
    """回傳 day（台灣日期）這天的每日摘要推送時間（UTC）。
    = day 當天 09:00 Asia/Taipei = 當天 01:00 UTC。
    例：2026-01-01 -> 2026-01-01 01:00 UTC。"""

def retry_schedule() -> list[int]:
    """回傳每次重試前要等待的分鐘數，依序排列：[1, 5, 25]。"""

def can_send_more(sent_today: int) -> bool:
    """使用者今天已推送 sent_today 則，回傳是否還能再推。
    每日上限 5 則：4 -> True，5 -> False。"""

def is_admin(user: dict) -> bool:
    """user 例：{"id": 1, "role": "USER", "email": "a@corp.com"}。
    僅當 user.get("role") == "ADMIN" 時回傳 True；email 不參與判定。"""

def dedupe_key(user_id: int, todo_id: int, notify_type: str, due_at: datetime) -> str:
    """回傳防重複推播用的鍵；鍵相同代表同一則推播，只能推一次。
    鍵只由 user_id、todo_id、notify_type 組成（例：f"{user_id}:{todo_id}:{notify_type}"），
    due_at 不參與計算，因此改到期日不會改變鍵。"""

def should_purge(log_created_at: datetime, now: datetime) -> bool:
    """推播紀錄在 log_created_at 建立，回傳在 now 這個時間點是否該清除。
    超過 90 天（now - log_created_at > 90 天）才清除，剛好 90 天保留。"""

def handle_line_error(status: int) -> str:
    """LINE API 回傳 HTTP status，回傳處理方式："retry"、"deactivate" 或 "drop"。
    429 -> "retry"；403 -> "deactivate"；其他 4xx -> "drop"。"""
```

## 審查意見處理紀錄（範圍外／不採納）
- 「到期前提前多久」、每日摘要內容、排程與並行安全、勿擾時段、LINE 配額估算：屬排程／發送模組範圍，非本純函式模組；需求對話未定，本文件不自行訂定。
- 5xx、網路逾時、2xx 等未經討論的狀態：需求對話只定義 429、403、其他 4xx；本文件不自行擴充，由呼叫端另行處理。
- 重試是否計入每日上限、每日摘要是否計入 `sent_today`、「每日」的日界：需求對話未定，由呼叫端決定並傳入 `sent_today`。